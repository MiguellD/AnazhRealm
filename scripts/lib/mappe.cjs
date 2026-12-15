"use strict";
// DIE MAPPE (netz1 8.12.; Wort des Schöpfers ≈ 11:55: „am schluss sollten die macher dir eine arbeit übergeben, eine art in tabellenform,
// bei der zwischenpräsentation ebenfalls, die bilder und diagramme, etc. alles das sie er stellt, auswertung etc. (kompakt quasi IPERKA
// ausgeben) … Wir machen schon alles als teilschritte aber die automatische bündelung und übersicht fehlt“): die Abgabe eines Machers ist
// EINE Seite aus dem Stand der Tür — je IPERKA-Buchstabe sein Blatt als Tabelle (Nutzwert mit Σ G × E, Soll-Ist mit Urteil je Zahl), die
// Bilder nebeneinander, die Karte mit LEHRE · GLIED · QUELLE · GRIFF, dazu GLIED und STÜTZE (kette1), und die Spalte „Soll aus dem Brief ↔ Ist“: was der Brief verlangt
// und fehlt, steht ROT sichtbar, nie eine Weigerung. Band: Sobek & Smalley 2008 (Toyota A3: die ganze Arbeit auf EINEM Blatt, ≈ 7
// Felder, lesbar in ≈ 5 min); Tufte 2001 (small multiples: Bilder gleicher Größe nebeneinander, der Vergleich ohne Blättern).
const fs = require("fs");
const path = require("path");

const MAPPE = Object.freeze({ bildMax: 9, bildPx: 380, endung: /\.(png|jpe?g|webp)$/i, rollen: ["Referenz", "vorher", "nachher", "Sicht der Referenz"], refRolle: "Referenz (INDEX)", entwurfRolle: "Entwurf (Zielbild)", fahrt: /^[\w.-]+?-(fahrt|reise)-/, serie: /-(s\d|gegen)\.jpe?g$/i }); // prettier-ignore
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); // prettier-ignore
const tagVon = (jetzt) => { const d = new Date(jetzt); return String(d.getDate()).padStart(2, "0") + String(d.getMonth() + 1).padStart(2, "0"); }; // prettier-ignore

// der Blatt-Ort des Geräts (dieselbe Vorlage wie der Brief, scripts/lib/brief.cjs: `git config werkbank.blaetter`, sonst
// <Hauptbaum>/artifacts/meister-{tag}) → der Ordner von heute
// (platz3, A22b) ohne git-Prozess: die config und das gemeinsame git-Verzeichnis liest scripts/lib/welt-boot.cjs `klonWert` · `klonOrt`
function mappeOrdner(root, jetzt = Date.now()) {
    const WB = require("./welt-boot.cjs");
    const v = WB.klonWert(root, "werkbank.blaetter") || `${path.dirname(WB.klonOrt(root) || path.resolve(root, ".git")).replace(/\\/g, "/")}/artifacts/meister-{tag}`; // prettier-ignore
    return v.replace("{tag}", tagVon(jetzt));
}

// (rein) die Bilder der Mappe: die vier der Karte (A) zuerst mit ihrer Rolle, dann die eigenen Bilder des Machers im Blatt-Ort
// (`<macher>-*.png|jpg`, die neuesten zuerst, ohne die Mappe selbst) — `dateien` [{ pfad, ms }] → [{ pfad, name, rolle }]
const BAUM_DES_MODULS = path.resolve(__dirname, "../..");
// DAS STUDIO-BILD DES LAUFS (platz6 11.12., Rot zuerst: C34 hielt dreimal „fehlt: Studio-Bild neben Referenz“, obwohl `studio … sieh` es
// geschrieben hatte): `sieh` legt `studio-<tür>.jpg` (Vorher · Nachher · Referenz) in `<baum des Rufers>/artifacts/werkbank`, nie in den
// Mappe-Ordner — das jüngste dort, geschrieben ab dem Beginn des Laufs (`seit`, `laufSeit`), ist das Studio-Bild; ein älteres gehört dem
// vorigen Leben, ein fremder Baum nie. Kein Kopieren von Hand. `o.liste`, `o.zeit` ersetzen das Dateisystem im Selbsttest.
function studioBildDesLaufs(baum, seit, o = {}) {
    const ordner = path.join(baum, "artifacts", "werkbank");
    const liste = o.liste || ((d) => { try { return fs.readdirSync(d); } catch { return []; } }); // prettier-ignore
    const zeit = o.zeit || ((x) => { try { return fs.statSync(x).mtimeMs; } catch { return 0; } }); // prettier-ignore
    const da = liste(ordner).filter((n) => /^studio-\d{4}\.jpe?g$/i.test(n)).map((n) => ({ pfad: path.join(ordner, n), ms: zeit(path.join(ordner, n)) })); // prettier-ignore
    const jung = da.filter((d) => d.ms >= seit).sort((a, b) => b.ms - a.ms)[0];
    return jung ? { pfad: jung.pfad, name: path.basename(jung.pfad), ms: jung.ms, rolle: "Studio" } : null;
}
// `o.seit` (der Beginn des Laufs) schaltet die Suche nach dem Studio-Bild des Laufs ein — beide Leser (Mappe, `lande`) geben ihn
function mappeBilder(s, dateien = [], refFoto = null, baum = BAUM_DES_MODULS, o = {}) {
    const A = (s && s.blaetter && s.blaetter.A) || null;
    // ein relativer Pfad des Blatts gilt im Baum des Rufers (`baum`), nie im Ort des Prozesses, der die Mappe schreibt
    // (platz5 A41) jedes Bild des Blatts geht durch den EINEN Finder; was nirgends steht, trägt `fehlt` (die gesuchten Orte) — die Mappe
    // nennt es rot beim Namen, statt am fehlenden Bild abzustürzen (ENOENT 2 -> 0)
    const karte = (A && Array.isArray(A.bilder) ? A.bilder : []).map((p, i) => { const g = karteBildFinden(p, { ...o, baum }); return { pfad: g.pfad || path.resolve(baum, String(p)), name: path.basename(String(p)), rolle: MAPPE.rollen[i] || "", ...(g.pfad ? {} : { fehlt: g.gesucht }) }; }); // prettier-ignore
    const st = typeof o.seit === "number" ? studioBildDesLaufs(baum, o.seit, o) : null;
    if (st && !karte.some((b) => path.resolve(b.pfad).toLowerCase() === path.resolve(st.pfad).toLowerCase())) karte.push(st);
    // (A18) das Foto der INDEX-Zeile zuerst, das Nachher (sonst das neueste eigene Bild) unmittelbar daneben — der Vergleich ohne Blättern
    // (platz5 A41) eine INDEX-Zeile ohne Foto an jedem Ort des Finders steht als rotes REF mit den gesuchten Orten (`o.refFehlt`)
    const rf = o.refFehlt && !refFoto ? { pfad: o.refFehlt.gesucht[0] || path.join(baum, "referenz", o.refFehlt.name), name: o.refFehlt.name, rolle: MAPPE.refRolle, fehlt: o.refFehlt.gesucht.length ? o.refFehlt.gesucht : [o.refFehlt.name] } : null; // prettier-ignore
    // (platz5, A51) das Zielbild des freien Entwurfs (`o.entwurf`, bild.jpg seiner Zeile) steht neben der Referenz, vor vorher und nachher
    const en = o.entwurf ? { pfad: o.entwurf, name: path.basename(String(o.entwurf)), rolle: MAPPE.entwurfRolle } : null;
    const aus = refFoto || rf || en ? [...(refFoto ? [{ pfad: refFoto, name: path.basename(refFoto), rolle: MAPPE.refRolle }] : rf ? [rf] : []), ...(en ? [en] : []), ...karte.filter((b) => b.rolle === "nachher"), ...karte.filter((b) => b.rolle !== "nachher")] : karte; // prettier-ignore
    const da = new Set(aus.map((b) => path.resolve(b.pfad).toLowerCase()));
    for (const d of [...dateien].sort((a, b) => b.ms - a.ms)) {
        if (!MAPPE.endung.test(d.pfad) || /-mappe\./.test(d.pfad) || da.has(path.resolve(d.pfad).toLowerCase())) continue;
        const art = (MAPPE.fahrt.exec(path.basename(d.pfad)) || [])[1];
        // (platz3, A18) ein Streifen zählt nie in den Deckel der Bilder: die Zeilen der Serie urteilen an ihm, auch im zehnten Bild des Laufs
        if (aus.length >= MAPPE.bildMax && !art) continue;
        aus.push({ pfad: d.pfad, name: path.basename(d.pfad), ms: d.ms, rolle: art ? (art === "reise" ? "Reise" : "Fahrt") : MAPPE.serie.test(d.pfad) ? "Serie" : "", ...(d.fahrt ? { fahrt: d.fahrt } : {}), ...(d.streifen ? { streifen: d.streifen } : {}) }); // prettier-ignore
    }
    return aus;
}
// DIE REFERENZ WIRD KONSUMIERT, NICHT GENANNT (platz8 9.12., Schlange A18; Schöpfer 9.12.: „der arbeiter mit schnee hat glaube ich nie
// referenzbilder oder quellen von profis, oder der vorbereiteten basisquellen von grok etc. genutzt … ist das nicht teil des informieren
// bzw. Planen in IPERKA?“ — platz3 trug als Referenz sein eigenes Bildschirmfoto, die Mappe stand grün). Band: ISO 3664:2009 P1 — der
// kritische Vergleich zweier Bilder gilt nur NEBENEINANDER unter derselben Bedingung (2000 ± 500 lx, D50); hier: das Foto der INDEX-Zeile
// neben dem Nachher, und das Paar vorher ↔ nachher nur mit gleicher Pose und gleicher Welt-Uhr (`<bild>.abnahme.json`, `blick`).
// Die Schwellen des Paars: die Kamera ≤ 0,5 m, Gier und Nick ≤ 2° (0,035 rad), die Uhr ≤ 0,1 h (die Sonne wandert 1,5°), dieselbe Saison
const PAAR = Object.freeze({ kameraM: 0.5, winkelRad: 0.035, uhrH: 0.1 });
// DIE ABNAHME EINES BILDS DER KARTE liest im BAUM DES RUFERS über denselben Finder wie das Bild (`karteBildFinden`: steht · Abnahme der
// fremden Tür ≤ 120 s · fern beim Namen), nie im Ort des Prozesses — im Faden des Wächters las sie in AnazhRealm-mp, das Paar 12 ↔ 12,01 h
// stand „ohne Abnahme“ und `schritt A` hielt (die dritte Wurzel nach mappeBilder und karteBildFinden, 5e759db489). `o` wie dort.
function abnahmeNeben(pfad, baum = BAUM_DES_MODULS, o = {}) {
    const lies = o.lies || ((x) => JSON.parse(fs.readFileSync(x, "utf8")));
    try {
        const g = karteBildFinden(pfad, { ...o, baum });
        const quelle = g.pfad && g.abnahme ? g.pfad.replace(/\.(jpe?g|png|webp)$/i, "") + ".abnahme.json" : null;
        return quelle ? lies(quelle) : null;
    } catch {
        return null;
    }
}
// DAS BILD DER FREMDEN TÜR (platz6 A21a, Fund 8): `blick` an fremder Tür legt sein Bild als `fern-<gerät>-<name>` samt
// `fern-<gerät>-<name ohne Endung>.abnahme.json` in `<baum>/artifacts/werkbank`, nie am Pfad, den der Macher nannte. Ein Pfad der Karte,
// der nicht steht, wird das jüngste solche Bild beim selben Namen — seine Abnahme liest `abnahmeNeben` dort, ohne Kopie.
// Quelle: Card, Moran & Newell 1980 (Keystroke-Level Model, CACM 23(7)): jeder Handgriff K 0,2 s, jeder mentale Schritt M 1,35 s — 2 -> 0.
// Reine Funktion: `o.steht`, `o.liste`, `o.zeit` ersetzen das Dateisystem im Selbsttest.
function karteBildFinden(p, o = {}) {
    // DER BAUM DES RUFERS, NIE DER ORT DES PROZESSES (platz7 C56): im Faden des Wächters ist process.cwd() dessen Heim (AnazhRealm-mp),
    // der Baum, aus dem dieses Modul lud, ist der des Machers — `lande` las studio-4477.jpg in AnazhRealm-mp (ENOENT 1 -> 0)
    const baum = o.baum || BAUM_DES_MODULS;
    const steht = o.steht || ((x) => fs.existsSync(x));
    const liste = o.liste || ((d) => { try { return fs.readdirSync(d); } catch { return []; } }); // prettier-ignore
    const zeit = o.zeit || ((x) => { try { return fs.statSync(x).mtimeMs; } catch { return 0; } }); // prettier-ignore
    const voll = path.resolve(baum, String(p));
    const ordner = path.join(baum, "artifacts", "werkbank");
    const neben = (x) => x.replace(/\.(jpe?g|png|webp)$/i, "") + ".abnahme.json";
    // (werkzeug1 A43) DIE ABNAHME LIEGT NEBEN IHREM BILD, NIE IN DER NÄHE: das Bild der fernen Tür reist mit seinem Beleg in EINER Antwort
    // des Raums (wort.cjs `bildBelegPfad`, auch an `--datei <ziel>`) — die Suche nach der zeitnächsten fern-*.abnahme.json (≤ 120 s) fiel
    if (steht(voll)) return { pfad: voll, aus: "steht", gesucht: [voll], abnahme: steht(neben(voll)) };
    // DAS FOTO DER REFERENZ LIEGT, WO `referenz hole` ES LEGT (platz7 Rot zuerst): im EINEN Speicher des Geräts (`speicherOrt`,
    // scripts/lib/referenz.cjs) als <ordner>/<datei> der INDEX-Zeile, nie im Baum — ein Bild der Karte „referenz/anker/<ordner>/<datei>“
    // oder „<ordner>/<datei>“ fragt dort; die Hand-Kopie `fern-platz7-*.png` in den Baum fällt. `o.speicher` ersetzt den Ort im Selbsttest.
    const rel = path.relative(baum, voll).replace(/\\/g, "/").replace(/^referenz\/anker\//, "");
    const gesucht = [voll];
    if (/^[^/.][^/]*\/.+$/.test(rel) && !rel.split("/").includes("..")) {
        // (platz5 A41) der Baum trägt Referenzen unter referenz/anker/<ordner> UND referenz/<ordner> (B15: moos-deckung-feuchte lag unter
        // referenz/, die Mappe suchte im Baum-Kopf und stürzte) — EIN Finder für Karte und INDEX, vor dem Speicher des Geräts
        for (const imBaum of [path.join(baum, "referenz", "anker", ...rel.split("/")), path.join(baum, "referenz", ...rel.split("/"))]) {
            if (imBaum === voll) continue;
            if (steht(imBaum)) return { pfad: imBaum, aus: "baum", gesucht: [...gesucht, imBaum], abnahme: false };
            gesucht.push(imBaum);
        }
        // (werkzeug1 A75) der EINE Leser des Fotos (referenz.cjs `fotoOrt`): Speicher, dann Eingang der Lieferung, ohne Kopie
        const R = require("./referenz.cjs");
        let orte = { ort: null, eingang: null };
        if ("speicher" in o) orte = { ort: o.speicher, eingang: o.eingang || null };
        else try { orte = R.fotoOrte(); } catch { orte = { ort: null, eingang: null }; } // prettier-ignore
        const f = R.fotoOrt(rel, { orte, steht });
        if (f) return { pfad: path.resolve(f.pfad), aus: f.aus, gesucht: [...gesucht, f.pfad], abnahme: false };
        if (orte.ort) gesucht.push(path.join(orte.ort, ...rel.split("/")));
        else gesucht.push(`Speicher des Geräts (ungenannt: \`referenz ort <ordner>\`)/${rel}`);
        if (orte.eingang) gesucht.push(path.join(orte.eingang, ...rel.split("/")));
    }
    const name = path.basename(voll);
    const treffer = liste(ordner)
        .filter((d) => d.startsWith("fern-") && d.endsWith("-" + name))
        .map((d) => path.join(ordner, d))
        .sort((a, b) => zeit(b) - zeit(a));
    gesucht.push(path.join(ordner, `fern-*-${name}`));
    if (!treffer.length) return { pfad: null, aus: null, gesucht, abnahme: false };
    return { pfad: treffer[0], aus: "fern", gesucht, abnahme: steht(treffer[0].replace(/\.(jpe?g|png|webp)$/i, "") + ".abnahme.json") }; // prettier-ignore
}
// (rein) a, b: zwei `*.abnahme.json` (pose, alter.uhr, alter.saison) → { gleich, grund }; eine fehlende Uhr ist UNGLEICH (vor dem 9.12.
// trug kein Blick die Uhr — sein Paar beweist nichts über das Licht)
function paarGleich(a, b) {
    if (!a || !b) return { gleich: false, grund: `ohne Abnahme am ${!a ? "vorher" : "nachher"} (\`blick\` legt <bild>.abnahme.json mit Pose und Welt-Uhr)` }; // prettier-ignore
    const pa = a.pose || {}, pb = b.pose || {}; // prettier-ignore
    // die Uhr in Stunden: der Blick legt `alter.uhr` (h), das Welt-Bild `bild` legt `buehne.uhr` als Bruchteil des Tags (0,5 = Mittag)
    const uhrH = (x) => (x.alter && Number.isFinite(x.alter.uhr) ? x.alter.uhr : x.buehne && Number.isFinite(x.buehne.uhr) ? +(x.buehne.uhr * 24).toFixed(2) : null); // prettier-ignore
    const ua = uhrH(a), ub = uhrH(b); // prettier-ignore
    const g = [];
    if (!Number.isFinite(ua) || !Number.isFinite(ub)) g.push("ohne Welt-Uhr");
    else { const d = Math.abs(ua - ub) % 24; if (Math.min(d, 24 - d) > PAAR.uhrH) g.push(`Uhr ${ua} ↔ ${ub} h`); } // prettier-ignore
    const sa = (a.alter && a.alter.saison) ?? (a.buehne && a.buehne.saison), sb = (b.alter && b.alter.saison) ?? (b.buehne && b.buehne.saison); // prettier-ignore
    if (sa != null && sb != null && sa !== sb) g.push(`Saison ${sa} ↔ ${sb}`);
    // (werkzeug1 A45) DER WELT-ORT: Saat@Ort der Welt (`_weltMetaDa().seed`, der Blick legt `alter.welt`) — am 11.12. maß ein Nachher am
    // Kraterort (anazh-realm-seed@8.64_-126.46_0) gegen ein Vorher der Heimat, und das Paar stand gleich. Zwei GENANNTE Orte fallen; ein
    // Beleg vor A45 trägt keinen und heißt im Grund „ungenannt“. Band: Playwright 2024 `snapshotPathTemplate` — je Plattform ein Soll-Bild,
    // ein Vergleich über zwei Plattformen findet 0-mal statt
    const wa = weltOrt(a), wb = weltOrt(b); // prettier-ignore
    if (wa && wb && wa !== wb) g.push(`Welt-Ort ${wa} ↔ ${wb}`);
    // DAS WETTER (Koordinator 11.12., A46 von platz9: Vorher klarer Mittag, Nachher Nebel, beide am Kraterort, das Paar stand gleich):
    // der Blick legt `alter.wetter`, das Welt-Bild `buehne.wetter`; zwei genannte Wetter, die sich unterscheiden, fallen
    const xa = (a.alter && a.alter.wetter) ?? (a.buehne && a.buehne.wetter), xb = (b.alter && b.alter.wetter) ?? (b.buehne && b.buehne.wetter); // prettier-ignore
    if (xa != null && xb != null && xa !== xb) g.push(`Wetter ${xa} ↔ ${xb}`);
    const ka = pa.kamera || pa.ort, kb = pb.kamera || pb.ort; // prettier-ignore — (platz6) das Studio-Bild nennt die Kamera `pose.ort`
    if (!Array.isArray(ka) || !Array.isArray(kb)) g.push("ohne Pose");
    else if (Number.isFinite(pa.ueberBoden) && Number.isFinite(pb.ueberBoden)) {
        // die gleiche Pose ist die gleiche STELLE des Spielers: waagrecht ≤ 0,5 m, senkrecht ≤ 0,5 m oder gleiche Höhe über dem Träger —
        // ein Tausch, der den Boden hebt (Krater, Gelände, Wasser), hebt die Kamera der ersten Person mit (C34: 2,28 m)
        const dxz = Math.hypot(ka[0] - kb[0], ka[2] - kb[2]), dy = Math.abs(ka[1] - kb[1]), dh = Math.abs(pa.ueberBoden - pb.ueberBoden); // prettier-ignore
        if (!(dxz <= PAAR.kameraM)) g.push(`Kamera ${dxz.toFixed(2)} m waagrecht auseinander`);
        else if (!(dy <= PAAR.kameraM) && !(dh <= PAAR.kameraM)) g.push(`Kamera ${dy.toFixed(2)} m senkrecht, über dem Boden ${pa.ueberBoden} ↔ ${pb.ueberBoden} m`); // prettier-ignore
    } else { const d = Math.hypot(ka[0] - kb[0], ka[1] - kb[1], ka[2] - kb[2]); if (!(d <= PAAR.kameraM)) g.push(`Kamera ${d.toFixed(2)} m auseinander`); } // prettier-ignore
    const w = (x, y) => { const d = Math.abs(x - y) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d); }; // prettier-ignore
    const va = pa.blick, vb = pb.blick; // prettier-ignore
    if (Array.isArray(va) && Array.isArray(vb)) { const c = (va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]) / (Math.hypot(...va) * Math.hypot(...vb) || 1); if (Math.acos(Math.min(1, Math.max(-1, c))) > PAAR.winkelRad) g.push("Blickrichtung auseinander"); } // prettier-ignore
    for (const k of ["gier", "nick"]) if (Number.isFinite(pa[k]) && Number.isFinite(pb[k]) && w(pa[k], pb[k]) > PAAR.winkelRad) g.push(`${k[0].toUpperCase() + k.slice(1)} ${pa[k]} ↔ ${pb[k]}`); // prettier-ignore
    const wo = wa && wb ? ` am Welt-Ort ${wa}` : wa || wb ? ` · Welt-Ort am ${wa ? "nachher" : "vorher"} ungenannt` : "";
    return { gleich: !g.length, grund: g.length ? g.join(" · ") : `Pose und Uhr gleich (${ua} h)${wo}` };
}
// (rein) der Welt-Ort eines Belegs: Saat@Ort der Welt, die das Bild trug (Blick `alter.welt`, Welt-Bild `buehne.welt`), sonst null
const weltOrt = (x) => String((x && ((x.alter && x.alter.welt) || (x.buehne && x.buehne.welt))) || "") || null;
// (rein bis auf den INDEX) das REF des I → { zeile (die INDEX-Zeile oder null), foto (der Pfad im Speicher des Geräts, wenn er dort liegt) }
function refVon(root, I) {
    if (!I || !I.referenz) return { zeile: null, foto: null };
    const R = require("./referenz.cjs");
    let zeile = null;
    try { zeile = R.refZeile(root, I.referenz); } catch { zeile = null; } // prettier-ignore
    // (platz5 A41) das Foto über den EINEN Finder: Baum referenz/anker · Baum referenz · Speicher des Geräts — `gesucht` nennt die Orte
    let foto = null, gesucht = []; // prettier-ignore
    try { const g = zeile ? karteBildFinden(`referenz/anker/${zeile.ordner}/${zeile.datei}`, { baum: root }) : null; foto = (g && g.pfad) || null; gesucht = (g && !g.pfad && g.gesucht) || []; } catch { foto = null; } // prettier-ignore
    return { zeile, foto, ...(gesucht.length ? { gesucht } : {}) };
}
// (rein) DIE ZEILE REF: das I nennt eine Zeile eines INDEX (Ordner/Datei mit URL, Lizenz, Maß) UND wie Weltklasse es löst (PROFI mit Jahr)
function refZeileMappe(I, ref) {
    const soll = "REF: Zeile eines INDEX unter referenz/anker (Ordner/Datei · Lizenz · Maß) · PROFI mit Jahr";
    if (!I) return [soll, "kein Pflichtenheft", false];
    const z = ref && ref.zeile;
    const pr = Array.isArray(I.profi) && I.profi[0] ? I.profi : null;
    // (platz1 A62) eine Zeile ohne Gegenstand (`schritt I` mit „REF | -“ an einer Karte ohne Weltbild) trägt keine Referenz — kein fremdes Foto
    if (I.ohneGegenstand) return [soll, `keine Referenz — die Zeile trägt keinen Gegenstand (die Werkbank selbst) · ${pr ? `PROFI ${pr.filter(Boolean).join(" — ")}` : "PROFI fehlt"}`, !!pr]; // prettier-ignore
    const ist = `${z ? `${z.name} · ${z.lizenz || "ohne Lizenz"} · ${z.mass || "ohne Maß"}${ref.foto ? " · Foto neben dem Nachher" : " · Foto nicht im Speicher (`referenz hole`)"}` : `${I.referenz ? `„${I.referenz}“` : "kein REF"} — keine Zeile eines INDEX (\`referenz suche\` · \`referenz neu\`)`} · ${pr ? `PROFI ${pr.filter(Boolean).join(" — ")}` : "PROFI fehlt"}`; // prettier-ignore
    return [soll, ist, !!z && !!pr];
}
// (platz3, Schlange A18a) DIE REFERENZ ÄNDERT DAS WERK (Koordinator 9.12. ≈ 21:20 nach A18: „Konsum heißt, die Referenz ÄNDERT das Werk“;
// Schöpfer 9.12. 16:3x: „der arbeiter mit schnee hat nie referenzbilder oder quellen … der vorbereiteten basisquellen von grok genutzt“).
// Gemessen an den 59 Läufen des 9.12. mit Soll-Ist: 28 an einem Gegenstand draußen, davon 0 mit einem K-Soll, das AUS der Referenz gelesen
// war — die REF war ein Name im I, das Soll eine Zahl aus dem Kopf; REF mit Zahl 3 von 59. Jetzt ist die Zahl der Referenz die STÜTZE des
// Solls: ein Lauf an einem Gegenstand draußen (Pflichtenheft nach `gegenstandWirklich`, scripts/lib/referenz.cjs A19, oder ein Werk im
// Studio — Körper, Tier, Baum, Fahrzeug, Bau) trägt mindestens EIN Soll in K, das eine Zahl aus dem MASS seiner REF-Zeile ist (Muybridge
// 1878: die Platte nennt die Zahl — 12 Kameras, 1/1000 s —, das Bild ist an ihr gemessen; Toleranz 2 %, Jahreszahlen und die 1 zählen
// nicht). `wirklichkeitKarte` legt dem Macher bei `schritt I` die Anker seines Gegenstands mit Pfad und gelesener Zahl hin; dieselbe reine
// Funktion liest der Brief (scripts/lib/brief.cjs, Halter platz7: nur aufrufen)
const REFZAHL = Object.freeze({ trivial: 1, tol: 0.02, jahr: [1500, 2100], ankerN: 4, studioProgramm: /^worlds\/bild$/ });
// (rein) die Zahlen eines MASS („Time 45 Tausendstel s | Laterals 12 | Date created 1884“) → [{ zahl, text }] ohne 0, 1 und Jahreszahlen
function massZahlen(mass) {
    const aus = [];
    for (const teil of String(mass || "").split(/\s*[|;·]\s*/)) {
        for (const m of teil.matchAll(/(?<![\d.,])(\d+(?:[.,]\d+)?)/g)) {
            const z = Number(m[1].replace(",", "."));
            const jahr = Number.isInteger(z) && z >= REFZAHL.jahr[0] && z <= REFZAHL.jahr[1];
            if (z > 0 && z !== REFZAHL.trivial && !jahr && !aus.some((x) => x.zahl === z)) aus.push({ zahl: z, text: teil.trim().slice(0, 60) });
        }
    }
    return aus;
}
// (rein) die K-Zeilen, deren Soll eine Zahl der Referenz trägt → [{ groesse, soll, zahl, text }]. Ein Band um die Zahl zählt mit: steht
// sie im Soll einer Forderung des I („Spitze der Geschwindigkeit des Griffs | 39 ± 4 % der Dauer“, ankunft2 B5a 9.12.), trägt die K-Zeile
// derselben Forderung (ein gemeinsames Wort ≥ 5 Buchstaben) sie, auch wenn ihr Soll die Kante des Bands ist („≤ 43“)
const wortSatz = (t) => new Set(String(t || "").toLowerCase().split(/[^a-zäöüß0-9]+/).filter((w) => w.length >= 5));
function kSollAusRef(Z, zahlen, I = null) {
    const aus = [];
    const trifft = (t) => {
        for (const m of String(t || "").matchAll(/(\d+(?:[.,]\d+)?)/g)) {
            const s = Number(m[1].replace(",", "."));
            const r = (zahlen || []).find((x) => s > 0 && s !== REFZAHL.trivial && Math.abs(x.zahl - s) <= REFZAHL.tol * x.zahl);
            if (r) return r;
        }
        return null;
    };
    // nur ein Band „x ± t“ mit x aus der REF; das Soll der K-Zeile liegt in ihm (die Kante zählt), nie weiter draußen
    const zahl = (t) => Number(String(t).replace(",", "."));
    const band = ((I && I.zeilen) || []).filter((z) => Array.isArray(z) && z[0] === "M").map((z) => ({ worte: wortSatz(z[1]), m: /(\d+(?:[.,]\d+)?)\s*±\s*(\d+(?:[.,]\d+)?)/.exec(String(z[2] || "")) })).filter((x) => x.m && trifft(x.m[1])).map((x) => ({ ...x, r: trifft(x.m[1]), x: zahl(x.m[1]), t: zahl(x.m[2]) })); // prettier-ignore
    const imBand = (b, soll) => [...String(soll || "").matchAll(/(\d+(?:[.,]\d+)?)/g)].some((m) => Math.abs(zahl(m[1]) - b.x) <= b.t * (1 + REFZAHL.tol));
    for (const z of (Z || []).filter(Array.isArray)) {
        const kw = wortSatz(z[0]);
        const b = band.find((x) => [...x.worte].some((w) => kw.has(w)) && imBand(x, z[1]));
        if (b && !trifft(z[1])) {
            aus.push({ groesse: String(z[0]), soll: String(z[1]), zahl: b.r.zahl, text: b.r.text, band: true });
            continue;
        }
        for (const m of String(z[1] || "").matchAll(/(\d+(?:[.,]\d+)?)/g)) {
            const s = Number(m[1].replace(",", "."));
            const r = (zahlen || []).find((x) => s > 0 && s !== REFZAHL.trivial && Math.abs(x.zahl - s) <= REFZAHL.tol * x.zahl);
            if (r) {
                aus.push({ groesse: String(z[0]), soll: String(z[1]), zahl: r.zahl, text: r.text });
                break;
            }
        }
    }
    return aus;
}
// (rein) DRAUSSEN? das Pflichtenheft nennt einen Gegenstand der Wirklichkeit, oder der Werktisch ist ein Studio; nie die Werkbank selbst
// → { ja, glied } | { ja: false, grund }
// (werkzeug2 A34) DIE ART DER ZEILE VOR DEM WERKTISCH: eine Zeile eines Apparat-Buchs (werkbank · brief · raum · referenz, das Buch aus dem
// Heim des Baums) steht nie draußen, auch wenn ihr Werktisch ein Studio nennt — ihr Soll ist die Zahl ihres Bands (Cooper 1990 Stage-Gate:
// das Tor liest die Art des Projekts, bevor es Must-meet fordert; Full 5 · XPress 3 · Lite 2 Tore). platz7 A31a hielt an „Soll aus der Referenz“
const APPARAT_BUECHER = Object.freeze(["werkbank", "brief", "raum", "referenz"]);
const zeileApparat = (s) => !!(s && typeof s.buch === "string" && APPARAT_BUECHER.includes(s.buch.trim().toLowerCase()));
function gegenstandDraussen(s, R = require("./referenz.cjs"), mutante = null) {
    const wt = String((s && s.werktisch) || "");
    if (/die werkbank selbst/i.test(wt)) return { ja: false, grund: "der Werktisch ist die Werkbank selbst" };
    if (zeileApparat(s) && mutante !== "Apparat blind") return { ja: false, grund: `Apparat-Zeile (Buch ${s.buch}): ihr Soll ist die Zahl ihres Bands` }; // prettier-ignore
    const w = R.gegenstandWirklich(gegenstandText(s || {}), { streng: true });
    if (w.ja) return w;
    // ein Studio des Programms (worlds/bild: die Pipeline des Bilds, karte4 9.12.) ist kein Ding draußen
    const st = /worlds\/[\w.-]+/.exec(wt);
    if (st && !/ohne Studio/i.test(wt) && !REFZAHL.studioProgramm.test(st[0])) return { ja: true, glied: `das Werk in ${st[0]}` };
    if (s && typeof s.studio === "string" && s.studio && !REFZAHL.studioProgramm.test(`worlds/${s.studio}`)) return { ja: true, glied: `das Werk in worlds/${s.studio}` }; // prettier-ignore
    return w;
}
// (rein über `zeilen` der INDEX) DIE BILDKARTE DER WIRKLICHKEIT eines Gegenstands (`text`: Pflichtenheft oder Zeile des Briefs): die Anker
// seiner Worte (`ankerFuer`), die mit gelesener Zahl zuerst, je mit Pfad und Zahlen → { wirklich, glied, anker: [{ name, pfad, mass,
// zahlen }], mitZahl, bestellung? } — ohne Anker mit Zahl ist `bestellung` die Zeile für Grok (`referenz bestelle`, nie eine Absage)
function wirklichkeitKarte(text, zeilen, o = {}) {
    const R = o.R || require("./referenz.cjs");
    const w = o.draussen || R.gegenstandWirklich(text, { streng: true });
    if (!w.ja) return { wirklich: false, grund: w.grund, anker: [], mitZahl: 0 };
    const a = R.ankerFuer(null, text, { zeilen, n: REFZAHL.ankerN * 2 }).map((x) => ({ name: x.name, pfad: x.pfad, mass: x.mass || x.wahrheit, zahlen: massZahlen(x.mass) })); // prettier-ignore
    const anker = [...a.filter((x) => x.zahlen.length), ...a.filter((x) => !x.zahlen.length)].slice(0, REFZAHL.ankerN);
    const mitZahl = anker.filter((x) => x.zahlen.length).length;
    // die Bestellung nennt den Gegenstand ohne Wort des Programms (Grok weist „studio“, „frame“ … ab): das erste freie Glied, sonst das Werk
    const frei = R.gegenstandWirklich(text, { streng: false });
    const was = (frei.ja ? frei.glied : String(w.glied).replace(/worlds\/|studio|das Werk in /gi, "")).trim().slice(0, 120) || "der Gegenstand";
    return { wirklich: true, glied: w.glied, anker, mitZahl, ...(mitZahl ? {} : { bestellung: { was, mass: "die Zahl mit Einheit, die das Soll dieses Gegenstands trägt" } }) }; // prettier-ignore
}
// (rein) die Zeilen der Antwort von `schritt I` und des Briefs
function wirklichkeitText(k) {
    if (!k || !k.wirklich) return [];
    return [
        `BILDKARTE DER WIRKLICHKEIT · „${String(k.glied).slice(0, 80)}“ steht draußen — mindestens EIN Soll in K ist eine Zahl aus dem MASS deiner REF (A18a, sonst HALT):`,
        ...k.anker.map((x) => `  ${x.zahlen.length ? "●" : "○"} \`${x.pfad}\` ${x.zahlen.length ? `· Zahlen ${x.zahlen.slice(0, 4).map((z) => `${z.zahl} (${z.text})`).join(" · ")}` : `· ohne Zahl — ${String(x.mass || "").slice(0, 70)}`}`), // prettier-ignore
        ...(k.mitZahl ? [] : [`  ✕ kein Anker mit Zahl — bestellt bei Grok: „${k.bestellung.was}“`]),
    ];
}
// (rein) DIE ZEILE „SOLL AUS DER REFERENZ“ der Mappe — rot hält sie `lande` (HALT) mit ihrem Griff im Soll; die Mutante „Referenz blind“
const REFZAHL_SOLL = "Soll aus der Referenz: ein Gegenstand draußen trägt in K eine Zahl aus dem MASS seiner REF → `schritt K --blatt \"<Größe> (REF) | <die Zahl aus dem MASS> | <vorher> | <nachher>\"`; trägt die REF keine Zahl: `schritt I` nennt die Anker mit Zahl (●)"; // prettier-ignore
function refZahlZeile(s, ref, mutante = null, R = require("./referenz.cjs")) {
    const B = (s && s.blaetter) || {};
    const d = gegenstandDraussen(s, R, mutante);
    if (!d.ja || mutante === "Referenz blind") return [REFZAHL_SOLL, d.grund && /^Apparat-Zeile/.test(d.grund) ? `ohne (${d.grund})` : `kein Gegenstand draußen (${d.grund || "Mutante"})`, "ohne"]; // prettier-ignore
    if (!B.I) return [REFZAHL_SOLL, "kommt mit I (REF) und K", false];
    const name = (ref && ref.zeile && ref.zeile.name) || B.I.referenz || "–";
    const mass = String((ref && ref.zeile && (ref.zeile.mass || ref.zeile.wahrheit)) || (B.I.ref && B.I.ref.mass) || "");
    const zahlen = massZahlen(mass);
    const g = `„${String(d.glied).slice(0, 50)}“`;
    if (!zahlen.length) return [REFZAHL_SOLL, `${g} steht draußen, die REF ${name} trägt keine Zahl (${mass.slice(0, 50) || "ohne Maß"})`, false];
    const t = kSollAusRef(B.K && B.K.zeilen, zahlen, B.I);
    if (t.length) return [REFZAHL_SOLL, `K „${t[0].groesse.slice(0, 40)}“ Soll ${t[0].soll} ${t[0].band ? "aus dem Band um" : "="} ${t[0].zahl} aus ${name} (${t[0].text})`, true]; // prettier-ignore
    return [REFZAHL_SOLL, `${g} steht draußen, kein Soll in K ist eine Zahl der REF ${name} — MASS ${zahlen.slice(0, 3).map((z) => `${z.zahl} (${z.text})`).join(" · ")}`, false]; // prettier-ignore
}
// (rein, werkzeug2 A33) DIE LÜCKE TRÄGT IHR IST: jede rote Zeile der Mappe sagt, was sie FORDERT und was sie LAS (rustc dev guide, Diagnostics:
// „expected … found …“ in EINER Meldung; Nielsen 1994 Heuristik 9) — platz6 hielt viermal an „fehlt: Soll aus der Referenz“, das Ist (die REF,
// ihre Zahlen) rechnete `refZahlZeile` schon und keiner druckte es. Die Mappe, `lande` und das Tor lesen EINE Form: `fehlt: <soll> — IST <ist>`
const LUECKE_IST = " — IST ";
// (platz5 A134) ein Blatt, das nicht liegt: kein Rot, kein Halt — es ist freiwillig (das Urteil liest Bild-Paar und Betreff)
const FREIWILLIG = "nicht gelegt (freiwillig)";
const lueckeMitIst = (z) => `fehlt: ${z.soll}${z.ist && z.ist !== "fehlt" ? `${LUECKE_IST}${String(z.ist).replace(/\s+/g, " ").slice(0, 200)}` : ""}`; // prettier-ignore
// (rein) DIE ZEILE PAAR: vorher (A.bilder[1]) ↔ nachher (A.bilder[2]) mit ihren Abnahmen; zwei Bilder einer Studio-Reihe stehen in
// derselben Sicht (die Reihe hält sie) — ohne A kommt die Zeile mit A
function paarZeile(A, abn, baum = BAUM_DES_MODULS, o = {}) {
    const soll = "Paar vorher ↔ nachher: gleiche Pose und Welt-Uhr (<bild>.abnahme.json)";
    const b = (A && Array.isArray(A.bilder) ? A.bilder : []).map(String);
    if (b.length < 3) return [soll, "kommt mit A (Referenz · vorher · nachher · Sicht)", "ohne"];
    // (platz5, A21a, Fund 00530e89c6: werkzeug2 A26 legte dasselbe Studio-Bild auf beide Seiten) zwei byte- oder bildgleiche Seiten sind kein Paar
    const lies = o.lies || ((p) => bildVon(p, baum));
    const d = abn ? null : seitenDelta(b[1], b[2], baum, lies);
    if (d === 0) return [soll, `Paar gleich: ${path.basename(b[1])} ↔ ${path.basename(b[2])} ΔBild 0 — ein echtes Vorher legen oder den Satz „erstes Laden, kein Vorher“ der Reihe tragen`, false]; // prettier-ignore
    // (platz9 A45; platz7: ein schwarzes Bild stand als Seite) eine Seite ohne Motiv ist kein Paar — dieselbe Regel wie das Vorher am Tor E
    if (!abn || o.lies) for (const p of [b[1], b[2]]) { const x = lies(p), ab = (abn && abn[p === b[1] ? 0 : 1]) || abnahmeNeben(p, baum); const m = x && !x.fehlt ? bildOhneMotiv(x, ab && ab.alter) : ""; if (m) return [soll, `Bild ohne Motiv: ${path.basename(p)} ${m}`, false]; } // prettier-ignore
    const [a, n] = abn || [abnahmeNeben(b[1], baum), abnahmeNeben(b[2], baum)];
    if (!a && !n && /studio/i.test(path.basename(b[1])) && /studio/i.test(path.basename(b[2]))) return [soll, "Studio: dieselbe Sicht der Reihe", "ohne"]; // prettier-ignore
    // (werkzeug1 A80) eine Seite der Welt, die das Werk nicht trägt, ist kein Paar — dieselbe Regel wie das Vorher am Tor E
    for (const [x, q] of [[a, b[1]], [n, b[2]]]) { const w = x ? bildAmWerk(x, o.werkOrt) : ""; if (w) return [soll, `${path.basename(q)}: ${w}`, false]; } // prettier-ignore
    const p = paarGleich(a, n);
    return [soll, `${path.basename(b[1])} ↔ ${path.basename(b[2])}: ${p.grund}`, p.gleich];
}
// (platz1 A134) DAS PAAR DES LAUFS AUS DEN GRIFFEN: `bild` und `blick` legen `<bild>.abnahme.json` in `<baum>/artifacts/werkbank` — das
// Nachher ist das jüngste seit Beginn des Laufs (`seit`), das Vorher das älteste davor mit gleicher Pose und Uhr (`paarGleich`), beide am
// Ort des Werks (`bildAmWerk`). Bis hier trug nur die Karte A das Paar (`schritt A --blatt`): 3 von 4 Landungen fielen an einem Blatt.
// `o.liste` [{ pfad, ms, ab }] ersetzt das Dateisystem im Selbsttest → { bilder: ["", vorher, nachher], ausLauf: true } | null
function paarDesLaufs(baum, seit = 0, o = {}) {
    let L = o.liste;
    if (!L) {
        const W = path.join(baum, "artifacts", "werkbank");
        const n = fs.existsSync(W) ? fs.readdirSync(W).filter((x) => x.endsWith(".abnahme.json") && !/^studio-/.test(x)) : [];
        L = n.map((x) => { const p = path.join(W, x), ms = fs.statSync(p).mtimeMs; if (ms < seit) return null; try { const b = p.replace(/\.abnahme\.json$/, ""); const bild = [".jpg", ".png", ".jpeg", ".webp"].map((e) => b + e).find((y) => fs.existsSync(y)); return bild ? { pfad: bild, ms, ab: JSON.parse(fs.readFileSync(p, "utf8")) } : null; } catch { return null; } }).filter(Boolean); // prettier-ignore
    }
    const am = L.filter((x) => x.ms >= seit && x.ab && !bildAmWerk(x.ab, o.werkOrt)).sort((a, b) => a.ms - b.ms);
    for (let j = am.length - 1; j > 0; j--)
        for (let i = 0; i < j; i++) if (paarGleich(am[i].ab, am[j].ab).gleich === true) return { bilder: ["", am[i].pfad, am[j].pfad], ausLauf: true, abnahme: [am[i].ab, am[j].ab] }; // prettier-ignore
    return null;
}
// (rein; platz6, A21a, Fund 5) DAS MOTIV DER WELT: der Grund, warum das Nachher der Karte A das Motiv NICHT im Bild der Welt zeigt — leer,
// wenn A Referenz · vorher · nachher trägt, das Nachher eine Abnahme der Welt ist (blick, `serie.urteil` STEHT) und das Paar gleich steht.
// Das Urteil liest ihn (schritt.cjs motivStufe): GRÜN schließt nur, was das Bild zeigt. Quelle: Zhang 2018 (BAPPS) — Menschen 73,9 %, L2 63,2 %
function motivDerWelt(A, abn, baum = BAUM_DES_MODULS, o = {}) {
    const b = (A && Array.isArray(A.bilder) ? A.bilder : []).map(String);
    if (b.length < 3) return "Karte A ohne Referenz · vorher · nachher";
    const [a, n] = abn || [abnahmeNeben(b[1], baum), abnahmeNeben(b[2], baum)];
    if (!n) return `das Nachher ${path.basename(b[2])} ist kein Bild der Welt (keine Abnahme von blick)`;
    const w = bildAmWerk(n, o.werkOrt) || (a ? bildAmWerk(a, o.werkOrt) : "");
    if (w) return `${path.basename(bildAmWerk(n, o.werkOrt) ? b[2] : b[1])}: ${w}`;
    // (platz1 A134) ein Bild von `bild` trägt keine Serie, aber sein Urteil und die Ankunft der Welt (`buehne.ankunft.offen` je Feld 0):
    // die Welt stand, als es fiel — dasselbe Wort wie STEHT der Serie
    const steht = (x) => x.ok === true && !!(x.buehne && x.buehne.ankunft && x.buehne.ankunft.offen) && Object.values(x.buehne.ankunft.offen).every((v) => !v); // prettier-ignore
    const u = n.serie ? n.serie.urteil : steht(n) ? "STEHT" : undefined;
    if (u !== "STEHT") return `das Nachher ${path.basename(b[2])} steht nicht (Serie ${u || "fehlt"} — blick --serie)`;
    const p = paarGleich(a, n);
    if (p.gleich !== true) return `Paar ${path.basename(b[1])} ↔ ${path.basename(b[2])}: ${p.grund}`;
    return abn && !o.lies ? "" : motivInhalt(b, baum, o); // ein eingesetztes Paar ohne Bilder (Selbsttest der Form) liest keine Pixel
}
// (rein über `o.lies`; platz5, A21a, Fund 5) DER INHALT DES PAARS: die Form (Abnahme, Serie STEHT, gleiche Pose) ließ das Paar der C8
// schließen, dessen Nachher dem Vorher glich und 28 ΔE00 neben der Referenz stand. Zwei Gründe gegen das Motiv: (1) das Werk erreicht das
// Bild nicht — ΔBild vorher ↔ nachher unter dem Boden der Leinwand (fahrt.cjs FAHRT.bodenBild, dasselbe Maß wie STUMM der Fahrt); (2) das
// Nachher entfernt sich vom Motiv — ΔE00 der Mittelfarbe zur Referenz wächst um mehr als 2 (Sharma, Wu, Dalal 2005: ≤ 2 kaum sichtbar).
// Am Bestand: C8 ΔBild 0,1, ΔE00 28,1 → 28,2 → Grund (1).
// (platz9 A45) ein Bild OHNE MOTIV ist schwarz: Luma Y' (Rec. 709) < 0,02 auf ≥ 90 % der Fläche — FFmpeg blackdetect (pix_th 0,10, pic_th 0,98)
const MOTIV = Object.freeze({ weg: 2, dunkelY: 0.02, dunkelAnteil: 0.9 });
// (rein, platz9 A45) der Grund, warum ein Bild { w, h, rgb } kein Motiv trägt — leer, wenn es eins tragen kann (platz7: ein schwarzes Bild der Welt
// stand als Paar in der Mappe)
// (Koordinator A45 Tor 1; platz1 A45 Rest 3) EIN NACHTBILD IST ZU RECHT DUNKEL (B6 Licht): die Nacht ist die SONNENHÖHE der Welt im
// Beleg (`alter.sonne`, Grad, aus der EINEN Sonnenbahn `_sonnenRichtung` — blick legt sie), nie die Uhr: Ort, Saison und Bahn der Welt
// rücken die Stunde, an der die Sonne sinkt (bis hier 21–5 Uhr fest). Unter −6° (NWS/USNO 2024: die bürgerliche Dämmerung endet bei
// −6°; dieselbe Schwelle wie `nacht` der Tag-Achse, bild-himmel.js) fällt nur das Bild, das gar nichts zeigte (Y' = 0 auf ≥ 90 %).
// Ein Beleg ohne Sonnenhöhe nimmt die Regel des Tags und sagt es im Grund (nie die Uhr als Rückfall).
const NACHT_SONNE = -6;
const nachtSonne = (alter) => !!alter && typeof alter.sonne === "number" && Number.isFinite(alter.sonne) && alter.sonne <= NACHT_SONNE;
function bildOhneMotiv(b, alter = null) {
    if (!b || !b.rgb || !(b.w * b.h > 0)) return "Bild liest sich nicht";
    const n = b.w * b.h;
    const nacht = nachtSonne(alter);
    const grenze = nacht ? 0.5 / 255 : MOTIV.dunkelY;
    let dunkel = 0;
    for (let j = 0; j < n; j++) if ((0.2126 * b.rgb[j * 3] + 0.7152 * b.rgb[j * 3 + 1] + 0.0722 * b.rgb[j * 3 + 2]) / 255 < grenze) dunkel++; // prettier-ignore
    if (nacht) return dunkel / n >= MOTIV.dunkelAnteil ? `leer bei Nacht (Sonne ${alter.sonne}°): Y' = 0 auf ${Math.round((100 * dunkel) / n)} % der Fläche — die Leinwand malte nicht; der Griff für Tag: \`bild … --stunde 0.5\` (nach Zeitsprung landet die Uhr darauf, \`--jahre n --stunde 0.5\`) oder \`--entwurf <g>\` (die Stunde aus der Sonne seiner Bühne)` : ""; // prettier-ignore
    const ohneSonne = alter && typeof alter.sonne !== "number" ? " — der Beleg trägt keine Sonnenhöhe (alter.sonne), es gilt die Regel des Tags" : ""; // prettier-ignore
    return dunkel / n >= MOTIV.dunkelAnteil ? `schwarz: Y' < ${MOTIV.dunkelY} auf ${Math.round((100 * dunkel) / n)} % der Fläche (Band ≥ ${MOTIV.dunkelAnteil * 100} %, FFmpeg blackdetect)${ohneSonne}` : ""; // prettier-ignore
}
// (rein; werkzeug1 A80) DAS BILD TRÄGT DAS WERK: Vorher, Paar und Motiv nahmen jedes Bild mit Pose und Licht — drei Nachher standen am
// Startpunkt (3, −3) und zeigten Wiese statt Werk. Ein Bild der Welt gilt, wenn seine Abnahme das Ziel trägt (`schau --ziel <ding> -- bild`:
// ziel.imBild und ziel.gezeichnet) oder seine Kamera dem Ort des Werks aus dem Brief (`ortDesWerks`) näher steht als ZIEL_NAH.
// Quelle: Johnson 1958 — Entdeckung bei 1,0 ± 0,25 Linienpaaren über die kleinste Abmessung; 640×360 bei fov 75° sind 4,26 mrad/px, eine
// Abmessung von 0,5 m trägt ein Linienpaar (2 px) bis 58,6 m. Mutante „Startpunkt blind“: der Stand bis hier (jedes Bild gilt)
const ZIEL_NAH = Object.freeze({ linienpaare: 1, massM: 0.5, zeilen: 360, fovGrad: 75 });
const zielNahM = (z = ZIEL_NAH) => z.massM / (2 * z.linienpaare * ((2 * Math.tan((z.fovGrad * Math.PI) / 360)) / z.zeilen));
const START_ORT = Object.freeze({ x: 3, z: -3, r: 2 }); // die Kamera des Startpunkts (Abnahmen 12.12.: kamera [3, 91.33, −3]) — nur der Name des Grunds
let werkMutante = null;
function bildAmWerk(a, ort = null, mutante = werkMutante) {
    if (mutante === "Startpunkt blind" || !a) return "";
    const z = a.ziel;
    if (z && z.imBild && z.gezeichnet) return "";
    const k = a.pose && Array.isArray(a.pose.kamera) ? a.pose.kamera.map(Number) : null;
    const nah = zielNahM();
    const d = k && ort ? Math.hypot(k[0] - ort.x, k[2] - ort.z) : null;
    if (d != null && d < nah) return "";
    const amStart = k && Math.hypot(k[0] - START_ORT.x, k[2] - START_ORT.z) <= START_ORT.r;
    const zielGrund = z ? `Ziel „${z.name || "?"}“ ${!z.imBild ? "nicht im Bild" : "nicht gezeichnet"}` : "kein Ziel im Bild (`schau --ziel <ding> -- bild`)";
    const ortGrund = d != null ? `Kamera ${Math.round(d)} m vom Ort des Werks (${ort.x} ${ort.z}), Band < ${Math.round(nah)} m (Johnson 1958)` : "kein Ort (x z) im Brief"; // prettier-ignore
    return `${amStart ? "Bild am Startpunkt, kein Werk — " : ""}${zielGrund} und ${ortGrund}`;
}
// (rein, O(1)) DER NERV DER ZELLE — WERK-ORT: eine Abnahme, die das Ziel im Bild trägt (`ziel.abstand` m vor der Kamera), steht mit ihm
// am Ort des Werks; liegt das Ziel weiter als ZIEL_NAH vom Ort des Briefs, ist es ein anderes Ding als das Werk (oder der Brief nennt den
// falschen Ort) → "" (still) oder der Bruch beim Namen. `mappeSoll` fragt ihn auf den Abnahmen des Paars, die es ohnehin liest
function werkHaelt(abn, ort) {
    for (const a of abn || []) {
        const z = a && a.ziel, k = a && a.pose && a.pose.kamera; // prettier-ignore
        if (!ort || !z || !z.imBild || !z.gezeichnet || !Array.isArray(k) || typeof z.abstand !== "number") continue;
        const weg = Math.hypot(k[0] - ort.x, k[2] - ort.z) - z.abstand;
        if (weg > zielNahM()) return `NERV WERK-ORT: Ziel „${z.name || "?"}“ ${Math.round(weg)} m vom Ort des Werks (${ort.x} ${ort.z}) — vorher < ${Math.round(zielNahM())} m (Johnson 1958), das Ziel ist nicht das Werk des Briefs · Täter scripts/lib/mappe.cjs bildAmWerk`; // prettier-ignore
    }
    return "";
}
// (rein) der Ort des Werks aus dem Brief (Zeile 5 und 2): „reise <x> <z>“ oder „x=<x> z=<z>“ — null, wenn der Brief keinen nennt
function ortDesWerks(s) {
    const t = `${(s && s.ort) || ""} ${(s && s.werktisch) || ""}`;
    const zahl = "(-?\\d+(?:[.,]\\d+)?)";
    const m = t.match(new RegExp(`reise\\s+${zahl}\\s+${zahl}`, "i")) || t.match(new RegExp(`\\bx\\s*[=:]\\s*${zahl}[\\s,;·]+(?:y\\s*[=:]\\s*-?[\\d.,]+[\\s,;·]+)?z\\s*[=:]\\s*${zahl}`, "i")); // prettier-ignore
    return m ? { x: Number(m[1].replace(",", ".")), z: Number(m[2].replace(",", ".")) } : null;
}
// (rein über `o.liste`/`o.zeit`/`o.lies`/`o.liesAbnahme`; platz9 A45, Cooper 1990 Stage-Gate: das Vorher ist ein Liefergegenstand des Tors VOR dem
// Bauen, nie erst der Landung — FUND: 3 von 7 Läufen landeten nicht, weil das Paar erst bei `lande` fehlte) DIE ZEILE VORHER: ein Brief mit Ort
// der Welt trägt seit Beginn des Laufs (`o.seit`) EIN Bild der Welt mit Abnahme (Pose, Uhr) und Motiv; ihr Soll beginnt mit „E “ — das Tor der
// Station E (schritt.cjs `TOR_LUECKE`) hält sie mit derselben Funktion, die `lande` rechnet. Mutante „Vorher blind“: der Stand bis hier
const VORHER_SOLL = "E Vorher-Bild am Ort des Werks: Bild der Welt mit Abnahme (Pose, Uhr) und Motiv, vor dem Bauen";
function vorherZeile(art, anWelt, bilder = [], o = {}) {
    if (o.mutante === "Vorher blind" || art === "ohne" || art === "leer" || (art === "ohneStudio" && !anWelt)) return [VORHER_SOLL, art === "ohneStudio" ? "ohne Ort der Welt — kein Vorher der Welt" : "ohne Brief mit Ort", "ohne"]; // prettier-ignore
    if (o.ohneWelt) return [VORHER_SOLL, "ohne Welt — das Bild ist das Studio neben der Referenz", "ohne"];
    const baum = o.root || BAUM_DES_MODULS;
    const seit = typeof o.seit === "number" ? o.seit : 0;
    const liste = o.liste || ((d) => { try { return fs.readdirSync(d); } catch { return []; } }); // prettier-ignore
    const zeit = o.zeit || ((x) => { try { return fs.statSync(x).mtimeMs; } catch { return 0; } }); // prettier-ignore
    const lies = o.lies || ((p) => bildVon(p, baum));
    const leseJ = o.liesAbnahme || ((x) => { try { return JSON.parse(fs.readFileSync(x, "utf8")); } catch { return null; } }); // prettier-ignore
    // der Ordner der Werkbank des Baums ganz (`blick` an fremder Tür legt dort `fern-*`), jeder andere (die geteilte Mappe) nur mit den Bildern des Laufs
    const werk = path.join(baum, "artifacts", "werkbank");
    const eigen = new Set(bilder.filter((b) => b && b.pfad).map((b) => path.resolve(String(b.pfad)).replace(/\.(jpe?g|png|webp)$/i, "").toLowerCase())); // prettier-ignore
    const ordner = [...new Set([werk, ...bilder.filter((b) => b && b.pfad).map((b) => path.dirname(path.resolve(String(b.pfad))))])]; // prettier-ignore
    const kand = [], inhalt = new Map(ordner.map((d) => [d, new Set(liste(d))])); // prettier-ignore
    for (const d of ordner) for (const n of inhalt.get(d)) if (/\.abnahme\.json$/i.test(n)) { const j = path.join(d, n), t = zeit(j); if (t >= seit && (d === werk || eigen.has(j.replace(/\.abnahme\.json$/i, "").toLowerCase()))) kand.push([j, t]); } // prettier-ignore
    if (!kand.length) return [VORHER_SOLL, `kein Bild der Welt mit Abnahme seit Beginn des Laufs (${ordner.length} Ordner)`, false];
    const gruende = [];
    for (const [j] of kand.sort((a, b) => b[1] - a[1]).slice(0, 6)) {
        const a = leseJ(j);
        const stamm = j.replace(/\.abnahme\.json$/i, "");
        const bild = ["png", "jpg", "jpeg", "webp"].map((e) => `${stamm}.${e}`).find((p) => inhalt.get(path.dirname(p)).has(path.basename(p)));
        if (!a || !a.pose || !bild) { gruende.push(`${path.basename(stamm)}: ${!bild ? "kein Bild neben der Abnahme" : "Abnahme ohne Pose"}`); continue; } // prettier-ignore
        const m = bildAmWerk(a, o.werkOrt) || bildOhneMotiv(lies(bild), a.alter);
        if (!m && o.gefunden) o.gefunden(bild);
        if (!m) return [VORHER_SOLL, `${path.basename(bild)} · Uhr ${a.alter && a.alter.uhr != null ? a.alter.uhr : "–"} · Sonne ${a.alter && typeof a.alter.sonne === "number" ? `${a.alter.sonne}°` : "–"} · Motiv`, true]; // prettier-ignore
        gruende.push(`${path.basename(bild)}: ${m}`);
    }
    return [VORHER_SOLL, `kein Vorher mit Motiv — ${gruende.join(" · ")}`, false];
}
// (platz1 A45 Punkt 2; Playwright 2024 `clock.setFixedTime`: der Vergleich zweier Bilder hält die Uhr fest, Drift 0 — unser Band PAAR 0,1 h;
// FUND faa7bd5071: ohne `--wie` nahm das Nachher die Uhr der Tür, ΔUhr 3,42 h ↔ 23,04 h) DAS NACHHER ERBT DAS VORHER: `schritt E` legt das
// Vorher seines Laufs als GESCHICHTE in den Baum (`<autor>.vorher.json`, { bild relativ zum Baum, um }); `blick` ohne eigene Pose nimmt es als
// `--wie` (EINE Funktion an beiden Weichen: die Hand für die fremde Tür, scripts/werkbank.cjs für die eigene) — nur, solange kein jüngerer
// Brief den Lauf neu begann (`laufSeit`); `--frei` blickt ohne. Mutanten „Nachher frei“ (der Stand bis hier) · „Lauf blind“ (ein altes Vorher gilt)
const VORHER_POSE = Object.freeze(["--wie", "--uhr", "--gier", "--nick", "--frei"]);
const vorherDatei = (baum, autor) => path.join(baum, "artifacts", "werkbank", `${String(autor || "").replace(/[^\w.-]/g, "") || "fern"}.vorher.json`); // prettier-ignore
function vorherFest(baum, autor, s, o = {}) {
    let bild = null;
    const sch = require("./schritt.cjs");
    const z = vorherZeile(briefArt(s), sch.briefAnWelt(s), [], { ...o, root: baum, seit: laufSeit(autor, s, o.briefe), gefunden: (b) => (bild = b), ohneWelt: sch.briefOhneWelt(s), werkOrt: ortDesWerks(s) }); // prettier-ignore
    if (z[2] !== true || !bild) return null;
    const rel = path.relative(baum, bild).replace(/\\/g, "/");
    (o.schreibe || ((p, t) => fs.writeFileSync(p, t)))(vorherDatei(baum, autor), JSON.stringify({ bild: rel, um: o.jetzt || Date.now() }));
    return rel;
}
function blickMitVorher(argv, { autor, baum, seit = 0, lies = null, mutante = null } = {}) {
    if (!Array.isArray(argv) || argv[0] !== "blick" || mutante === "Nachher frei") return { argv, vorher: null };
    if (argv.includes("--frei")) return { argv: argv.filter((x) => x !== "--frei"), vorher: null };
    if (argv.some((x) => VORHER_POSE.includes(x))) return { argv, vorher: null };
    const j = (lies || ((p) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return null; } }))(vorherDatei(baum, autor)); // prettier-ignore
    const gilt = j && typeof j.bild === "string" && j.bild && (mutante === "Lauf blind" || Number(j.um) >= seit);
    return gilt ? { argv: [...argv, "--wie", j.bild], vorher: j.bild } : { argv, vorher: null };
}
// (A68) DAS VORHER NIMMT DIE WERKBANK, NIE DER MACHER (Shingo 1986, Poka-Yoke: der Fehler wird an der Quelle verhütet, 0 statt geprüft;
// 3 von 4 Läufen hielten STUFE am fehlenden Vorher): vor dem ersten tausch/probe des Laufs ohne gültiges `<autor>.vorher.json` nennt sie
// den Blick, den die Hand VOR dem Zug fährt (raum-halter.cjs `handVorherNehmen`) — nie bei --zurueck, nie ein zweites Mal im Lauf.
// Mutanten „Vorher nie“ (der Stand bis hier) · „Vorher immer“ (jeder Zug überschreibt das Vorher mit dem eigenen Werk)
const VORHER_ZUG = Object.freeze(["tausch", "probe"]);
function vorherSelbst(argv, { autor, baum, seit = 0, lies = null, mutante = null } = {}) {
    if (!Array.isArray(argv) || !VORHER_ZUG.includes(argv[0]) || argv.includes("--zurueck") || mutante === "Vorher nie") return { argv: null, grund: "kein Zug ins Werk" }; // prettier-ignore
    const j = (lies || ((p) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return null; } }))(vorherDatei(baum, autor)); // prettier-ignore
    if (j && typeof j.bild === "string" && j.bild && Number(j.um) >= seit && mutante !== "Vorher immer") return { argv: null, grund: `das Vorher des Laufs steht (${j.bild})` }; // prettier-ignore
    return { argv: ["blick", "--einzeln"], grund: j ? "das Vorher stammt aus einem früheren Lauf" : "der Lauf hat kein Vorher" };
}
function motivInhalt(b, baum = BAUM_DES_MODULS, o = {}) {
    const lies = o.lies || ((p) => bildVon(p, baum));
    // (platz1 A134) das Paar aus den Griffen (`paarDesLaufs`) trägt keine Referenz: dann misst der Inhalt nur, ob das Werk das Bild erreicht
    const B = b.slice(0, 3).map((p, i) => [p, i || p ? lies(p) : { ohne: true }]);
    const kaputt = B.find(([, x]) => !x || x.fehlt);
    if (kaputt) return `das Bild ${path.basename(kaputt[0])} liest sich nicht (${(kaputt[1] && kaputt[1].fehlt) || "leer"}) — der Inhalt des Paars bleibt ungemessen`;
    const F = require("./fahrt.cjs");
    const { lab, de00 } = require("./referenz-bogen.cjs").KERN();
    const daumen = bildDaumen;
    const mittel = ({ w, h, rgb }) => { const s = [0, 0, 0]; for (let j = 0; j < w * h; j++) lab(rgb[j * 3], rgb[j * 3 + 1], rgb[j * 3 + 2]).forEach((v, k) => (s[k] += v / (w * h))); return s; }; // prettier-ignore
    const [[, R], [pv, V], [pn, N]] = B;
    const dBild = F.bildDelta(daumen(V), daumen(N));
    if (dBild != null && dBild < F.FAHRT.bodenBild) return `Motiv nicht im Bild — das Werk erreicht das Bild nicht: ${path.basename(pv)} ↔ ${path.basename(pn)} ΔBild ${dBild} < ${F.FAHRT.bodenBild} Luma; lege das Werk in die Blickachse (\`reise <x> <z>\`, dann \`blick --serie\` vorher und nachher)`; // prettier-ignore
    if (R.ohne) return "";
    const mr = mittel(R), dv = de00(mittel(V), mr), dn = de00(mittel(N), mr); // prettier-ignore
    return dn - dv > MOTIV.weg ? `das Nachher entfernt sich vom Motiv der Referenz: ΔE00 ${dv.toFixed(1)} → ${dn.toFixed(1)} (Band ≤ ${MOTIV.weg}, Sharma 2005)` : ""; // prettier-ignore
}
// (rein bis auf das Lesen) das Bild einer Karten-Zeile im Baum → { w, h, rgb } oder { fehlt }; sein Daumen ist der der Fahrt (64 × 36 Luma)
function bildVon(p, baum = BAUM_DES_MODULS) {
    const g = karteBildFinden(p, { baum });
    if (!g || !g.pfad || !fs.existsSync(g.pfad)) return { fehlt: "steht nicht" };
    try { return require("./referenz-pose.cjs").bildLesen(fs.readFileSync(g.pfad)) || { fehlt: "leer" }; } catch (e) { return { fehlt: e.message }; } // prettier-ignore
}
// (rein; werkzeug2 A45b) DER GEGENSTAND IM WELT-PAAR ALS ZAHL: drei Paare schlossen ihre Form (Abnahme, Serie STEHT, gleiche Pose) und
// zeigten den Gegenstand nicht (B15a Moos auf dem Schotterkegel, C14 Felswand ohne Wand, B1d Dorf als See mit Stamm). Je Kachel des
// Nachher (Raster 8 × 6) fragt derselbe Ideal-Beobachter wie das Blindpaar (referenz-bogen.cjs `zweiwahl`) gegen den Stoff des Fotos (seine
// Mitte 50 % × 50 %), ob er die Kachel vom Foto trennt; der Anteil der Kacheln mit Pc ≤ Schwelle ist die Zahl. Quelle: Swain & Ballard 1991
// (Color Indexing: das Farbmodell des Gegenstands, rückprojiziert, findet ihn im Bild) · Green & Swets 1966 (2AFC Pc 85 % ↔ d′ 1,47)
const GEGENSTAND = Object.freeze({ nx: 8, ny: 6, pc: 85, punkte: 24, foto: 96, werk: 1 });
function gegenstandImPaar(N, R, pc = GEGENSTAND.pc, V = null) {
    if (!N || !N.rgb || !(N.w * N.h > 0) || !R || !R.rgb || !(R.w * R.h > 0)) return null;
    const { lab, de00 } = require("./referenz-bogen.cjs").KERN();
    // ein Lab-Feld aus dem Rechteck [x0, x1) × [y0, y1) von B, höchstens m × m Punkte
    const feld = (B, x0, x1, y0, y1, m) => {
        const w = Math.max(1, Math.min(m, x1 - x0)), h = Math.max(1, Math.min(m, y1 - y0)), L = new Float32Array(w * h * 3); // prettier-ignore
        for (let j = 0; j < h; j++)
            for (let i = 0; i < w; i++) {
                const x = Math.min(B.w - 1, Math.floor(x0 + ((i + 0.5) * (x1 - x0)) / w)), y = Math.min(B.h - 1, Math.floor(y0 + ((j + 0.5) * (y1 - y0)) / h)), q = 3 * (y * B.w + x); // prettier-ignore
                L.set(lab(B.rgb[q], B.rgb[q + 1], B.rgb[q + 2]), 3 * (j * w + i));
            }
        return { L, w, h };
    };
    const F = feld(R, Math.floor(R.w / 4), Math.ceil((3 * R.w) / 4), Math.floor(R.h / 4), Math.ceil((3 * R.h) / 4), GEGENSTAND.foto); // prettier-ignore
    // der Stoff des Fotos: seine 4 × 4 Kacheln (Mittel-Lab, Korn σ_L*), die Einheit ihre eigene Streuung — wie `zweiwahl`, doch die Kachel des
    // Werks misst sich an der NÄCHSTEN Kachel des Stoffs, nie am Mittel eines gemischten Fotos (Swain & Ballard: das Modell des Gegenstands)
    const stat = (L, w, x0, x1, y0, y1) => {
        const s = [0, 0, 0];
        let n = 0, q = 0; // prettier-ignore
        // die Gestalt: Kanten-Energie je Richtung 0° · 45° · 90° · 135° (Sobel auf L*), verteilt — Dalal & Triggs 2005 (HOG), Oliva & Torralba 2001
        const o = [0, 0, 0, 0];
        for (let y = y0; y < y1; y++)
            for (let x = x0; x < x1; x++) {
                const i = 3 * (y * w + x);
                s[0] += L[i]; s[1] += L[i + 1]; s[2] += L[i + 2]; q += L[i] * L[i]; n++; // prettier-ignore
                if (x <= x0 || y <= y0 || x >= x1 - 1 || y >= y1 - 1) continue;
                const P = (dx, dy) => L[3 * ((y + dy) * w + x + dx)];
                const gx = P(1, -1) + 2 * P(1, 0) + P(1, 1) - P(-1, -1) - 2 * P(-1, 0) - P(-1, 1), gy = P(-1, 1) + 2 * P(0, 1) + P(1, 1) - P(-1, -1) - 2 * P(0, -1) - P(1, -1); // prettier-ignore
                const a = ((Math.atan2(gy, gx) + Math.PI) % Math.PI) / (Math.PI / 4), k = Math.floor(a) % 4, f = a - Math.floor(a), g = Math.hypot(gx, gy); // prettier-ignore
                o[k] += g * (1 - f), o[(k + 1) % 4] += g * f; // prettier-ignore
            }
        const m = s.map((v) => v / n), og = o[0] + o[1] + o[2] + o[3]; // prettier-ignore
        return { lab: m, sL: Math.sqrt(Math.max(0, q / n - m[0] * m[0])), kante: og > 0 ? o.map((v) => v / og) : [0.25, 0.25, 0.25, 0.25] };
    };
    const kd = (a, b) => a.kante.reduce((s, v, i) => s + Math.abs(v - b.kante[i]), 0) / 2; // Gesamtvariation der Richtungen, 0 … 1
    const ganz = stat(F.L, F.w, 0, F.w, 0, F.h), stoff = []; // prettier-ignore
    for (let ky = 0; ky < 4; ky++) for (let kx = 0; kx < 4; kx++) stoff.push(stat(F.L, F.w, Math.floor((kx * F.w) / 4), Math.floor(((kx + 1) * F.w) / 4), Math.floor((ky * F.h) / 4), Math.floor(((ky + 1) * F.h) / 4))); // prettier-ignore
    const rms = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length);
    const mS = stoff.reduce((s, t) => s + t.sL, 0) / stoff.length;
    const sigFarbe = Math.max(1, rms(stoff.map((t) => de00(t.lab, ganz.lab)))), sigKorn = Math.max(1, rms(stoff.map((t) => t.sL - mS))), sigKante = Math.max(0.05, rms(stoff.map((t) => kd(t, ganz)))); // prettier-ignore
    // Φ über erf (Abramowitz & Stegun 7.1.26) — Pc = Φ(d′/√2), Green & Swets 1966
    const phi = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const e = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return 0.5 * (1 + Math.sign(x) * e); }; // prettier-ignore
    const je = (X) => {
        const p = [];
        for (let ky = 0; ky < GEGENSTAND.ny; ky++)
            for (let kx = 0; kx < GEGENSTAND.nx; kx++) {
                const W = feld(X, Math.floor((kx * X.w) / GEGENSTAND.nx), Math.floor(((kx + 1) * X.w) / GEGENSTAND.nx), Math.floor((ky * X.h) / GEGENSTAND.ny), Math.floor(((ky + 1) * X.h) / GEGENSTAND.ny), GEGENSTAND.punkte); // prettier-ignore
                const w = stat(W.L, W.w, 0, W.w, 0, W.h);
                const d = Math.hypot(de00(w.lab, ganz.lab) / sigFarbe, Math.abs(w.sL - mS) / sigKorn, kd(w, ganz) / sigKante); // prettier-ignore
                p.push(100 * phi(d / 2)); // Φ(d′/√2) mit erf(x/√2): phi(x) oben ist erf-basiert über x/√2 → d/2
            }
        return p;
    };
    const pn = je(N), pv = V && V.rgb && V.w * V.h > 0 ? je(V) : null; // prettier-ignore
    // (platz1 A45b) die Faltung mit der Scheibe der Objektgröße (Swain & Ballard 1991, §4 Backprojection: das Rückprojektions-Bild gefaltet
    // mit der Scheibe des Gegenstands, dann der Gipfel): ein Gegenstand füllt ≥ 2 × 2 Kacheln — eine Kachel trägt ihn nur in einem Fenster,
    // dessen MITTEL Pc ≤ pc liegt (und das Werk es senkte); die eine Kachel 79 % der C14-Felswand zwischen 88 · 91 · 94 % fällt so
    const nx = GEGENSTAND.nx, ny = pn.length / nx, mit = (p, i) => (p[i] + p[i + 1] + p[i + nx] + p[i + nx + 1]) / 4; // prettier-ignore
    const hit = pn.map(() => false);
    for (let j = 0; j + 1 < ny; j++)
        for (let k = 0; k + 1 < nx; k++) {
            const i = j * nx + k;
            if (mit(pn, i) <= pc && (!pv || mit(pv, i) - mit(pn, i) >= GEGENSTAND.werk)) for (const q of [i, i + 1, i + nx, i + nx + 1]) hit[q] = true; // prettier-ignore
        }
    const treffer = hit.filter(Boolean).length;
    const kacheln = pn.length;
    return { anteil: Math.round((1000 * treffer) / kacheln) / 10, treffer, kacheln, pcMin: Math.round(Math.min(...pn) * 10) / 10, pc, pn, pv, hit };
}
// (rein über `o.lies`/`o.abn`; werkzeug2 A45b) DIE ZEILE „K <Gegenstand> im Welt-Paar am Ort“: trägt das Soll der Zeile (`landeSoll`) ein
// Blindpaar gegen ein Foto, misst `gegenstandImPaar` das Nachher der Karte A gegen ihr Foto → { soll, ist (% Kacheln), grund } — `grund`
// nennt Ort und Pose, wenn die Zahl fehlt oder 0 ist (das Urteil wird dann höchstens STUFE, schritt.cjs `urteilDerTuer`); null ohne Posten
function weltPaarGegenstand(A, sollZeile, baum = BAUM_DES_MODULS, o = {}) {
    const p = (sollZeile || []).find((x) => x && /Blindpaar/i.test(`${x.name} ${x.soll}`) && /Foto/i.test(`${x.name} ${x.soll}`));
    if (!p) return null;
    const t = `${p.name} ${p.soll || ""}`;
    const wort = ((/Blindpaar\s+(.+?)\s+gegen\b/i.exec(t) || /Blindpaar\s+(\S+)/i.exec(t) || [])[1] || "Gegenstand").replace(/[„“"]/g, "");
    const schwelle = Number(String((/2AFC\s*≤\s*(\d+(?:[.,]\d+)?)/i.exec(t) || [])[1] || "").replace(",", ".")) || GEGENSTAND.pc; // prettier-ignore
    const soll = `K ${wort} im Welt-Paar am Ort`;
    const b = (A && Array.isArray(A.bilder) ? A.bilder : []).map(String);
    const n = o.abn !== undefined ? o.abn : b[2] ? abnahmeNeben(b[2], baum) : null;
    const zahl = (v) => (Array.isArray(v) ? v.map(zahl).join("/") : typeof v === "number" ? (Math.round(v * 10) / 10).toString() : v && typeof v === "object" ? Object.values(v).map(zahl).join("/") : String(v)); // prettier-ignore
    const wo = `am Ort ${(n && n.alter && n.alter.welt && String(n.alter.welt).split("@").pop()) || "(ohne Abnahme)"}, Pose ${n && n.pose ? `kamera ${zahl(n.pose.kamera)} blick ${zahl(n.pose.blick)}` : "(ohne Abnahme)"}`; // prettier-ignore
    if (b.length < 3) return { soll, ist: null, grund: `${soll} ungemessen: Karte A trägt nicht Foto · vorher · nachher — ${wo}` };
    const lies = o.lies || ((q) => bildVon(q, baum));
    const R = lies(b[0]), N = lies(b[2]), V = lies(b[1]); // prettier-ignore
    const g = gegenstandImPaar(N, R, schwelle, V && !V.fehlt ? V : null);
    if (!g) return { soll, ist: null, grund: `${soll} ungemessen: ${path.basename((!R || R.fehlt ? b[0] : b[2]) || "")} liest sich nicht — ${wo}` };
    return { soll, ist: g.anteil, g, grund: g.anteil > 0 ? "" : `${soll} 0 %: keine der ${g.kacheln} Kacheln des Nachher trägt den ${wort} des Fotos (Ideal-Beobachter Pc ≤ ${schwelle} %, die nächste ${g.pcMin} %; Swain & Ballard 1991) — ${wo}` }; // prettier-ignore
}
// (platz1 A45b) der Griff `mappe --gegenstand <foto>,<vorher>,<nachher> --soll "…"`: die K-Zeile eines Paars vor dem Landen, dazu die Karte der Pc je
// Kachel (Zeilen oben → unten, `*` trägt den Gegenstand) — derselbe Rechner wie das Urteil, nie ein zweiter
function weltPaarText(bilder, soll, baum = BAUM_DES_MODULS) {
    const w = weltPaarGegenstand({ bilder }, [{ name: "", soll }], baum);
    if (!w) return `mappe --gegenstand: das Soll „${soll}“ trägt kein Blindpaar gegen ein Foto`;
    const g = w.g, nx = GEGENSTAND.nx; // prettier-ignore
    const karte = g ? Array.from({ length: g.kacheln / nx }, (_, j) => g.pn.slice(j * nx, (j + 1) * nx).map((x, i) => `${Math.round(x)}${g.hit && g.hit[j * nx + i] ? "*" : " "}`.padStart(4)).join("")).join("\n") : ""; // prettier-ignore
    return `${w.soll} ${w.ist == null ? "ungemessen" : `${w.ist} %`} (Soll > 0)${w.grund ? ` · ${w.grund}` : ""}${g ? ` · Treffer ${g.treffer}/${g.kacheln}, Pc min ${g.pcMin} %\n${karte}` : ""}`; // prettier-ignore
}
const bildDaumen = ({ w, h, rgb }) => require("./fahrt.cjs").daumen(Float32Array.from({ length: w * h * 4 }, (_, i) => (i % 4 === 3 ? 255 : rgb[(i >> 2) * 3 + (i % 4)])), w, h); // prettier-ignore
// der Unterschied zweier Seiten eines Paars: 0 bei gleichem Pfad, gleichen Bytes oder ΔBild 0, sonst ΔBild (Luma), null wenn ungelesen
function seitenDelta(p1, p2, baum = BAUM_DES_MODULS, lies = (p) => bildVon(p, baum)) {
    if (p1 === p2) return 0;
    const g1 = karteBildFinden(p1, { baum }), g2 = karteBildFinden(p2, { baum }); // prettier-ignore
    if (g1 && g2 && g1.pfad && g2.pfad && fs.existsSync(g1.pfad) && fs.existsSync(g2.pfad) && fs.readFileSync(g1.pfad).equals(fs.readFileSync(g2.pfad))) return 0; // prettier-ignore
    const a = lies(p1), b = lies(p2); // prettier-ignore
    if (!a || a.fehlt || !b || b.fehlt) return null;
    const d = require("./fahrt.cjs").bildDelta(bildDaumen(a), bildDaumen(b));
    return d == null ? null : d;
}
// (Platte) DAS BLATT EINER FAHRT neben ihrem Streifen (`<macher>-fahrt-….json`, scripts/lib/fahrt.cjs): die Zahl der Sprünge, bei der
// Reise das ΔBild erst ↔ gestanden
function fahrtBlatt(pfad) {
    try {
        const j = JSON.parse(fs.readFileSync(pfad.replace(MAPPE.endung, ".json"), "utf8"));
        // die Fahrt: Sprünge, STUMM (die Achse erreicht das Bild nicht), die Tür-Zeit der Welt-Fahrt; die Reise: ΔBild erst ↔ gestanden
        const tuer = j.tuer ? ` · Tür ${j.tuer.s} s in ${j.tuer.akte} Akten` : "";
        return Array.isArray(j.spruenge) ? `${j.spruenge.length} Sprung${/STUMM/.test(j.zeile || "") ? " · STUMM" : ""} · ${j.achse ? j.achse.name : ""}${tuer}` : j.dBild != null ? `ΔBild ${j.dBild} erst ↔ gestanden` : null; // prettier-ignore
    } catch {
        return null;
    }
}

// ── DIE SERIE HÄNGT AM GEGENSTAND (platz3 9.12., Schlange A18 Punkt 8; Schöpfer 9.12. 17:1x: „auch bildserien, kacheln über zeit wie wir
// es bei patina z.B. hatten, unterschiedlich perspektive, diese dinge scheinen wir auch nichtmehr zu nutzen beim iterieren realisieren und
// kontrolieren … oder gehen die werkzeuge und tools stück für stück wieder verloren?“) ── Bis hier verlangte die Mappe „R Fahrt“ nur mit
// Studio, nahm JEDEN Streifen JEDER Achse als Beleg und hielt nie (`urteilVon` nahm die Zeile aus) — Fahrt-Bilder in den Mappen des 9.12.:
// 6 von 362. Jetzt ist die Achse eine Funktion des GEGENSTANDS (Pflichtenheft M/W und Ort aus Zeile 5): nennt er eine, verlangt die Mappe
// im R den Streifen DIESER Achse und im K sein Urteil (0 Sprung, nicht STUMM — derselbe Name ist dieselbe Bedingung, die Werkbank legt
// den Streifen einer Achse an einem Ort immer unter demselben Namen ab); ein GEDÄCHTNIS gilt erst nach dem Sprung der Uhr (`reise … --uhr`,
// das erste Bild steht wie das gestandene, ΔBild ≤ Boden — Satz 8 der Denkweise). Band: Muybridge 1878 (12 Bilder über EINE Achse,
// Belichtung ≈ 1/1000 s, alles andere gleich), Tufte 2001 (small multiples: gleiche Größe und Bedingung, eine Variable). Die Plätze sind
// die der Bildkarte (scripts/lib/referenz.cjs BILDKARTE, A19): der Streifen liegt neben dem Foto seines Platzes.
// ein Wort beginnt nach einem Rand, der kein Buchstabe und kein Glied eines Namens ist (`stoff-gang.js`, `_festTakt`, `koerper-bewegung`
// sind Dateien und Symbole, nie der Gegenstand — am Bestand des 9.12. drei falsche Achsen)
const RAND = "(?<![a-zäöüß0-9_./-])";
const ACHSEN = Object.freeze({
    abstand: { name: "ABSTAND", plaetze: ["nah", "mittel", "fern"], wort: new RegExp(`${RAND}(nah(e|en|er)?(?![a-zäöüß])|nähe|fern(e|en|bild|sicht)?(?![a-zäöüß])|abst(a|ä)nd|distanz|horizont|lod(?![a-z])|impostor)`, "i"), strecke: /^(abstand|distanz|stufe|lod|nah|fern)/i, griff: "`fahrt abstand=300>2:6 --auf x,y,z --von x,y,z` an der Welt · `studio <name> reihe --fahrt abstand=…` im Studio" }, // prettier-ignore
    zeit: { name: "ZEIT", plaetze: ["licht", "bewegung"], wort: new RegExp(`${RAND}(uhr(?![a-zäöüß])|uhrzeit|tageszeit|stunden?(?![a-zäöüß])|nachts?(?![a-zäöüß])|dämmerung|sonnenstand|saison|jahreszeit|winter|sommer|herbst|frühling|jahr(e|en|es|s)?(?![a-zäöüß])|jahrhundert|epoche|alter(n|s|ung)?(?![a-zäöüß])|altert|patina|verwitter|verschlei(ß|ss))`, "i"), strecke: /^(uhr|stunde|jahr|alter|epoche|saison|zeit|patina|verschlei|verwitter)/i, griff: "`fahrt uhr=6>20:5 --auf x,y,z --von x,y,z` oder `reise <x> <z> --uhr <h>` an der Welt · `studio <name> reihe --fahrt regler:alter=0>1:6` im Studio" }, // prettier-ignore
    takt: { name: "BEWEGUNG", plaetze: ["bewegung"], wort: new RegExp(`${RAND}(beweg|gangart|gänger|gehen(?![a-zäöüß])|laufen|läuft|schritt(e|folge|länge)?(?![a-zäöüß])|flug|flügel|galopp|trab(?![a-zäöüß])|schwing|wind(?![a-zäöüß])|welle|animation)`, "i"), strecke: /^(takt|tempo|gang|schritt|wind)/i, griff: "`fahrt takt=0>4:6 --auf x,y,z --ziel \"<ding>\"` an der Welt · `studio <name> reihe --fahrt takt=0>2:6` im Studio" }, // prettier-ignore
    blick: { name: "BLICKRICHTUNG", plaetze: ["mittel"], wort: new RegExp(`${RAND}(blickrichtung|perspektive|gegenlicht|gegen-?blick|rundum|von allen seiten|drehteller|seitenansicht|von hinten)`, "i"), strecke: /^(gier|blick|dreh|winkel|az)/i, griff: "`studio <name> reihe --fahrt regler:drehteller=0>1:8` im Studio · an der Welt `blick --gier <r>` je Schritt" }, // prettier-ignore
});
const GEDAECHTNIS = Object.freeze({ wort: new RegExp(`${RAND}(gedächtnis|gedaechtnis|cache|zwischenspeicher|memo(ize|isiert)?(?![a-zäöüß])|im schlüssel|schlüssel trägt)`, "i"), griff: "`reise <x> <z> --uhr <h>` (das erste Bild nach dem Sprung ↔ gestanden)" }); // prettier-ignore
// (rein) DER GEGENSTAND DER ZEILE: die Forderungen und Wünsche des Pflichtenhefts — nie Quelle, REF, PROFI (sie nennen die Realität, nicht
// das Werk), nie Zeile 5 (sie nennt den Ort und seine Bedingung: „Pose …, Uhr vom Regler“, am Bestand des 9.12. auch das Erbe mit fremden
// Büchern); die Bedingung des Paars („gleiche Pose und Welt-Uhr“) ist keine Achse. Mappe und `lande` (`urteilVon`) lesen denselben Stand der
// Tür — kein Text daneben, sonst urteilten beide verschieden
function gegenstandText(s) {
    const I = s && s.blaetter && s.blaetter.I;
    return (I && Array.isArray(I.zeilen) ? I.zeilen.filter((z) => Array.isArray(z) && /^[MW]$/.test(z[0])).map((z) => z[1]) : []).join(" ; ");
}
// (rein) DIE ACHSEN DES GEGENSTANDS → { achsen: ["abstand" | "zeit" | "takt" | "blick"], gedaechtnis: bool } — dieselben Namen wie die Plätze
// der Bildkarte (ACHSEN[a].plaetze)
function achsenDesGegenstands(text) {
    // die Bedingung des Paars und eine Rate („je Stunde“, „pro Jahr“) sind keine Achse des Gegenstands
    const t = String(text || "").replace(/(gleiche[rnms]? )?pose und (welt-)?uhr|(je|pro) (stunde|jahr|tag|minute|nacht)/gi, " ");
    return { achsen: Object.keys(ACHSEN).filter((k) => ACHSEN[k].wort.test(t)), gedaechtnis: GEDAECHTNIS.wort.test(t) };
}
// (rein) DIE ACHSE EINES STREIFENS aus seinem Blatt (`<macher>-fahrt-….json` · `<macher>-reise-….json`, scripts/werkbank.cjs `fahrtBefehl`,
// `reiseBefehl`, die Fahrt der Studio-Reihe) → { achse | null, art: "fahrt" | "reise", name, spruenge, stumm, uhr, dBild, bed } | null
function streifenAchse(j, name = "") {
    if (!j || typeof j !== "object") return null;
    if (/-reise-/.test(name) || (Array.isArray(j.ort) && (j.erst || j.dBild !== undefined))) {
        const uhr = j.stunde != null && j.stunde !== "";
        return { achse: uhr || j.saison ? "zeit" : null, art: "reise", name: "reise", uhr, dBild: Number.isFinite(j.dBild) ? j.dBild : null, bed: `reise ${(j.ort || []).join(" ")}${uhr ? ` · Uhr ${j.stunde} h` : ""}${j.saison ? ` · ${j.saison}` : ""}` }; // prettier-ignore
    }
    const a = j.achse || {};
    const n = String(a.name || "");
    const ziel = String(a.ziel || n.replace(/^regler:/, ""));
    let achse = a.art === "abstand" || n === "abstand" ? "abstand" : a.art === "takt" || n === "takt" ? "takt" : null;
    if (!achse) achse = Object.keys(ACHSEN).find((k) => ACHSEN[k].strecke.test(ziel)) || null;
    const spruenge = Array.isArray(j.spruenge) ? j.spruenge.length : null;
    return { achse, art: "fahrt", name: n, spruenge, stumm: /STUMM/.test(String(j.zeile || "")), bed: `${j.wo || "?"} · ${n} ${a.von}→${a.bis} in ${a.n}` };
}
// (Platte) das Blatt neben dem Streifen lesen → `streifenAchse`
function streifenVon(pfad) {
    try {
        return streifenAchse(JSON.parse(fs.readFileSync(String(pfad).replace(MAPPE.endung, ".json"), "utf8")), path.basename(pfad));
    } catch {
        return null;
    }
}
// (rein) DAS URTEIL EINES STREIFENS im K: die Fahrt fließt (0 Sprung, nicht STUMM: die Achse erreicht das Bild), die Reise steht im ersten Bild
// wie gestanden (ΔBild ≤ Boden der Fahrt, scripts/lib/fahrt.cjs FAHRT.bodenBild) → { ok, text }
function streifenUrteil(st) {
    if (!st) return { ok: false, text: "ohne Blatt (.json neben dem Streifen)" };
    const boden = require("./fahrt.cjs").FAHRT.bodenBild;
    if (st.art === "reise") return st.dBild == null ? { ok: false, text: "ΔBild fehlt (ein Bild blieb an der Tür)" } : { ok: st.dBild <= boden, text: `ΔBild ${st.dBild} erst ↔ gestanden (Boden ${boden})` }; // prettier-ignore
    if (st.spruenge == null) return { ok: false, text: "ohne Zahl der Sprünge" };
    return { ok: st.spruenge === 0 && !st.stumm, text: st.stumm ? "STUMM — die Achse erreicht das Bild nicht" : `${st.spruenge} Sprung` };
}
// (rein) DIE ZEILEN DER SERIE einer Mappe: je Achse des Gegenstands „R Serie der Achse …“ (der Streifen dieser Achse liegt im Lauf) und
// „K Serie der Achse …“ (sein jüngstes Urteil), dazu bei einem Gedächtnis „K Sprung der Uhr“; nennt der Gegenstand keine Achse, steht EINE
// Zeile OHNE. `bilder` die der Mappe (mit `streifen`), `karte` die Bildkarte des Themas (`karteDerMappe`) oder null → [[soll, ist, ok, extra]]
function serieZeilen(text, bilder = [], karte = null, mutante = null) {
    const { achsen, gedaechtnis } = achsenDesGegenstands(text);
    const st = bilder.filter((b) => b.streifen).sort((a, b) => (b.ms || 0) - (a.ms || 0));
    const nenn = (b) => `${b.name} (${b.streifen.achse ? ACHSEN[b.streifen.achse].name : "Achse ohne Art"}${b.fahrt ? ` · ${b.fahrt}` : ""})`;
    const z = [];
    for (const a of achsen) {
        const A = ACHSEN[a];
        const eigen = st.filter((b) => mutante === "Achse blind" || b.streifen.achse === a); // Mutante: der Stand bis hier (jeder Streifen trägt)
        const fremd = st.filter((b) => b.streifen.achse !== a);
        const plaetze = karte ? karte.plaetze.filter((p) => A.plaetze.includes(p.platz)) : [];
        const extra = { achse: a, streifen: eigen.map((b) => b.pfad), karte: plaetze };
        const kn = `Bildkarte ${A.plaetze.map((p) => p.toUpperCase()).join(" · ")}`;
        z.push([`R Serie der Achse ${A.name} (${kn}): der Streifen dieser Achse im Lauf`, eigen.length ? eigen.map(nenn).join(" · ") : fremd.length ? `nur Streifen fremder Achse: ${fremd.map(nenn).join(" · ")}` : `kein Streifen — ${A.griff}`, eigen.length > 0, extra]); // prettier-ignore
        const u = eigen.length ? streifenUrteil(eigen[0].streifen) : null;
        z.push([`K Serie der Achse ${A.name}: der jüngste Streifen fließt (0 Sprung, nicht STUMM; Reise ΔBild ≤ Boden)`, u ? `${eigen[0].name}: ${u.text}${eigen[0].streifen.bed ? ` · ${eigen[0].streifen.bed}` : ""}` : "kommt mit dem Streifen der Achse", u ? u.ok : false]); // prettier-ignore
    }
    if (gedaechtnis) {
        const r = st.find((b) => b.streifen.art === "reise" && b.streifen.uhr);
        const u = r ? streifenUrteil(r.streifen) : null;
        z.push(["K Sprung der Uhr: ein Gedächtnis gilt erst, wenn das erste Bild nach dem Sprung steht wie gestanden", u ? `${r.name}: ${u.text}` : `keine Reise mit Uhr — ${GEDAECHTNIS.griff}`, u ? u.ok : false]); // prettier-ignore
    }
    if (!z.length) z.push(["R Serie: der Gegenstand nennt keine Achse (Zeit · Abstand · Bewegung · Blickrichtung) und kein Gedächtnis", "kein Streifen verlangt", "ohne"]); // prettier-ignore
    return z;
}
// (rein) DER GRIFF EINER ROTEN ZEILE DER SERIE (scripts/lib/schritt.cjs `lueckeMitGriff`): „… Serie der Achse ZEIT …“ → der Griff der Achse
function serieGriff(zeile) {
    const t = String(zeile || "");
    if (/Sprung der Uhr/.test(t)) return GEDAECHTNIS.griff;
    const a = Object.values(ACHSEN).find((A) => t.includes(`Achse ${A.name}`));
    return a ? `${a.griff}; im K derselbe Griff nach dem letzten Tausch (der Name ist die Bedingung)` : "ein Streifen belegt nur seine eigene Achse — die Achse aus dem Blatt des Streifens (`streifenAchse`)"; // prettier-ignore
}
// (rein, O(1) je Zeile) DER NERV DER ZELLE — SERIE-ACHSE: eine grüne Zeile „R Serie der Achse X“ trägt nur Streifen der Achse X (Schwelle 0:
// Tufte 2001, small multiples ändern EINE Variable — ein Streifen einer fremden Achse belegt die gefragte nie); `zeilen` die aus
// `serieZeilen`, `bilder` dieselben → "" (still) oder der Bruch beim Namen. `mappeSoll` fragt ihn auf den Zeilen, die es ohnehin rechnet
function serieHaelt(zeilen, bilder = []) {
    const achse = new Map(bilder.filter((b) => b.streifen).map((b) => [b.pfad, b.streifen.achse]));
    for (const [soll, , ok, x] of zeilen || []) {
        if (ok !== true || !x || !/^R Serie der Achse/.test(soll)) continue;
        const fremd = x.streifen.filter((p) => achse.get(p) !== x.achse);
        if (fremd.length) return `NERV SERIE-ACHSE: „${soll.split(" (")[0]}“ grün mit ${fremd.length} Streifen fremder Achse (${fremd.map((p) => `${path.basename(p)} ${achse.get(p) || "ohne Art"}`).join(", ")}; Schwelle 0) · Täter scripts/lib/mappe.cjs serieZeilen`; // prettier-ignore
    }
    return "";
}
// (Platte) DIE BILDKARTE DER MAPPE: das Thema aus dem Gegenstand (referenz.cjs BILDKARTE.themen), je Platz die belegten Fotos mit ihrem Pfad im
// Speicher des Geräts (null, wenn es dort nicht liegt) → { thema, plaetze: [{ platz, fotos: [{ name, pfad }] }] } | null
function karteDerMappe(root, text) {
    try {
        const R = require("./referenz.cjs");
        const th = Object.keys(R.BILDKARTE.themen).find((k) => R.BILDKARTE.themen[k].wort.test(String(text || "")));
        if (!th) return null;
        const k = R.bildkarte(root, th);
        const ort = R.speicherOrt();
        const foto = (x) => { const name = String(x).split(" (")[0]; const p = path.join(ort, name); return { name, pfad: fs.existsSync(p) ? p : null }; }; // prettier-ignore
        return { thema: th, plaetze: k.plaetze.map((p) => ({ platz: p.platz, fotos: p.belegt.slice(0, 2).map(foto) })) };
    } catch {
        return null;
    }
}

// DIE ART DES BRIEFS (rein; mappe2 8.12., Schöpfer: „war mappe wirklich fertig, schien noch rote felder zu haben“): jede Zeile der Mappe ist
// eine Funktion von Brief und Kopf, nie eine feste Farbe — `s.ort`/`s.werktisch` fehlen ganz, wenn an dieser Tür kein Brief liegt
// (scripts/lib/schritt.cjs `schrittBild`), "" heißt ein Brief ohne fünf Zeilen → "ohne" | "leer" | "ohneStudio" | "studio"
// (rein) die Zeile der Karte A gegen die Zahl der Bilder aus dem Brief (`karteBilder`, scripts/lib/schritt.cjs): 4 — genau vier; 0 — die
// Werkbank selbst, kein Bild oder vier echte
function karteZeile(A, soll) {
    const n = A ? (A.bilder || []).length : 0;
    const ist = A && (n ? `${n} Bilder · ${A.summe}` : `die Werkbank selbst trägt kein Weltbild · ${A.summe}`);
    return [`A Karte: ${soll ? "Referenz · vorher · nachher · Sicht" : "Noten und Lehre (die Werkbank selbst, kein Weltbild)"}`, ist, !!A && (n === 4 || (soll === 0 && n === 0))]; // prettier-ignore
}
function briefArt(s) {
    if (!s || (s.ort === undefined && s.werktisch === undefined)) return "ohne";
    if (/ohne Studio/i.test(String(s.werktisch || ""))) return "ohneStudio";
    return s.ort ? "studio" : "leer";
}
// (rein) SOLL AUS DEM BRIEF ↔ IST: je Forderung des Briefs (champion.md IPERKA, die Form der Karte) eine Zeile — fehlt sie, steht sie ROT;
// fordert der Brief sie nicht (ohne Studio: kein Studio-Bild, keine Fahrt), fällt sie; was erst der Kopf bringt (der Rumpf) oder ein
// fehlender Brief nicht sagen kann, steht OHNE (grau, zählt nicht). Band: GitHub Checks API (2025) — 8 Schlüsse eines Laufs, rot ist
// nur `failure` (mit `timed_out`, `action_required`); `neutral` und `skipped` sind eigene Zustände und halten keinen Merge.
// `kopf` der Rumpf der gelandeten Köpfe (`kopfRumpf`) oder null (noch kein Kopf)
function mappeSoll(s, bilder = [], kopf = null, glied = undefined, o = {}) {
    // (werkzeug2 A34) das Buch der Zeile steht im Heim des Baums (`brief` schreibt es), nie im Brief an der Tür — nur ein Rufer mit Baum liest es
    if (o.root && s && !s.buch) { const h = require("./welt-boot.cjs").heimLesen(o.root); if (h && h.buch) s = { ...s, buch: h.buch }; } // prettier-ignore
    const B = (s && s.blaetter) || {};
    // (platz1, A99b) DER STEMPEL E TRÄGT ORT, ZAHL, GLIED, Q UND GRIFF des Laufs (scripts/lib/schritt.cjs `stempelAus`): Ort und Zahl der Mappe
    // stehen aus ihm, nie mehr aus Zeile 5 eines Fünf-Zeilen-Briefs; I und P sind im Lauf mit Stempel keine Station (platz5 C479: Tor A hielt
    // mit 6 Lücken — Ort und Zahl, I, P, Werktisch, STÜTZE, REF — bei K 4 von 4). Mutante „Stempel blind“: der Stand bis hier
    const st = o.mutante !== "Stempel blind" && B.E && B.E.art === "stempel" ? B.E : null;
    const stQ = st ? (st.quelle || []).filter(Boolean).join(" | ") : "";
    if (st && s) s = { ...s, ort: `${st.ort} · ${(st.zahl || []).filter(Boolean).join(" ")}`.trim() };
    if (st && glied === undefined) glied = st.glied || "";
    else if (st && !glied) glied = st.glied || glied;
    const ref = o.ref !== undefined ? o.ref : refVon(o.root || path.resolve(__dirname, "../.."), B.I);
    const art = briefArt(s);
    // (werkzeug2 A45) die Zeile K urteilt mit DEM Rechner von `lande` (`landeUrteil` · `ganz`), nie mit einem eigenen Zähler der Marken
    const kU = B.K ? require("./schritt.cjs").landeUrteil({ ...s, blaetter: B }) : null;
    const kOhneU = kU && kU.offen ? kU.offen.filter((x) => / ohne Urteil \(/.test(x)).length : 0;
    const studio = bilder.find((b) => /studio|neben/i.test(b.name) && !/^(Fahrt|Reise)$/.test(b.rolle));
    // (platz7 9.12., Koordinator A18 Punkt 8) DIE SERIE GILT FÜR JEDEN GEGENSTAND AN DER WELT, nicht nur mit Studio: nennt ein Brief ohne
    // Studio einen Ort der Welt (Zeile 2 oder 5: eingefädelt, Tür, Spawn, Markt …), gilt die Serie wie im Studio — (platz3) und sie ist die
    // Serie DER ACHSE des Gegenstands (`serieZeilen`); der Streifen, dem der Rufer kein Blatt mitgab (`urteilVon`), liest es hier
    // (platz3, A18) ein Werktisch „die Werkbank selbst“ hat keinen Ort der Welt, auch wenn sein Ort von „der Mappe jedes Laufs an der Welt“ spricht
    const anWelt = art === "ohneStudio" && require("./schritt.cjs").briefAnWelt(s); // (platz7 A29) die EINE Regel des Briefs, scripts/lib/schritt.cjs
    // (werkzeug1 A80) ein Brief „ohne Welt“ verlangt kein Bild der Welt (sein Bild ist das Studio neben der Referenz); das Bild einer Welt
    // gilt nur am Ort des Werks (`bildAmWerk`) — Vorher, Paar und Motiv lesen denselben Ort
    const welt = { ohneWelt: art !== "ohne" && require("./schritt.cjs").briefOhneWelt(s), werkOrt: art === "ohne" ? null : ortDesWerks(s) };
    o = { ...o, ...welt };
    const mitStreifen = bilder.map((b) => (/^(Fahrt|Reise)$/.test(b.rolle) && b.streifen === undefined ? { ...b, streifen: streifenVon(b.pfad) } : b)); // prettier-ignore
    const serie = art === "studio" || art === "leer" || anWelt ? serieZeilen(gegenstandText(s), mitStreifen, o.karte || null, o.mutante) : [];
    const nerv = serieHaelt(serie, mitStreifen);
    if (nerv) serie.push(["NERV der Serie: ein Streifen belegt nur seine eigene Achse", nerv, false]);
    const F = (kopf && kopf.felder) || {};
    const ort = art === "ohne" ? "ohne Brief an dieser Tür" : art === "leer" ? "der Brief trägt keine fünf Zeilen" : String(s.ort || "").slice(0, 240);
    const z = [
        // (A133) DIE ERSTE ZEILE IST DAS MOTIV: ein Streifen mit fremdem Werk ist kein Bild — die Zeile „Studio-Bild neben Referenz“ fiel
        // (sie zählte jedes Bild: der Wolf-Streifen an A129 stand grün neben dem Frischling, 1 → 0)
        ...(art === "studio" || art === "leer" || o.werk ? [motivZeile(o.werk || null, o.motiv || null, studio)] : []),
        st ? ["Ort und Zahl (Stempel E)", ort, !!st.ort && !!(st.zahl || []).filter(Boolean).length] : ["Ort und Zahl (Zeile 5 des Briefs)", ort, art === "ohne" ? "ohne" : !!s.ort], // prettier-ignore
        // (platz5 A134) KEIN BLATT IST PFLICHT: ein fehlendes I · P · E steht „ohne“ (grau, kein Rot, kein Halt) — ein gelegtes wird gezeigt
        st && !B.I ? ["I Pflichtenheft mit Quelle (Jahr, Zahl)", `im Stempel E · Q ${stQ}`, "ohne"] : ["I Pflichtenheft mit Quelle (Jahr, Zahl)", B.I ? `${B.I.summe} · Q ${(B.I.quelle || []).join(" | ")}` : FREIWILLIG, B.I ? true : "ohne"], // prettier-ignore
        ["P Morphkasten mit Pfad", B.P ? B.P.summe : FREIWILLIG, B.P ? true : "ohne"],
        [st ? "E Stempel (Ort · Zahl · Bild · Glied · Q · Griff)" : "E Nutzwert Σ G × E", B.E ? B.E.summe : FREIWILLIG, B.E ? true : "ohne"], // prettier-ignore
        vorherZeile(art, anWelt, bilder, o),
        // grün nur bei n von n: eine Größe ohne Urteil (keine Zahl) steht so wenig im Soll wie eine rote (Beck 2002: ein Test, der ohne
        // Erfüllung grün steht, ist schlimmer als keiner)
        // (platz3) eine Zeile „ohne Sprosse | <Grund>“ misst nichts und steht nie „ohne Urteil“ (9.12.: platz3s K stand rot mit 6 von 6 Zahlen im Soll)
        ["K Soll-Ist, jede Zahl im Soll", B.K && `${B.K.summe} · ${kU ? `${kU.urteil}: ${kU.grund}` : "ohne Urteil"}${kOhneU ? ` · ${kOhneU} ohne Urteil` : ""}`, !!(kU && kU.ganz)], // prettier-ignore
        // DER WERKTISCH (netz1 8.12.; nah1 wählte im Morphkasten „Welt 4496“ als Tausch-Ort, der Brief nannte ein Studio — es stand grün):
        // Zeile 2 des Briefs ↔ die gewählte Lösung der Teilfunktion „Tausch-Ort · Werktisch · Ort“
        art === "ohne" ? ["Werktisch aus dem Brief ↔ Tausch-Ort im Morphkasten", "ohne Brief an dieser Tür", "ohne"] : st && !B.P ? ["Werktisch aus dem Brief ↔ Tausch-Ort im Morphkasten", `der Ort des Stempels: ${String(st.ort).slice(0, 120)}`, "ohne"] : werktischZeile(s, B.P), // prettier-ignore
        // DIE SERIE DER ACHSE (fahrt1 8.12.: ein Übergang zeigt sich als Serie über EINE Achse mit gezählten Sprüngen; platz3 A18: die Achse
        // des GEGENSTANDS, im R der Streifen, im K sein Urteil — `studio <name> reihe --fahrt …`, `fahrt …`, `reise …` legen ihn ab)
        ...serie,
        // (platz7 A29) die Zahl der Bilder ist eine Funktion des Briefs (`karteBilder`): die Werkbank selbst trägt kein Weltbild, ein Ort der Welt vier
        karteZeile(B.A, require("./schritt.cjs").karteBilder(art === "ohne" ? null : s)),
        // DIE KARTE DES KOPFS: LEHRE · GLIED · QUELLE · GRIFF stehen EINMAL, im Commit-Rumpf (`kopfRumpf`) — vor dem ersten Kopf OHNE
        kopf
            ? ["LEHRE · GLIED · QUELLE · GRIFF (Commit-Rumpf)", RUMPF.felder.map((k) => `${k.toUpperCase()} ${F[k] ? "✓" : "fehlt"}`).join(" · ") + ` · ${kopf.koepfe.map((h) => h.slice(0, 10)).join(" ")}`, RUMPF.felder.every((k) => F[k])] // prettier-ignore
            : ["LEHRE · GLIED · QUELLE · GRIFF (Commit-Rumpf)", "kommt mit dem Kopf — `LEHRE <macher>: …` · `GLIED …` · `Quelle: …` · `GRIFF …` im Rumpf", "ohne"], // prettier-ignore
        // (kette1) DAS GLIED UND SEINE STÜTZE: das Glied der Kette aus dem Rumpf (`GLIED <macher>: <Domäne>/<Glied>`), vor dem Kopf aus Zeile 1
        // des Briefs; die Stütze ist die gemessene Realität mit Zahl, Quelle und Jahr (Quelle im Rumpf, vor dem Kopf das Q des Pflichtenhefts)
        gliedZeile(F.glied, glied, !!kopf),
        stuetzeZeile(F.quelle || (B.I && (B.I.quelle || []).join(" | ")) || stQ || "", B.I && B.I.referenz),
        // (A18) die Referenz ist eine Zeile eines INDEX mit ihrem Foto, das Paar trägt gleiche Pose und Uhr — beide kappen GRÜN zur STUFE;
        // (A99b) im Lauf mit Stempel ohne I ist das Q des Stempels die Referenz, die STÜTZE prüft Jahr und Zahl
        st && !B.I ? ["REF: Zeile eines INDEX unter referenz/anker (Ordner/Datei · Lizenz · Maß) · PROFI mit Jahr", `Q des Stempels E: ${stQ.slice(0, 160)}`, "ohne"] : refZeileMappe(B.I, ref), // prettier-ignore
        // (platz3, A18a) die Zahl der REF ist ein Soll in K, wenn der Gegenstand draußen steht
        refZahlZeile(s, ref, o.mutante),
        // (platz3) das Paar ist eines der WELT (Pose und Welt-Uhr): ein Brief ohne Studio und ohne Ort der Welt (die Werkbank selbst) hat keins —
        // bis hier stand es dort rot und hielt mit HALT jeden Kopf der Werkbank
        (art === "ohneStudio" && !anWelt) || welt.ohneWelt ? ["Paar vorher ↔ nachher: gleiche Pose und Welt-Uhr (<bild>.abnahme.json)", welt.ohneWelt ? "ohne Welt — das Bild ist das Studio neben der Referenz" : "ohne Studio und ohne Ort der Welt — kein Paar der Welt", "ohne"] : paarZeile(B.A, o.abnahme, o.root, { werkOrt: welt.werkOrt }), // prettier-ignore
    ];
    const ab = B.A && Array.isArray(B.A.bilder) && B.A.bilder.length >= 3 ? o.abnahme || [1, 2].map((i) => abnahmeNeben(String(B.A.bilder[i]), o.root || BAUM_DES_MODULS)) : []; // prettier-ignore
    const werkNerv = welt.werkOrt && !welt.ohneWelt ? werkHaelt(ab, welt.werkOrt) : "";
    if (werkNerv) z.push(["NERV des Werk-Orts: das Ziel im Bild steht am Ort des Briefs", werkNerv, false]);
    return z.map(([soll, ist, st, extra]) => ({ soll, ist: ist ? String(ist) : "fehlt", ok: st === true, ...(st === "ohne" ? { ok: true, ohne: true } : {}), ...(extra ? { serie: extra } : {}) })); // prettier-ignore
}

// (rein, A133) DAS MOTIV EINES STREIFENS aus dem Text des Halters: die Wahl der Fußzeile („Wahl <art> <rezept> …“) und ob er ein
// fremdes Werk neben einen Entwurf stellte („FEHLER ENTWURF <g>“) → { wahl, fremd }
function motivDesStreifens(text) {
    const t = String(text || "");
    const w = /\bWahl (.+?)(?= Same | ·|\n|$)/.exec(t);
    const f = /FEHLER ENTWURF (\S+)/.exec(t);
    return { wahl: w ? w[1].trim() : null, fremd: f ? f[1] : null };
}
// (rein, A133) DIE ZEILE MOTIV: `werk` das Feld „Werk <g>“ der Zeile, `motiv` das des jüngsten Streifens, `studio` sein Bild → [Soll, Ist, ok];
// ohne Werk der Zeile zählt das Bild wie bisher, mit Werk nur ein Streifen, dessen Wahl entwurf_<g> trägt und kein FEHLER ENTWURF
function motivZeile(werk, motiv, studio) {
    const soll = "MOTIV: Werk der Zeile im Streifen ja/nein";
    if (!werk) return [soll, studio ? `${studio.name} · die Zeile nennt kein Werk` : null, !!studio];
    if (!motiv || !motiv.wahl) return [soll, `nein — Werk ${werk}, kein Streifen mit Wahl in diesem Lauf`, false];
    const ja = !motiv.fremd && new RegExp(`(^|[\\s_])${werk}\\b`).test(motiv.wahl);
    return [soll, `${ja ? "ja" : "nein"} — Werk ${werk} · Wahl ${motiv.wahl}${motiv.fremd ? ` · FEHLER ENTWURF ${motiv.fremd}` : ""}`, ja];
}
// (rein, kette1) DIE ZEILE GLIED: `rumpf` das Feld GLIED des Rumpfs, `brief` das Glied aus Zeile 1 des Briefs (undefined: kein Brief an dieser
// Tür, "": ein Brief ohne Glied — vor dem 9.12.), `mitKopf` ein Kopf ist gelandet → [Soll, Ist, ok]; ein Glied, das kein Glied der neun
// Ketten ist (scripts/lib/kette.cjs `gliedFinden`), steht ROT
function gliedZeile(rumpf, brief, mitKopf) {
    const soll = "GLIED der Kette (Zeile 1 des Briefs · Rumpf `GLIED <macher>: <Domäne>/<Glied>`)";
    const echt = (t) => !require("./kette.cjs").gliedFinden(String(t).split(/[\s·—,;(]/)[0]).fehler;
    if (mitKopf) return [soll, rumpf ? rumpf : "fehlt im Rumpf", !!rumpf && echt(rumpf)];
    if (brief === undefined) return [soll, "kommt mit dem Kopf (kein Brief an dieser Tür)", "ohne"];
    if (!brief) return [soll, "der Brief nennt kein Glied (Zeile 1 ohne „GLIED:“)", false];
    return [soll, `${brief} (aus dem Brief, der Rumpf trägt es mit dem Kopf)`, echt(brief) ? "ohne" : false];
}
// (rein, kette1) DIE ZEILE STÜTZE: das gemessene Bild der Realität ist die Stütze auf unterster Ebene — eine Quelle mit Jahr UND einer Zahl
// neben dem Jahr (Pharr et al. 2023, Lagarde & de Rousiers 2014: jede Zahl gemessen) → [Soll, Ist, ok]
const STUETZE_JAHR = /\b(1[89]\d\d|20\d\d)\b/;
function stuetzeZeile(quelle, referenz = "") {
    const q = String(quelle || "").trim();
    const ohneJahr = q.replace(STUETZE_JAHR, " ");
    const ok = STUETZE_JAHR.test(q) && /\d/.test(ohneJahr);
    const ist = q ? `${q.slice(0, 200)}${referenz ? ` · Bild ${String(referenz).slice(0, 80)}` : ""}${ok ? "" : STUETZE_JAHR.test(q) ? " — ohne Zahl neben dem Jahr" : " — ohne Jahr"}` : "";
    return ["STÜTZE: Messung oder Foto der Realität mit Zahl, Quelle, Jahr", ist, ok];
}
// (rein) Werktisch aus dem Brief ↔ gewählter Tausch-Ort im Morphkasten → [Soll, Ist, ok]: grün, wenn der Brief „ohne Studio: …“ sagt (die
// Werkbank selbst ist der Werktisch, ein Tausch-Ort im Kasten ist dann frei) oder die gewählte Lösung das Studio des Briefs (oder „Studio“) nennt
function werktischZeile(s, P) {
    const wt = String((s && s.werktisch) || "").replace(/\s+/g, " ").trim();
    // (platz6 A117) ein Brief OHNE Zeile 2 nennt keinen Werktisch — es gibt nichts zu vergleichen, der Kasten ist frei. Bis hier hielt die
    // Zeile jeden Kopf, dessen P keinen „Studio“-Pfad wählte, an HALT (A116, platz2 13.12.: fünf `lande` an „Brief ohne Zeile 2“)
    if (!wt) return ["Werktisch aus dem Brief ↔ Tausch-Ort im Morphkasten", "Brief ohne Zeile 2 — kein Werktisch zu vergleichen", "ohne"];
    const i = P ? (P.zeilen || []).findIndex((z) => /tausch-?ort|werktisch|\bort\b/i.test(String(z[0]))) : -1;
    const j = i >= 0 ? ((P.mark || []).find((m) => m[0] === i) || [])[1] : null;
    const gewaehlt = i >= 0 && j != null ? String(P.zeilen[i][j] || "") : "";
    const studio = (/worlds\/([\w-]+)/.exec(wt) || [])[1];
    const ohne = /ohne Studio/i.test(wt);
    // (platz3) nennt der Brief KEIN Studio (ein Kern in node: „gelaende-core.js … reine Funktion in node“), trägt die gewählte Lösung ein
    // Wort seiner Zeile 2 — bis hier verlangte die Zeile „studio“ und stand an jedem Kern-Brief rot (9.12.: f238953471, 2f6b60fff7 GRÜN mit ihr)
    const worte = (x) => new Set(String(x).toLowerCase().split(/[^a-zäöüß0-9]+/).filter((w) => w.length >= 4));
    const teilt = !studio && !!gewaehlt && [...worte(gewaehlt)].some((w) => worte(wt).has(w));
    const ok = ohne || teilt || (!!gewaehlt && (/studio/i.test(gewaehlt) || (!!studio && gewaehlt.includes(studio))));
    return [`Werktisch aus dem Brief (${wt.slice(0, 90) || "Brief ohne Zeile 2"}) ↔ Tausch-Ort im Morphkasten`, gewaehlt || (ohne ? "die Werkbank selbst (ohne Studio)" : P ? "kein Tausch-Ort im Morphkasten" : ""), ok]; // prettier-ignore
}

// DER RUMPF DES KOPFS (mappe2): die vier Zeilen der Reflexion stehen im Commit-Rumpf — `LEHRE <macher>: …`, `GLIED …: …`, `GRIFF …: …`
// (groß, so trifft kein Satz der Prosa) und `Quelle: …` / `Quelle und Band: …` / `QUELLE …: …`; je Feld die erste Zeile
const RUMPF = Object.freeze({ felder: ["lehre", "glied", "quelle", "griff"], zeile: /^\s*(LEHRE|GLIED|GRIFF|QUELLE|Quelle)(?=[\s/:(])([^:\n`]{0,40}):\s*(\S.*)$/, stundenVor: 1 }); // prettier-ignore
function rumpfFelder(text) {
    const o = {};
    for (const z of String(text || "").split("\n")) {
        const m = RUMPF.zeile.exec(z);
        const k = m && m[1].toLowerCase();
        if (k && !o[k]) o[k] = m[3].trim().slice(0, 240);
    }
    return o;
}
// (rein) die gelandeten Köpfe eines Zweigs: `hashes` seine Taten im Ref-Log (Commit, Amend, Ende eines Rebase — nie „Created from“, das ist
// der Kopf eines anderen; scripts/lib/brief.cjs `reflogTaten`), `linie` der Text von `git log --format=%x01%H%x02%B` über die Linie (und
// den Kopf) → { koepfe: [hash, neueste zuerst], felder } | null (kein Kopf gelandet). Je Feld gilt der jüngste Kopf, der es trägt (tuer1:
// LEHRE · GLIED · GRIFF im ersten Kopf, Quelle in beiden)
function kopfAus(hashes, linie, kopf = "") {
    const taten = new Set(hashes || []);
    const koepfe = [];
    const felder = {};
    for (const blk of String(linie || "").split("\x01").filter(Boolean)) {
        const [h, rumpf] = blk.split("\x02");
        const hash = (h || "").trim();
        if (!taten.has(hash) && !(kopf && hash.startsWith(kopf))) continue;
        koepfe.push(hash);
        for (const [k, v] of Object.entries(rumpfFelder(rumpf))) if (!felder[k]) felder[k] = v;
    }
    return koepfe.length ? { koepfe, felder } : null;
}
// DER RUMPF LESEN (zwei git-Rufe): Ref-Log des Zweigs <macher> im gemeinsamen Klon, die Linie seit seiner ersten Tat → `kopfAus`
function kopfRumpf(root, autor, kopf = "", seit = 0) {
    const g = (k) => { try { return require("child_process").execFileSync("git", ["-C", root, ...k], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], windowsHide: true, maxBuffer: 1 << 26 }); } catch { return ""; } }; // prettier-ignore
    const taten = require("./brief.cjs").reflogTaten(path.join(path.resolve(root, g(["rev-parse", "--git-common-dir"]).trim() || ".git"), "logs", "refs", "heads", autor)).filter((t) => !(t.ms < seit)); // prettier-ignore
    if (!taten.length && !kopf) return null;
    const ab = Math.min(...taten.map((t) => t.ms)) / 1000;
    const was = taten.length ? [`--since=@${Math.floor(ab - RUMPF.stundenVor * 3600)}`, ...(kopf ? [kopf] : []), "origin/welt"] : ["-1", kopf];
    return kopfAus(taten.map((t) => t.h), g(["log", "--no-merges", "--format=%x01%H%x02%B", ...was]), kopf);
}
// (rein) DAS SOLL-IST JE RUNDE: Größe · Soll · vorher · K1 · K2 · K3 (je Runde ihr „nachher“, grün im Soll, rot daneben) · Richtung der
// letzten Runde (tuer7, `richtungZeile`: „besser 72 %“ des Wegs zum Soll · „gleich“ · „schlechter“ rot — nur sie hält die Landung)
function rundenTabelle(K, runden) {
    const { sollErfuellt, richtungZeile } = require("./schritt.cjs");
    const R = runden && runden.length ? runden : [K];
    const kopf = `<tr><th>Größe</th><th>Soll</th><th>vorher</th>${R.map((_, i) => `<th>K${i + 1}</th>`).join("")}<th>Richtung</th></tr>`;
    // (platz1 A62) die Zeile hält ihren GANZEN Namen und ihre Stelle unter Gleichnamigen: drei Namen mit denselben ersten 40 Zeichen
    // (B14e) zeigten bis hier dreimal den Wert der ersten (`find` am Namen); Mutante „Name zuerst“ (der Stand bis hier)
    const nter = (zs, i) => zs.slice(0, i).filter((x) => x[0] === zs[i][0]).length;
    const kz = K.zeilen || [];
    const zeilen = kz.map((z, i) => {
        const n = mappeMutante === "Name zuerst" ? 0 : nter(kz, i);
        const je = R.map((r) => ((r.zeilen || []).filter((x) => x[0] === z[0])[n] || [])[3]);
        const ri = richtungZeile(z);
        const richtung = !ri ? "<td>—</td>" : `<td class="${ri.richtung === "schlechter" ? "rot" : ri.richtung === "besser" ? "gut" : ""}">${ri.richtung}${ri.imSoll ? "" : ` ${Math.floor(ri.weg * 100)} %`}</td>`; // prettier-ignore
        return `<tr><td>${esc(z[0])}</td><td>${esc(z[1])}</td><td>${esc(z[2])}</td>${je.map((v) => { const o = v == null ? null : sollErfuellt(z[1], v); return `<td class="${o === true ? "gut" : o === false ? "rot" : ""}">${esc(v == null ? "—" : v)}</td>`; }).join("")}${richtung}</tr>`; // prettier-ignore
    });
    return `<table>${kopf}${zeilen.join("")}</table>`;
}
// (rein, lauf1) DIE K-TAFEL ZURÜCK AUS DER MAPPE (`rundenTabelle`): die Seite → [[Größe, Soll, vorher, nachher]] (nachher = die letzte Runde)
// oder null (keine K-Tafel) — so urteilt `lande --selbsttest` am Bestand der Mappen mit derselben Funktion wie `lande` (`landeUrteil`)
const unEsc = (s) => String(s).replace(/<[^>]*>/g, "").replace(/&(lt|gt|quot|amp);/g, (_, x) => ({ lt: "<", gt: ">", quot: '"', amp: "&" })[x]); // prettier-ignore
function mappeK(html) {
    const m = /<h2>K · Soll-Ist[^]*?<table>([^]*?)<\/table>/.exec(String(html || ""));
    if (!m) return null;
    const zeilen = [...m[1].matchAll(/<tr>([^]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<td[^>]*>([^]*?)<\/td>/g)].map((c) => unEsc(c[1]).trim())).filter((z) => z.length >= 5); // prettier-ignore
    return zeilen.map((z) => [z[0], z[1], z[2], z[z.length - 2]]);
}
// (rein) ein Blatt als Tabelle: Kopf, Zeilen, grüne (`mark`) und rote (`rot`) Zellen — so, wie die Kachel es zeichnet
function blattTabelle(b) {
    const hat = (L, i, j) => (L || []).some((m) => m && m[0] === i && m[1] === j);
    const kopf = `<tr>${(b.kopf || []).map((k) => `<th>${esc(k)}</th>`).join("")}</tr>`;
    const zeilen = (b.zeilen || []).map((r, i) => `<tr>${r.map((c, j) => `<td class="${hat(b.rot, i, j) ? "rot" : hat(b.mark, i, j) ? "gut" : ""}">${esc(c)}</td>`).join("")}</tr>`).join(""); // prettier-ignore
    return `<table>${kopf}${zeilen}</table>`;
}

// (rein, platz3 A18) DIE SERIE NEBEN DER BILDKARTE: je verlangter Achse der Streifen über die ganze Breite, darunter Platz für Platz die
// Fotos der Bildkarte, die zu ihr gehören (ein leerer Platz steht rot beim Namen — `referenz karte <thema> --bestelle`)
function serieSektion(soll, rel) {
    const je = (soll || []).filter((z) => z.serie);
    if (!je.length) return "";
    const teil = (z) => {
        const x = z.serie;
        const st = x.streifen.map((p) => `<figure class="fahrt"><img src="${esc(rel(p))}"><figcaption>${esc(path.basename(p))}</figcaption></figure>`).join("") || `<p class="rot">kein Streifen der Achse ${esc(ACHSEN[x.achse].name)}</p>`; // prettier-ignore
        const pl = (x.karte || []).map((p) => (p.fotos.length ? p.fotos.map((f) => (f.pfad ? `<figure><img src="${esc(rel(f.pfad))}"><figcaption>Bildkarte ${esc(p.platz.toUpperCase())} · ${esc(f.name)}</figcaption></figure>` : `<figure><p class="ohne">Bildkarte ${esc(p.platz.toUpperCase())} · ${esc(f.name)} — nicht im Speicher (\`referenz hole\`)</p></figure>`)).join("") : `<figure><p class="rot">Bildkarte ${esc(p.platz.toUpperCase())} leer</p></figure>`)).join(""); // prettier-ignore
        return `<h2>Serie der Achse ${esc(ACHSEN[x.achse].name)} <small>${esc(z.ist)}</small></h2><div class="bilder">${st}${pl}</div>`;
    };
    return `<section>${je.map(teil).join("")}</section>`;
}
// (rein) DIE SEITE → HTML; die Bilder relativ zum Ordner der Mappe (sie liegt neben ihnen), sonst als file-Pfad
// (platz6, A22) `mappeSeiteEingebettet`: die Seite trägt jedes Bild in sich — sie zeichnet an der Heim-Tür eines fernen Machers, wo kein Pfad
// dieses Geräts gilt (`mappeLesen`: die Seite reist, das PNG kommt zurück). JEDES BILD EINMAL (A22a, gemessen an der Mappe von platz8:
// 7 Bilder aus 3 Dateien, 2 405 884 Zeichen in 51 Stücken über den Raum): das Bild trägt `data:,b<n>`, die Daten stehen je Datei EINMAL
// in einem Skript am Ende, das sie vor dem Laden setzt
function mappeSeiteEingebettet(autor, s, mit) {
    const eins = new Map();
    // (platz5 A41) ein Bild, das nicht steht, ist eine rote Zeile mit seinem Pfad, nie ein ENOENT, das die ganze Mappe nimmt (B15: 2 Abstürze)
    const steht = mit.steht || ((p) => fs.existsSync(p));
    const bilder = (mit.bilder || []).map((b) => (b.fehlt || steht(b.pfad) ? b : { ...b, fehlt: [b.pfad] }));
    const html = mappeHtml(autor, s, { ...mit, bilder, relVon: (p) => `data:,b${eins.has(p) ? eins.get(p) : eins.set(p, eins.size).size - 1}` }); // prettier-ignore
    const daten = [...eins.keys()].map((p) => (steht(p) ? `data:image/${/\.png$/i.test(p) ? "png" : "jpeg"};base64,${fs.readFileSync(p).toString("base64")}` : "")); // prettier-ignore
    return html.replace("</body>", `<script>const B=${JSON.stringify(daten)};for(const i of document.images){const m=/^data:,b(\\d+)$/.exec(i.getAttribute("src")||"");if(m&&B[m[1]])i.src=B[m[1]];}</script>\n</body>`); // prettier-ignore
}
function mappeHtml(autor, s, { bilder = [], rumpf = null, soll = mappeSoll(s, bilder, rumpf), ordner = "", geraet = "", jetzt = Date.now(), kopf = "", relVon = null, urteil = undefined } = {}) {
    const B = (s && s.blaetter) || {};
    const relPfad = (p) => { const r = path.relative(ordner || ".", p); return (r.startsWith("..") || path.isAbsolute(r) ? "file:///" + path.resolve(p) : r).replace(/\\/g, "/"); }; // prettier-ignore
    const rel = relVon || relPfad;
    // (platz5 A41) ein Bild mit `fehlt` steht rot beim Namen und mit jedem gesuchten Ort — nie ein leerer Rahmen, nie ein Absturz
    const bild = (b) => (b.fehlt ? `<p class="rot">fehlt: ${esc(b.name)} — gesucht: ${esc(b.fehlt.join(" · "))}</p>` : `<img src="${esc(rel(b.pfad))}">`); // prettier-ignore
    const zeit = new Date(jetzt).toTimeString().slice(0, 5);
    const name = { I: "Pflichtenheft", P: "Morphkasten", E: "Nutzwert", K: "Soll-Ist", A: "Karte" };
    const blatt = (b) => {
        const x = B[b];
        if (!x) return `<section><h2>${b} · ${name[b]}</h2><p class="ohne">${FREIWILLIG}</p></section>`; // (platz5 A134) kein Blatt ist Pflicht
        const unter = b === "I" && x.quelle ? `<p>Quelle: ${esc(x.quelle.join(" | "))}${x.referenz ? ` · Referenz ${esc(x.referenz)}` : ""}</p>` : "";
        const runden = b === "K" ? (s && s.kRunden) || [] : [];
        const sum = b === "K" && runden.length ? `Runde ${runden.length} · ${x.summe || ""}` : x.summe || "";
        // (A14) das E ganz: je Kriterium der Basis und jedes eigene mit Anteil, Kurve, X und E je Entwurf — die Kachel trägt nur die Zeile „Basis 60 %“
        const voll = b === "E" && Array.isArray(x.voll) ? `<table><tr>${["Kriterium", "G %", "Kurve", ...(x.kopf || []).slice(2).flatMap((v) => [`X ${v}`, `E ${v}`])].map((k) => `<th>${esc(k)}</th>`).join("")}</tr>${x.voll.map((z) => `<tr>${[z[0], z[1], z[2], ...z[3].flatMap((v, j) => [v, z[4][j]])].map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>` : ""; // prettier-ignore
        return `<section><h2>${b} · ${name[b]} <small>${esc(sum)}</small></h2>${b === "K" ? rundenTabelle(x, runden) : blattTabelle(x)}${voll}${unter}</section>`; // prettier-ignore
    };
    const fehl = soll.filter((z) => !z.ok).length;
    const ohne = soll.filter((z) => z.ohne).length;
    // die Karte des Kopfs: die vier Zeilen aus dem Commit-Rumpf, mit dem Kopf, der sie trägt
    const F = (rumpf && rumpf.felder) || {};
    const karteKopf = rumpf ? `<section><h2>Kopf · der Rumpf <small>${esc(rumpf.koepfe.map((h) => h.slice(0, 10)).join(" · "))}</small></h2><table>${RUMPF.felder.map((k) => `<tr><th>${k.toUpperCase()}</th><td class="${F[k] ? "" : "ohne"}">${esc(F[k] || "frei, hält nie · fehlt im Rumpf")}</td></tr>`).join("")}</table></section>` : ""; // prettier-ignore
    return `<!doctype html><html><head><meta charset="utf-8"><title>Mappe ${esc(autor)}</title><style>
body{font:13px/1.35 system-ui,Segoe UI,sans-serif;margin:16px;background:#14161a;color:#e8e8e8;width:1240px}
h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:14px 0 4px}small{color:#9aa;font-weight:normal}
table{border-collapse:collapse;margin:2px 0}th,td{border:1px solid #3a3f47;padding:3px 7px;text-align:left;vertical-align:top;max-width:420px}
th{background:#252a31}.gut{background:#1f4d2c}.rot{background:#6b1f22;color:#fff}.ohne{background:#2a2e35;color:#9aa}p.rot{padding:3px 7px;display:inline-block}
.bilder{display:flex;flex-wrap:wrap;gap:8px}.bilder figure{margin:0;width:${MAPPE.bildPx}px}.bilder img{width:${MAPPE.bildPx}px;border:1px solid #3a3f47}.bilder figure.fahrt,.bilder figure.fahrt img{width:1236px}.paar{display:flex;gap:8px}.paar figure{margin:0;width:614px}.paar img{width:614px;border:1px solid #3a3f47}
figcaption{color:#aab;font-size:12px}.kopf{color:#aab}
</style></head><body>
<h1>Mappe ${esc(autor)} · ${esc((s && s.buchstabe) || "?")} (${esc((s && s.verlauf) || "")})</h1>
<div class="kopf">${esc(geraet)} · ${zeit}${kopf ? ` · Kopf ${esc(kopf)}` : ""} · ${esc((s && s.zeile) || "")}</div>
${urteil !== undefined ? `<section><h2>URTEIL <small>derselbe Rechner wie \`lande\` (mappeUrteil)</small></h2><p class="${urteil && urteil.urteil === "GRÜN" ? "gut" : "rot"}">${esc(urteilText(urteil))}</p></section>` : ""}
<section><h2>Soll aus dem Brief ↔ Ist <small>${soll.length - fehl - ohne} von ${soll.length - ohne}${fehl ? ` · ${fehl} ROT` : ""}${ohne ? ` · ${ohne} ohne` : ""}</small></h2>
<table><tr><th>Soll aus dem Brief</th><th>Ist</th></tr>${soll.map((z) => `<tr><td>${esc(z.soll)}</td><td class="${z.ohne ? "ohne" : z.ok ? "gut" : "rot"}">${esc(z.ist)}</td></tr>`).join("")}</table></section>
${["I", "P", "E", "K", "A"].map(blatt).join("\n")}
${karteKopf}
${bilder[0] && bilder[0].rolle === MAPPE.refRolle ? `<section><h2>Referenz (INDEX) ↔ ${esc(bilder[1] ? bilder[1].rolle || "das neueste eigene Bild" : "kein Bild")} <small>nebeneinander, ISO 3664</small></h2><div class="paar">${bilder.slice(0, 2).map((b) => `<figure>${bild(b)}<figcaption>${esc(`${b.rolle ? `${b.rolle} · ` : ""}${b.name}`)}</figcaption></figure>`).join("")}</div></section>` : ""}
${serieSektion(soll, rel)}
<section><h2>Bilder <small>${bilder.length}</small></h2><div class="bilder">${bilder.map((b) => `<figure${/^(Fahrt|Reise)$/.test(b.rolle) ? ' class="fahrt"' : ""}>${bild(b)}<figcaption>${esc(b.rolle ? `${b.rolle} · ${b.name}` : b.name)}${b.fahrt ? ` · ${esc(b.fahrt)}` : ""}</figcaption></figure>`).join("") || '<p class="rot">kein Bild</p>'}</div></section>
</body></html>`;
}

// DAS URTEIL AN EINER STELLE (werkzeug2 A45; Juergens et al. 2009 „Do code clones matter?“: 107 Fehler in ≈ 1 800 Klon-Gruppen, jede
// zweite unbeabsichtigte Inkonsistenz zwischen Klonen ein Fehler — Mappe und `lande` rechneten das Urteil an zwei Stellen, die Mappe
// trug keines). Cooper 1990: am Tor genau EIN Urteil. (liest Bilder, Heim, Brief-Buch) `s` der Stand des Machers, o = { akt (der Stand der
// Tür, sonst `s`), tuer, rotZuerst, briefUm (sonst `laufSeit`), sollZeile (sonst `landeSoll`) } → das Urteil von `urteilDerTuer` | null
// (platz3, A62; FUND f585098556) DIE DATEIEN DES LAUFS (zwei git-Rufe): der Kopf gegen die Linie (`origin/welt...HEAD`) und der Baum gegen
// den Kopf — der Leser ist `landeUrteil` (schritt.cjs `kopfOhneWelt`); liest git nicht, null (das Urteil verlangt dann den Tausch wie bisher)
function kopfDateien(root) {
    const g = (k) => { try { return require("child_process").execFileSync("git", ["--no-optional-locks", "-C", root, ...k], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], windowsHide: true }); } catch { return null; } }; // prettier-ignore
    const a = g(["diff", "--name-only", "origin/welt...HEAD"]);
    const b = g(["diff", "--name-only", "HEAD"]);
    if (a == null || b == null) return null;
    const d = [...new Set(`${a}\n${b}`.split("\n").map((x) => x.trim()).filter(Boolean))];
    // (platz5 A102) trägt der Kopf eine Datei unter worlds/, hängen die Bücher des Baums (stamm/, die Seite) an — Linie und Kopf in einem
    // Blick; `kopfOhneWelt` fragt mit `weltLiest`, ob eines sie lädt
    if (d.some((x) => /^worlds\//.test(x))) d.buecher = baumBuecher(root);
    return d;
}
// (liest den Baum) die Bücher der Welt eines Baums: { pfad: text } aus stamm/ (.js, .mjs) und der Seite — die Leser sind `kopfOhneWelt`
// (schritt.cjs) und die Wand des Bilds (werkbank-lande-abnahme.cjs `landungFehlt`), beide fragen `weltLiest` (A120)
function baumBuecher(root) {
    const buecher = {};
    const geh = (r) => { for (const e of fs.readdirSync(path.join(root, r), { withFileTypes: true })) { const x = `${r}/${e.name}`; if (e.isDirectory()) geh(x); else if (/\.m?js$/.test(e.name)) buecher[x] = fs.readFileSync(path.join(root, x), "utf8"); } }; // prettier-ignore
    if (fs.existsSync(path.join(root, "stamm"))) geh("stamm");
    // die Seite liest der Zug aus dem Kopf wie werkbank-tausch-aus.cjs (A103), nie den Quelltext der Platte
    const html = require("./git-frage.cjs").gitFrageSync(root).inhalt("HEAD:index.html");
    if (html) buecher["index.html"] = html.toString("utf8");
    // (A120) die Module unter worlds/ holt `weltLiest` nur, wenn ein Buch sie nennt (der Bruder des Bauers)
    Object.defineProperty(buecher, "lies", { value: (d) => { try { return fs.readFileSync(path.join(root, d), "utf8"); } catch { return null; } } }); // prettier-ignore
    return buecher;
}
let mappeMutante = null; // „Mappe ohne Urteil“: die Seite trägt das Urteil nicht — der Selbsttest muss es sehen
// (liest artifacts/werkbank) das Motiv des jüngsten Streifens dieses Laufs (studio-<tür>.motiv.json, A133) — EIN Leser für Mappe und Urteil
function motivDesLaufs(root, seit) {
    const d = path.join(root, "artifacts/werkbank");
    const m = fs.existsSync(d) ? fs.readdirSync(d).filter((n) => /^studio-\d+\.motiv\.json$/.test(n)).map((n) => ({ p: path.join(d, n), ms: fs.statSync(path.join(d, n)).mtimeMs })).filter((x) => !(x.ms < seit)).sort((a, b) => b.ms - a.ms)[0] : null; // prettier-ignore
    return m ? JSON.parse(fs.readFileSync(m.p, "utf8")) : null;
}
// (rein, platz5 A134) HÄLT EINE ZEILE DER MAPPE DIE LANDUNG? Kein Blatt (BLATT_ZEILE); das MOTIV nur, wo die Zeile der Schlange ein Werk
// trägt — ohne Werk verlangte es ein Studio-Bild (platz6 A16b 14.12. 10:17: HALT „Blatt Motiv im Streifen fehlt“ an einer Zeile des
// Dirigenten, 110 Rufe ohne Landung). Mutante „Motiv ohne Werk hält“: der Stand bis hier
const BLATT_ZEILE = /^(A Karte|LEHRE|K Soll-Ist|R Fahrt|Ort und Zahl|I Pflichtenheft|P Morphkasten|E Stempel|E Nutzwert|Werktisch|GLIED|STÜTZE|REF|Soll aus der Referenz)/; // prettier-ignore
function zeileHaelt(z, werk, mutante = mappeMutante) {
    if (mutante === "Blatt hält") return !/^(A Karte|LEHRE|K Soll-Ist|R Fahrt)/.test(z.soll);
    if (BLATT_ZEILE.test(z.soll)) return false;
    return !(/^MOTIV/.test(z.soll) && !werk && mutante !== "Motiv ohne Werk hält");
}
// (rein, platz7 A150) DIE MAPPE ZEIGT ROT, WAS DIE LANDUNG HÄLT: eine offene Zeile, die nie hält (`zeileHaelt` — Blatt, LEHRE, GLIED, STÜTZE,
// REF), steht grau „frei“ — bis hier trug die Mappe 6 ROT von 8, und die Landung (A134: Bild-Paar und Zahl) hielt an keiner davon
const sollFrei = (soll, werk) => soll.map((z) => (!z.ok && !z.ohne && !zeileHaelt(z, werk) ? { ...z, ok: true, ohne: true, ist: `frei, hält nie · ${z.ist}` } : z)); // prettier-ignore
// (platz7 A134) DIE ZÄHLER DES JOURNALS ZUR ZEILE DES BETREFFS (schritt.cjs `journalInK` liest sie): die Läufe ab dem jüngsten Kopf
// derselben Zeile auf origin/welt gegen die davor (haushalt.cjs `journalNach`, auch der eigene Lauf) — ohne „SCHLANGE <Zeile>“ oder
// ohne Kopf der Zeile keine Zeile (das Urteil liest dann nur Betreff und Blatt)
function journalDerZeile(root, betreff, autor = "") {
    const z = /\bSCHLANGE\s+([A-Z]\d+[a-z]?)\b/.exec(String(betreff || ""));
    if (!z) return [];
    const r = require("child_process").spawnSync("git", ["log", "-20", "--format=%ct", "-E", `--grep=SCHLANGE ${z[1]}( |$)`, "origin/welt"], { cwd: root, encoding: "utf8" }); // prettier-ignore
    const HL = require("./haushalt.cjs");
    const J = HL.journaleJuengste(40, undefined, { schmal: true });
    // der Kopf vor dem Beginn des eigenen Laufs (`kopfDesLaufs`): die zweite Landung desselben Laufs misst gegen denselben Kopf wie die erste
    const kopfMs = HL.kopfDesLaufs(J, String(r.stdout || "").split(/\s+/).filter(Boolean).map((x) => Number(x) * 1000), autor);
    if (!(kopfMs > 0)) return [];
    return HL.journalNach(J, kopfMs, autor || "").zeilen;
}
function mappeUrteil(root, autor, s, o = {}) {
    const S = require("./schritt.cjs");
    const akt0 = o.akt || { schritte: s ? { [autor]: s } : {} };
    const u = { rotZuerst: o.rotZuerst || null, briefUm: o.briefUm != null ? o.briefUm : laufSeit(autor, s), sollZeile: o.sollZeile, betreff: o.betreff || null }; // prettier-ignore
    // (platz5 A134) ohne Stand an der Tür beginnt der Brief den Lauf (`standAusBrief`) — Mappe, Paar und Motiv lesen ihn wie jeden
    const akt = S.standAusBrief(akt0, autor, u.briefUm);
    if (!s && akt !== akt0) s = akt.schritte[autor];
    if (u.sollZeile === undefined)
        try {
            u.sollZeile = require("./brief.cjs").landeSoll(root, autor);
        } catch (e) {
            console.log(`URTEIL · SOLL DER ZEILE: liest sich nicht (${String((e && e.message) || e).slice(0, 120)}) — das Urteil prüft nur dein Pflichtenheft`);
        }
    u.kopfDateien = o.kopfDateien !== undefined ? o.kopfDateien : kopfDateien(root); // (platz3 A62) ohne Buch der Welt kein Tausch zu messen
    u.journalK = o.journalK !== undefined ? o.journalK : journalDerZeile(root, u.betreff, autor);
    if (!s || s.vererbtAn || u.rotZuerst) return S.urteilDerTuer(akt, autor, o.tuer, [], null, u); // (schloss1, `vererbtVon`) wessen Klasse ein Erbe trägt, geht nach A
    let rot = [];
    try {
        const ord = mappeOrdner(root);
        // (platz3) die Bilder des LAUFS (`laufSeit`): ein Studio-Bild des vorigen Lebens desselben Namens deckt nichts
        const seit = laufSeit(autor, s);
        const dateien = fs.existsSync(ord) ? fs.readdirSync(ord).filter((n) => n.startsWith(`${autor}-`)).map((n) => ({ pfad: path.join(ord, n), ms: fs.statSync(path.join(ord, n)).mtimeMs })).filter((d) => !(d.ms < seit)) : []; // prettier-ignore
        // „R Fahrt“ und K stehen in der Mappe, halten aber nie (K urteilt `landeUrteil` selbst); das Studio-Bild nicht, wenn der Brief „ohne Studio“ sagt (reise1 8.12.)
        const ohneStudio = /ohne Studio/i.test(String(s.werktisch || ""));
        // (platz1 A134) DIE LANDUNG URTEILT AUS BILD UND ZAHL: ohne Karte A trägt der Lauf sein Paar aus den Griffen (`paarDesLaufs`); kein
        // Blatt hält mehr (Ort und Zahl, I, P, E, Werktisch, GLIED, STÜTZE, REF, Soll aus der Referenz stehen in der Mappe, rot nie) — rot
        // bleibt, was das Bild zeigt: MOTIV, Vorher, Paar, Serie, Nerv. Mutante „Blatt hält“: der Stand bis hier
        const A = s.blaetter && s.blaetter.A;
        const pl = A && Array.isArray(A.bilder) && A.bilder.length >= 3 ? null : paarDesLaufs(root, seit, { werkOrt: ortDesWerks(s) });
        if (pl) s = { ...s, blaetter: { ...s.blaetter, A: { ...(A || {}), bilder: pl.bilder, ausLauf: true } } };
        // (platz5 A134) Werk der Zeile und Motiv des Streifens wie in der Mappe (`mappeSchreiben`) — bis hier rechnete das Urteil die Zeile MOTIV
        // ohne beide, sie stand an jeder Zeile mit Ort „fehlt“
        const werk = require("./brief.cjs").werkDerZeile(root, autor);
        const haelt = (z) => zeileHaelt(z, werk);
        // ein Paar, das „mit A“ käme, kommt jetzt aus den Griffen — ohne Bild-Paar des Laufs ist die Zeile rot (der Leser: `landeUrteil` Welt-Paar)
        const ohnePaar = (z) => /^Paar vorher/.test(z.soll) && /^kommt mit A/.test(z.ist) ? { ...z, ok: false, ohne: false, ist: "kein Bild-Paar gleicher Pose und Uhr seit Beginn des Laufs — `bild <px py pz lx ly lz>` vor und nach dem `tausch`" } : z; // prettier-ignore
        rot = mappeSoll(s, mappeBilder(s, dateien, null, root, { seit }), null, undefined, { root, seit, werk, motiv: werk ? motivDesLaufs(root, seit) : null }).map(ohnePaar).filter((z) => !z.ok && haelt(z) && !(ohneStudio && /^Studio-Bild/.test(z.soll))).map(lueckeMitIst); // prettier-ignore — (A33) die Lücke trägt ihr IST
    } catch (e) {
        rot = [`fehlt: die Mappe liest sich nicht (${String((e && e.message) || e).slice(0, 120)}) — \`mappe\` nennt den Grund`]; // (platz3) nie still leer
    }
    // (platz6, A21a) GRÜN schließt nur, was das Bild der Welt zeigt: der Grund gegen das Motiv der Karte A
    // (werkzeug1 A80) ein Brief „ohne Welt“ hat kein Motiv der Welt; mit Welt gilt das Bild nur am Ort des Werks (`bildAmWerk`)
    u.motiv = require("./schritt.cjs").briefOhneWelt(s) ? "" : motivDerWelt(s.blaetter && s.blaetter.A, undefined, root, { werkOrt: ortDesWerks(s) }); // prettier-ignore
    // (werkzeug2 A45b) ein Blindpaar gegen ein Foto im Soll der Zeile: das Welt-Paar trägt seinen Gegenstand als Zahl, sonst höchstens STUFE
    const wp = weltPaarGegenstand(s.blaetter && s.blaetter.A, u.sollZeile, root);
    if (wp) (u.weltPaar = wp.grund), (u.weltPaarZeile = `${wp.soll} ${wp.ist == null ? "ungemessen" : `${wp.ist} %`} (Soll > 0)`);
    return S.urteilDerTuer(akt, autor, o.tuer, rot, null, u);
}
const urteilText = (u) => (u ? `${u.urteil} · ${u.grund || ""}${u.fehlt && u.fehlt.length ? ` · fehlt: ${u.fehlt.join(" · ")}` : ""}${u.offen && u.offen.length ? ` · offen: ${u.offen.join(" · ")}` : ""}` : "kein Urteil (das Erbe trägt die Klasse)"); // prettier-ignore

// DIE MAPPE SCHREIBEN: Ordner, Bilder des Machers, Seite → { html, png, soll, fehl, urteil } (das PNG zeichnet die Tür, `/mappe`)
function mappeSchreiben(root, autor, s, o = {}) {
    const jetzt = o.jetzt || Date.now();
    const ordner = o.ordner || mappeOrdner(root, jetzt);
    fs.mkdirSync(ordner, { recursive: true });
    // (platz6) DIE MAPPE IST DIE DES LAUFS (Schlange A13 (1); 9.12.: platz1 trug in der B9-Mappe die Tafeln von 66d7bb55, dem Kopf seines
    // vorigen Lebens an B11 — der Name eines Platzes lebt viele Läufe): Bilder und Köpfe zählen erst ab dem Beginn des Laufs (`laufSeit`)
    const seit = o.seit !== undefined ? o.seit : laufSeit(autor, s);
    const dateien = fs.readdirSync(ordner).filter((n) => n.startsWith(`${autor}-`)).map((n) => { const p = path.join(ordner, n); return { pfad: p, ms: fs.statSync(p).mtimeMs, ...(MAPPE.fahrt.test(n) && MAPPE.endung.test(n) ? { fahrt: fahrtBlatt(p), streifen: streifenVon(p) } : {}) }; }).filter((d) => !(d.ms < seit)); // prettier-ignore
    const ref = o.ref !== undefined ? o.ref : refVon(root, s && s.blaetter && s.blaetter.I);
    // (platz5, A51) das Zielbild der Zeile aus artifacts/entwurf/INDEX.txt des Haupt-Klons (brief.cjs entwurfDerZeile); WB hier im eigenen
    // Bereich (werkzeug2, Fund 3861ea3941: WB stand nur in einer anderen Funktion, mappe und lande warfen bei jeder Kennung A/B/C im Brief)
    const entwurf = (() => { const B = require("./brief.cjs"), WB = require("./welt-boot.cjs"); const f = B.briefFuenf(autor); const ids = f && f.gesetz ? String(f.gesetz).match(/\b[ABC]\d+[a-z]?\b/g) || [] : []; const e = ids.length ? B.entwurfDerZeile(root, ids) : null; return e && fs.existsSync(e.bild) ? e.bild : null; })(); // prettier-ignore
    const bilder = mappeBilder(s, dateien, ref.foto, root, { seit, entwurf, ...(ref.zeile && !ref.foto ? { refFehlt: { name: ref.zeile.datei, gesucht: ref.gesucht || [] } } : {}) }); // prettier-ignore
    // der Kopf: der von `lande`, sonst der, den die Tür als gelandet nennt (`gelandet: <hash>` in der Zeile des Stands) — ein Macher, dessen
    // Zweig an diesem Gerät anders heißt (schnee3 im Baum diaet), steht so nie „kommt mit dem Kopf“, wenn er längst gelandet ist
    const kopfH = o.kopf || (/gelandet: ([0-9a-f]{7,40})\b/.exec(String((s && s.zeile) || "")) || [])[1] || "";
    const rumpf = o.rumpf !== undefined ? o.rumpf : kopfRumpf(root, autor, kopfH, seit);
    // (A133) das Werk der Zeile (Feld „Werk <g>“ im Brief) und das Motiv des jüngsten Streifens dieses Laufs (studio-<tür>.motiv.json)
    const werk = require("./brief.cjs").werkDerZeile(root, autor); // (platz5 A134) aus der Zeile des Laufs, nie still null
    const motiv = motivDesLaufs(root, seit);
    const soll = sollFrei(mappeSoll(s, bilder, rumpf, o.glied !== undefined ? o.glied : gliedDesBriefs(autor), { werk, motiv, ref, root, seit, karte: o.karte !== undefined ? o.karte : karteDerMappe(root, gegenstandText(s)) }), werk); // prettier-ignore
    const html = path.join(ordner, `${autor}-mappe.html`);
    // (werkzeug2 A45) das Urteil der Mappe ist das von `lande` — derselbe Rechner (`mappeUrteil`), oben auf der Seite
    // (platz7 A150) mit dem Betreff des Kopfs: ohne ihn hielt die Mappe jedes gelandeten Laufs „dein Betreff nennt keine Zahl“, auch wo er sie trug
    const betreff = o.betreff || (kopfH ? (() => { try { return require("child_process").execFileSync("git", ["-C", root, "log", "-1", "--format=%s", kopfH], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], windowsHide: true }).trim(); } catch { return null; } })() : null); // prettier-ignore
    const urteil = mappeMutante === "Mappe ohne Urteil" ? undefined : o.urteil !== undefined ? o.urteil : mappeUrteil(root, autor, s, { sollZeile: o.sollZeile, betreff }); // prettier-ignore
    const seiteMit = { bilder, rumpf, soll, ordner, geraet: o.geraet || require("os").hostname(), jetzt, kopf: o.kopf || "", urteil };
    fs.writeFileSync(html, mappeHtml(autor, s, seiteMit));
    // `seite()`: dieselbe Seite mit eingebetteten Bildern — erst gerechnet, wenn sie reist
    return { html, png: path.join(ordner, `${autor}-mappe.png`), soll, fehl: soll.filter((z) => !z.ok).length, urteil, bilder: bilder.length, bildPfade: bilder.map((b) => b.pfad), seite: () => mappeSeiteEingebettet(autor, s, seiteMit) }; // prettier-ignore
}
// (rein bis auf das Brief-Buch) DER BEGINN DES LAUFS: der jüngere von Brief (das Brief-Buch des Geräts) und Aufgabe (`s.aufgabe`, das I
// nach einem A) — ein Platz ohne A hält seine alte Aufgabe, sein neuer Brief beginnt den Lauf; ohne beide 0
function laufSeit(autor, s, briefe = null) {
    let b = briefe;
    if (!b)
        try {
            b = JSON.parse(fs.readFileSync(require("./wort.cjs").BRIEFE_ORT, "utf8"));
        } catch {
            b = {};
        }
    // (platz3) das Bild der Tür (`/akt`) trägt `aufgabeUm` — bis hier las der Beginn dort nur den Brief
    return Math.max(Number(b && b[autor] && b[autor].um) || 0, Number(s && (s.aufgabe != null ? s.aufgabe : s.aufgabeUm)) || 0);
}
// (rein, platz6) DAS PFLICHTENHEFT ZURÜCK AUS DER MAPPE (`blattTabelle` unter „I · Pflichtenheft“) → [[M|W, Anforderung, Soll]] | null —
// das Urteil am Bestand prüft so jede Forderung gegen die K-Tafel (scripts/lib/schritt.cjs `forderungOhneK`)
function mappeI(html) {
    const m = /<h2>I · Pflichtenheft[^]*?<table>([^]*?)<\/table>/.exec(String(html || ""));
    if (!m) return null;
    return [...m[1].matchAll(/<tr>([^]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<td[^>]*>([^]*?)<\/td>/g)].map((c) => unEsc(c[1]).trim())).filter((z) => z.length >= 3 && /^[MW]$/.test(z[0])); // prettier-ignore
}
// (kette1) das Glied aus Zeile 1 des Briefs des Machers (der Ort der Briefe, scripts/lib/wort.cjs `BRIEFE_ORT`) → Name | "" | undefined
function gliedDesBriefs(autor) {
    try {
        const b = JSON.parse(fs.readFileSync(require("./wort.cjs").BRIEFE_ORT, "utf8"))[autor];
        if (!b || !b.fuenf) return undefined;
        const m = /\bGLIED:\s*([^\s·,;—–()]+)/.exec(String(b.fuenf.gesetz || ""));
        return m ? m[1] : "";
    } catch {
        return undefined;
    }
}
// DIE BUCHUNG AUS DER MAPPE (buchung1 9.12.; Schöpfer 8.12. ≈ 20:05: „lande bucht, wenn das Sprossen-Wort in K im Soll steht — kein
// Mess-Loop der Folge“). Die Nacht vom 9.12. landete 14 Köpfe, die Karte stand bei 210: luft1 trug erleben.bild.ferne#1 mit allen drei
// Wörtern im Soll und buchte nicht — die Zelle der Größe trägt 40 Zeichen (scripts/lib/schritt.cjs BLATT.zelleMax), aus
// „koschmieder_t_t_soll_min“ und „…_max“ blieb „koschmieder_t_t_sol“, und der Präfix-Abgleich allein las beide Zeilen als mehrdeutig
// (74 von 1 192 Sprossen der Liste, 65 offen, waren so über die Zelle unlesbar). Jetzt liest EINE reine Funktion, welche Sprosse ein K
// trägt: der exakte Name schlägt die Abkürzung, eine Abkürzung gilt nur eindeutig — ist sie es nicht, entscheidet der zweite Schlüssel
// der Zeile, Richtung und Soll ihrer Soll-Zelle gegen das Wort der Liste (getopt_long(3), glibc 2024: „long option names may be
// abbreviated if the abbreviation is unique or is an exact match“, sonst „?“). Ein Wort, das die Liste schweigen lässt (`schweigt`:
// die Quelle fehlt), bucht nie und steht mit seinem Grund. Leser: scripts/lib/tafel-akte.cjs `mappeAkten` (die Akte) und `lande`
// (Zeile 1, `buchungZeile`).
// (Leitern mit Bindestrich: planet.wetter.fremde-atmosphaeren, leben.evolution.fremde-physik — ohne ihn las das K sie nie)
const SPROSSE_NAME = /([a-z][a-z0-9_]*(?:\.[a-z0-9_-]+)+)(?:#|\s+S)(\d+)\b/i;
// die Zahl einer Zelle („0,18“ · „≤ 0,3 EV“ · „1 234“) wie die Tür sie liest (scripts/lib/schritt.cjs `blattZahl`) — NaN ohne Zahl
const zahlIn = (s) => {
    const m = /-?\d[\d\s  ]*(?:[.,]\d+)?/.exec(String(s == null ? "" : s));
    return m ? Number(m[0].replace(/[\s  ]/g, "").replace(",", ".")) : NaN;
};
// der Name eines Worts aus der Zelle: klein, Umlaute ausgeschrieben, Leerzeichen und Bindestriche als „_“ (die Form der Wortliste)
const wortNorm = (s) => String(s || "").trim().toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[\s-]+/g, "_").replace(/[^a-z0-9_]/g, ""); // prettier-ignore
// DIE STRENGE RICHTUNG (Koordinator 4.12., Klasse Lesefehler): „<“ und „>“ halten nur echt darunter oder darüber, „≤“ und „≥“ auch an der Grenze
const richtungHaelt = (r, x, soll) => (r === "≤" ? x <= soll : r === "<" ? x < soll : r === ">" ? x > soll : x >= soll);
// (rein, werkzeug2 A1) DAS BLINDE MASS IST EIN WORT DES K: ein blind-Posten mit Schwelle („Blindpaar Glutbild gegen Lava-Foto (2AFC ≤ 85 %)“)
// → { wort, richtung, soll, einheit, satz, blind } — ohne Zahl nichts (dort urteilt nur der Prüfer). Band: Green & Swets 1966, der
// 2AFC-Ideal-Beobachter trifft bei d′ 1,47 85 %; Cooper 1990, ein ungemessenes Muss-Kriterium hält das Tor (vulkan#1 stand GRÜN auf
// der Abkühlkurve 11,8 % bei Blindpaar 87,6 %)
function blindWoerter(blind) {
    const aus = [];
    for (const b of blind || []) {
        const t = String(b);
        const m = /(≤|≥|<|>)\s*(\d+(?:[.,]\d+)?)\s*(%)?/.exec(t);
        if (!m) continue;
        const kopf = wortNorm(t.slice(0, m.index).split(/[(:]/).pop().split(/\s+/).filter((x) => x.length >= 3).slice(0, 3).join(" ")); // prettier-ignore
        const wort = (/2AFC/i.test(t) ? "blindpaar_2afc" : "blind_" + (kopf || "urteil")) + (m[3] ? "_pct" : "");
        if (!aus.some((x) => x.wort === wort)) aus.push({ wort, richtung: m[1], soll: Number(m[2].replace(",", ".")), einheit: m[3] ? "%" : "zahl", aus: t, satz: t, blind: true }); // prettier-ignore
    }
    return aus;
}
// die Soll-Zelle einer Zeile → { richtung, soll } („≥ 0,8“ → ≥ 0.8; „<= 2“ → ≤ 2; „0“ → null 0)
const sollZelle = (s) => { const m = /(≤|≥|<=|>=|<|>)/.exec(String(s == null ? "" : s)); return { richtung: m ? { "<=": "≤", ">=": "≥" }[m[1]] || m[1] : null, soll: zahlIn(s) }; }; // prettier-ignore

// (rein) WELCHES WORT MEINT JEDE ZEILE: `woerter` [{ wort, richtung, soll }], `zeilen` [{ name, gekuerzt, richtung, soll, wert }] →
// je Wort { wert, mehr } — eine Zeile meint ein Wort, wenn ihr Name es exakt ist, sonst wenn er sein Anfang ist (≥ 6 Zeichen, oder
// kürzer, wenn die Zelle gekappt ist und der zweite Schlüssel stimmt); meint sie mehrere, wählt der zweite Schlüssel genau eins, sonst
// ist sie mehrdeutig. `mutante` "mehrdeutig": ohne zweiten Schlüssel (der Stand vor dem 9.12.) — der Selbsttest muss rot werden
function woerterLesen(woerter, zeilen, mutante = "") {
    const schluessel = (z, w) => z.richtung === w.richtung && Math.abs(z.soll - w.soll) < 1e-9;
    // das Wort der Liste in derselben Form wie die Zelle („luecke menschen %“ der Kamera, „Leitung getrennt“ des Netzes stehen roh in ihr)
    const N = woerter.map((w) => wortNorm(w.wort));
    const je = woerter.map(() => ({ zeilen: [], mehr: false }));
    for (const z of zeilen) {
        if (!z.name) continue;
        // eine gekappte Zelle ist nie exakt: „superkontinent“ kann „superkontinent_pct“ sein (planet.geologie.platten#6)
        const exakt = z.gekuerzt ? [] : N.map((n, i) => (n === z.name ? i : -1)).filter((i) => i >= 0);
        let mein = exakt.length
            ? exakt
            : woerter.map((w, i) => (N[i].startsWith(z.name) && (z.name.length >= 6 || (z.gekuerzt && !mutante && schluessel(z, w))) ? i : -1)).filter((i) => i >= 0); // prettier-ignore
        if (mein.length > 1 && !mutante) {
            const s = mein.filter((i) => schluessel(z, woerter[i]));
            if (s.length === 1) mein = s;
        }
        if (mein.length === 1) je[mein[0]].zeilen.push(z);
        else for (const i of mein) je[i].mehr = true;
    }
    const eine = (i, k, leer) => (je[i].zeilen.length === 1 && je[i].zeilen[0][k] != null ? je[i].zeilen[0][k] : leer);
    return woerter.map((w, i) => ({ ...w, wert: eine(i, "wert", NaN), vorher: eine(i, "vorher", NaN), offen: eine(i, "offen", null), mehr: je[i].mehr || je[i].zeilen.length > 1 })); // prettier-ignore
}

// (rein) DIE BUCHUNG EINES K: `K` das Blatt K der Tür ({ zeilen: [[Größe, Soll, vorher, nachher]] }), `worte` die Wortliste
// (plan/worte.json, roh oder als Map "leiter n" → Sprosse), o = { heute: Map leiter → heute (die Karte; sonst `heute` der Liste),
// bild (die Mappe trägt ein Bild), mutante } → { sprossen: [{ id, leiter, n, urteil: "GRÜN" | "ROT" | null, grund, werte, text, W }],
// ohne: Grund einer Zeile „ohne Sprosse“ | null }. GRÜN an der nächsten Sprosse mit Bild → die Akte; außer Soll an einer gebuchten →
// ROT (die Gegen-Akte); sonst der Grund beim Namen. Zeilen ohne Namen gehören zur zuletzt genannten Sprosse; eine Zeile
// „ohne Sprosse | <Grund>“ nennt nie eine (auch wenn ihr Grund eine Sprosse beim Namen sagt, licht6 9.12.).
// (platz8 10.12.) EIN UNGEMESSENES WORT NIMMT NIE: die Gegen-Akte braucht ein Wort, das IN DIESEM LAUF verloren ging — vorher gemessen
// im Soll, nachher außer Soll; „0 | 0“ an einem nie berührten Wort (ankunft2 an B1b, zweimal Karte 214 → 213) ist kein Befund.
// Quelle: Micco 2016 (Flaky Tests at Google) — 1,5 % der Läufe kippen ohne Änderung, rot zählt nur als pass → fail derselben Lage.
const verlorenImLauf = (w) => Number.isFinite(w.vorher) && richtungHaelt(w.richtung, w.vorher, w.soll) && Number.isFinite(w.wert) && !richtungHaelt(w.richtung, w.wert, w.soll); // prettier-ignore
// der Schlüssel eines Solls („≥ 0,75 (Lin 2014)“ → „≥0.75“): unter ihm hält das I-Blatt die Zeit, zu der das Soll zuerst stand (`sollUm`)
const sollSchluessel = (s) => { const z = sollZelle(s); return (z.richtung || "=") + (Number.isFinite(z.soll) ? z.soll : "?"); }; // prettier-ignore
// trägt ein Text (Zeile 3 des Briefs) die Zahl x — „0,75“ und „0.75“ gleich
const textTraegt = (t, x) => Number.isFinite(x) && (String(t || "").match(/-?\d+(?:[.,]\d+)?/g) || []).some((n) => Math.abs(Number(n.replace(",", ".")) - x) < 1e-9); // prettier-ignore
const JAHR = /\b(1[5-9]|20)\d\d\b/;
// (rein; platz8 10.12., A24a — Rot zuerst: 90199fe036 buchte teilen#2 mit EINEM Wort für „B sieht das Werk; Bildpaar gleich“) DIE
// TEILSÄTZE EINES RICHTER-SATZES: dieselbe Trennung wie die Liste (meisterkarte-quelle/punkte/punkte.cjs worteAus) — „;“, „, “ vor
// keiner Ziffer und „ UND “ außerhalb von Klammern; ein Teil, der nur sagt WO gemessen wird (dort WORT_BEDINGUNG), ist kein Maß
const TEIL_BEDINGUNG = /^(in |an |auf |für )?(Ego( und Third)?|Third( und Ego)?|beide(n)? Geräte(n)?|jede[ms]? Gerät)$/i;
function richterTeile(text) {
    const t = String(text || ""), teile = []; // prettier-ignore
    let tiefe = 0, a = 0; // prettier-ignore
    for (let i = 0; i < t.length; i++) {
        const c = t[i];
        if (c === "(") tiefe++;
        else if (c === ")") tiefe = Math.max(0, tiefe - 1);
        else if (!tiefe && (c === ";" || (c === "," && t[i + 1] === " " && !/\d/.test(t[i + 2] || "")) || t.startsWith(" UND ", i))) {
            teile.push(t.slice(a, i));
            a = i + (c === " " ? 5 : 1);
        }
    }
    teile.push(t.slice(a));
    return teile.map((x) => x.trim()).filter((x) => x && !TEIL_BEDINGUNG.test(x));
}
// die Stämme eines Texts (klein, Umlaute aufgelöst, ≥ 3 Zeichen, ohne Füllwort und Zahl); zwei gleichen sich, wenn einer der Anfang des
// anderen ist (≥ 4 Zeichen: „pixe“ ↔ „pixel“)
const TEIL_STOP = new Set("der die das den dem des ein eine einen einem einer eines und oder als wie nach vor bis ohne für fuer nur alle jede jeder jedes beide beiden sein seine ihr ihre gegen über ueber bei mit aus von vom zum zur".split(" ")); // prettier-ignore
const staemme = (t) => String(t || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !TEIL_STOP.has(w) && !/^\d+$/.test(w)); // prettier-ignore
const stammGleich = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));
// (rein) an welchen der `teile` ein Text fällt: den einzigen mit der größten Überlappung der Stämme, sonst -1 (Gleichstand, keine)
function teilFuer(teile, text) {
    const s = staemme(text);
    const u = teile.map((t) => staemme(t).filter((x) => s.some((y) => stammGleich(x, y))).length);
    const max = Math.max(0, ...u);
    return max > 0 && u.filter((x) => x === max).length === 1 ? u.indexOf(max) : -1;
}
// (rein) DIE VIERTE WAND — DIE TEILSÄTZE OHNE WORT: `richter` der Satz, `woerter` die Wörter des Buchs ({ wort, aus, satz, gesetzt }),
// `blind` die Teile des Blind-Richters → die Teilsätze, an die kein Wort fällt. Jedes Wort deckt GENAU EINEN: den es als `satz` trägt,
// sonst den mit der größten Überlappung von Name, Maß und Forderung; ein Satz aus einem Teil nimmt jedes Wort. Band: Cooper 1990
// (Stage-Gate) — jedes Must-meet ist ein Ja/Nein-Knockout, ein einziges Nein hält das Tor; Kaplan & Irvin 2015: was vorab registriert
// ist, wird ganz berichtet (57 % → 8 % positive Studien), nie eine Teilmenge
function teileOhneWort(richter, woerter, blind = []) {
    const teile = richterTeile(richter).filter((x) => !(blind || []).some((b) => String(b).trim() === x));
    if (teile.length === 1 && (woerter || []).length) return [];
    const gedeckt = new Set();
    for (const w of woerter || []) {
        const satz = w.satz ? teile.indexOf(String(w.satz).trim()) : -1;
        gedeckt.add(satz >= 0 ? satz : teilFuer(teile, [String(w.wort || "").replace(/_/g, " "), w.aus, w.gesetzt && w.gesetzt.zeile].join(" ")));
    }
    return teile.filter((_, i) => !gedeckt.has(i));
}
// (rein) DER GANZE NAME EINES WORTS: die Zelle des K schneidet bei zelleMax („erleben.schoepfen.teilen#2 bildpaar_pixe“, 40 Zeichen) —
// der Name endet dann auf den Anfang eines Stamms seiner Forderung und wird aus dem Maß vor dem Vergleich zu Ende geschrieben
// („Pixel-Anteil ≥ 0,75“ → bildpaar_pixel_anteil); null, wenn kein Stamm ihn trägt (ein halber Name wird nie ein Wort)
function wortGanz(name, aus, zeile) {
    const n = String(name || "").split("_");
    const letzt = n[n.length - 1];
    if (letzt.length < 3) return null;
    for (const t of [aus, zeile]) {
        const s = staemme(String(t || "").split(/[≥≤<>=±]/)[0]);
        const i = s.findIndex((x) => x !== letzt && x.startsWith(letzt));
        if (i >= 0) return [...n.slice(0, -1), ...s.slice(i, i + 3)].join("_");
    }
    return null;
}
// (rein; A1, werkzeug2 11.12.) DAS WORT OHNE NAMEN: punkte.cjs las „0 in nie vereisten Breiten“, „100 → 0 in 30–50 m“, „≈ 0 gegen …“ als
// Maß ohne Namen (4 im Buch, buchtAus endete dort) — kein K kann es nennen. Trägt ein benanntes Wort sein `aus` im selben Teilsatz, war es
// die zweite Zahl desselben Maßes und fällt; sonst heißt es nach den Stämmen seines Teilsatzes vor der Zahl (dahinter, wenn davor keiner
// steht), höchstens drei → { faellt } | { wort } | null (kein Teilsatz trägt es). Band: Romano et al. 2020 (IEEE TSE 46(1)) — 5–10 %
// toter Methoden je Anwendung, tote Teile senken das Verständnis; ein Wort, das kein Leser nennen kann, ist tot
function namenlosHeilen(s, w, benannt) {
    const teile = richterTeile(s.richter).filter((x) => !(s.blind || []).some((b) => String(b).trim() === x));
    const aus = String(w.aus || "").trim();
    const t = aus ? teile.find((x) => x.includes(aus)) : null;
    if (!t) return null;
    // der Teilsatz bis zum nächsten Komma mit Leerzeichen (der Dezimal-Strich „0,6“ trennt nicht): trägt ein benanntes Wort dort sein `aus`, fällt es
    const satz = t.split(/,\s+/).find((x) => x.includes(aus)) || t;
    if (benannt.some((b) => String(b.aus || "").trim() && satz.includes(String(b.aus).trim()))) return { faellt: true };
    const a = satz.indexOf(aus);
    const vor = staemme(satz.slice(0, a));
    const name = (vor.length ? vor : staemme(satz.slice(a))).slice(0, 3).join("_");
    return name ? { wort: name } : null;
}
// (rein) DAS BUCH HEILT SEINE NAMEN: jedes gesetzte Wort, dessen Zelle `<leiter>#<n> <wort>` die Grenze zelleMax erreicht, trägt den
// ganzen Namen aus seiner Forderung; jedes Wort ohne Namen fällt oder heißt nach seinem Teilsatz (namenlosHeilen) → { liste, zeilen }
// (zeilen leer: nichts zu heilen). bucheMappe schreibt das geheilte Buch, buchtAus liest es — beide Wege dieselbe Funktion
function worteHeilen(liste, mutante = "") {
    const zelleMax = require("./schritt.cjs").BLATT.zelleMax;
    const zeilen = [];
    const sprossen = ((liste && liste.sprossen) || []).map((s) => {
        const feld = (s.woerter || []).length ? "woerter" : "teil";
        const alt = s[feld] || [];
        const benannt = alt.filter((w) => wortNorm(w.wort));
        const neu = [];
        for (const w of alt) {
            const h = !wortNorm(w.wort) && mutante !== "namenlos" ? namenlosHeilen(s, w, benannt) : null;
            if (h) {
                zeilen.push(`${s.leiter}#${s.n}: das Wort ohne Namen (${w.richtung} ${w.soll}, „${w.aus}“) ${h.faellt ? "fällt — sein Teilsatz trägt schon ein Wort" : "heißt " + h.wort}`); // prettier-ignore
                if (!h.faellt) neu.push({ ...w, wort: h.wort });
                continue;
            }
            const ganz = w.gesetzt && (s.leiter + "#" + s.n + " " + w.wort).length >= zelleMax ? wortGanz(w.wort, w.aus, w.gesetzt.zeile) : null; // prettier-ignore
            if (ganz && ganz !== w.wort) zeilen.push(`${s.leiter}#${s.n}: der halbe Name ${w.wort} heißt ${ganz}`);
            neu.push(ganz && ganz !== w.wort ? { ...w, wort: ganz } : w);
        }
        return neu.length === alt.length && neu.every((w, i) => w === alt[i]) ? s : { ...s, [feld]: neu };
    });
    return { liste: zeilen.length ? { ...liste, sprossen } : liste, zeilen };
}
// (rein; platz8 10.12., A24a — Rot zuerst) DAS WORT EINER SPROSSE OHNE MASS KOMMT AUS DEM PFLICHTENHEFT DES MACHERS, der sie baut: 68 von
// 1 260 Sprossen der Liste nennen im Richter-Satz keine Zahl, und buchtAus endete dort („die Wortliste nennt kein Maß“) — teilen#2 stand
// GRÜN (Pixel 0,14 → 0,889, ≥ 0,75 Lin 2014) und buchte nie. Das Wort ist die Forderung (M) des I, deren Soll die Zeile der Sprosse im K
// trägt; es gilt hinter drei Wänden: (1) ihre äußere Quelle mit Jahr und Zahl, (2) gesetzt VOR der ersten Messung (K1) und seitdem nicht
// gelockert, (3) nie an einer Sprosse, deren Richter-Satz schon eine Zahl nennt. Band: Kaplan & Irvin 2015 (PLoS ONE 10(8) e0132382) —
// nach der Pflicht, den Endpunkt VOR der Messung zu registrieren, fiel der Anteil positiver Studien von 57 % (17/30) auf 8 % (2/25).
// W die Sprosse der Liste, P = { I (Blatt I: zeilen [M|W, Anforderung, Soll], quelle, um, sollUm), kUm (die Zeit von K1), vor: { text, um }
// (Zeile 3 des Briefs, für ein Blatt ohne Zeit) }, zeilen die gelesenen K-Zeilen der Sprosse → { wort } | { grund }
function wortAusPflicht(W, P, zeilen, mutante = "") {
    // (3) nur an einem Teilsatz, der weder eine Zahl noch ein Wort trägt (die vierte Wand: jeder Teilsatz EIN Wort, platz8 10.12.)
    const da = (W.woerter || []).length ? W.woerter : W.teil || [];
    const offen = teileOhneWort(W.richter, da, W.blind).filter((t) => !/\d/.test(t));
    if (mutante !== "richter" && !offen.length) return { grund: "der Richter-Satz nennt schon ein Maß — die Sprosse nimmt kein zweites Wort" }; // prettier-ignore
    const I = (P && P.I) || null;
    if (!I || !Array.isArray(I.zeilen)) return { grund: "kein Pflichtenheft (I) — ohne Forderung kein Wort" };
    const kz = (zeilen || []).find((z) => z.name && z.richtung && Number.isFinite(z.soll) && !da.some((w) => String(w.wort || "").startsWith(z.name)));
    if (!kz) return { grund: "keine Zeile der Sprosse im K trägt Größe, Richtung und Zahl" };
    const r = I.zeilen.find((x) => x[0] === "M" && sollZelle(x[2]).richtung === kz.richtung && Math.abs(sollZelle(x[2]).soll - kz.soll) < 1e-9); // prettier-ignore
    if (!r) return { grund: `keine Forderung (M) des Pflichtenhefts trägt ${kz.richtung} ${kz.soll}` };
    // nie ein halber Name: die Zelle schnitt ihn (zelleMax), die Forderung schreibt ihn zu Ende
    const name = kz.gekuerzt ? wortGanz(kz.name, r[2], r[1]) : kz.name;
    if (!name) return { grund: `der Name ${kz.name} ist in der Zelle des K gekürzt und die Forderung „${r[1]}“ trägt ihn nicht ganz` };
    const alle = richterTeile(W.richter);
    const fi = offen.length === 1 ? 0 : teilFuer(offen, r[1] + " " + r[2] + " " + name.replace(/_/g, " "));
    const satz = mutante === "richter" && !offen.length ? alle[0] || "" : offen[fi];
    if (satz === undefined) return { grund: `die Forderung „${r[1]}“ fällt an keinen offenen Teilsatz (${offen.map((t) => "„" + t + "“").join(", ")})` };
    const eigen = /\(([^()]*)\)/.exec(String(r[2]) + " " + String(r[1]));
    const q = I.quelle || [];
    const quelle = eigen && JAHR.test(eigen[1]) ? eigen[1].trim() : JAHR.test(q[0] || "") && /\d/.test(q[1] || "") ? q[0] + " | " + q[1] : "";
    if (!quelle && mutante !== "quelle") return { grund: `die Forderung „${r[1]}“ nennt keine äußere Quelle mit Jahr und Zahl` };
    // die Zeit des Solls: das Blatt trägt sie je Soll (ein gelockertes Soll ist ein neuer Schlüssel, seine Zeit ist die des Lockerns); ein
    // Blatt aus der Zeit davor beweist sie mit Zeile 3 seines Briefs, die vor dem Lauf stand: sie nennt das Soll und noch kein Nachher
    const key = sollSchluessel(r[2]);
    const imBrief = P.vor && textTraegt(P.vor.text, kz.soll) && !textTraegt(P.vor.text, kz.wert);
    const um = Number.isFinite((I.sollUm || {})[key]) ? I.sollUm[key] : Number.isFinite(I.um) && !I.sollUm ? I.um : imBrief ? Number(P.vor.um) : NaN; // prettier-ignore
    if (mutante !== "nachher" && !(Number.isFinite(um) && Number.isFinite(P.kUm) && um <= P.kUm)) return { grund: Number.isFinite(um) ? `das Soll ${key} stand erst nach der Messung (${new Date(um).toISOString().slice(11, 19)} > K1 ${Number.isFinite(P.kUm) ? new Date(P.kUm).toISOString().slice(11, 19) : "ohne Zeit"})` : `keine Zeit beweist das Soll ${key} vor der Messung (das Blatt trägt keine, Zeile 3 des Briefs nennt es nicht oder schon das Nachher)` }; // prettier-ignore
    return { wort: { wort: name, richtung: kz.richtung, soll: kz.soll, einheit: null, aus: r[2], quelle, satz, gesetzt: { zeile: r[1], um: new Date(um).toISOString() } } }; // prettier-ignore
}
// die Pflicht einer Tür (rein): e der Stand des Machers ({ blaetter, kRunden }) → { I, kUm } für wortInsBuch
const pflichtAus = (e, vor = null) => { const B = (e && e.blaetter) || {}; const k1 = (e && e.kRunden && e.kRunden[0]) || B.K || {}; return { I: B.I || null, kUm: Number(k1.um), vor }; }; // prettier-ignore
// (rein; platz8 10.12., Wort des Koordinators: „das Wort gehört INS Buch … gebucht wird nur aus dem Buch“ — Gebot 4, EINE Quelle)
// DAS WORT INS BUCH SETZEN: `liste` plan/worte.json (roh), `x` = { leiter, n, hash, wort } → { liste, zeile, neu }. Die Sprosse muss
// dieselbe sein (hash des Richter-Satzes) und noch ohne Wort stehen; steht dasselbe Wort schon, ändert sich nichts
function wortSetzen(liste, x) {
    const sp = (liste && liste.sprossen) || [];
    const i = sp.findIndex((s) => s.leiter === x.leiter && s.n === x.n);
    const id = x.leiter + "#" + x.n;
    if (i < 0) return { liste, neu: false, zeile: `${id}: das Buch kennt die Sprosse nicht — kein Wort` };
    const W = sp[i];
    if (W.hash !== x.hash) return { liste, neu: false, zeile: `${id}: das Buch trägt einen anderen Richter-Satz (${W.hash} ≠ ${x.hash}) — kein Wort` }; // prettier-ignore
    const da = (W.woerter || []).length ? W.woerter : W.teil || [];
    const w = x.wort;
    const gleich = da.find((v) => v.wort === w.wort && v.richtung === w.richtung && v.soll === w.soll);
    if (gleich) return { liste, neu: false, zeile: `${id}: das Wort steht schon im Buch` };
    // ein Wort je Teilsatz (die vierte Wand): an einen Teilsatz, der noch keins trägt, ein weiteres — nie ein zweites an denselben
    const offen = teileOhneWort(W.richter, da, W.blind);
    if (da.length && !(w.satz && offen.includes(String(w.satz).trim()))) return { liste, neu: false, zeile: `${id}: das Buch trägt schon ein anderes Wort — kein zweites` }; // prettier-ignore
    const { grund: _g, teil: _t, ...rest } = W;
    const woerter = [...da, w];
    const bleibt = teileOhneWort(W.richter, woerter, W.blind).filter((t) => !/\d/.test(t));
    const nach = bleibt.length && W.grund ? { ...rest, grund: W.grund, woerter } : { ...rest, woerter };
    return { liste: { ...liste, sprossen: sp.map((s, j) => (j === i ? nach : s)) }, neu: true, zeile: `${id}: das Wort ins Buch — ${w.wort} ${w.richtung} ${w.soll} (${w.quelle}), gesetzt ${w.gesetzt.um} von ${w.gesetzt.von || "?"} am Kopf ${String(w.gesetzt.kopf || "?").slice(0, 10)}` }; // prettier-ignore
}
// (rein) DIE SPROSSEN OHNE MASS IM K NEHMEN IHR WORT AUS DEM PFLICHTENHEFT, und zwar INS BUCH: K das Blatt, worte die Liste (roh), o = {
// pflicht (pflichtAus), kopf, von, mutante } → { liste (das Buch mit den neuen Wörtern), neu: [{ leiter, n, hash, wort }], nicht: [{ id,
// grund }] }. Gebucht wird danach NUR aus `liste` (buchtAus nimmt kein Wort am Buch vorbei); bucheMappe schreibt `neu` in plan/worte.json
function wortInsBuch(K, worte, o = {}) {
    const { je } = kJe(K);
    let liste = worte;
    const neu = [], nicht = []; // prettier-ignore
    // je Sprosse so viele Wörter, wie offene Teilsätze eine Forderung finden (die vierte Wand: ein Wort je Teilsatz)
    for (const [id, Z] of je)
        for (let k = 0; k < Z.zeilen.length; k++) {
            const W = ((liste && liste.sprossen) || []).find((s) => s.leiter + " " + s.n === id);
            const da = W && ((W.woerter || []).length ? W.woerter : W.teil || []);
            if (!W || (da.length && (o.mutante === "richter" || !teileOhneWort(W.richter, da, W.blind).filter((t) => !/\d/.test(t)).length))) break; // prettier-ignore
            const P = wortAusPflicht(W, o.pflicht, Z.zeilen, o.mutante);
            if (!P.wort) {
                if (!da.length) nicht.push({ id: Z.leiter + "#" + Z.n, grund: "das Pflichtenheft gibt keins: " + P.grund });
                break;
            }
            const x = { leiter: Z.leiter, n: Z.n, hash: W.hash, wort: { ...P.wort, gesetzt: { ...P.wort.gesetzt, kopf: o.kopf || null, von: o.von || null } } }; // prettier-ignore
            const s = wortSetzen(liste, x);
            if (!s.neu) break;
            liste = s.liste;
            neu.push(x);
        }
    return { liste, neu, nicht };
}
// (rein) die Zeilen des K je Sprosse: K → { je: Map "leiter n" → { leiter, n, zeilen }, ohne }
function kJe(K, mutante = null) {
    const S = require("./schritt.cjs");
    const zelleMax = S.BLATT.zelleMax;
    const je = new Map();
    let jetzt = null;
    let ohne = null;
    for (const z of (K && K.zeilen) || []) {
        if (!Array.isArray(z)) continue;
        if (S.OHNE_SPROSSE.test(String(z[0]).trim())) {
            ohne = ohne || z.slice(1).filter((c) => String(c).trim() && String(c).trim() !== "—").join(" · ") || "ohne Grund";
            jetzt = null;
            continue;
        }
        const m = z.map((c) => SPROSSE_NAME.exec(String(c))).find(Boolean);
        if (m) {
            jetzt = m[1] + " " + m[2];
            if (!je.has(jetzt)) je.set(jetzt, { leiter: m[1], n: Number(m[2]), zeilen: [] });
        }
        if (!jetzt) continue;
        const nachher = z.length >= 4 ? z[3] : z[z.length - 1];
        // (platz2 A88) ein offenes Wort trägt keine Zahl — auch wenn sein Grund eine nennt („misst der nächste Kopf mit 3 Juroren“ war
        // bis hier ein Nachher 3); Mutante „offen bucht“ (der Stand bis hier)
        const of = mutante === "offen bucht" ? null : S.kOffen(z);
        je.get(jetzt).zeilen.push({ name: wortNorm(String(z[0]).replace(SPROSSE_NAME, "")), gekuerzt: String(z[0]).length >= zelleMax, ...sollZelle(z[1]), wert: of ? NaN : zahlIn(nachher), vorher: !of && z.length >= 4 ? zahlIn(z[2]) : NaN, offen: of ? of.grund : null }); // prettier-ignore
    }
    return { je, ohne };
}
function buchtAus(K, worte, o = {}) {
    // das Buch, wie bucheMappe es schreibt: geheilt (worteHeilen), nie roh — ein Wort ohne Namen ist hier schon gefallen oder benannt
    const liste = worte instanceof Map ? worte : new Map(((worteHeilen(worte, o.mutante).liste || {}).sprossen || []).map((s) => [s.leiter + " " + s.n, s])); // prettier-ignore
    const { je, ohne } = kJe(K, o.mutante);
    const sprossen = [];
    for (const [id, Z] of je) {
        const kurz = Z.leiter + "#" + Z.n;
        const aus = (urteil, grund, werte = [], text = "", W = null) => sprossen.push({ id: kurz, leiter: Z.leiter, n: Z.n, urteil, grund, werte, text, W }); // prettier-ignore
        const W = liste.get(id);
        if (!W) {
            aus(null, "die Wortliste (plan/worte.json) kennt die Sprosse nicht");
            continue;
        }
        // das Wort kommt NUR aus dem Buch; eine Sprosse ohne Maß nimmt es vorher per wortInsBuch dort hinein (platz8, A24a)
        const woerter = W.woerter && W.woerter.length ? W.woerter : W.teil || [];
        if (!woerter.length) {
            aus(null, "die Wortliste nennt kein Maß" + (W.grund ? " — " + W.grund : ""));
            continue;
        }
        const leer = woerter.filter((w) => !wortNorm(w.wort));
        if (leer.length) {
            aus(null, "die Wortliste trägt " + leer.map((w) => "ein Wort ohne Namen (" + w.richtung + " " + w.soll + ")").join(", ") + " — kein Teilsatz des Richter-Satzes trägt es, worteHeilen findet keinen Namen"); // prettier-ignore
            continue;
        }
        const still = Object.entries(W.schweigt || {}).filter(([w]) => woerter.some((x) => x.wort === w));
        if (still.length) {
            aus(null, "das Wort " + still.map(([w, g]) => w + " schweigt (" + String(g).slice(0, 120) + ")").join(", ") + " — die Liste bucht es nicht, bis seine Quelle liegt"); // prettier-ignore
            continue;
        }
        // (werkzeug2, A1) das blinde Maß mit Schwelle ist ein Muss-Wort derselben Buchung: ungemessen hält es, außer Soll ist es ROT
        const blindW = o.mutante === "blind" ? [] : blindWoerter(W.blind).filter((b) => !woerter.some((w) => w.wort === b.wort));
        const werte = woerterLesen([...woerter, ...blindW], Z.zeilen, o.mutante);
        const fehlt = werte.filter((w) => !Number.isFinite(w.wert));
        // (platz2 A88) ein offenes Wort nennt sich mit seinem Grund — die Sprosse bucht nicht, bis ein Kopf es misst
        const offen = fehlt.filter((w) => w.offen);
        if (offen.length && offen.length === fehlt.length) {
            aus(null, "das K lässt " + offen.map((w) => w.wort + " offen (" + String(w.offen).slice(0, 160) + ")").join(", ") + " — die Sprosse bucht nicht, bis ein Kopf es misst", werte); // prettier-ignore
            continue;
        }
        if (fehlt.length) {
            aus(null, "das K trägt " + fehlt.map((w) => w.wort + (w.mehr ? " (mehrdeutig)" : "")).join(", ") + " nicht mit Zahl — die Größe heißt `" + kurz + " <wort der Liste>`", werte); // prettier-ignore
            continue;
        }
        const rot = werte.filter((w) => !richtungHaelt(w.richtung, w.wert, w.soll));
        const heute = o.heute && o.heute.has(Z.leiter) ? o.heute.get(Z.leiter) : Number(W.heute) || 0;
        const text = werte.map((w) => w.wort + " " + w.wert + (w.einheit && w.einheit !== "zahl" ? " " + w.einheit : "") + " (" + w.richtung + " " + w.soll + ")").join(" · "); // prettier-ignore
        if (!rot.length && Z.n <= heute) aus(null, "steht schon gebucht (heute " + heute + ") — " + text, werte, text, W);
        else if (!rot.length && Z.n > heute + 1) aus(null, "nicht die nächste Sprosse (heute " + heute + ") — " + text, werte, text, W);
        else if (rot.length && Z.n > heute) aus(null, "außer Soll an einer ungebuchten Sprosse, nichts zu nehmen — " + text, werte, text, W);
        else if (rot.length && o.mutante !== "ungemessen" && !rot.some(verlorenImLauf)) aus(null, "ungemessen — " + rot.map((w) => w.wort + " vorher " + (Number.isFinite(w.vorher) ? w.vorher : "–") + " → " + w.wert).join(", ") + ": kein Verlust in diesem Lauf (vorher im Soll → nachher außer Soll), die Buchung (heute " + heute + ") steht", werte, text, W); // prettier-ignore
        // DIE VIERTE WAND (platz8 10.12.): jeder Teilsatz des Richter-Satzes trägt ein Wort, sonst bucht ein Teil das Ganze (90199fe036)
        else if (!rot.length && o.mutante !== "teil" && (W.grund || woerter.some((w) => w.gesetzt)) && teileOhneWort(W.richter, woerter, W.blind).length) aus(null, teileOhneWort(W.richter, woerter, W.blind).map((t) => "der Teilsatz „" + t + "“").join(", ") + " trägt kein Wort im Buch — die Sprosse bleibt offen, bis jeder Teil gemessen im Soll steht · " + text, werte, text, W); // prettier-ignore
        else if (!rot.length && !o.bild) aus(null, "die Mappe trägt kein Bild — " + text, werte, text, W);
        else aus(rot.length ? "ROT" : "GRÜN", rot.length ? "Gegen-Akte: " + rot.map((w) => w.wort).join(", ") + " außer Soll" : "", werte, text, W);
    }
    return { sprossen, ohne };
}
// (rein) ZEILE 1 DER LANDUNG: welche Sprosse die Mappe bucht, oder warum nicht — mit dem Wort
function buchungZeile(b) {
    const ja = b.sprossen.filter((s) => s.urteil);
    if (ja.length) return "BUCHUNG " + ja.map((s) => `${s.id} ${s.urteil}${s.urteil === "ROT" ? ` (${s.grund})` : ""} — ${s.text}`).join(" · ");
    if (b.sprossen.length) return "BUCHUNG keine — " + b.sprossen.map((s) => `${s.id}: ${s.grund}`).join(" · ");
    return "BUCHUNG keine — " + (b.ohne ? `ohne Sprosse: ${b.ohne}` : "das K nennt keine Sprosse (eine Zelle `<leiter>#<n> <wort der Liste>`)");
}
// DIE BUCHUNG WIRD GESCHICHTE (platz1, A1; Shingo 1986 Poka-Yoke: der Fehler wird am Ort seiner Entstehung sichtbar, 0 Prüfung von Hand;
// Cooper 1990 Stage-Gate: jedes Tor hinterlässt sein Urteil): `lande` schreibt die Zeile BUCHUNG mit der Sprosse der Plan-Zeile in den
// Rumpf, statt sie nur zu drucken — aus den Rümpfen eines Tages zählt diese reine Funktion, was bis 11.12. niemand zählte (0 von 15)
const BUCHUNG_RUMPF = /^BUCHUNG /m;
const PLAN_SPROSSE = / · PLAN-SPROSSE (\S+)\s*$/;
function buchungRumpfZeile(zeile, planSprosse) {
    return `${String(zeile || "BUCHUNG keine — die Lesung trug nichts").replace(/\s+/g, " ").trim()} · PLAN-SPROSSE ${planSprosse || "keine"}`;
}
// (rein) rumpfe = die Texte der Köpfe eines Tages; eine Landung trägt SCHLANGE oder URTEIL — n von m tragen BUCHUNG, und von denen, deren
// Plan-Zeile eine Sprosse nennt, trägt das K sie (die Sprosse steht im Urteil vor PLAN-SPROSSE)
function buchungTag(rumpfe) {
    const L = (rumpfe || []).map(String).filter((r) => /^(?:SCHLANGE|URTEIL) /m.test(r));
    const z = L.map((r) => (/^BUCHUNG .*$/m.exec(r) || [""])[0]);
    const plan = z.map((b) => (PLAN_SPROSSE.exec(b) || [])[1]).filter((p) => p && p !== "keine");
    const imK = z.filter((b) => { const p = (PLAN_SPROSSE.exec(b) || [])[1]; return p && p !== "keine" && b.slice(0, b.length - (" · PLAN-SPROSSE " + p).length).split(/[\s:]/).includes(p); }).length; // prettier-ignore
    const mit = z.filter(Boolean).length;
    return { landungen: L.length, mitBuchung: mit, mitPlan: plan.length, planImK: imK, zeile: `BUCHUNG HEUTE: Urteil im Kopf ${mit} von ${L.length} · Plan-Sprosse im K ${imK} von ${plan.length}` }; // prettier-ignore
}
// die Fälle der Nacht vom 9.12. (die Mappen in artifacts/meister-0912, das K so, wie die Tür es hält: Zellen ≤ 40 Zeichen) und ihre Liste
const BUCHUNG_FAELLE = Object.freeze({
    worte: { sprossen: [
        { leiter: "erleben.bild.ferne", n: 1, heute: 0, woerter: [{ wort: "koschmieder_t_t_soll_min", richtung: "≥", soll: 0.8, einheit: "zahl" }, { wort: "koschmieder_t_t_soll_max", richtung: "≤", soll: 1.2, einheit: "zahl" }, { wort: "ferne", richtung: "≥", soll: 0.8, einheit: "zahl" }] }, // prettier-ignore
        { leiter: "erleben.bild.nacht", n: 2, heute: 1, woerter: [{ wort: "quellen_50m_bodenfleck_1ev_anteil", richtung: "≥", soll: 0.9 }, { wort: "gassen_fotosatz_delta_ev_median", richtung: "≤", soll: 0.5, einheit: "EV" }], schweigt: { gassen_fotosatz_delta_ev_median: "kein Fotosatz im Baum" } }, // prettier-ignore
        { leiter: "erleben.spieler.praesenz", n: 1, heute: 0, woerter: [{ wort: "bild_leib_antwort_p95_ms", richtung: "≤", soll: 50, einheit: "ms" }] },
        { leiter: "same.entfaltung.schirm", n: 1, heute: 0, woerter: [], teil: [], grund: "„Frame p95 je Gerät“ nennt keinen Vergleich" },
        { leiter: "same.preis.ankunft", n: 2, heute: 2, woerter: [{ wort: "boots_geraet", richtung: "≥", soll: 4, einheit: "zahl" }] },
    ] }, // prettier-ignore
    // die Mappe von ankunft2 an B1b (10.12. 00:34 und 01:44): das Wort nie gemessen, „0 | 0“ — sie nahm zweimal die gebuchte S2
    ankunft2: [["same.preis.ankunft#2 boots_geraet", "≥ 4", "0", "0"]],
    ankunft2Verlust: [["same.preis.ankunft#2 boots_geraet", "≥ 4", "4", "1"]],
    ankunft2Ohne: [["same.preis.ankunft#2 boots_geraet", "≥ 4", "–", "0"]],
    luft1: [["erleben.bild.ferne#1 koschmieder_t_t_sol", "≥ 0,8", "0,982", "1,000"], ["erleben.bild.ferne#1 koschmieder_t_t_sol", "≤ 1,2", "1,004", "1,000"], ["erleben.bild.ferne#1 ferne", "≥ 0,8", "0,995", "1,000"], ["Zahlen der Luft in bild-himmel", "0", "6", "0"], ["Bildzeit OMEN", "≤ 33 ms", "34,8", "34,0"]], // prettier-ignore
    licht6: [["ohne Sprosse", "erleben.bild.nacht#2 ungemessen, Gassen-", "—"], ["Quellen 56–112 m mit Fleck", "1", "0", "1"]],
    licht6Gemessen: [["erleben.bild.nacht#2 quellen_50m_bodenfl", "≥ 0,9", "0,4", "0,95"], ["gassen_fotosatz_delta_ev_median", "≤ 0,5", "—", "0,3"]], // prettier-ignore
    praesenz3: [["erleben.spieler.praesenz#1 bild_leib_ant", "≤ 50", "60,7", "52,1"], ["Bildzeit ms", "≤ 33 ms", "35,8", "35,6"]],
    leistung4: [["same.entfaltung.schirm#1 Gang ruhend ms", "≤ 1", "6,92", "3,72"]],
    tuer9: [["ohne Sprosse", "das Buch werkbank berührt keine Sprosse", "—"], ["Mutanten rot", "2", "0", "2"]],
});

const mappeZeile = (m) => `MAPPE ${m.png.replace(/\\/g, "/")} · Soll aus dem Brief ↔ Ist ${m.soll.length - m.fehl - m.soll.filter((z) => z.ohne).length} von ${m.soll.length - m.soll.filter((z) => z.ohne).length}${m.fehl ? ` (${m.soll.filter((z) => !z.ok).map(lueckeMitIst).join(" · ")})` : ""} · ${m.bilder} Bilder`; // prettier-ignore

function mappeSelbsttest() {
    const f = [];
    // (A133) die Mutante: der Wolf-Streifen neben dem Frischling (A129) zählt nicht als Bild; der Frischling zählt
    const wolf = motivDesStreifens("GLEICH MIT GLEICH: Stunde 0,3 · Wahl kreatur wolf Same 0 entwurf_zerfall · Sicht\nFEHLER ENTWURF zerfall neben x");
    const frisch = motivDesStreifens("GLEICH MIT GLEICH: Stunde 0,3 · Wahl entwurf entwurf_zerfall Same 0 entwurf_zerfall · Sicht");
    if (motivZeile("zerfall", wolf, { name: "s" })[2] !== false || motivZeile("zerfall", frisch, { name: "s" })[2] !== true || motivZeile("zerfall", null, { name: "s" })[2] !== false) f.push(`MOTIV: Wolf ${JSON.stringify(wolf)} · Frischling ${JSON.stringify(frisch)}`); // prettier-ignore
    const S = require("./schritt.cjs");
    const I = S.blattNorm("I", S.blattText("I", "M Bild über den Raum | ≥ 1000000 ; Q Perforce 2025 | exit 0 ; REF | schneegrenze/001_schneegrenze.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009").roh).blatt;
    const E = S.blattNorm("E", S.blattText("E", S.NUTZWERT_BEISPIEL).roh).blatt;
    const K = S.blattNorm("K", S.blattText("K", "Bild B | ≥ 1000000 | 0 | 1300000 ; Neustarts | ≤ 0 | 1 | 2").roh).blatt;
    const s = { buchstabe: "K", verlauf: "IEK", zeile: "<script>", ort: "", blaetter: { I, E, K } };
    const bilder = mappeBilder(s, [{ pfad: "/b/n1-vorher.png", ms: 1 }, { pfad: "/b/n1-mappe.png", ms: 3 }, { pfad: "/b/n1-studio-neben.jpg", ms: 2 }]); // prettier-ignore
    if (bilder.map((b) => b.name).join() !== "n1-studio-neben.jpg,n1-vorher.png") f.push(`Bilder: ${bilder.map((b) => b.name)} (die Mappe nie, neueste zuerst)`);
    // (platz5, A51) das Zielbild des Entwurfs steht unmittelbar neben der Referenz, vor jedem Bild des Laufs
    const bE = mappeBilder(s, [{ pfad: "/b/n1-vorher.png", ms: 1 }], "/r/foto.jpg", "/b", { entwurf: "/k/artifacts/entwurf/moos/bild.jpg" });
    if (bE.map((b) => b.rolle).slice(0, 2).join() !== `${MAPPE.refRolle},${MAPPE.entwurfRolle}` || bE[1].name !== "bild.jpg") f.push(`A51: das Zielbild neben der Referenz — ${bE.map((b) => `${b.rolle}:${b.name}`)}`); // prettier-ignore
    const soll = mappeSoll(s, bilder);
    const rot = soll.filter((z) => !z.ok).map((z) => z.soll.split(" ")[0]);
    // (A117) der Brief dieses Falls trägt keine Zeile 2 — der Werktisch steht OHNE, das fehlende P hält allein am Tor P
    if (rot.join() !== "Ort,K,A") f.push(`Soll ↔ Ist ROT: ${rot} (Soll Ort,K,A — kein Blatt ist Pflicht (platz5 A134), fehlend und das rote Soll-Ist, das Studio-Bild steht, der Gegenstand „Bild über den Raum“ nennt keine Achse, die Lehre kommt erst mit dem Kopf)`); // prettier-ignore
    // (mappe2) DIE ZEILE IST EINE FUNKTION VON BRIEF UND KOPF — die vier Fälle des 8.12.:
    // tuer1 (ohne Studio, kein Tausch-Ort im Kasten, K 5 von 6 mit einer Größe ohne Zahl, Rumpf mit allen vier): Studio und Fahrt fallen,
    // der Werktisch steht, K steht ROT (nicht n von n), die Karte des Kopfs steht aus dem Rumpf
    const K56 = S.blattNorm("K", S.blattText("K", "a | ≤ 1 | 2 | 0 ; b | ≤ 1 | 2 | ? ").roh).blatt;
    const sT = { ort: "scripts/lib/wort.cjs", werktisch: "ohne Studio: das Werk ist der Weg der Werkbank selbst", blaetter: { I, P: S.blattNorm("P", S.blattText("P", "Heim | *Datei | Env ; Vorversuch | Heim | node").roh).blatt, E, K: K56 } }; // prettier-ignore
    const rumpfT = "Betreff\n\nQuelle: Tridgell & Mackerras 1996: 9,4 %\nLEHRE tuer1: Der Weg war blind\nGLIED tuer1: Ankunft/Schlange\nGRIFF tuer1: werkbank-heim.json\nGriff `akt`. Gemessen: 1 300 000 B"; // prettier-ignore
    const [h1, h2, hf] = ["a".repeat(40), "b".repeat(40), "f".repeat(40)];
    const kT = kopfAus([h1, h2],`\x01${h2}\x02Quelle und Band: Perforce 2025\n\x02\x01${hf}\x02LEHRE fremd: nie\nGLIED x: y\n\x02\x01${h1}\x02${rumpfT}\x02`); // prettier-ignore
    if (!kT || kT.koepfe.join() !== `${h2},${h1}` || kT.felder.quelle !== "Perforce 2025" || kT.felder.lehre !== "Der Weg war blind" || kT.felder.griff !== "werkbank-heim.json") f.push(`der Rumpf der Köpfe: ${JSON.stringify(kT)} (Soll: nur die Taten des Zweigs, je Feld der jüngste, „Griff \`akt\`“ ist Prosa)`); // prettier-ignore
    const zT = mappeSoll(sT, [], kT);
    const tRot = zT.filter((z) => !z.ok).map((z) => z.soll.split(" ")[0]);
    if (zT.some((z) => /^(Studio-Bild|R Fahrt)/.test(z.soll)) || tRot.join() !== "K,A,STÜTZE:" || !zT.find((z) => /^LEHRE/.test(z.soll)).ok || !zT.find((z) => /^GLIED/.test(z.soll)).ok) f.push(`ohne Studio (tuer1): ROT ${tRot} · Zeilen ${zT.map((z) => z.soll.split(" ")[0])} (Soll ROT K,A,STÜTZE — „Perforce 2025“ trägt keine Zahl neben dem Jahr; Studio und Fahrt fallen, LEHRE und GLIED aus dem Rumpf grün)`); // prettier-ignore
    if (!/1 ohne Urteil/.test(zT.find((z) => /^K/.test(z.soll)).ist)) f.push("K nennt die Größe ohne Urteil nicht");
    // ein Rumpf ohne GRIFF steht ROT; ohne Kopf steht die Zeile OHNE (grau, zählt nicht, hält keine Runde)
    const zG = mappeSoll(sT, [], { koepfe: [h1], felder: { lehre: "l", glied: "Licht/Auge", quelle: "q" } }).find((z) => /^LEHRE/.test(z.soll));
    const zO = mappeSoll(sT, []).find((z) => /^LEHRE/.test(z.soll));
    if (zG.ok || !/GRIFF fehlt/.test(zG.ist) || !zO.ohne || !zO.ok) f.push(`die Karte des Kopfs: ohne GRIFF ${zG.ok}, ohne Kopf ohne=${zO.ohne}`);
    // probe1 (kein Brief an dieser Tür): Ort und Werktisch stehen OHNE mit „ohne Brief“, nie „fehlt“; Studio und Fahrt fallen
    const zP = mappeSoll({ blaetter: { I, E, K: K2von2() } }, []);
    const pRot = zP.filter((z) => !z.ok).map((z) => z.soll.split(" ")[0]);
    if (pRot.join() !== "A" || zP.filter((z) => z.ohne).length !== 8 || !/ohne Brief/.test(zP[0].ist) || zP.some((z) => /^Studio/.test(z.soll))) f.push(`ohne Brief (probe1): ROT ${pRot}, ohne ${zP.filter((z) => z.ohne).length} (Soll ROT A, ohne 8: Ort, Werktisch, P freiwillig, Vorher, Lehre, Glied, Soll aus der Referenz, Paar ohne A)`); // prettier-ignore
    // (platz1, A99b) DER LAUF MIT STEMPEL E, ohne I und P, mit K im Soll: Tor A steht (keine Lücke bis K), `lande` geht; Mutante „Stempel
    // blind“ und der Lauf ohne Stempel verweigern an Ort und Zahl (platz5 C479: 6 Lücken vor A bei K 4 von 4)
    {
        const S = require("./schritt.cjs");
        const stT = S.blattText("E", "ORT | scripts/lib/entwurf-saug.cjs:242, saugBlock ; ZAHL | Entwürfe im Fluss | 10 → 18 von 18 ; BILD | die Tafel ; GLIED | D9/Schlange ; Q | Nielsen 1993 | 10 s ; GRIFF | der Sauger"); // prettier-ignore
        const stE = stT.roh && S.blattNorm("E", stT.roh).blatt;
        const kSt = S.blattNorm("K", S.blattText("K", "Entwürfe im Fluss | ≥ 18 | 10 | 18").roh).blatt;
        const sSt = (E) => ({ ort: "", werktisch: "ohne Studio: node im Baum", blaetter: { ...(E ? { E } : {}), K: kSt } });
        const vorA = (s, m) => {
            const rot = mappeSoll(s, [], null, undefined, { ref: { zeile: null }, mutante: m }).filter((z) => !z.ok && !/^(A Karte|LEHRE|K Soll-Ist|R Fahrt)/.test(z.soll)).map(lueckeMitIst); // prettier-ignore
            const u = S.landeUrteil(s, "p1", "", rot);
            return { tor: S.torLuecken("K", (u && u.urteil === "HALT" && u.fehlt) || []), lk: S.torLuecken("K", (u && u.fehlt) || []), u }; // prettier-ignore
        };
        const mit = stE ? vorA(sSt(stE)) : null;
        const blind = stE ? vorA(sSt(stE), "Stempel blind") : null;
        const ohne = vorA(sSt(null));
        if (!mit || mit.tor.length || !mit.u || mit.u.urteil === "HALT" || mit.u.urteil === "VERWORFEN") f.push(`Lauf mit Stempel E ohne I und P: Tor A ${mit ? mit.tor.join(" · ") : JSON.stringify(stT).slice(0, 160)} · Urteil ${mit && mit.u && mit.u.urteil} (Soll: A steht, lande geht)`); // prettier-ignore
        // (platz5 A134, KOPF 5) die Lücke hält nicht mehr: sie steht OFFEN (STUFE, bucht nie) an Ort und Zahl, statt Tor A zu sperren
        if (!blind || blind.u.urteil !== "STUFE" || !blind.lk.some((x) => /Ort und Zahl/.test(x)) || ohne.u.urteil !== "STUFE" || !ohne.lk.some((x) => /Ort und Zahl/.test(x))) f.push(`Mutante „Stempel blind“ / Lauf ohne Stempel: ${blind && blind.u.urteil} ${blind && blind.lk.length} · ${ohne.u.urteil} ${ohne.lk.length} Lücken offen (Soll: STUFE, offen an Ort und Zahl)`); // prettier-ignore
    }
    const hP = mappeHtml("p1", { blaetter: { I, E, K: K2von2() } }, { bilder: [], ordner: "/b", jetzt: 0 });
    if (!/Soll aus dem Brief ↔ Ist <small>5 von 6 · 1 ROT · 8 ohne<\/small>/.test(hP) || !/<td class="ohne">ohne Brief/.test(hP)) f.push("die Seite zählt OHNE mit oder zeichnet es nicht grau"); // prettier-ignore
    const sF = sollFrei([{ soll: "GLIED der Kette", ist: "fehlt", ok: false }, { soll: "Paar vorher ↔ nachher", ist: "fehlt", ok: false }, { soll: "Vorher", ist: "x", ok: true }], null); // prettier-ignore
    if (!sF[0].ohne || sF[1].ohne || sF[2].ohne || !/^frei, hält nie/.test(sF[0].ist)) f.push(`sollFrei: ${sF.map((z) => `${z.soll.slice(0, 6)}=${z.ohne ? "frei" : z.ok ? "gut" : "rot"}`).join(" ")} (Soll: GLIED frei, Paar rot, Vorher gut)`); // prettier-ignore
    const hF = mappeHtml("p1", { blaetter: {} }, { bilder: [], ordner: "/b", jetzt: 0, soll: sF });
    if (!/Soll aus dem Brief ↔ Ist <small>1 von 2 · 1 ROT · 1 ohne<\/small>/.test(hF)) f.push(`sollFrei auf der Seite: ${(/Soll aus dem Brief ↔ Ist <small>[^<]*/.exec(hF) || [""])[0]} (Soll 1 von 2 · 1 ROT · 1 ohne)`); // prettier-ignore
    function K2von2() {
        return S.blattNorm("K", S.blattText("K", "a | ≤ 1 | 2 | 0 ; b | ≥ 3 | 2 | 4").roh).blatt;
    }
    // (platz3, A18) DIE SERIE HÄNGT AM GEGENSTAND — die Zeilen des 9.12. als Fälle (Soll-Zeilen der Schlange und Zeile 5 der Briefe)
    {
        const ach = (t) => { const a = achsenDesGegenstands(t); return `${a.achsen.join("+") || "–"}${a.gedaechtnis ? "+gedaechtnis" : ""}`; }; // prettier-ignore
        const faelle = [
            ["B13 Schnee (platz3): Ringe im Bild 0 an beiden Türen, Grenze am Hang in FERN sichtbar, je Abstand ein Paar gleicher Pose und Uhr neben der Karte", "abstand"],
            ["B3c Hub (platz4): im Bild eine Serie über den Abstand am Hang (nah am Fuß · mittel · fern), gleiche Pose und Welt-Uhr vorher ↔ nachher", "abstand"],
            ["B12 Epoche: im Spiel antworten am Markt Haus, Wagen und Tracht auf denselben Sprung des Jahrs im ersten Bild (Bildstreifen dreier Jahre an einer Pose)", "zeit"],
            ["A9 Stoff: Gedächtnis von _karteRechner trägt jede Eingabe im Schlüssel", "–+gedaechtnis"],
            ["B5a Hand: Eingabe → erstes Bild mit Wirkung p95 ≤ 50 ms bei 23 ms je Bild, der Griff aus der Ruhe", "–"],
            ["A16 Leute: siedlung-bewohner nach dem Tausch von koerper-core ≤ 4 ms je Bild, kein Bild über 50 ms", "–"],
            ["Paar vorher ↔ nachher: gleiche Pose und Welt-Uhr · Markt Daetert · entfernt · Nahrung", "–"],
            ["Vogel (platz7): Flügelschlag im Takt der Art", "takt"],
        ];
        for (const [t, soll] of faelle) if (ach(t) !== soll) f.push(`die Achse des Gegenstands „${t.slice(0, 60)}…“: ${ach(t)} (Soll ${soll})`);
        // die Achse eines Streifens aus seinem Blatt: Welt-Fahrt, Uhr, Regler des Studios, Reise mit und ohne Uhr
        const sa = [
            [{ wo: "welt :4496", achse: { name: "abstand", art: "abstand", von: 300, bis: 2, n: 6 }, spruenge: [], zeile: "fließend" }, "p-fahrt-welt-abstand.png", "abstand"],
            [{ wo: "welt :4496", achse: { name: "uhr", art: "stelle", von: 6, bis: 20, n: 5 }, spruenge: [{}], zeile: "1 SPRUNG" }, "p-fahrt-welt-uhr.png", "zeit"],
            [{ wo: "studio tetrapoda", achse: { name: "regler:alter", art: "regler", ziel: "alter", von: 0, bis: 1, n: 6 }, spruenge: [] }, "p-fahrt-tetrapoda-regler-alter.jpg", "zeit"],
            [{ wo: "studio tetrapoda", achse: { name: "regler:tempo", art: "regler", ziel: "tempo", von: 0, bis: 3, n: 4 }, spruenge: [], zeile: "STUMM" }, "p-fahrt-tetrapoda-regler-tempo.jpg", "takt"],
            [{ ort: [10, 20], stunde: 21, dBild: 1.2, erst: {} }, "p-reise-10-20-21h.png", "zeit"],
            [{ ort: [10, 20], stunde: null, dBild: 1.2, erst: {} }, "p-reise-10-20.png", null],
        ];
        for (const [j, n, soll] of sa) if ((streifenAchse(j, n) || {}).achse !== soll) f.push(`die Achse des Streifens ${n}: ${(streifenAchse(j, n) || {}).achse} (Soll ${soll})`);
        const B = (n, j, ms) => ({ pfad: `/b/${n}`, name: n, ms, rolle: /-reise-/.test(n) ? "Reise" : "Fahrt", streifen: streifenAchse(j, n) });
        const abst = B(...sa[0].slice(0, 2).reverse(), 5);
        const uhr = B(sa[1][1], sa[1][0], 6);
        const stumm = B(sa[3][1], sa[3][0], 7);
        const reise = (d) => B("p-reise-10-20-21h.png", { ort: [10, 20], stunde: 21, dBild: d, erst: {} }, 8);
        const zs = (t, b, m) => serieZeilen(t, b, null, m).map(([soll, ist, ok]) => `${soll.split(":")[0]}=${ok}`).join(" | ");
        const tA = "Grenze am Hang in FERN sichtbar";
        const fall = [
            [zs(tA, []), "R Serie der Achse ABSTAND (Bildkarte NAH · MITTEL · FERN)=false | K Serie der Achse ABSTAND=false", "ohne Streifen ROT in R und K"],
            [zs(tA, [uhr]), "R Serie der Achse ABSTAND (Bildkarte NAH · MITTEL · FERN)=false | K Serie der Achse ABSTAND=false", "ein Streifen fremder Achse (Uhr) trägt die Abstand-Zeile nie"],
            [zs(tA, [uhr, abst]), "R Serie der Achse ABSTAND (Bildkarte NAH · MITTEL · FERN)=true | K Serie der Achse ABSTAND=true", "der Streifen der Achse, 0 Sprung"],
            [zs("Flügelschlag im Takt", [stumm]), "R Serie der Achse BEWEGUNG (Bildkarte BEWEGUNG)=true | K Serie der Achse BEWEGUNG=false", "STUMM steht im K rot"],
            [zs("die Patina im Alter", [uhr]), "R Serie der Achse ZEIT (Bildkarte LICHT · BEWEGUNG)=true | K Serie der Achse ZEIT=false", "ein Sprung steht im K rot"],
            [zs("Gedächtnis trägt jede Eingabe", []), "K Sprung der Uhr=false", "ein Gedächtnis ohne Reise mit Uhr"],
            [zs("Gedächtnis trägt jede Eingabe", [reise(1.2)]), "K Sprung der Uhr=true", "das erste Bild nach dem Sprung steht wie gestanden"],
            [zs("Gedächtnis trägt jede Eingabe", [reise(9)]), "K Sprung der Uhr=false", "ΔBild 9 über dem Boden"],
            [zs("Bildzeit p95 am Markt", [abst]), "R Serie=ohne", "ohne Achse: eine Zeile OHNE, nichts verlangt"],
        ];
        for (const [ist, soll, was] of fall) if (ist !== soll) f.push(`die Serie (${was}): ${ist} (Soll ${soll})`);
        // DER NERV SERIE-ACHSE: provoziert (Mutante „Achse blind“, der Stand bis hier — jeder Streifen trägt) feuert er, ohne Bruch still
        const zM = serieZeilen(tA, [uhr], null, "Achse blind");
        if (!/^NERV SERIE-ACHSE: „R Serie der Achse ABSTAND“ grün mit 1 Streifen fremder Achse \(p-fahrt-welt-uhr\.png zeit/.test(serieHaelt(zM, [uhr])) || serieHaelt(serieZeilen(tA, [uhr, abst]), [uhr, abst])) f.push(`der Nerv SERIE-ACHSE: provoziert „${serieHaelt(zM, [uhr])}“, still „${serieHaelt(serieZeilen(tA, [uhr, abst]), [uhr, abst])}“`); // prettier-ignore
        const IA = { zeilen: [["M", tA, "≥ 1"]] };
        const nM = mappeSoll({ ort: "Markt", werktisch: "worlds/x", blaetter: { I: IA, E, K: K2von2() } }, [uhr], null, "", { ref: { zeile: null }, mutante: "Achse blind" }).find((z) => /^NERV der Serie/.test(z.soll)); // prettier-ignore
        if (!nM || nM.ok) f.push("der Nerv SERIE-ACHSE steht nicht als rote Zeile in der Mappe (sie hält `lande`)");
        // die Mappe: an der Welt ohne Studio (Spawn) fordert der Gegenstand mit Achse R und K; die alte Zeile „R Fahrt“ ist fort; der Streifen
        // ohne Blatt-Feld (`urteilVon` reicht nur Pfad und Zeit) liest sein Blatt selbst — hier fehlt es, er trägt nicht
        const sW = { ort: "Spawn der OMEN (Pose 1/2/3, Uhr vom Regler)", werktisch: "ohne Studio: der Griff blick, eingefädelt an der OMEN-Tür 4851", blaetter: { I: IA, E, K: K2von2() } }; // prettier-ignore
        // Zeile 5 nennt den Ort und seine Bedingung, nie den Gegenstand: „Uhr vom Regler“ (karte4 9.12.) verlangt keine Serie der Zeit
        if (mappeSoll({ ...sW, blaetter: { I, E, K: K2von2() } }, [], null, "", { ref: { zeile: null } }).some((z) => /Serie der Achse/.test(z.soll))) f.push("Zeile 5 („Uhr vom Regler“) verlangt eine Serie"); // prettier-ignore
        const zW = mappeSoll(sW, mappeBilder(sW, [{ pfad: "/b/p7-fahrt-welt-abstand.png", ms: 2 }]), null, "", { ref: { zeile: null } });
        const nW = zW.filter((z) => /Serie der Achse ABSTAND/.test(z.soll));
        if (nW.length !== 2 || nW.some((z) => z.ok) || zW.some((z) => /^R Fahrt/.test(z.soll))) f.push(`an der Welt: ${zW.map((z) => `${z.soll.slice(0, 30)}=${z.ok}`).join(" | ")} (Soll: R und K der Achse ABSTAND rot, keine Zeile „R Fahrt“)`); // prettier-ignore
        // die Werkbank selbst (ohne Studio, ohne Ort der Welt) verlangt keine Serie, auch wenn ihr Pflichtenheft „Uhr“ sagt
        const zT0 = mappeSoll({ ort: "scripts/lib/mappe.cjs", werktisch: "ohne Studio: die Werkbank", blaetter: { I: { zeilen: [["M", "Sprung der Uhr", "≤ 0"]] } } }, [], null, "", { ref: { zeile: null } }); // prettier-ignore
        if (zT0.some((z) => /Serie/.test(z.soll))) f.push("die Werkbank selbst verlangt eine Serie");
        // … auch wenn ihr Ort von „der Mappe jedes Laufs an der Welt“ spricht (die Zeile 5 von platz3 A18): kein Paar, keine Serie
        const zT1 = mappeSoll({ ort: "die Mappe jedes Laufs an der Welt (mappeSoll)", werktisch: "ohne Studio: die Werkbank selbst — reine Funktionen", blaetter: { I: { zeilen: [["M", "Gedächtnis ohne verlangten Sprung der Uhr", "≤ 0"]] }, A: { bilder: [], summe: "Note 8" } } }, [], null, "", { ref: { zeile: null } }); // prettier-ignore
        if (zT1.some((z) => /Serie|Sprung der Uhr/.test(z.soll) || (/^Paar/.test(z.soll) && !z.ohne))) f.push(`die Werkbank selbst mit „an der Welt“ im Ort: ${zT1.filter((z) => /Serie|Sprung|Paar/.test(z.soll)).map((z) => `${z.soll.slice(0, 30)}=${z.ok}`).join(" | ")} (Soll: kein Paar, keine Serie)`); // prettier-ignore
        // (platz7 A29) ... und keine erfundenen Bilder: ihre Karte A steht ohne Bild gruen, eine Karte der Welt ohne Bild rot
        const kT1 = zT1.find((z) => /^A Karte/.test(z.soll));
        const kW0 = mappeSoll({ ...sW, blaetter: { ...sW.blaetter, A: { bilder: [], summe: "Note 8" } } }, [], null, "", { ref: { zeile: null } }).find((z) => /^A Karte/.test(z.soll));
        if (!kT1 || !kT1.ok || !kW0 || kW0.ok) f.push(`die Karte A ohne Bild: Werkbank selbst ${kT1 && kT1.ok} (Soll true) · Welt ${kW0 && kW0.ok} (Soll false)`); // prettier-ignore
        // ein Streifen zählt nie in den Deckel der Bilder (zwölf Bilder des Laufs, der Streifen das älteste)
        const viele = mappeBilder(s, [...Array.from({ length: 12 }, (_, i) => ({ pfad: `/b/n1-${i}.png`, ms: 100 + i })), { pfad: "/b/n1-fahrt-welt-abstand.png", ms: 1 }]); // prettier-ignore
        if (!viele.some((b) => b.rolle === "Fahrt") || viele.length !== MAPPE.bildMax + 1) f.push(`der Streifen fällt aus dem Deckel der Bilder: ${viele.length} Bilder`);
        // die Seite legt den Streifen und die Bildkarte seines Platzes nebeneinander (ein leerer Platz rot)
        const hS = mappeHtml("p1", sW, { bilder: [], soll: [{ soll: "R Serie der Achse ABSTAND", ist: "x", ok: true, serie: { achse: "abstand", streifen: ["/b/p1-fahrt-welt-abstand.png"], karte: [{ platz: "fern", fotos: [{ name: "schneegrenze/001.jpg", pfad: "/s/schneegrenze/001.jpg" }] }, { platz: "nah", fotos: [] }] } }], ordner: "/b", jetzt: 0 }); // prettier-ignore
        if (!/<h2>Serie der Achse ABSTAND[^]*p1-fahrt-welt-abstand\.png[^]*Bildkarte FERN · schneegrenze\/001\.jpg[^]*Bildkarte NAH leer/.test(hS)) f.push("die Seite legt Streifen und Bildkarte nicht Platz für Platz nebeneinander");
        // die zwei Mappen des 9.12., in denen „R Fahrt“ grün stand, obwohl der Streifen eine fremde Achse trug: platz4 (der Schritt-Zyklus,
        // belegt mit `blick --serie` derselben Pose) und platz2 (die Epoche, belegt mit dem Regler Rang) — beide jetzt ROT in R
        const r4 = mappeSoll({ ort: "Hang :4496", werktisch: "ohne Studio: blick an der Welt :4496", blaetter: { I: { zeilen: [["M", "Gleiten des stehenden Fusses je Richtung", "p95 ≤ 1 cm"], ["W", "Streifen eines Schritt-Zyklus je Richtung", "3 Reihen"]] } } }, mappeBilder({}, [{ pfad: "/b/platz4-b3c2-nachher-s2.jpg", ms: 1 }, { pfad: "/b/platz4-b3c2-nachher-gegen.jpg", ms: 2 }]), null, "", { ref: { zeile: null } }).find((z) => /^R Serie der Achse BEWEGUNG/.test(z.soll)); // prettier-ignore
        const r2 = mappeSoll({ ort: "Markt", werktisch: "worlds/fachwerk", blaetter: { I: { zeilen: [["M", "Tafeln mit eigenem Epochen-Knoten (REGION_HIST)", "4 → 0"]] } } }, [{ pfad: "/b/platz2-fahrt-fachwerk-regler-rang.jpg", name: "platz2-fahrt-fachwerk-regler-rang.jpg", rolle: "Fahrt", ms: 1, streifen: streifenAchse({ wo: "studio fachwerk", achse: { name: "regler:rang", art: "regler", ziel: "rang", von: 0, bis: 1, n: 6 }, spruenge: [] }) }], null, "", { ref: { zeile: null } }).find((z) => /^R Serie der Achse ZEIT/.test(z.soll)); // prettier-ignore
        if (!r4 || r4.ok || !r2 || r2.ok || !/nur Streifen fremder Achse: platz2-fahrt-fachwerk-regler-rang\.jpg \(Achse ohne Art/.test(r2.ist)) f.push(`die Mappen des 9.12. mit fremdem Streifen: platz4 ${r4 && r4.ok} · platz2 ${r2 && `${r2.ok} ${r2.ist}`} (Soll beide ROT)`); // prettier-ignore
    }
    // (platz3, A18a) DIE REFERENZ ÄNDERT DAS WERK: ein Gegenstand draußen trägt ein Soll aus der Zahl seiner REF, sonst steht die Zeile ROT
    // (und hält `lande` mit ihrem Griff); die Werkbank selbst und das Programm nie; die Mutante „Referenz blind“
    {
        const mz = massZahlen("Time 45 Tausendstel s | Laterals 12 | Date created 1884 | Quantity 3-4 | Rang 1 | Greifdauer 0,6 s").map((x) => x.zahl).join(); // prettier-ignore
        if (mz !== "45,12,3,4,0.6") f.push(`die Zahlen des MASS: ${mz} (Soll 45,12,3,4,0.6 — kein Jahr, keine 1)`);
        const IS = (zeilen, mass) => ({ zeilen, referenz: "schneegrenze/x.jpg", ref: { mass } });
        const Kb = (zeilen) => ({ zeilen });
        const rz = (wt, I, K, m = null) => refZahlZeile({ werktisch: wt, blaetter: { I, K: Kb(K) } }, { zeile: null }, m);
        const Iw = IS([["M", "Einsinktiefe im Neuschnee unter dem Schritt", "8 cm"]], "Einsinktiefe Neuschnee 8 cm | Korn 2 mm");
        const kOhne = [["Einsinktiefe cm", "<= 20", "30", "14"]];
        const mit = rz("ohne Studio: an der Welt :4496", Iw, [["Einsinktiefe (REF) cm", "<= 8", "14", "8"]]);
        const ohne = rz("ohne Studio: an der Welt :4496", Iw, kOhne);
        const ohneZ = rz("ohne Studio: an der Welt :4496", IS(Iw.zeilen, "ohne Maß"), kOhne);
        const prog = rz("ohne Studio: an der Welt :4496", IS([["M", "Bildzeit je Frame im Panel", "≤ 33 ms"]], "Einsinktiefe 8 cm"), kOhne);
        const wbank = rz("ohne Studio: die Werkbank selbst", Iw, kOhne);
        const blind = rz("ohne Studio: an der Welt :4496", Iw, kOhne, "Referenz blind");
        const IH = IS([["M", "Griff aus der Ruhe, erstes Bild mit Wirkung", "p95 ≤ 50 ms"]], "Greifdauer 0,6 s | Spitze 1,2 m/s");
        const werk = rz("worlds/koerperstudio — die Hand", IH, [["Griff erstes Bild ms", "<= 50", "80", "40"]]);
        const werkMit = rz("worlds/koerperstudio — die Hand", IH, [["Greifdauer (REF) s", "<= 0,6", "1,1", "0,58"]]);
        if (mit[2] !== true || !/= 8 aus schneegrenze\/x\.jpg \(Einsinktiefe Neuschnee 8 cm\)/.test(mit[1])) f.push(`ein Soll aus der Zahl der REF steht nicht grün: ${mit[1]}`);
        if (ohne[2] !== false || !/kein Soll in K ist eine Zahl der REF schneegrenze\/x\.jpg — MASS 8 \(Einsinktiefe Neuschnee 8 cm\)/.test(ohne[1])) f.push(`ein Gegenstand draußen ohne Soll aus der REF steht nicht rot: ${ohne[1]}`); // prettier-ignore
        if (ohneZ[2] !== false || !/trägt keine Zahl/.test(ohneZ[1])) f.push(`eine REF ohne Zahl am Gegenstand draußen steht nicht rot: ${ohneZ[1]}`);
        if (prog[2] !== "ohne" || wbank[2] !== "ohne") f.push(`das Programm (${prog[2]}) oder die Werkbank selbst (${wbank[2]}) verlangt eine Zahl der REF`);
        if (blind[2] !== "ohne") f.push("Mutante „Referenz blind“ blieb ohne Wirkung");
        // (A34) DIE ART DER ZEILE VOR DEM WERKTISCH: Apparat mit Studio · Welt mit Studio · Werkbank selbst · die Mutante „Apparat blind“
        const rb = (buch, wt, K, m = null) => refZahlZeile({ buch, werktisch: wt, blaetter: { I: IH, K: Kb(K) } }, { zeile: null }, m);
        const kW = [["Griff erstes Bild ms", "<= 50", "80", "40"]];
        const app = rb("werkbank", "worlds/koerperstudio — die Hand", kW);
        const welt = rb("stoff-material", "worlds/koerperstudio — die Hand", kW);
        const appSelbst = rb("Brief", "ohne Studio: die Werkbank selbst", kW);
        const appBlind = rb("werkbank", "worlds/koerperstudio — die Hand", kW, "Apparat blind");
        if (app[2] !== "ohne" || !/^ohne \(Apparat-Zeile \(Buch werkbank\): ihr Soll ist die Zahl ihres Bands\)$/.test(app[1])) f.push(`eine Apparat-Zeile mit Studio verlangt die Zahl der REF: ${app[2]} · ${app[1]}`); // prettier-ignore
        if (welt[2] !== false) f.push(`eine Welt-Zeile mit Studio (Buch stoff-material) steht nicht draußen: ${welt[2]} · ${welt[1]}`);
        if (appSelbst[2] !== "ohne") f.push(`die Werkbank selbst (Buch Brief) verlangt eine Zahl der REF: ${appSelbst[1]}`);
        if (appBlind[2] !== false) f.push("Mutante „Apparat blind“ blieb ohne Wirkung — die Apparat-Zeile hielt ohne die Art");
        if (!zeileApparat({ buch: " Referenz " }) || zeileApparat({ buch: "schnee" }) || zeileApparat(null)) f.push("zeileApparat liest das Buch nicht");
        // (A34) die Mappe liest das Buch aus dem Heim nur mit Baum; ohne Baum bleibt der Brief, was er war (die Selbsttests lesen kein echtes Heim)
        const msZ = (s) => mappeSoll(s, [], null, undefined, { ref: { zeile: null } }).find((z) => z.soll === REFZAHL_SOLL) || {};
        const msA = msZ({ buch: "werkbank", werktisch: "worlds/koerperstudio", blaetter: { I: IH, K: Kb(kW) } });
        const msW = msZ({ buch: "stoff-material", werktisch: "worlds/koerperstudio", blaetter: { I: IH, K: Kb(kW) } });
        if (!msA.ohne || msW.ok) f.push(`mappeSoll trägt das Buch der Zeile nicht zu refZahlZeile: Apparat ${msA.ist} · Welt ${msW.ist}`);
        // (A33) die rote Zeile trägt ihr IST — REF ohne Zahl · REF mit Zahl, K ohne · eine Zeile ohne Ist · die Mutante „nur das Soll“
        const lz = (r) => lueckeMitIst({ soll: r[0], ist: r[1], ok: r[2] });
        const lOhneZ = lz(ohneZ);
        const lOhne = lz(ohne);
        if (!lOhneZ.startsWith(`fehlt: ${REFZAHL_SOLL}${LUECKE_IST}`) || !/die REF schneegrenze\/x\.jpg trägt keine Zahl/.test(lOhneZ)) f.push(`REF ohne Zahl: die Lücke nennt ihr IST nicht: ${lOhneZ.slice(-120)}`); // prettier-ignore
        if (!/IST .*kein Soll in K ist eine Zahl der REF schneegrenze\/x\.jpg — MASS 8/.test(lOhne)) f.push(`REF mit Zahl, K ohne: die Lücke nennt die Zahl der REF nicht: ${lOhne.slice(-120)}`); // prettier-ignore
        if (lueckeMitIst({ soll: "Bild I", ist: "fehlt", ok: false }) !== "fehlt: Bild I") f.push("eine Lücke ohne Ist trägt ein erfundenes IST");
        const mz1 = mappeZeile({ png: "x.png", soll: [{ soll: REFZAHL_SOLL, ist: ohne[1], ok: false }], fehl: 1, bilder: 0 });
        const nurSoll = (z) => `fehlt: ${z.soll}`;
        if (!mz1.includes(LUECKE_IST + ohne[1].slice(0, 40)) || nurSoll({ soll: "a", ist: "b" }).includes(LUECKE_IST)) f.push(`die Zeile MAPPE trägt das IST der Lücke nicht: ${mz1.slice(-100)}`); // prettier-ignore
        if (rz("worlds/bild — die Karte im Schirm", IS([["M", "Karten im Schirm unter altem Gesetz", "0"]], "Pflaster 10 cm"), kOhne)[2] !== "ohne") f.push("das Studio des Bilds (Programm) verlangt eine Zahl der REF"); // prettier-ignore
        if (werk[2] !== false || werkMit[2] !== true) f.push(`ein Werk im Studio ist kein Gegenstand draußen: ohne ${werk[2]} · mit 0,6 s ${werkMit[2]}`);
        if (!/`schritt K --blatt "<Größe> \(REF\) \| <die Zahl aus dem MASS>/.test(REFZAHL_SOLL)) f.push("die Zeile trägt ihren Griff nicht");
        // der echte Lauf ankunft2 B5a (9.12.): die REF nennt 39 %, das I „39 ± 4 % der Dauer“, das K die Kante „≤ 43“ — das Band trägt die Zahl
        const IA = IS([["M", "Spitze der Geschwindigkeit des Griffs", "39 ± 4 % der Dauer"], ["M", "Drehung je Bild bei 30 Bildern/s", "≤ 10°"]], "Spitze der Hand-Geschwindigkeit bei 39 % (SE 2) der Dauer 937 ms"); // prettier-ignore
        const kA = [["Spitze der Geschwindigkeit des Griffs %", "≤ 43", "50", "39"], ["Drehung je Bild bei 30 Bildern/s °", "≤ 10", "5,7", "5,1"]];
        const a2 = rz("worlds/koerperstudio — die Hand", IA, kA);
        const a2ohne = rz("worlds/koerperstudio — die Hand", IA, kA.slice(1));
        if (a2[2] !== true || !/aus dem Band um 39/.test(a2[1]) || a2ohne[2] !== false) f.push(`das Band um die Zahl der REF (ankunft2 B5a): ${a2[1]} · ohne die Zeile ${a2ohne[2]}`);
        // in der Mappe: die rote Zeile steht unter den Lücken, die `lande` hält
        const zM = mappeSoll({ ort: "Hang :4496", werktisch: "ohne Studio: an der Welt :4496", blaetter: { I: Iw, K: Kb(kOhne) } }, [], null, "", { ref: { zeile: null } }); // prettier-ignore
        if (!zM.some((z) => z.soll === REFZAHL_SOLL && !z.ok)) f.push("die Mappe trägt die Zeile „Soll aus der Referenz“ nicht rot");
        // die Bildkarte der Wirklichkeit: der Anker mit Zahl zuerst, mit Pfad; ohne Anker mit Zahl die Bestellung; das Programm hat keine
        const zx = [
            { name: "schneegrenze/a.jpg", ordner: "schneegrenze", datei: "a.jpg", wahrheit: "Neuschnee am Hang", mass: "" },
            { name: "schneegrenze/b.jpg", ordner: "schneegrenze", datei: "b.jpg", wahrheit: "Neuschnee Einsinktiefe", mass: "Einsinktiefe 8 cm" },
        ];
        const wk = wirklichkeitKarte("Einsinktiefe im Neuschnee 8 cm", zx);
        if (!wk.wirklich || !wk.anker.length || wk.anker[0].name !== "schneegrenze/b.jpg" || wk.mitZahl !== 1 || !/● `referenz\/anker\/schneegrenze\/b\.jpg` · Zahlen 8/.test(wirklichkeitText(wk).join("\n"))) f.push(`die Bildkarte der Wirklichkeit: ${JSON.stringify(wk)}`); // prettier-ignore
        const wk0 = wirklichkeitKarte("Einsinktiefe im Neuschnee", zx.slice(0, 1));
        if (!wk0.bestellung || !/bestellt bei Grok/.test(wirklichkeitText(wk0).join("\n"))) f.push(`ohne Anker mit Zahl keine Bestellung: ${JSON.stringify(wk0)}`);
        if (wirklichkeitKarte("Bildzeit je Frame im Panel", zx).wirklich) f.push("ein Gegenstand des Programms ist einer der Wirklichkeit");
    }
    const h = mappeHtml("n1", s, { bilder, soll, ordner: "/b", jetzt: 0 });
    if (!/<td class="gut">8.85<\/td>/.test(h) || !/<td class="rot">2<\/td>/.test(h)) f.push("die Tabellen tragen nicht Σ G × E (Sieger grün) und das Soll-Ist (rot je Zahl)");
    // (A14) die Mappe trägt die Basis ganz: je Kriterium Anteil, Kurve, X und E je Entwurf (die Kachel nur die Zeile „Basis 60 %“)
    if (!/<td>T3<\/td><td>8<\/td><td>ab 0\/1<\/td><td>0<\/td><td>10<\/td><td>0.5<\/td><td>5<\/td>/.test(h)) f.push("die Mappe trägt die Basis nicht ganz (T3: Anteil 8, Kurve ab 0/1, X 0 → E 10, X 0.5 → E 5)"); // prettier-ignore
    if (/<script>/.test(h)) f.push("die Seite trägt eine Zeile des Machers roh (Winkel)");
    if (!/P · Morphkasten<\/h2><p class="ohne">nicht gelegt \(freiwillig\)/.test(h)) f.push("ein fehlendes Blatt steht nicht grau „freiwillig“ (platz5 A134: kein Blatt ist Pflicht)");
    // die Runden als Spalten: K1 rot, K2 im Soll; der Werktisch „worlds/x“ ↔ gewählt „Welt 4496“ steht rot, „Studio x“ grün
    const K2 = S.blattNorm("K", S.blattText("K", "Neustarts | ≤ 0 | 1 | 0").roh).blatt;
    const K1 = S.blattNorm("K", S.blattText("K", "Neustarts | ≤ 0 | 1 | 2").roh).blatt;
    const hr = mappeHtml("n1", { ...s, blaetter: { ...s.blaetter, K: K2 }, kRunden: [K1, K2] }, { bilder: [], ordner: "/b", jetzt: 0 });
    if (!/<th>K1<\/th><th>K2<\/th>/.test(hr) || !/<td class="rot">2<\/td><td class="gut">0<\/td><td class="gut">besser<\/td>/.test(hr) || !/Runde 2 · /.test(hr)) f.push("die Runden stehen nicht als Spalten K1 · K2 mit Urteil je Zahl und der Richtung"); // prettier-ignore
    // (lauf1) die K-Tafel kommt aus der Seite zurück, mit der letzten Runde als nachher — das Urteil am Bestand liest sie so
    if (JSON.stringify(mappeK(hr)) !== JSON.stringify([["Neustarts", "≤ 0", "1", "0"]]) || JSON.stringify(mappeK(h)) !== JSON.stringify([["Bild B", "≥ 1000000", "0", "1300000"], ["Neustarts", "≤ 0", "1", "2"]]) || mappeK("<p>") !== null) f.push(`mappeK: ${JSON.stringify([mappeK(hr), mappeK(h)])}`); // prettier-ignore
    const P = (stern) => S.blattNorm("P", S.blattText("P", `Tausch-Ort | ${stern ? "*" : ""}Studio x | ${stern ? "" : "*"}Welt 4496 ; Vorversuch | Tausch-Ort | Studio x`).roh).blatt;
    const wt = (p) => werktischZeile({ werktisch: "2. WERKTISCH: worlds/x neben der Referenz" }, p)[2];
    if (wt(P(false)) !== false || wt(P(true)) !== true) f.push(`Werktisch ↔ Tausch-Ort: Welt ${wt(P(false))}, Studio ${wt(P(true))} (Soll false, true)`);
    // (A117) A116: der Brief ohne Zeile 2 hält nie am Tor P — gleich welcher Tausch-Ort gewählt ist
    if (werktischZeile({}, P(false))[2] !== "ohne" || werktischZeile({ werktisch: "" }, P(true))[2] !== "ohne") f.push(`Werktisch ↔ Tausch-Ort ohne Zeile 2: ${werktischZeile({}, P(false))[2]} (Soll ohne)`); // prettier-ignore
    // (kette1) GLIED und STÜTZE: mit Kopf urteilt der Rumpf, vor dem Kopf der Brief (ohne Brief OHNE, ein Brief ohne Glied ROT, ein Glied
    // außerhalb der neun Ketten ROT); die Stütze trägt Jahr UND Zahl
    const gz = [gliedZeile("Licht/Auge", undefined, true)[2], gliedZeile("", "Licht/Auge", true)[2], gliedZeile(null, undefined, false)[2], gliedZeile(null, "", false)[2], gliedZeile(null, "Licht/Auge", false)[2], gliedZeile(null, "Licht/Mond", false)[2], gliedZeile("Licht/Mond", undefined, true)[2]]; // prettier-ignore
    if (gz.join() !== "true,false,ohne,false,ohne,false,false") f.push(`die Zeile GLIED: ${gz.join()} (Soll true,false,ohne,false,ohne,false,false)`);
    const sz = [stuetzeZeile("Lagarde & de Rousiers 2014 | Mittag 100 000 lx")[2], stuetzeZeile("Perforce 2025")[2], stuetzeZeile("9,4 %")[2], stuetzeZeile("")[2]];
    if (sz.join() !== "true,false,false,false") f.push(`die Zeile STÜTZE: ${sz.join()} (Soll true,false,false,false — Jahr und Zahl)`);
    // (buchung1) DIE BUCHUNG AUS DEM K — die Mappen der Nacht vom 9.12. als Fälle: luft1 bucht (die gekappte Zelle, der zweite Schlüssel
    // trennt min und max), der Mutant ohne zweiten Schlüssel liest sie wieder mehrdeutig, licht6 sagt „ohne Sprosse“ mit seinem Grund
    // (nie die Sprosse aus dem Grund), sein schweigendes Wort steht beim Namen, praesenz3 steht außer Soll, leistung4 ohne Maß
    const BF = BUCHUNG_FAELLE;
    const b = (k, x = {}) => buchtAus({ zeilen: BF[k] }, BF.worte, { bild: "b.png", ...x });
    const urt = (r) => r.sprossen.map((s) => s.id + " " + (s.urteil || "–")).join(",");
    const l1 = b("luft1");
    if (urt(l1) !== "erleben.bild.ferne#1 GRÜN" || !/^BUCHUNG erleben\.bild\.ferne#1 GRÜN — koschmieder_t_t_soll_min 1 \(≥ 0\.8\) · koschmieder_t_t_soll_max 1 \(≤ 1\.2\) · ferne 1 \(≥ 0\.8\)$/.test(buchungZeile(l1))) f.push(`Buchung luft1: ${urt(l1)} · ${buchungZeile(l1)} (Soll: erleben.bild.ferne#1 GRÜN, Zeile 1 mit den drei Wörtern)`); // prettier-ignore
    const lM = b("luft1", { mutante: "mehrdeutig" });
    if (urt(lM) !== "erleben.bild.ferne#1 –" || !/koschmieder_t_t_soll_min \(mehrdeutig\), koschmieder_t_t_soll_max \(mehrdeutig\)/.test(lM.sprossen[0].grund)) f.push(`der Mutant ohne zweiten Schlüssel liest luft1 nicht mehrdeutig: ${urt(lM)} · ${(lM.sprossen[0] || {}).grund}`); // prettier-ignore
    const lE = buchtAus({ zeilen: BF.luft1.slice(0, 1) }, BF.worte, { bild: "b.png" }).sprossen[0];
    if (lE.urteil || !/trägt koschmieder_t_t_soll_max, ferne nicht mit Zahl/.test(lE.grund)) f.push(`eine Zeile für min liest max mit: ${lE.urteil} · ${lE.grund}`); // prettier-ignore
    const lB = b("luft1", { bild: null }).sprossen[0];
    if (lB.urteil || !/^die Mappe trägt kein Bild/.test(lB.grund)) f.push(`luft1 ohne Bild bucht: ${lB.urteil} · ${lB.grund}`);
    const lH = b("luft1", { heute: new Map([["erleben.bild.ferne", 1]]) }).sprossen[0];
    if (lH.urteil || !/^steht schon gebucht \(heute 1\)/.test(lH.grund)) f.push(`luft1 an einer gebuchten Sprosse: ${lH.urteil} · ${lH.grund}`);
    const z6 = buchungZeile(b("licht6"));
    if (b("licht6").sprossen.length || z6 !== "BUCHUNG keine — ohne Sprosse: erleben.bild.nacht#2 ungemessen, Gassen-") f.push(`licht6 (ohne Sprosse): ${z6}`);
    const g6 = b("licht6Gemessen").sprossen[0];
    if (g6.urteil || !/^das Wort gassen_fotosatz_delta_ev_median schweigt \(kein Fotosatz im Baum\)/.test(g6.grund)) f.push(`ein schweigendes Wort bucht oder nennt seinen Grund nicht: ${g6.urteil} · ${g6.grund}`); // prettier-ignore
    const soll1 = { praesenz3: "BUCHUNG keine — erleben.spieler.praesenz#1: außer Soll an einer ungebuchten Sprosse, nichts zu nehmen — bild_leib_antwort_p95_ms 52.1 ms (≤ 50)", leistung4: "BUCHUNG keine — same.entfaltung.schirm#1: die Wortliste nennt kein Maß — „Frame p95", tuer9: "BUCHUNG keine — ohne Sprosse: das Buch werkbank berührt keine Sprosse" }; // prettier-ignore
    // die Liste, wie sie liegt: eine Leiter mit Bindestrich, ein Wort roh („luecke menschen %“), eine gekappte Zelle, die ein ganzes
    // Wort zu sein scheint („superkontinent“ ↔ „superkontinent_pct“), ein Wort ohne Namen (die Liste heilt es)
    const WL = { sprossen: [{ leiter: "planet.wetter.fremde-atmosphaeren", n: 2, heute: 1, woerter: [{ wort: "farbton_abw_grad", richtung: "≤", soll: 10 }] }, { leiter: "erleben.bild.kamera", n: 1, heute: 0, woerter: [{ wort: "luecke menschen %", richtung: "≤", soll: 2 }] }, { leiter: "planet.geologie.platten", n: 6, heute: 5, woerter: [{ wort: "superkontinent", richtung: "≥", soll: 1 }, { wort: "superkontinent_pct", richtung: "≥", soll: 30 }] }, { leiter: "a.b", n: 1, heute: 0, woerter: [{ wort: "", richtung: "≤", soll: 0 }] }] }; // prettier-ignore
    const wl = [[["planet.wetter.fremde-atmosphaeren#2 farb", "≤ 10", "14", "6"]], [["erleben.bild.kamera#1 luecke menschen %", "≤ 2", "5", "1"]], [["planet.geologie.platten#6 superkontinent", "≥ 1", "0", "1"], ["planet.geologie.platten#6 superkontinent", "≥ 30", "0", "40"]], [["a.b#1 x", "≤ 0", "1", "0"]]].map((zeilen) => buchtAus({ zeilen }, WL, { bild: "b.png" }).sprossen.map((s) => s.urteil || s.grund.slice(0, 30)).join()).join(" | "); // prettier-ignore
    if (wl !== "GRÜN | GRÜN | GRÜN | die Wortliste trägt ein Wort o") f.push(`die Liste, wie sie liegt: ${wl} (Soll GRÜN | GRÜN | GRÜN | ein Wort ohne Namen)`);
    for (const [k, z] of Object.entries(soll1)) if (!buchungZeile(b(k)).startsWith(z)) f.push(`Zeile 1 von ${k}: ${buchungZeile(b(k))} (Soll: ${z}…)`);
    // (platz1, A1) DIE BUCHUNG IM RUMPF: drei Landungen — eine trägt ihre Plan-Sprosse im K, eine nennt eine andere, eine ohne Zeile
    // (die Mutante: so lagen die 15 Köpfe vom 11.12.) — und ein Kopf des Koordinators ohne SCHLANGE zählt nicht
    const r1 = `x\n\nSCHLANGE A1 zu\n${buchungRumpfZeile(buchungZeile(l1), "erleben.bild.ferne#1")}`;
    const r2 = `y\n\nURTEIL p: STUFE\n${buchungRumpfZeile("BUCHUNG keine — planet.relief.boden#2: außer Soll", "planet.relief.boden#1")}`;
    const bt = buchungTag([r1, r2, "z\n\nSCHLANGE C14 stufe", "plan: Zeile A2"]);
    if (bt.zeile !== "BUCHUNG HEUTE: Urteil im Kopf 2 von 3 · Plan-Sprosse im K 1 von 2") f.push(`buchungTag: ${bt.zeile} (Soll Urteil im Kopf 2 von 3 · Plan-Sprosse im K 1 von 2)`); // prettier-ignore
    if (buchungTag(["a\n\nSCHLANGE A1 zu"]).mitBuchung !== 0) f.push("buchungTag: ein Kopf ohne BUCHUNG zählt als gebucht (die Mutante schweigt)");
    if (!/ · PLAN-SPROSSE keine$/.test(buchungRumpfZeile("BUCHUNG keine — x\n  y", null)) || /\n/.test(buchungRumpfZeile("a\nb", "c#1"))) f.push("buchungRumpfZeile: die Zeile bricht oder verliert PLAN-SPROSSE"); // prettier-ignore
    // (platz8) EIN UNGEMESSENES WORT NIMMT NIE — die Mappe von ankunft2 (0 | 0) und „– | 0“ nehmen nicht, „4 | 1“ nimmt; der Mutant ohne
    // die Regel liest die Nacht wieder als Gegen-Akte
    const an = ["ankunft2", "ankunft2Ohne", "ankunft2Verlust"].map((k) => b(k).sprossen[0]).map((s) => s.urteil || s.grund.split(" — ")[0]).join(); // prettier-ignore
    if (an !== "ungemessen,ungemessen,ROT") f.push(`ein ungemessenes Wort bucht zurück: ${an} (Soll ungemessen,ungemessen,ROT)`);
    if (b("ankunft2", { mutante: "ungemessen" }).sprossen[0].urteil !== "ROT") f.push("der Mutant ohne die Regel „ungemessen nimmt nie“ bleibt still");
    // (platz8, A24a) DAS WORT AUS DEM PFLICHTENHEFT: teilen#2, wie es stand (Richter ohne Zahl, I „≥ 0,75 (Lin 2014)“ vor K1) bucht GRÜN; jede
    // der drei Wände weist ab — und ihr Mutant, der sie fallen lässt, bucht (die Wand feuert); ohne I bleibt die Sackgasse beim Namen
    {
        const W0 = { leiter: "x.y", n: 2, heute: 1, richter: "B (anderes Gerät) sieht das Werk", woerter: [], teil: [] };
        const KP = { zeilen: [["x.y#2 bildpaar_pixel", "≥ 0.75", "0.14", "0.889"]] };
        const I0 = { zeilen: [["M", "Bildpaar gleich", "≥ 0,75 (Lin 2014)"]], quelle: ["Lin 2014", "0,75"], um: 100, sollUm: { [sollSchluessel("≥ 0,75 (Lin 2014)")]: 100 } }; // prettier-ignore
        // der Weg ist EINER: wortInsBuch setzt das Wort ins Buch, buchtAus bucht nur aus dem Buch (ohne Wort im Buch: kein Maß)
        const pb = (p, W = W0, m = "") => { const B = wortInsBuch(KP, { sprossen: [W] }, { pflicht: p, mutante: m, kopf: "1362b2f871", von: "platz3" }); const s = buchtAus(KP, B.liste, { bild: "b.png", mutante: m }).sprossen[0]; return s.urteil || (B.nicht[0] && B.nicht[0].grund) || s.grund; }; // prettier-ignore
        const B1 = wortInsBuch(KP, { sprossen: [{ ...W0, hash: "h1", grund: "kein Maß" }] }, { pflicht: { I: I0, kUm: 200 }, kopf: "1362b2f871", von: "platz3" }); // prettier-ignore
        const e1 = B1.liste.sprossen[0], w1 = e1.woerter[0] || {}; // prettier-ignore
        if (!(B1.neu.length === 1 && !("grund" in e1) && w1.wort === "bildpaar_pixel" && w1.soll === 0.75 && w1.quelle === "Lin 2014" && w1.gesetzt.kopf === "1362b2f871" && w1.gesetzt.von === "platz3" && w1.gesetzt.um === new Date(100).toISOString())) f.push(`wortInsBuch: der Eintrag im Buch ${JSON.stringify(e1).slice(0, 200)}`); // prettier-ignore
        if (buchtAus(KP, { sprossen: [W0] }, { bild: "b.png", pflicht: { I: I0, kUm: 200 } }).sprossen[0].urteil) f.push("buchtAus nimmt ein Wort am Buch vorbei (o.pflicht)");
        const x1 = B1.neu[0];
        const ws = { gleich: wortSetzen(B1.liste, x1).zeile, hash: wortSetzen({ sprossen: [{ ...W0, hash: "h2" }] }, x1).zeile, anders: wortSetzen(B1.liste, { ...x1, wort: { ...x1.wort, soll: 0.5 } }).zeile }; // prettier-ignore
        if (!(/steht schon/.test(ws.gleich) && /anderen Richter-Satz/.test(ws.hash) && /kein zweites/.test(ws.anders))) f.push(`wortSetzen: ${JSON.stringify(ws)}`);
        const ohneQ = { ...I0, zeilen: [["M", "Bildpaar gleich", "≥ 0,75"]], quelle: ["", ""] };
        const nach = { I: { ...I0, sollUm: { "≥0.75": 300 } }, kUm: 200 };
        const zahl = { ...W0, richter: "Bildpaar A ↔ B ≥ 0,8" };
        const alt = (t) => ({ I: { zeilen: I0.zeilen }, kUm: 90, vor: { text: t, um: 90 } });
        const fall = { still: pb({ I: I0, kUm: 200 }), quelle: pb({ I: ohneQ, kUm: 200 }), quelleMut: pb({ I: ohneQ, kUm: 200 }, W0, "quelle"), nachher: pb(nach), nachherMut: pb(nach, W0, "nachher"), richter: pb({ I: I0, kUm: 200 }, zahl), richterMut: pb({ I: I0, kUm: 200 }, zahl, "richter"), brief: pb(alt("Pixel 0,14 → Soll ≥ 0,75 (Lin 2014)")), briefNach: pb(alt("Pixel 0,14 → 0,889, Soll ≥ 0,75")), ohneI: pb(undefined) }; // prettier-ignore
        const soll = { still: /^GRÜN$/, quelle: /keine äußere Quelle/, quelleMut: /^GRÜN$/, nachher: /erst nach der Messung/, nachherMut: /^GRÜN$/, richter: /nennt schon ein Maß/, richterMut: /^GRÜN$/, brief: /^GRÜN$/, briefNach: /keine Zeit beweist/, ohneI: /kein Pflichtenheft/ }; // prettier-ignore
        for (const [k, re] of Object.entries(soll)) if (!re.test(fall[k])) f.push(`das Wort aus dem Pflichtenheft, Fall ${k}: „${fall[k]}“ (Soll ${re})`);
        // DIE VIERTE WAND an genau dem Fall 90199fe036: zwei Teilsätze, ein Wort (der halbe Name aus der Zelle bei zelleMax) → offen beim
        // Namen; der Mutant ohne Wand bucht GRÜN; mit dem zweiten Wort am ersten Teilsatz bucht die Sprosse GRÜN
        const L = "erleben.schoepfen.teilen";
        const W2 = { leiter: L, n: 2, heute: 1, hash: "h3", richter: "B (anderes Gerät, Speicher leer) sieht das Werk; Bildpaar A ↔ B gleich ± Rauschen", woerter: [], teil: [], grund: "kein Maß" }; // prettier-ignore
        const K2 = { zeilen: [[L + "#2 bildpaar_pixe", "≥ 0.75", "0.14", "0.889"]] };
        const I2 = { zeilen: [["M", "Bildpaar gleich Werk an beiden Tueren", "Pixel-Anteil ≥ 0,75 (Lin 2014)"], ["M", "Werk im Speicher von B", "≥ 1 (Shapiro 2011)"]], quelle: ["", ""], um: 100 }; // prettier-ignore
        const vier = (K, m = "") => { const B = wortInsBuch(K, { sprossen: [W2] }, { pflicht: { I: I2, kUm: 200 }, mutante: m, kopf: "k", von: "platz8" }); const s = buchtAus(K, B.liste, { bild: "b.png", mutante: m }).sprossen[0]; return { B, s, text: s.urteil || s.grund }; }; // prettier-ignore
        const v1 = vier(K2), v1m = vier(K2, "teil"), v2 = vier({ zeilen: [...K2.zeilen, [L + "#2 werke_b", "≥ 1", "0", "1"]] }); // prettier-ignore
        const w2 = (v1.B.liste.sprossen[0].woerter || [])[0] || {};
        if (!/Teilsatz „B \(anderes Gerät, Speicher leer\) sieht das Werk“ trägt kein Wort/.test(v1.text)) f.push(`die vierte Wand: ein Wort für zwei Teilsätze bucht: „${v1.text}“`); // prettier-ignore
        if (v1m.text !== "GRÜN") f.push(`die vierte Wand: der Mutant ohne Wand bucht nicht („${v1m.text}“) — der Fall prüft nichts`);
        if (v2.text !== "GRÜN" || v2.B.neu.length !== 2) f.push(`die vierte Wand: zwei Wörter für zwei Teilsätze buchen nicht („${v2.text}“, ${v2.B.neu.length} Wörter)`);
        if (w2.wort !== "bildpaar_pixel_anteil" || !/^Bildpaar/.test(w2.satz || "")) f.push(`der halbe Name: ${w2.wort} am Teilsatz „${w2.satz}“ (Soll bildpaar_pixel_anteil an „Bildpaar …“)`); // prettier-ignore
        const H = worteHeilen({ sprossen: [{ ...W2, woerter: [{ wort: "bildpaar_pixe", richtung: "≥", soll: 0.75, aus: "Pixel-Anteil ≥ 0,75 (Lin 2014)", gesetzt: { zeile: "Bildpaar gleich Werk an beiden Tueren" } }] }] }); // prettier-ignore
        if (H.liste.sprossen[0].woerter[0].wort !== "bildpaar_pixel_anteil" || H.zeilen.length !== 1 || worteHeilen(H.liste).zeilen.length) f.push(`worteHeilen: ${JSON.stringify(H.zeilen)}`); // prettier-ignore
    }
    {
        // A1 (werkzeug2 11.12.): die Wörter ohne Namen, wie das Buch sie trug — offen benannt, gedeckt gefallen, im `teil` wie in `woerter`;
        // buchtAus liest das geheilte Buch (GRÜN), die Mutante ohne Heilung endet am Wort ohne Namen
        const N = { sprossen: [{ leiter: "p.relief", n: 5, richter: "≥ 80 % der Fjorde unter Eis, 0 in nie vereisten Breiten", woerter: [{ wort: "fjorde_eis_pct", richtung: "≥", soll: 80, aus: "≥ 80 %" }, { wort: "", richtung: "≤", soll: 0, aus: "0 in" }] }, { leiter: "p.wetter", n: 6, richter: "Zeit bis Skill ≈ 0 gegen Fehlerwachstum ±50 %", woerter: [{ wort: "skill_abw_pct", richtung: "≤", soll: 50, aus: "±50 %" }, { wort: "", richtung: "≤", soll: 0, aus: "0 gegen" }] }, { leiter: "l.stadt", n: 1, richter: "Halm- und Büschel-Pixel 0 in jeder Haus-Box (Klassen-Maske)", woerter: [], teil: [{ wort: "", richtung: "≤", soll: 0, aus: "0 in" }] }] }; // prettier-ignore
        const HN = worteHeilen(N);
        const namen = HN.liste.sprossen.map((s) => (s.woerter.length ? s.woerter : s.teil).map((w) => w.wort).join("+")).join(" | ");
        if (namen !== "fjorde_eis_pct+nie_vereisten_breiten | skill_abw_pct | halm_bueschel_pixel" || HN.zeilen.length !== 3 || worteHeilen(HN.liste).zeilen.length) f.push(`worteHeilen ohne Namen: ${namen} · ${HN.zeilen.length} Zeilen`); // prettier-ignore
        const kN = { zeilen: [["l.stadt#1 halm_bueschel_pixel", "≤ 0", "3", "0"]] };
        const gN = buchtAus(kN, N, { bild: "b.png" }).sprossen[0];
        const mN = buchtAus(kN, N, { bild: "b.png", mutante: "namenlos" }).sprossen[0];
        if (gN.urteil !== "GRÜN" || mN.urteil || !/ein Wort ohne Namen/.test(mN.grund)) f.push(`buchtAus liest das Buch roh: geheilt ${gN.urteil || gN.grund} · Mutante ${mN.urteil || mN.grund}`); // prettier-ignore
    }
    // (platz6) DIE MAPPE DES LAUFS: ein Bild und ein Kopf aus dem vorigen Leben desselben Namens zählen nie — ab dem Beginn des Laufs
    // (`laufSeit`: der jüngere von Brief und Aufgabe); das Pflichtenheft kommt aus der Mappe zurück (`mappeI`)
    {
        if (laufSeit("p1", { aufgabe: 300 }, { p1: { um: 500 } }) !== 500 || laufSeit("p1", { aufgabe: 800 }, { p1: { um: 500 } }) !== 800 || laufSeit("p2", null, {}) !== 0) f.push("der Beginn des Laufs ist nicht der jüngere von Brief und Aufgabe"); // prettier-ignore
        const dir = fs.mkdtempSync(path.join(require("os").tmpdir(), "anazh-mappe-"));
        try {
            for (const n of ["p1-alt.png", "p1-neu.png"]) fs.writeFileSync(path.join(dir, n), "x");
            fs.utimesSync(path.join(dir, "p1-alt.png"), 1000, 1000);
            const m = mappeSchreiben(dir, "p1", { blaetter: { I: { zeilen: [["M", "Boot-Zeit", "≤ 46 s"]], kopf: ["", "Anforderung", "Soll"] } } }, { ordner: dir, seit: 5e6, rumpf: null, glied: "" }); // prettier-ignore
            const mI = mappeI(fs.readFileSync(m.html, "utf8"));
            const alle = mappeSchreiben(dir, "p1", { blaetter: {} }, { ordner: dir, seit: 0, rumpf: null, glied: "" });
            if (m.bildPfade.map((p) => path.basename(p)).join() !== "p1-neu.png" || alle.bilder !== 2) f.push(`die Mappe des Laufs trägt ${m.bildPfade.map((p) => path.basename(p))} (Soll p1-neu.png; ohne Beginn beide: ${alle.bilder})`); // prettier-ignore
            if (JSON.stringify(mI) !== JSON.stringify([["M", "Boot-Zeit", "≤ 46 s"]])) f.push(`das Pflichtenheft kommt nicht aus der Mappe zurück: ${JSON.stringify(mI)}`);
            // (werkzeug2 A45) EIN Rechner des Urteils: die Seite trägt das Urteil, das `lande` spricht (`mappeUrteil`), und die K-Zeile
            // der Mappe ist `landeUrteil(...).ganz` — eine Größe ohne Urteil („?“) hält beide in STUFE; Mutante: die Seite ohne Urteil
            {
                const uS = { blaetter: { I: { zeilen: [["M", "Fehler im Lauf", "≤ 0"]] }, K: { zeilen: [["Fehler im Lauf", "≤ 0", "2", "0"], ["Zeit", "≤ 1", "2", "?"]], summe: "2 Zeilen" } }, kRunden: [1] }; // prettier-ignore
                const uL = require("./schritt.cjs").landeUrteil(uS, "p1", "");
                const uK = mappeSoll(uS, [], null, undefined, { root: dir, seit: 0 }).find((z) => /^K Soll-Ist/.test(z.soll));
                const uM = mappeSchreiben(dir, "p1", uS, { ordner: dir, seit: 5e6, rumpf: null, glied: "", sollZeile: null });
                const uH = fs.readFileSync(uM.html, "utf8");
                if (uL.urteil !== "STUFE" || !uK || uK.ok !== uL.ganz) f.push(`Mappe und lande urteilen getrennt: K der Mappe ${uK && uK.ok}, lande ${uL.urteil} ganz ${uL.ganz}`); // prettier-ignore
                if (!/URTEIL/.test(uH) || !uM.urteil || !uH.includes(uM.urteil.urteil)) f.push(`die Mappe trägt das Urteil von \`lande\` nicht (${uM.urteil && uM.urteil.urteil})`); // prettier-ignore
                mappeMutante = "Mappe ohne Urteil";
                const uX = fs.readFileSync(mappeSchreiben(dir, "p1", uS, { ordner: dir, seit: 5e6, rumpf: null, glied: "", sollZeile: null }).html, "utf8"); // prettier-ignore
                mappeMutante = null;
                if (/<h2>URTEIL/.test(uX)) f.push("die Mutante „Mappe ohne Urteil“ überlebt: die Seite ohne Urteil fällt dem Selbsttest nicht auf");
            }
            // (A22) die Seite, die reist, trägt jedes Bild in sich und keinen Pfad dieses Geräts — die Seite am Ort bleibt relativ
            const reist = m.seite();
            if (!reist.includes("data:image/png;base64,eA==") || reist.includes('src="p1-neu.png"') || !fs.readFileSync(m.html, "utf8").includes('src="p1-neu.png"')) f.push("die reisende Seite der Mappe trägt ihre Bilder nicht in sich (oder die Seite am Ort verlor ihre Pfade)"); // prettier-ignore
            // (A22a) jedes Bild EINMAL: Referenz und neuestes Bild stehen im Paar UND in der Liste (4 Bilder) — die Seite trägt 2 Dateien
            const doppelt = mappeSeiteEingebettet("p1", { blaetter: {} }, { bilder: ["p1-alt.png", "p1-neu.png"].map((n, k) => ({ pfad: path.join(dir, n), name: n, rolle: k ? "nachher" : MAPPE.refRolle })), rumpf: null, soll: [], ordner: dir }); // prettier-ignore
            const nDaten = doppelt.split("base64,eA==").length - 1, nImg = (doppelt.match(/src="data:,b\d+"/g) || []).length;
            if (nDaten !== 2 || nImg !== 4) f.push(`die reisende Seite trägt ${nDaten} Bild-Daten für ${nImg} Bilder (Soll 2 für 4 — jede Datei einmal)`);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    }
    // (A18) DIE REFERENZ WIRD KONSUMIERT — der Fall platz3 (9.12.): REF war sein eigenes Bildschirmfoto, die Mappe stand grün. Ein bloßer
    // Name und ein REF ohne PROFI stehen ROT; eine Zeile des INDEX mit PROFI grün, ihr Foto zuerst und das Nachher unmittelbar daneben
    {
        const refRot = (I0, ref) => !refZeileMappe(I0, ref)[2];
        const zS = { name: "schneegrenze/001_schneegrenze.jpg", lizenz: "CC BY 2.5", mass: "1098 m" };
        if (!refRot({ referenz: "platz3-schluss-4496.jpg", profi: ["a", "b 2009"] }, { zeile: null }) || !refRot({ referenz: zS.name }, { zeile: zS }) || refRot({ referenz: zS.name, profi: ["Bild neben Referenz", "ISO 3664 2009"] }, { zeile: zS })) f.push("die Zeile REF: ein bloßer Name oder ein REF ohne PROFI steht grün, oder die INDEX-Zeile mit PROFI rot"); // prettier-ignore
        // (platz1 A62) eine Zeile ohne Gegenstand trägt keine Referenz und steht mit PROFI grün, ohne Foto
        const rO = refZeileMappe({ ohneGegenstand: true, referenz: null, profi: ["Stage-Gate", "Cooper 1990"] }, { zeile: null, foto: null });
        if (!rO[2] || !/^keine Referenz — die Zeile trägt keinen Gegenstand/.test(rO[1])) f.push(`A62: die Zeile ohne Gegenstand trägt eine Referenz: ${rO[1]}`);
        const sA = { blaetter: { A: { bilder: ["/b/r.jpg", "/b/v.jpg", "/b/n.jpg", "/b/s.jpg"] } } };
        const bR = mappeBilder(sA, [], "/speicher/schneegrenze/001_schneegrenze.jpg").map((b) => b.rolle);
        if (bR.slice(0, 2).join() !== `${MAPPE.refRolle},nachher`) f.push(`das Foto des INDEX liegt nicht neben dem Nachher: ${bR}`);
        const hR = mappeHtml("p1", sA, { bilder: mappeBilder(sA, [], "/speicher/x.jpg"), soll: [], ordner: "/b", jetzt: 0 });
        if (!/<h2>Referenz \(INDEX\) ↔ nachher/.test(hR)) f.push("die Seite zeigt Referenz und Nachher nicht nebeneinander");
        // das Paar: gleiche Pose und Uhr grün; eine Stunde, ein Meter, eine fehlende Uhr (Blicke vor dem 9.12.) und ein fehlendes Vorher rot
        const ab = (uhr, x = 0, gier = 0.5) => ({ pose: { kamera: [x, 2, 0], gier, nick: -0.1 }, alter: { uhr, saison: "winter" }, ziel: { name: "werk", imBild: true, gezeichnet: true } });
        const pf = [[ab(14), ab(14.05), true], [ab(14), ab(15), false], [ab(14), ab(14, 1), false], [ab(14), ab(14, 0, 0.6), false], [ab(null), ab(14), false], [null, ab(14), false], [ab(23.98), ab(0.02), true]]; // prettier-ignore
        // das Welt-Bild `bild`: Uhr als Bruchteil des Tags in `buehne`, die Pose als Blick-Vektor — gleich grün, 1,2 h oder 10° rot
        const bi = (uhr, blick = [0.668, -0.328, 0.668]) => ({ pose: { kamera: [-110, 150, -110], blick }, buehne: { uhr, saison: "summer" } });
        pf.push([bi(0.3), bi(0.3), true], [bi(0.3), bi(0.35), false], [bi(0.3), bi(0.3, [0.8, -0.328, 0.5]), false]);
        // (platz6) das Studio-Bild `studio <name> bild --kamera`: die Kamera heißt `pose.ort` — gleich grün, 2 m daneben rot
        const st = (x) => ({ pose: { ort: [x, 260, 20], ziel: [0, 0, 300], blick: [0, -0.68, 0.733] }, buehne: { uhr: 0.18 } });
        pf.push([st(0), st(0), true], [st(0), st(2), false]);
        // (platz6) die Stelle des Spielers: Boden 2,3 m höher bei gleicher Höhe über ihm gleich; 2,3 m senkrecht ohne Bodenhöhe ungleich (das
        // freie Bild aus der Höhe bleibt beim 3D-Maß); 0,8 m waagrecht ungleich
        const fu = (x, y, h) => ({ pose: { kamera: [x, y, 0], gier: 0.5, nick: -0.1, ...(h != null && { ueberBoden: h }) }, alter: { uhr: 14, saison: "winter" } }); // prettier-ignore
        pf.push([fu(0, 2, 1.62), fu(0, 4.3, 1.62), true], [fu(0, 2), fu(0, 4.3), false], [fu(0, 2, 1.62), fu(0.8, 2, 1.62), false], [fu(0, 2, 1.62), fu(0, 4.3, 0.4), false]); // prettier-ignore
        // (werkzeug1 A45) der Welt-Ort: Vorher Heimat, Nachher Kraterort fällt (11.12. ≈ 16:08); derselbe Ort gleich; ein Beleg ohne Ort ungenannt
        const wo = (welt) => ({ ...ab(14), alter: { uhr: 14, saison: "winter", welt } });
        const [heim, krater] = ["anazh-realm-seed", "anazh-realm-seed@8.64_-126.46_0"];
        pf.push([wo(heim), wo(krater), false], [wo(krater), wo(krater), true], [ab(14), wo(krater), true]);
        // (A45, A46 von platz9) Wetter: klar ↔ Nebel am selben Welt-Ort fällt, gleiches Wetter und ein Beleg ohne Wetter bleiben gleich;
        // das Welt-Bild (`buehne.wetter`) gegen den Blick (`alter.wetter`) fällt ebenso
        const wx = (wetter) => ({ ...ab(14), alter: { uhr: 14, saison: "winter", welt: krater, wetter } });
        pf.push([wx("sunny"), wx("foggy"), false], [wx("sunny"), wx("sunny"), true], [wo(krater), wx("foggy"), true], [{ ...ab(14), buehne: { uhr: 14 / 24, saison: "winter", wetter: "sunny" } }, wx("foggy"), false]); // prettier-ignore
        if (!/Wetter sunny ↔ foggy/.test(paarGleich(wx("sunny"), wx("foggy")).grund)) f.push(`das Wetter steht nicht im Grund: ${paarGleich(wx("sunny"), wx("foggy")).grund}`); // prettier-ignore
        if (!/Welt-Ort anazh-realm-seed ↔ anazh-realm-seed@8/.test(paarGleich(wo(heim), wo(krater)).grund) || !/Welt-Ort am vorher ungenannt/.test(paarGleich(ab(14), wo(krater)).grund)) f.push(`der Welt-Ort steht nicht im Grund: ${paarGleich(wo(heim), wo(krater)).grund}`); // prettier-ignore
        for (const [a, b, soll] of pf) if (paarGleich(a, b).gleich !== soll) f.push(`das Paar ${JSON.stringify([a && a.alter, b && b.alter])}: ${paarGleich(a, b).grund} (Soll ${soll ? "gleich" : "ungleich"})`); // prettier-ignore
        // (platz6, A21a) das Motiv der Welt: C8 (Nachher ohne Serie) nennt einen Grund, Serie LEER ebenso, ein Studio-Paar ebenso; das Paar
        // der Welt mit Serie STEHT ist leer
        const Am = { bilder: ["r.jpg", "v.jpg", "n.jpg"] };
        const steht = { ...ab(14), serie: { urteil: "STEHT" } };
        const mf = [[Am, [ab(14), ab(14)], true], [Am, [ab(14), { ...ab(14), serie: { urteil: "LEER" } }], true], [Am, [null, null], true], [{ bilder: ["r.jpg"] }, null, true], [Am, [ab(15), steht], true], [Am, [ab(14), steht], false]]; // prettier-ignore
        for (const [A, abn, grund] of mf) if (!!motivDerWelt(A, abn) !== grund) f.push(`Motiv der Welt ${JSON.stringify(abn && abn[1])}: „${motivDerWelt(A, abn)}“ (Soll ${grund ? "Grund" : "leer"})`); // prettier-ignore
        // (platz5, A21a) der Inhalt des Paars: ein Nachher gleich dem Vorher (C8) und ein Nachher fort vom Motiv tragen Grund, eines zum Motiv hin keinen
        const flach = (r, g, b) => ({ w: 16, h: 9, rgb: Uint8Array.from({ length: 16 * 9 * 3 }, (_, i) => [r, g, b][i % 3]) });
        const farbe = { "r.jpg": flach(200, 60, 60), "v.jpg": flach(128, 128, 128), "n.jpg": flach(128, 128, 128), "z.jpg": flach(190, 70, 70), "w.jpg": flach(40, 40, 220), "k.jpg": { fehlt: "kaputt" } }; // prettier-ignore
        for (const [n, grund] of [["n.jpg", true], ["z.jpg", false], ["w.jpg", true], ["k.jpg", true]]) { const g = motivDerWelt({ bilder: ["r.jpg", "v.jpg", n] }, [ab(14), steht], undefined, { lies: (p) => farbe[p] }); if (!!g !== grund) f.push(`Motiv-Inhalt ${n}: „${g}“ (Soll ${grund ? "Grund" : "leer"})`); } // prettier-ignore
        // (werkzeug2 A45b) der Gegenstand im Welt-Paar: das Nachher mit dem Stoff des Fotos trägt Kacheln (> 0), eines ohne ihn 0 % mit Ort und Pose,
        // ein unlesbares Nachher ist ungemessen, eine Zeile ohne Blindpaar-Posten trägt keine Welt-Paar-Zeile
        const streif = (w, h, a, b) => ({ w, h, rgb: Uint8Array.from({ length: w * h * 3 }, (_, i) => ((Math.floor(i / 3) % w) % 4 < 2 ? a : b)[i % 3]) }); // prettier-ignore
        const gp = { "f.jpg": streif(100, 63, [70, 120, 40], [30, 70, 20]), "v.jpg": flach(128, 128, 128), "m.jpg": streif(160, 90, [70, 120, 40], [30, 70, 20]), "o.jpg": flach(180, 150, 110), "k.jpg": { fehlt: "kaputt" } }; // prettier-ignore
        const gpSoll = [{ name: "Moos", soll: "Blindpaar Moos gegen das Foto 2AFC ≤ 85 %" }];
        const gpAbn = { alter: { welt: "anazh-realm-seed@22.49_-139.20_0" }, pose: { kamera: [2.29, 118.96, -0.52], blick: [0, 0, 1] } };
        const gpW = (n, soll = gpSoll) => weltPaarGegenstand({ bilder: ["f.jpg", "v.jpg", n] }, soll, undefined, { lies: (p) => gp[p], abn: gpAbn }); // prettier-ignore
        const gm = gpW("m.jpg"), go = gpW("o.jpg"), gk = gpW("k.jpg"), gx = gpW("m.jpg", [{ name: "Moos", soll: "Fläche ≥ 40 %" }]); // prettier-ignore
        if (!gm || !(gm.ist > 0) || gm.grund) f.push(`Welt-Paar mit Gegenstand: ${gm && gm.ist} % „${gm && gm.grund}“ (Soll > 0, ohne Grund)`);
        if (!go || go.ist !== 0 || !/Moos/.test(go.grund) || !/22\.49_-139\.20/.test(go.grund) || !/Pose kamera/.test(go.grund)) f.push(`Welt-Paar ohne Gegenstand: ${go && go.ist} % „${go && go.grund}“ (Soll 0 mit Ort und Pose)`); // prettier-ignore
        if (!gk || gk.ist !== null || !/ungemessen/.test(gk.grund)) f.push(`Welt-Paar unlesbar: ${gk && gk.ist} „${gk && gk.grund}“ (Soll ungemessen)`);
        if (gx !== null) f.push(`Welt-Paar ohne Blindpaar-Posten: ${JSON.stringify(gx && gx.soll)} (Soll null)`);
        // (platz1 A45b) EINE Kachel mit dem Stoff des Fotos im grauen Bild ist kein Gegenstand (die C14-Felswand, 79 % zwischen 88 · 91 · 94 %):
        // die Faltung mit der Scheibe 2 × 2 hält sie 0; derselbe Stoff über 2 × 2 Kacheln trägt ihn
        const insel = (n) => { const B = { w: 160, h: 90, rgb: new Uint8Array(160 * 90 * 3).fill(128) }, S = gp["m.jpg"]; for (let y = 15; y < 15 + 15 * n; y++) for (let x = 20; x < 20 + 20 * n; x++) for (let c = 0; c < 3; c++) B.rgb[3 * (y * 160 + x) + c] = S.rgb[3 * (y * 160 + x) + c]; return B; }; // prettier-ignore
        gp["i1.jpg"] = insel(1), gp["i2.jpg"] = insel(2); // prettier-ignore
        const gi1 = gpW("i1.jpg"), gi2 = gpW("i2.jpg");
        if (!gi1 || gi1.ist !== 0 || !gi2 || !(gi2.ist > 0)) f.push(`Welt-Paar mit einer Insel-Kachel ${gi1 && gi1.ist} % (Soll 0), mit 2 × 2 Kacheln ${gi2 && gi2.ist} % (Soll > 0)`); // prettier-ignore
        // (platz1 A45b, Koordinator: C26 — die beige Hauswand gegen den hellen gebänderten Fels) dieselbe MITTEL-Farbe ohne Korn und Kante trägt
        // den Gegenstand nicht: das zweite Glied (σL*, Richtungen) trennt, wo die Farbe allein träfe
        gp["fh.jpg"] = streif(100, 63, [200, 190, 170], [160, 150, 130]), gp["wb.jpg"] = { w: 160, h: 90, rgb: Uint8Array.from({ length: 160 * 90 * 3 }, (_, i) => [180, 170, 150][i % 3]) }; // prettier-ignore
        const gb = weltPaarGegenstand({ bilder: ["fh.jpg", "v.jpg", "wb.jpg"] }, gpSoll, undefined, { lies: (p) => gp[p], abn: gpAbn });
        if (!gb || gb.ist !== 0) f.push(`Welt-Paar beige Wand gegen hellen Fels gleicher Mittel-Farbe: ${gb && gb.ist} % (Soll 0)`);
        // (platz3) der Werktisch eines Kern-Briefs: die gewählte Lösung trägt ein Wort der Zeile 2 → grün; ein fremdes Wort rot; ein Studio-Brief
        // verlangt weiter sein Studio
        const P0 = (los) => ({ zeilen: [["Tausch-Ort", "Welt 4496", los]], mark: [[0, 2]] });
        const wK = (wt, los) => werktischZeile({ werktisch: wt }, P0(los))[2];
        if (!wK("gelaende-core.js (schneeTafel, reine Funktion in node)", "Kern gelaende-core in node") || wK("gelaende-core.js (reine Funktion)", "Welt 4496") || wK("worlds/garage (das Gespann)", "Kern vehicle-core in node") || !wK("worlds/garage (das Gespann)", "Studio garage")) f.push("der Werktisch eines Kern-Briefs: das Wort der Zeile 2 trägt nicht, ein fremdes trägt, oder ein Studio-Brief geht ohne Studio"); // prettier-ignore
        // (platz3) „ohne Sprosse“ hält die Zeile K nicht rot; eine Zahl ohne Urteil weiter
        const S = require("./schritt.cjs");
        const kZ = (t) => mappeSoll({ blaetter: { K: S.blattNorm("K", S.blattText("K", t).roh).blatt } }, [], null, "", { ref: { zeile: null } }).find((z) => /^K Soll-Ist/.test(z.soll)); // prettier-ignore
        const k1 = kZ("Fehler | ≤ 0 | 2 | 0 ; ohne Sprosse | ein Apparat-Kopf | — | —");
        const k2 = kZ("Fehler | ≤ 0 | 2 | 0 ; Zeit | ≤ 5 | 9 | 7");
        if (!k1 || !k1.ok || !k2 || k2.ok) f.push(`die Zeile K: mit „ohne Sprosse“ ${k1 && k1.ist} (Soll grün) · mit einer Zahl außer Soll ${k2 && k2.ist} (Soll rot)`);
        // (platz1 A62, FUND 13edf86ec5) drei Namen mit denselben ersten 40 Zeichen (B14e): je Runde zeigt jede Zeile IHREN Wert
        const kN = { zeilen: [["Boden unter der Kimm / Kimm-Himmel (y20", "≥ 1", "0", "7"], ["Boden unter der Kimm / Kimm-Himmel (y20", "≥ 1", "0", "8"], ["Boden unter der Kimm / Kimm-Himmel (y20", "≥ 1", "0", "9"]] }; // prettier-ignore
        const nN = (t) => [...t.matchAll(/<tr><td>[^<]*<\/td><td>[^<]*<\/td><td>[^<]*<\/td><td[^>]*>([^<]*)<\/td>/g)].map((m) => m[1]).join(" ");
        const nNa = nN(rundenTabelle(kN, [kN]));
        mappeMutante = "Name zuerst";
        const nNb = nN(rundenTabelle(kN, [kN]));
        mappeMutante = null;
        if (nNa !== "7 8 9" || nNb !== "7 7 7") f.push(`die Mappe hält gleichnamige Zeilen an ihrer Stelle: ${nNa} (Soll 7 8 9) · Mutante „Name zuerst“ ${nNb} (Soll 7 7 7)`);
        // das Paar der Welt: ohne Studio und ohne Ort der Welt „ohne“; ohne Studio AN der Welt (Tür 4496) weiter rot
        const pW = (wt) => mappeSoll({ ...sA, werktisch: wt, ort: "x" }, [], null, "", { ref: { zeile: null }, abnahme: [ab(14), ab(16)] }).find((z) => /^Paar/.test(z.soll)); // prettier-ignore
        if (!pW("ohne Studio: die Werkbank selbst").ohne || pW("ohne Studio: eingefädelt an Tür 4496").ok) f.push("das Paar der Welt gilt an der Werkbank oder fällt an der Welt");
        const pz = paarZeile(sA.blaetter.A, [ab(14), ab(16)]);
        if (pz[2] !== false || !/^fehlt: Paar/.test(`fehlt: ${pz[0]}`) || paarZeile(null)[2] !== "ohne") f.push(`die Zeile Paar: ${JSON.stringify(pz)}`);
        // (platz1 A134) das Paar des Laufs aus den Griffen: gleiche Pose und Uhr seit Beginn → Vorher und Nachher; andere Uhr oder vor `seit` → null
        const bA = (k, u) => ({ ok: true, pose: { kamera: k }, ziel: { name: "werk", imBild: true, gezeichnet: true }, buehne: { uhr: u, ankunft: { offen: { boden: 0 } } } });
        const L3 = [{ pfad: "v.jpg", ms: 10, ab: bA([6, 96, 14], 0.5) }, { pfad: "x.jpg", ms: 20, ab: bA([6, 96, 14], 0.9) }, { pfad: "n.jpg", ms: 30, ab: bA([6, 96, 14], 0.5) }]; // prettier-ignore
        const pL = paarDesLaufs("/", 0, { liste: L3 }), pS = paarDesLaufs("/", 15, { liste: L3 }), pU = paarDesLaufs("/", 0, { liste: L3.slice(0, 2) }); // prettier-ignore
        if (!pL || pL.bilder.join() !== ",v.jpg,n.jpg" || pS || pU) f.push(`das Paar des Laufs: ${JSON.stringify(pL && pL.bilder)} (Soll ,v.jpg,n.jpg) · nach seit ${!!pS} · Uhr ungleich ${!!pU} (Soll false)`); // prettier-ignore
        if (motivDerWelt({ bilder: pL.bilder }, pL.abnahme) !== "") f.push(`das Motiv des Laufs-Paars: ${motivDerWelt({ bilder: pL.bilder }, pL.abnahme)}`);
        // (platz5 A134) DER ECHTE FALL platz6 A16b (14.12. 10:17): Brief mit Ort, ohne Werktisch, Zeile ohne Werk — die Zeile MOTIV hält nicht
        // mehr (Mutante „Motiv ohne Werk hält“: der Stand, HALT „Motiv im Streifen fehlt“), mit Werk hält sie; sein Betreff ohne Zahl nennt nur
        // die Zahl, mit „Haeuser offen 11 -> 0“ trägt er die Tafel
        const s6 = { ort: "stamm/dirigent-takt.js", blaetter: {}, fuenf: { gesetz: "A16b der Schlange (S-A16b-14d6a8) — gezogen 10:01:22" } };
        const m6 = mappeSoll(s6, [], null, "", { ref: { zeile: null } }).find((z) => /^MOTIV/.test(z.soll));
        const h6 = m6 ? [zeileHaelt(m6, null), zeileHaelt(m6, null, "Motiv ohne Werk hält"), zeileHaelt(m6, "baum")].join() : "keine Zeile MOTIV"; // prettier-ignore
        if (h6 !== "false,true,true") f.push(`die Zeile MOTIV am Fall platz6 A16b: ${h6} (Soll false,true,true — ohne Werk hält sie nicht)`);
        const t6 = [S.betreffTafel("frist ankunft: 0,1 s mit 11 Haeusern offen -> Warten bis Ankunft oder 10 s · SCHLANGE A16b stufe").length, S.betreffTafel("frist ankunft: Haeuser offen 11 -> 0 · SCHLANGE A16b stufe").length].join(); // prettier-ignore
        if (t6 !== "0,1") f.push(`der Betreff von platz6 A16b: ${t6} Zeilen (Soll 0,1)`);
    }
    // (platz6, A21a, Fund 8) DAS BILD DER FREMDEN TÜR: steht · fern beim Namen (das jüngste, mit Abnahme) · ein fremder Name trifft nicht · nichts
    {
        const B = path.resolve("/baum");
        const W = path.join(B, "artifacts", "werkbank");
        const da = new Set([path.join(B, "a.png"), path.join(W, "fern-omen-1-n.png"), path.join(W, "fern-omen-1-n.abnahme.json"), path.join(W, "fern-omen-2-n.png")]); // prettier-ignore
        const o = { baum: B, steht: (x) => da.has(x), liste: () => ["fern-omen-1-n.png", "fern-omen-1-n.abnahme.json", "fern-omen-2-n.png", "fern-omen-1-xn.png", "n.png"], zeit: (x) => (/-xn/.test(x) ? 30 : /-1-n/.test(x) ? 20 : 10) }; // prettier-ignore
        const s1 = karteBildFinden("a.png", o);
        const s2 = karteBildFinden("artifacts/meister-1012/n.png", o);
        const s3 = karteBildFinden("artifacts/meister-1012/m.png", o);
        if (s1.aus !== "steht" || s1.pfad !== path.join(B, "a.png")) f.push(`karteBildFinden: ein stehender Pfad bleibt (${JSON.stringify(s1)})`);
        if (s2.aus !== "fern" || s2.pfad !== path.join(W, "fern-omen-1-n.png") || !s2.abnahme) f.push(`karteBildFinden: das jüngste fern-Bild beim Namen samt Abnahme (${JSON.stringify(s2)})`); // prettier-ignore
        if (s3.pfad !== null || !s3.gesucht.some((g) => g.includes("fern-*-m.png"))) f.push(`karteBildFinden: kein Treffer nennt, was er suchte (${JSON.stringify(s3)})`); // prettier-ignore
        // (werkzeug1 A43) blick --datei: die Abnahme liegt neben dem Bild am Ziel — eine fern-*.abnahme.json daneben im Ordner gehört nie zu ihm
        const da2 = new Set([path.join(B, "z.png"), path.join(W, "fern-omen-blick-2.abnahme.json")]);
        const o2 = { baum: B, steht: (x) => da2.has(x), liste: () => ["fern-omen-blick-2.abnahme.json"], zeit: () => 100000 };
        const s4 = karteBildFinden("z.png", o2);
        if (s4.aus !== "steht" || s4.abnahme || s4.abnahmeVon) f.push(`karteBildFinden: eine Abnahme, die nicht neben dem Bild liegt, gehört nie zu ihm (${JSON.stringify(s4)})`); // prettier-ignore
        da2.add(path.join(B, "z.abnahme.json"));
        if (!karteBildFinden("z.png", o2).abnahme) f.push("karteBildFinden: die Abnahme neben dem Bild trägt es");
        // (platz7 C56) DER BAUM DES RUFERS: ohne `baum` gilt der Baum des Moduls, nie process.cwd(); ein relatives Bild des Blatts liegt im Baum
        const s6 = karteBildFinden("artifacts/werkbank/x.jpg", { steht: () => false, liste: () => [] });
        if (!s6.gesucht[0].toLowerCase().startsWith(BAUM_DES_MODULS.toLowerCase())) f.push(`karteBildFinden: ohne baum sucht er im Ort des Prozesses (${s6.gesucht[0]})`); // prettier-ignore
        // (platz7 Rot zuerst) DAS FOTO DER REFERENZ am Ort von `referenz hole`: nur im Speicher → gefunden; nirgends → beim Namen verweigert
        const SP = path.resolve("/speicher");
        const fotoSp = path.join(SP, "kimm-hoehe", "001_k.png");
        const s7 = karteBildFinden("referenz/anker/kimm-hoehe/001_k.png", { baum: B, speicher: SP, steht: (x) => x === fotoSp, liste: () => [] }); // prettier-ignore
        if (s7.aus !== "speicher" || s7.pfad !== fotoSp) f.push(`karteBildFinden: das Foto am Ort von referenz hole wird nicht gefunden (${JSON.stringify(s7)})`); // prettier-ignore
        const s8 = karteBildFinden("kimm-hoehe/001_fehlt.png", { baum: B, speicher: SP, steht: () => false, liste: () => [] });
        if (s8.pfad !== null || !s8.gesucht.includes(path.join(SP, "kimm-hoehe", "001_fehlt.png"))) f.push(`karteBildFinden: ein fehlendes Foto nennt den Speicher nicht beim Namen (${JSON.stringify(s8)})`); // prettier-ignore
        // (platz5 A41) Referenz ohne referenz/anker: die B15-Zeile lag unter <baum>/referenz/<ordner> → gefunden, vor dem Speicher
        const imRef = path.join(B, "referenz", "moos-deckung-feuchte", "002_m.jpg");
        const s9 = karteBildFinden("moos-deckung-feuchte/002_m.jpg", { baum: B, speicher: SP, steht: (x) => x === imRef, liste: () => [] });
        if (s9.pfad !== imRef || s9.aus !== "baum") f.push(`karteBildFinden: die Referenz unter referenz/<ordner> wird nicht gefunden (${JSON.stringify(s9)})`); // prettier-ignore
        // (platz5 A41) Bild fehlt: das Blatt nennt ein Bild, das nirgends steht → `fehlt` mit den Orten, die Seite steht und nennt es rot
        const mf = mappeBilder({ blaetter: { A: { bilder: ["artifacts/werkbank/weg.jpg"] } } }, [], null, B, { speicher: SP, steht: () => false, liste: () => [] }); // prettier-ignore
        if (!mf[0] || !Array.isArray(mf[0].fehlt) || !mf[0].fehlt.length) f.push(`mappeBilder: ein fehlendes Bild trägt kein fehlt (${JSON.stringify(mf[0])})`); // prettier-ignore
        let seiteF = "";
        try { seiteF = mappeSeiteEingebettet("p5", { blaetter: {} }, { bilder: [{ pfad: path.join(B, "weg.jpg"), name: "weg.jpg", rolle: MAPPE.refRolle }, ...mf], rumpf: null, soll: [], ordner: B, steht: () => false }); } catch (e) { seiteF = `WIRFT ${e.message}`; } // prettier-ignore
        if (!/fehlt: weg\.jpg — gesucht: /.test(seiteF) || /WIRFT/.test(seiteF)) f.push(`mappeSeiteEingebettet: ein fehlendes Bild nimmt die Mappe (${seiteF.slice(0, 120)})`); // prettier-ignore
        const rfB = mappeBilder({}, [], null, B, { refFehlt: { name: "002_m.jpg", gesucht: [imRef] } });
        if (!rfB[0] || rfB[0].rolle !== MAPPE.refRolle || !rfB[0].fehlt) f.push(`mappeBilder: ein INDEX ohne Foto steht nicht rot als REF (${JSON.stringify(rfB[0])})`); // prettier-ignore
        const mb = mappeBilder({ blaetter: { A: { bilder: ["artifacts/werkbank/studio-4477.jpg"] } } }, [], null, B);
        if (mb[0].pfad !== path.join(B, "artifacts", "werkbank", "studio-4477.jpg")) f.push(`mappeBilder: ein relatives Bild des Blatts liegt nicht im Baum des Rufers (${mb[0].pfad})`); // prettier-ignore
        // (platz6, Rot zuerst C34) DAS STUDIO-BILD DES LAUFS: eines dieses Laufs → gefunden und „Studio-Bild neben Referenz“ steht; ein
        // älteres → nicht; eines aus einem fremden Baum → nicht
        const F = path.join(path.sep, "fremd");
        const ls = (d) => (d === path.join(B, "artifacts", "werkbank") ? ["studio-4476.jpg", "studio-4476.referenz-0.jpg", "studio-4476.log"] : d === path.join(F, "artifacts", "werkbank") ? ["studio-4477.jpg"] : []); // prettier-ignore
        const sS = { ort: "worlds/gelaende", werktisch: "worlds/gelaende" };
        const st1 = mappeBilder(sS, [], null, B, { seit: 500, liste: ls, zeit: () => 900 });
        // (platz5 A134) die Zeile „Studio-Bild neben Referenz“ fiel mit A133 ins MOTIV — eine Zeile ohne Werk trägt dort das Studio-Bild des Laufs
        const z1 = mappeSoll(sS, st1, null, "", { ref: { zeile: null } }).find((z) => /^MOTIV/.test(z.soll));
        if (!st1.some((b) => b.rolle === "Studio" && b.name === "studio-4476.jpg") || !z1 || !z1.ok) f.push(`mappeBilder: das Studio-Bild dieses Laufs fehlt (${JSON.stringify(st1.map((b) => b.name))})`); // prettier-ignore
        if (mappeBilder(sS, [], null, B, { seit: 1000, liste: ls, zeit: () => 900 }).some((b) => b.rolle === "Studio")) f.push("mappeBilder: ein Studio-Bild vor dem Beginn des Laufs zählt"); // prettier-ignore
        if (mappeBilder(sS, [], null, path.join(path.sep, "leer"), { seit: 0, liste: ls, zeit: () => 900 }).some((b) => b.rolle === "Studio")) f.push("mappeBilder: das Studio-Bild eines fremden Baums zählt"); // prettier-ignore
    }
    // (platz6, Rot zuerst) DIE ABNAHME IM BAUM DES RUFERS bei FREMDEM cwd: ein echter Baum mit Paar 12 ↔ 12,01 h, Kamera 0,21 m (in der
    // Toleranz) — aus einem fremden Ort gerufen steht das Paar gleich; im Baum selbst gerufen, aber ohne `baum`, liest sie nie den cwd
    {
        const os = require("os");
        const T = fs.mkdtempSync(path.join(os.tmpdir(), "mappe-baum-"));
        const F = fs.mkdtempSync(path.join(os.tmpdir(), "mappe-fremd-"));
        const W = path.join(T, "artifacts", "werkbank");
        const vorCwd = process.cwd();
        try {
            fs.mkdirSync(W, { recursive: true });
            const ab = (x, uhr) => ({ pose: { kamera: [x, 0, 0], blick: [1, 0, 0] }, alter: { uhr, saison: 0 }, serie: { urteil: "STEHT" }, ziel: { name: "werk", imBild: true, gezeichnet: true } });
            for (const [n, j] of [["v", ab(0, 12)], ["n", ab(0.21, 12.01)]]) fs.writeFileSync(path.join(W, `${n}.png`), n), fs.writeFileSync(path.join(W, `${n}.abnahme.json`), JSON.stringify(j)); // prettier-ignore
            const A = { bilder: ["r.png", "artifacts/werkbank/v.png", "artifacts/werkbank/n.png", "s.png"] };
            process.chdir(F);
            const pz = paarZeile(A, undefined, T);
            if (pz[2] !== true) f.push(`paarZeile: aus fremdem cwd steht das Paar im Baum des Rufers nicht gleich (${pz[1]})`);
            const lies = (p) => ({ w: 4, h: 4, rgb: Uint8Array.from({ length: 48 }, (_, i) => (/n\.png/.test(p) || /^r/.test(p) ? [200, 60, 60] : [128, 128, 128])[i % 3]) }); // prettier-ignore
            const mw = motivDerWelt(A, undefined, T, { lies });
            if (mw !== "") f.push(`motivDerWelt: aus fremdem cwd „${mw}“ (Soll leer)`);
            // (werkzeug1 A80) DAS BILD TRÄGT DAS WERK: ein Bild am Startpunkt ohne Ziel fällt an Vorher, Paar und Motiv; Ziel oder Nähe hält
            const st = { pose: { kamera: [3, 91.33, -3] }, alter: { uhr: 12, saison: 0 }, serie: { urteil: "STEHT" } };
            const sch = require("./schritt.cjs");
            const amW = [
                [/Startpunkt, kein Werk/.test(bildAmWerk(st, null)), "Startpunkt ohne Ziel fällt nicht"],
                [bildAmWerk(st, null, "Startpunkt blind") === "", "Mutante Startpunkt blind ist nicht der Stand bis hier"],
                [bildAmWerk(ab(0, 12), null) === "", "Ziel im Bild fällt"],
                [bildAmWerk({ pose: { kamera: [100, 0, 100] } }, { x: 130, z: 120 }) === "", "Kamera 36 m vom Ort fällt"],
                [/Kamera 200 m/.test(bildAmWerk({ pose: { kamera: [100, 0, 100] } }, { x: 300, z: 100 })), "Kamera 200 m vom Ort hält"],
                [zielNahM() > 55 && zielNahM() < 62, `ZIEL_NAH ${zielNahM()} m neben Johnson 1958 (58,6 m)`],
                [/Startpunkt/.test(String(paarZeile(A, [st, st], T)[1])) && paarZeile(A, [st, st], T)[2] === false, "paarZeile nimmt das Startbild"],
                [/Startpunkt/.test(motivDerWelt(A, [st, st], T)), "motivDerWelt nimmt das Startbild"],
                [JSON.stringify(ortDesWerks({ ort: "reise 120 -45 --uhr 9" })) === '{"x":120,"z":-45}' && JSON.stringify(ortDesWerks({ werktisch: "Tür 4851, x=5 z=7,5" })) === '{"x":5,"z":7.5}' && ortDesWerks({ ort: "Markt" }) === null, "ortDesWerks liest den Ort nicht"], // prettier-ignore
                [sch.briefOhneWelt({ werktisch: "worlds/aufzug, ohne Welt: Studio an Tür 4471" }) && !sch.briefOhneWelt({ werktisch: "ohne Weltbild-Zwang" }), "briefOhneWelt"], // prettier-ignore
                // (A87) das Feld der Zeile der Schlange reist im Brief (`ohneWelt`) und zählt wie Zeile 2: die Karte fordert kein Bild der Welt
                [sch.karteBilder(sch.briefSicht({ fuenf: { werktisch: "worlds/aufzug" }, ort: "stamm/x.js", ohneWelt: "Studio an Tür 4471" })) === 0 && sch.karteBilder(sch.briefSicht({ fuenf: { werktisch: "worlds/aufzug" }, ort: "stamm/x.js" })) !== 0 && !!sch.ohneWeltHinweis({ ohneWelt: "Blatt" }) && !sch.ohneWeltHinweis({}), "Feld ohne Welt im Brief"], // prettier-ignore
                [sch.karteBilder({ ort: "worlds/aufzug", werktisch: "Studio, ohne Welt" }) === 0 && !sch.briefAnWelt({ ort: "x", werktisch: "ohne Studio: Tür 4471" }), "ohne Welt / Studio-Tür verlangt ein Weltbild"], // prettier-ignore
                [vorherZeile("studio", false, [], { ohneWelt: true })[2] === "ohne", "vorherZeile ohne Welt verlangt ein Vorher der Welt"],
                [/NERV WERK-ORT/.test(werkHaelt([{ ...ab(0, 12), ziel: { ...ab(0, 12).ziel, abstand: 4 } }], { x: 500, z: 0 })), "Nerv WERK-ORT feuert nicht bei 496 m"], // prettier-ignore
                [werkHaelt([{ ...ab(0, 12), ziel: { ...ab(0, 12).ziel, abstand: 4 } }], { x: 10, z: 0 }) === "", "Nerv WERK-ORT feuert ohne Bruch"], // prettier-ignore
            ];
            for (const [ok, g] of amW) if (!ok) f.push(`bildAmWerk: ${g}`);
            // (platz5, Fund 00530e89c6) dasselbe Bild auf beiden Seiten — kopiert oder derselbe Pfad — ist kein Paar
            fs.copyFileSync(path.join(W, "v.png"), path.join(W, "k.png"));
            for (const nb of ["artifacts/werkbank/k.png", "artifacts/werkbank/v.png"]) { const pk = paarZeile({ bilder: ["r.png", "artifacts/werkbank/v.png", nb] }, undefined, T); if (pk[2] !== false || !/Paar gleich/.test(pk[1])) f.push(`paarZeile: gleiche Seiten ${nb} nimmt die Wand an (${pk[1]})`); } // prettier-ignore
            if ((mappeSoll({ ort: "Tür 4496", werktisch: "worlds/x", blaetter: { A } }, [], null, "", { ref: { zeile: null }, root: T }).find((z) => /^Paar/.test(z.soll)) || {}).ok !== true) f.push("mappeSoll: die Zeile Paar liest die Abnahme nicht im Baum `root`"); // prettier-ignore
            // (platz9 A45) DAS VORHER AM TOR E: Mutante 1 (platz7) ein schwarzes Bild der Welt mit Abnahme fällt, ein helles trägt; Mutante 2
            // (platz6) zwei byte-gleiche Seiten (studio-4476.jpg) fallen an der Zeile Paar; Gegenprobe: die Werkbank selbst bleibt frei
            const grau = (v) => ({ w: 4, h: 4, rgb: new Uint8Array(48).fill(v) });
            if (bildOhneMotiv(grau(0)) === "" || bildOhneMotiv(grau(128)) !== "") f.push("bildOhneMotiv: schwarz ↔ grau nicht getrennt");
            // ein Nachtbild (Sonne −30°, Y' ≈ 0,012) ist zu Recht dunkel; leer (Y' = 0) fällt auch bei Nacht; am Tag fällt dasselbe dunkle Bild
            const al = (uhr, sonne) => ({ uhr, ...(sonne != null && { sonne }) });
            if (bildOhneMotiv(grau(3), al(23, -30)) !== "" || bildOhneMotiv(grau(0), al(23, -30)) === "" || bildOhneMotiv(grau(3), al(12, 40)) === "") f.push("bildOhneMotiv: die Nacht-Regel (Sonne ≤ −6°) trennt Nacht, leer und Tag nicht"); // prettier-ignore
            // (platz1 A45 Rest 3) DIE NACHT IST DIE SONNE, NIE DIE UHR — Mutante 1: Uhr 21,5 bei Sonne +4° (Sommer, hoher Norden) ist Tag, das
            // dunkle Bild fällt; Mutante 2: Uhr 12 bei Sonne −10° (Polarnacht, andere Bahn) ist Nacht, es steht; ohne Sonne gilt der Tag mit Grund
            if (!/--stunde 0\.5/.test(bildOhneMotiv(grau(0), al(23, -30)))) f.push("bildOhneMotiv: die Absage bei Nacht nennt den Griff mit der Stunde nicht (--stunde)");
            if (bildOhneMotiv(grau(3), al(21.5, 4)) === "") f.push("bildOhneMotiv: Uhr 21,5 bei Sonne +4° galt als Nacht (die Regel las die Uhr)");
            if (bildOhneMotiv(grau(3), al(12, -10)) !== "") f.push("bildOhneMotiv: Uhr 12 bei Sonne −10° galt als Tag (die Regel las die Uhr)");
            if (!/keine Sonnenhöhe/.test(bildOhneMotiv(grau(3), al(23)))) f.push("bildOhneMotiv: ein Beleg ohne Sonnenhöhe nennt die Regel des Tags nicht");
            const welt = { ort: "eingefädelt Tür 4851", werktisch: "ohne Studio: an der Welt :4851, Markt" };
            const vz = (v, s = welt, mut) => vorherZeile(briefArt(s), require("./schritt.cjs").briefAnWelt(s), [], { root: T, seit: 0, lies: () => grau(v), mutante: mut }); // prettier-ignore
            if (vz(0)[2] !== false || !/schwarz/.test(vz(0)[1])) f.push(`vorherZeile: das schwarze Vorher (platz7) nimmt das Tor an (${vz(0)[1]})`);
            if (vz(128)[2] !== true) f.push(`vorherZeile: das helle Vorher mit Abnahme fällt (${vz(128)[1]})`);
            if (vz(0, welt, "Vorher blind")[2] !== "ohne") f.push("vorherZeile: die Mutante „Vorher blind“ zeigt den Stand bis hier nicht");
            if (vz(0, { ort: "scripts/lib/schritt.cjs", werktisch: "ohne Studio: die Werkbank selbst" })[2] !== "ohne") f.push("vorherZeile: die Werkbank selbst (A-Zeile ohne Ort) hält am Tor E"); // prettier-ignore
            if (vorherZeile("studio", false, [], { root: T, seit: Date.now() + 6e4 })[2] !== false) f.push("vorherZeile: ein Bild vor Beginn des Laufs deckt das Vorher");
            // (platz1 A45 Punkt 2) das E legt sein Vorher, das Nachher erbt es — nie eine A-Zeile ohne Ort, nie ein Vorher vor dem Brief
            let gelegt = null;
            const vf = vorherFest(T, "pX", welt, { briefe: {}, lies: () => grau(128), schreibe: (p, t) => (gelegt = JSON.parse(t)), jetzt: 5000 }); // prettier-ignore
            if (!vf || !gelegt || gelegt.bild !== vf || /\\|^[a-z]:/i.test(vf)) f.push(`vorherFest: das E legt sein Vorher nicht relativ zum Baum (${vf})`);
            const ohneOrt = vorherFest(T, "pX", { ort: "scripts/lib/schritt.cjs", werktisch: "ohne Studio: die Werkbank selbst" }, { briefe: {}, schreibe: () => (gelegt = "falsch") }); // prettier-ignore
            if (ohneOrt !== null || gelegt === "falsch") f.push("vorherFest: eine A-Zeile ohne Ort der Welt legt ein Vorher (sie bleibt frei)");
            const bm = (argv, mut, um = 5000) => blickMitVorher(argv, { autor: "pX", baum: T, seit: 4000, lies: () => ({ bild: "artifacts/werkbank/v.jpg", um }), mutante: mut }); // prettier-ignore
            if (bm(["blick", "--port", "4851"]).argv.join(" ") !== "blick --port 4851 --wie artifacts/werkbank/v.jpg") f.push("blickMitVorher: das Nachher nach E nimmt das Vorher nicht als --wie"); // prettier-ignore
            if (bm(["blick", "--gier", "1"]).vorher || bm(["blick", "--frei"]).argv.includes("--frei") || bm(["blick", "--frei"]).vorher) f.push("blickMitVorher: eine eigene Pose oder --frei erbt dennoch"); // prettier-ignore
            if (bm(["blick"], null, 3000).vorher) f.push("blickMitVorher: das Vorher eines früheren Laufs (vor dem Brief) gilt");
            if (bm(["blick", "--port", "4851"], "Nachher frei").vorher || !bm(["blick"], "Lauf blind", 3000).vorher) f.push("blickMitVorher: eine Mutante (Nachher frei · Lauf blind) zeigt ihren Stand nicht"); // prettier-ignore
            // (A68) vorherSelbst: der erste Zug nimmt · der zweite nicht · --zurueck nie · ein Blick nie · ein altes Vorher nimmt neu · zwei Mutanten
            const vs = (argv, j, mut) => vorherSelbst(argv, { autor: "pX", baum: T, seit: 4000, lies: () => j, mutante: mut }).argv;
            const jetztV = { bild: "artifacts/werkbank/v.jpg", um: 5000 };
            if (!vs(["tausch", "stamm/x.js"], null) || !vs(["probe", "stamm/x.js", "--", "bild"], null)) f.push("vorherSelbst: der erste tausch/probe des Laufs nimmt kein Vorher"); // prettier-ignore
            if (vs(["tausch", "stamm/x.js"], jetztV)) f.push("vorherSelbst: der zweite Zug des Laufs nimmt ein neues Vorher (es zeigte das eigene Werk)");
            if (vs(["tausch", "stamm/x.js", "--zurueck"], null) || vs(["blick"], null)) f.push("vorherSelbst: --zurueck oder ein Blick nimmt ein Vorher");
            if (!vs(["tausch", "stamm/x.js"], { ...jetztV, um: 3000 })) f.push("vorherSelbst: das Vorher eines früheren Laufs gilt");
            if (vs(["tausch", "stamm/x.js"], null, "Vorher nie") || !vs(["tausch", "stamm/x.js"], jetztV, "Vorher immer")) f.push("vorherSelbst: eine Mutante (Vorher nie · Vorher immer) zeigt ihren Stand nicht"); // prettier-ignore
            const e = mappeSoll(welt, [], null, "", { ref: { zeile: null }, root: T, seit: 0, lies: () => grau(0) }).find((z) => z.soll === VORHER_SOLL); // prettier-ignore
            if (!e || e.ok || require("./schritt.cjs").torLuecken("E", [lueckeMitIst(e)]).length !== 1 || require("./schritt.cjs").torLuecken("P", [lueckeMitIst(e)]).length) f.push("mappeSoll: das Tor E hält die Zeile Vorher nicht (oder schon das Tor P)"); // prettier-ignore
            fs.copyFileSync(path.join(W, "v.png"), path.join(W, "studio-4476.jpg")), fs.copyFileSync(path.join(W, "v.png"), path.join(W, "studio-4476b.jpg")); // prettier-ignore
            if (paarZeile({ bilder: ["r.png", "artifacts/werkbank/studio-4476.jpg", "artifacts/werkbank/studio-4476b.jpg"] }, undefined, T)[2] !== false) f.push("paarZeile: das byte-gleiche Studio-Paar (platz6) nimmt die Wand an"); // prettier-ignore
            const pd = paarZeile(A, undefined, T, { lies: (p) => grau(/v\.png/.test(p) ? 0 : 128) });
            if (pd[2] !== false || !/ohne Motiv/.test(pd[1])) f.push(`paarZeile: eine schwarze Seite steht als Paar (${pd[1]})`);
            process.chdir(T);
            if (abnahmeNeben("artifacts/werkbank/v.png") !== null) f.push("abnahmeNeben: ohne baum las sie im Ort des Prozesses");
        } finally {
            process.chdir(vorCwd);
            fs.rmSync(T, { recursive: true, force: true });
            fs.rmSync(F, { recursive: true, force: true });
        }
    }
    return f;
}

module.exports = { kopfDateien, baumBuecher, gegenstandImPaar,weltPaarGegenstand, weltPaarText, GEGENSTAND, vorherFest,blickMitVorher, vorherSelbst, vorherDatei, verlorenImLauf, sollSchluessel, richterTeile, teileOhneWort, blindWoerter, kJe, woerterLesen, wortGanz, worteHeilen, wortAusPflicht, pflichtAus, wortSetzen, wortInsBuch,REFZAHL,REFZAHL_SOLL, LUECKE_IST, lueckeMitIst, massZahlen, kSollAusRef, APPARAT_BUECHER, zeileApparat, gegenstandDraussen, wirklichkeitKarte, wirklichkeitText, refZahlZeile, ACHSEN, GEDAECHTNIS, gegenstandText, achsenDesGegenstands, streifenAchse, streifenUrteil, serieZeilen, serieHaelt, serieGriff, karteDerMappe, PAAR, paarGleich, weltOrt, abnahmeNeben, karteBildFinden, motivDerWelt, motivInhalt, MOTIV, bildOhneMotiv, bildAmWerk, ortDesWerks, werkHaelt, ZIEL_NAH, zielNahM, VORHER_SOLL, vorherZeile, seitenDelta, refVon, refZeileMappe, paarZeile, MAPPE, mappeK, mappeI, laufSeit, SPROSSE_NAME, zahlIn, wortNorm, richtungHaelt, buchtAus, buchungZeile, buchungTag, buchungRumpfZeile, BUCHUNG_RUMPF, BUCHUNG_FAELLE, RUMPF, gliedZeile, motivDesStreifens, motivZeile, stuetzeZeile, gliedDesBriefs, briefArt, rumpfFelder, kopfAus, kopfRumpf, mappeOrdner, mappeBilder, mappeSoll, mappeHtml, mappeSchreiben, mappeUrteil, mappeZeile, mappeSelbsttest };
