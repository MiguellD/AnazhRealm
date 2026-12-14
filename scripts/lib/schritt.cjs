"use strict";
// DER IPERKA-STAND JE MACHER AN DER TÜR (brief1, 5.12.; Schöpfer ≈ 23:33: „wir sehen direkt in welchem buchstaben von IPERKA er ist, wie
// lange an seinem projektschritt, und gesamtaufgabe? dann merken wir auch wen ein schritt länger als üblich“): reine Funktionen über dem
// Gedächtnis der Tür (`tuer.schritte`: Autor → Eintrag). I · P · E · A nennt der Macher mit EINEM Ruf (`werkbank.cjs schritt <B> "…"`);
// R und K liest die Tür ohne Ruf aus seinen Akten (SCHRITT.abgeleitet: Tausch R, Bild K; jeder rote Zug ein Versuch mit seinem Urteil);
// `lande` ist A. Drei Züge in Folge ohne Ziel stellen den Stand auf „A?“ und legen EINE Zeile vor seine nächste Antwort — keine Wand,
// der Macher arbeitet weiter. Ein fehlender Ruf bleibt „?“, nie ein geratener Buchstabe. „Länger als üblich“ ist ein Feld, kein Alarm:
// über dem Doppelten des Tages-Medians dieses Buchstabens (für I zusätzlich über einem Zehntel des Tages-Medians einer ganzen Aufgabe,
// champion.md IPERKA). Band: Haynes et al., NEJM 2009 — die Checkliste an den Übergängen (sign in · time out · sign out): Tod 1,5 → 0,8 %;
// Ericsson & Simon 1993 (Protokoll-Analyse: das Wort beim Übergang, nicht im Nachhinein)
// EIN BEENDETER MACHER VERLÄSST DAS FELD (brief2 6.12.: `brief1` stand 6 248 s in „K“, `takt1` 3 630 s — beide lange beendet): ohne
// Kontakt (Ruf, Zug, Akt an der Tür) seit `fortMs` fällt der Eintrag; nach „A“ (gelandet) steht er noch `aMs` — dieselben Schranken wie
// der Wächter für den Arbeiter (scripts/werkbank.cjs WERK.arbeitMs = 1 h, WERK.landeMs = 5 min)
// (fluss 31) „länger als üblich“ über dem Doppelten des Tages-Medians fiel: der Median eines Tages mit wenigen Schritten trug nie (verkehr 2
// stand 50 min auf „I“ ohne Zeichen) — `lang` heißt jetzt ALT, älter als PROZESS.altMs (30 min), und das Gedächtnis der Dauern fiel mit
// (fluss 31; Koordinator 6.12. 11:06: „der Schritt wird ABGELEITET, nie gemeldet“ — OMEN und GTX trugen nie einen Buchstaben, weil kein
// Macher `schritt` rief): die Art jedes Akts setzt ihn — Tausch und Studio-Zug R, Bild · Schirm · Probe · Blick · Studio-Sicht K, ein
// Lese-Akt I (nur am Anfang einer Aufgabe), `lande` A; P und E bleiben das Wort des Machers. Band: Ericsson & Simon 1993 (der Bericht
// im Nachhinein verfälscht, die Spur der Handlung nicht); van der Aalst 2016, „Process Mining“ (der Prozess aus dem Ereignis-Protokoll)
const SCHRITT = Object.freeze({ buchstaben: "IPERKA", versucheMax: 3, kRundenMax: 12, anMax: 8, zeileMax: 240, fortMs: 3600e3, aMs: 5 * 60e3, abgeleitet: { tausch: "R", studio: "R", bild: "K", sieh: "K", lesen: "I" } }); // prettier-ignore
// DAS BLATT DES SCHRITTS (Schöpfer 6.12. ≈ 13:46: „in der kachel der macher, ihren aktuellen stand anzeigen, sobald morphkasten erstellt
// sieht man ihn, wie in meiner arbeit die bilder oder diagramme, schritte erkennbar“): seine Methode wird DATEN am Eintrag der Tür —
// I Pflichtenheft (VDI 2221 / Pahl-Beitz: Forderung M · Wunsch W, je mit Soll-Zahl), P Morphkasten (Zwicky 1966: Teilfunktionen ×
// Lösungen, der Pfad je Zeile; Π n Kombinationen), E Nutzwert (Zangemeister 1970: Σ Gewicht × Erfüllung, Erfüllung 0–10), K Soll-Ist
// (vorher ↔ nachher gegen das Soll, die Tür rechnet erfüllt/verfehlt); R und A zeigen das Bild (Studio-Auge, Spiel), nie ein Blatt.
// Die Tür normt jedes Blatt in EINE Form { art, kopf, zeilen, mark, rot, summe } — dieselbe Form liest das Sieb (stamm/netz-p2p.js
// `_werkStandSieben`) und zeichnet die Kachel (stamm/werkstatt-hud.js `_werkstattBlatt`). Ein Blatt ≤ bytesMax, damit es mit dem
// Stand jedes Geräts reist (WERK_RAUM: 16 Arbeiter je Gerät)
const BLATT = Object.freeze({ arten: { I: "pflichtenheft", P: "morphkasten", E: "nutzwert", K: "sollist", A: "karte" }, zeilenMax: 7, kZeilenMax: 9, spaltenMax: 6, zelleMax: 40, notenMax: 10, bytesMax: 2048 }); // prettier-ignore
// DIE KACHEL ZEIGT VON SELBST, WER FLIESST UND WER HÄNGT (werk 14; Schöpfer 6.12. ≈ 20:52: „nach 1min der letzten aktualisierung
// minimiert es sich … nach 5min in einem schritt die kachel orange umrahmt, 10 min in einem schritt rot und der zuständige koordinator
// des lokalen gerät wird benachrichtigt“): EINE Stufe je Macher, rein aus dem Eintrag der Tür (`kachelStufe`). „Im Schritt“ zählt ab
// dem letzten LEBENSZEICHEN (`regung`: ein Schritt-Ruf, ein Tausch-Zug, ein Studio-Zug, ein Bild, der Beginn einer Landung, das Ende
// eines Wartens an der Tür) — ab dem Buchstaben gezählt stünde R immer rot. ORANGE ab orangeMs, ROT ab rotMs ohne Lebenszeichen; was
// das SYSTEM verursacht (sein Akt wartet in der Reihe der Tür, die Welt heilt, `lande` läuft), steht als WARTET mit der Ursache und ist
// nie sein Stillstand; nach „A“ ist er klein. Rot erlischt beim nächsten Lebenszeichen von selbst. Den Inhalt (Bild, Blatt, Zeile)
// misst der Leitstand an seiner Ankunft: frischMs groß, danach EINE Zeile. Band: Andon bei Toyota (Lean Enterprise Institute, „How and
// where should I start using andons“: gelb = Hilfe gerufen, die Arbeit läuft weiter; ist es bis zum festen Haltepunkt am Ende des
// Takts — dort 60 s — nicht geheilt, wird es rot und die Linie steht: rot ist die zweite Stufe derselben Uhr, hier 2 × 5 min);
// Graban 2007: Georgetown ≈ 2 000 Rufe je Woche — die Leuchte taugt nur, wenn sie sich selbst löscht und an EINER Station hängt
const KACHEL = Object.freeze({ frischMs: 60e3, orangeMs: 5 * 60e3, rotMs: 10 * 60e3, landetMs: 5 * 60e3, regung: ["tausch", "studio", "sieh", "bild", "landet", "gewartet"] }); // prettier-ignore
// die Stufe (rein): `warten` die Ursache, die die Tür gerade kennt („tür“, „welt heilt“) oder null → { stufe: klein|orange|rot|wartet,
// um (das letzte Lebenszeichen), stillS, wartet, frischMs }
// (A18) EINE LAUFENDE LANDUNG IST KEIN ENDE (platz8 9.12. 16:3x: die Wache meldete zweimal RENTE, während platz8 und platz6 auf ihre
// eigene Landung warteten — B2 endete 33 s vor seinem Schub, und seit 4044c55146 nimmt die Tür einem beendeten Macher die Dateien): `lande`
// meldete seinen Beginn (`letzt.landet`) und der Stand trägt noch kein „gelandet:“ (A) — höchstens LANDE_LAEUFT_MS (die längste Landung
// des 9.12. mit Umsetzen und „cannot lock ref“ ≈ 6 min, das Doppelte und Luft)
const LANDE_LAEUFT_MS = 15 * 60e3;
const landeLaeuft = (e, jetzt) => !!(e && e.buchstabe !== "A" && e.letzt && Number.isFinite(e.letzt.landet) && jetzt - e.letzt.landet >= 0 && jetzt - e.letzt.landet < LANDE_LAEUFT_MS); // prettier-ignore
// (platz8, A15; Koordinator 10.12. 05:38: „andon ROT platz5 — 10 min ohne Lebenszeichen“, als platz5 längst geendet hatte) GELANDET IST
// ENDE: der Blick nach `lande` leitet K ab und trägt die Zeile „gelandet: <kopf>“ weiter (Zeile 1225: nach „A“ dieselbe Aufgabe) — wessen
// Zeile so steht, dessen Aufgabe ist gelandet; seine Stille ist Rente, nie Stillstand
const gelandetZeile = (e) => e.buchstabe === "A" || /^gelandet: /.test(String(e.zeile || ""));
function kachelStufe(e, jetzt, warten = null) {
    const um = Math.max(e.regung || 0, e.seit || 0);
    const still = Math.max(0, jetzt - um);
    const L = e.letzt || {};
    // `lande` meldet seinen Beginn (`/schritt {landet}`) — ist das sein jüngstes Lebenszeichen, wartet er auf die Landung, höchstens landetMs
    const wartet = gelandetZeile(e) ? null : warten || (L.landet && L.landet >= um && still < KACHEL.landetMs ? "lande" : null); // prettier-ignore
    const stufe = gelandetZeile(e) ? "klein" : wartet ? "wartet" : still >= KACHEL.rotMs ? "rot" : still >= KACHEL.orangeMs ? "orange" : "klein"; // prettier-ignore
    return { stufe, um, stillS: Math.round(still / 1000), wartet, frischMs: KACHEL.frischMs };
}
// DAS WORT DER ROTEN KACHEL (rein): an den Koordinator DIESES Geräts (`koordinator@<gerät>`, scripts/lib/wort.cjs) und an den Macher
// selbst (vorn in seiner nächsten Werkbank-Antwort) — EIN Wort je Stillstand: seine Zeit ist das Lebenszeichen + rotMs, die Kennung
// folgt daraus (wer es zweimal legt, legt dasselbe). → { an, text, um, stoss }
// DER STOSS IN I · P · E FÄLLT (werk 16 — für die Zwischenpräsentation fällt eine alte Regel): vor dem Bauen ist Stille kein Stillstand
// (wer Quelle und Profis liest, regt die Tür nicht); 6.12. ab 21:54 trugen 4 von 4 Stößen nur „n min ohne Lebenszeichen“, zwei davon in
// „I“. Die Kachel färbt dort weiter orange und rot; ein Wort mit Stoß spricht erst NACH der Präsentation — 10 min ohne Regung im BAUEN
function kachelWort(autor, s, geraet) {
    if (!BAUEN.test(String(s.buchstabe)) || gelandetZeile(s)) return null; // gelandet: Rente
    const k = s.kachel;
    const min = Math.round(k.stillS / 60);
    // der Ort aus Zeile 5 des Briefs (werk 15, `fuenfLesen`) statt „dein Ort, deine Zahl“ ohne Ort und Zahl (kein Blatt ist Pflicht, A134)
    // (platz5 A134) der Zug der Zeile trägt den Ort (brief.cjs zugBrief, A99) — ohne ihn nennt die Kachel die Zeile, nie den toten Weg `--fuenf`
    const ort = s.ort ? `Ort: „${String(s.ort).slice(0, 200)}“` : "Ort und Zahl stehen in deiner Zeile der Schlange (`brief <buch>`)";
    const text = `ROT ${autor} — ${min} min ohne Lebenszeichen in „${s.buchstabe}“ (kein Schritt, kein Tausch, kein Bild): ${s.zeile ? `„${String(s.zeile).slice(0, 160)}“` : "ohne Zeile"} · ${ort}; EIN Tausch, EIN Bild; der nächste kleine Schritt (\`werkbank.cjs schritt I|P|E|R|K|A "…"\`)`; // prettier-ignore
    // (lauf1, DIE ZWEI TORE) der Stoß des Einzelschritts geht an den Macher allein — der Koordinator sieht die rote Kachel, sein Wort kommt an Toren
    return { an: [autor], text, um: k.um + KACHEL.rotMs, stoss: true };
}
// DIE ZWISCHENPRÄSENTATION (werk 16; Schöpfer 6.12. ≈ 22:10: „ein wechsel zu R ohne zwischenpräsentation zeigen, push an zuständigen
// koordinator, damit er nachfragen kann … sie dürfen weiterarbeiten, aber müssen zeigen das ihre umsätze potential tragen“): betritt ein
// Macher das BAUEN — R, K oder „A?“, gerufen oder abgeleitet (Vorversuch 6.12. ab 21:54: takt 16 ging I P E K, bewohner 17 I E K — keiner
// rief R, beide bauten) —, legt der Wächter EIN Wort je Aufgabe an den Koordinator DIESES Geräts: Ort und Zahl (Zeile 5 des Briefs), die
// Forderungen des Pflichtenhefts, der gewählte Pfad des Morphkastens, der Sieger des Nutzwerts — oder beim Namen, welches Blatt fehlt
// (dann auch an den Macher, er reicht es nach). Nichts sperrt; der Koordinator antwortet mit `wort --an <macher>`, das Wort steht vorn
// in dessen nächster Werkbank-Antwort. Band: Sadowski et al., ICSE-SEIP 2018 (Google, Modern Code Review: Änderung im Median 24 Zeilen,
// erste Antwort bei kleinen Änderungen < 1 h, Freigabe im Median < 4 h — das Review ist schnell, weil es klein und früh ist); Haynes et
// al., NEJM 2009 (das Time-out VOR dem Schnitt, ausgesprochen vor dem Team: Komplikationen 11,0 → 7,0 %); Cooper 1990 (Stage-Gate: das
// Tor nach dem Konzept ist das billigste). Die Präsentation ist das Time-out, nie ein Tor: die Linie läuft (Andon gelb)
const BAUEN = /^(R|K|A\?)$/;
const PRAESENT = Object.freeze({ zelleMax: 60, textMax: 900 });
// die Summen der Blätter in einer Zeile („I 2 M · 1 W · P Pfad 2·1 aus 4 Kombinationen · E I 420 ↔ II 360“) — neben der Mappe
const I_P_E_SUMMEN = (B) => ["I", "P", "E"].filter((b) => B[b]).map((b) => `${b} ${B[b].summe}`).join(" · ");
// (werkzeug1, A39e) WAS EIN GERÄT DEM ANDEREN NENNT, ÖFFNET SICH BEIM LESER (11 von 13 Stößen an den Koordinator der Radeon, 11.12.
// 12:35–12:50, nannten eine Mappe unter C:/Users/…/AnazhRealm-OMEN/…): der Wächter, der die Präsentation rechnet, nennt den Pfad seiner
// Mappe nur, wenn ihr Leser an seinem Gerät sitzt (`leserAmGeraet`, wort.cjs); sonst den Griff, der sie an jedem Gerät holt
// (`mappeLesen`). Band: Waldo, Wyant, Wollrath, Kendall 1994 (Sun TR-94-29: ein entfernter Verweis ist kein lokaler — 0 fremde Pfade)
const mappeFuerLeser = (mappe, autor, leserHier) => (!mappe ? null : leserHier ? `Mappe ${String(mappe).split("\\").join("/")}` : `Mappe \`werkbank.cjs mappe ${autor}\``); // prettier-ignore
// Nerv pfad-reist (rein, O(1) je Wort): ein Wort an einen Leser an einem anderen Gerät nennt einen Pfad dieses Geräts → Zeile beim Namen
const PFAD_ABS = /(?:^|[\s„"'`(])(?:[A-Za-z]:[\\/]|\/(?:home|Users|mnt)\/)/;
const pfadReist = (text, leserHier, geraet) =>
    leserHier || !PFAD_ABS.test(String(text || "")) ? null : `NERV pfad-reist: ein Wort an koordinator@${geraet} nennt einen Pfad dieses Geräts, sein Leser sitzt an einem anderen (Schwelle 0 fremde Pfade, Waldo et al. 1994) · Täter scripts/lib/schritt.cjs mappeFuerLeser · „${String(text).slice(0, 120)}“`; // prettier-ignore
// (platz1, A37) DER NERV DES VORVERSUCHS (rein, O(1)): nennt das P einen Vorversuch, geht das Tor nie ohne sein Ergebnis → "" (still)
// oder der Bruch mit Täter. Schwelle 1 Ergebnis je Tor (Cooper 1990: das Tor prüft Ergebnisse); im R hält `praesentWort` das Tor, bis
// das Ergebnis steht — feuern kann der Nerv nur, wenn ein Macher ohne Wort R zu K oder „A?“ sprang
function vorversuchHaelt(s) {
    const vv = s && s.blaetter && s.blaetter.P && s.blaetter.P.vorversuch;
    if (!vv || !BAUEN.test(String(s.buchstabe)) || (s.versuch && String(s.versuch.zeile || "").trim())) return "";
    return `NERV vorversuch: das Tor ging in ${s.buchstabe} ohne Ergebnis des Vorversuchs „${vv[0]}“ an ${vv[1]} (Schwelle 1 Ergebnis je Tor, Cooper 1990) · Täter scripts/lib/schritt.cjs schrittFortRoh (versuch: das erste \`schritt R "<Ergebnis>"\` nach E)`; // prettier-ignore
}
let vorversuchMutante = null; // Selbsttest: „ohne Halt“ — das Tor geht im R ohne Ergebnis
function praesentWort(autor, s, geraet, mappe = null, leserHier = true) {
    if (!/\d$/.test(autor) || !s || !BAUEN.test(String(s.buchstabe)) || !Number.isFinite(s.aufgabeUm)) return null;
    const B = s.blaetter || {};
    // (platz1, A37) das Tor wartet im R auf das Ergebnis des Vorversuchs (kein neues Tor, kein Warten des Machers: er baut weiter)
    const vv = B.P && B.P.vorversuch;
    if (vv && s.buchstabe === "R" && !s.versuch && vorversuchMutante !== "ohne Halt") return null;
    const z = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, PRAESENT.zelleMax);
    const nerv = vorversuchHaelt(s);
    const vorTeil = vv ? [`VORVERSUCH „${z(vv[0])}“ an ${z(vv[1])} → ${s.versuch ? String(s.versuch.zeile).replace(/\s+/g, " ").trim().slice(0, 200) : "ohne Ergebnis"}`, nerv].filter(Boolean) : []; // prettier-ignore
    const ort = s.ort ? `Ort „${String(s.ort).replace(/\s+/g, " ").trim().slice(0, 160)}“` : s.ort === "" ? "Brief ohne fünf Zeilen (kein Ort)" : "ohne Brief (kein Ort)";
    const teile = [];
    if (B.I) teile.push(`I ${B.I.summe}: ${B.I.zeilen.filter((r) => r[0] === "M").map((r) => `${z(r[1])} → ${z(r[2])}`).join(" · ")}`); // prettier-ignore
    if (B.P) teile.push(`P ${B.P.summe}: ${(B.P.mark || []).map(([i, j]) => `${z(B.P.zeilen[i][0])} = ${z(B.P.zeilen[i][j])}`).join(" · ")}`); // prettier-ignore
    if (B.E) teile.push(`E ${B.E.summe}`);
    // (werk 7) DIE ANDON-ZEILE „P ohne Morphkasten · E ohne Nutzwert — er baut schon“ und der Kopf „R OHNE ZWISCHENPRÄSENTATION“ FALLEN:
    // die Präsentation trägt die Blätter, die er freiwillig legte, nie ein fehlendes (kein Blatt ist Pflicht, platz5 A134), und spricht nur
    // den Koordinator an
    // der Fuß (der Griff der Rückfrage) steht immer ganz; gekürzt wird der Rumpf (am 6.12. schnitt das Maß von 900 Zeichen bei werk 16
    // den Griff `wort --an …` ab — der Koordinator las den Weg, aber nicht, wie er antwortet)
    const fuss = ` — frag nach: \`wort --an ${autor} "…"\` (vorn in seiner nächsten Antwort)`;
    // DIE MAPPE STATT DES ABGESCHNITTENEN TEXTS (netz1 8.12.; Schöpfer ≈ 11:55: „bei der zwischenpräsentation ebenfalls … die automatische
    // bündelung und übersicht fehlt“): trägt das Wort den Pfad der Mappe (scripts/lib/mappe.cjs — alle Blätter als Tabellen, die Bilder,
    // Soll aus dem Brief ↔ Ist), fallen die gekürzten Blatt-Teile: der Ort und die Summen bleiben, die Seite trägt den Rest ganz
    const mitte = [...vorTeil, ...(mappe ? [I_P_E_SUMMEN(B), mappeFuerLeser(mappe, autor, leserHier)].filter(Boolean) : teile)];
    const rumpf = `ZWISCHENPRÄSENTATION ${autor} → ${s.buchstabe} (${s.verlauf || s.buchstabe}) · ${ort}${mitte.length ? ` · ${mitte.join(" · ")}` : ""}`; // prettier-ignore
    const platz = PRAESENT.textMax - fuss.length;
    const text = (rumpf.length > platz ? rumpf.slice(0, platz - 1) + "…" : rumpf) + fuss;
    // DIE ZEIT DES WORTS IST DER EINTRITT INS BAUEN (werk 18; Protokoll 6.–7.12.: 9 von 13 Präsentationen standen beim Lesen „vor 11–16
    // min“ — ihre Zeit war der Beginn der AUFGABE, I · P · E lagen davor): `schrittUm` (der Beginn von R, K oder „A?“); EINES je Aufgabe
    // hält `andonWorte` an Text und Aufgabe (`aufgabeUm`), nie an der Zeit des Worts
    const um0 = Number.isFinite(s.schrittUm) ? Math.max(s.schrittUm, s.aufgabeUm) : s.aufgabeUm;
    const um = s.versuch && Number.isFinite(s.versuch.um) ? Math.max(um0, s.versuch.um) : um0; // (A37) das Tor geht mit dem Ergebnis
    return { an: [`koordinator@${geraet}`], text, um, aufgabeUm: s.aufgabeUm, stoss: true };
}
// DIE ZWEI TORE (lauf1 9.12.; Schöpfer 9.12., der Lauf: „ZWISCHENPRÄSENTATION (das EINE Tor vor dem Bauen) … Die Mappe ist die
// ABSCHLUSSPRÄSENTATION“): an den Koordinator gehen je Lauf genau zwei Worte — die Zwischenpräsentation beim Eintritt ins Bauen nach E
// (`praesentWort`) und die Abschlusspräsentation bei A (`abschlussWort`); die Einzelschritte zeigt die Kachel, ihr Stoß (`kachelWort`)
// geht nur an den Macher. Band: Cooper 1990 (Stage-Gate: das Urteil fällt an Toren, nie je Schritt); ISA-18.2 / EEMUA 191 (ein Alarm, der
// vom Empfänger keine Handlung verlangt, ist ein Störalarm — ≤ 1 je 10 min je Bediener). (rein) → { an, text, um, aufgabeUm, stoss } | null
function abschlussWort(autor, s, geraet, mappe = null, leserHier = true) {
    if (!/\d$/.test(autor) || !s || s.buchstabe !== "A" || !Number.isFinite(s.aufgabeUm) || !/E/.test(String(s.verlauf || ""))) return null;
    const B = s.blaetter || {};
    const fuss = ` — frag nach: \`wort --an ${autor} "…"\``;
    const rumpf = `ABSCHLUSSPRÄSENTATION ${autor} (${s.verlauf}) · ${String(s.zeile || "").replace(/\s+/g, " ").trim().slice(0, 300) || "ohne Zeile"}${B.K ? ` · K ${B.K.summe}` : " · ohne Soll-Ist"}${mappe ? ` · ${mappeFuerLeser(mappe, autor, leserHier)}` : ""}`; // prettier-ignore
    const platz = PRAESENT.textMax - fuss.length;
    const um = Number.isFinite(s.schrittUm) ? Math.max(s.schrittUm, s.aufgabeUm) : s.aufgabeUm;
    return { an: [`koordinator@${geraet}`], text: (rumpf.length > platz ? rumpf.slice(0, platz - 1) + "…" : rumpf) + fuss, um, aufgabeUm: s.aufgabeUm, stoss: true }; // prettier-ignore
}
// DAS GERÄT IST EINE KACHEL AM MEISTER (werk 16; Schöpfer 6.12. ≈ 22:10: „beim mastergerät eine kachel der slave-werkzeugkasten, welche
// bei änderungen auch maximieren … und falls die geräte nicht mehrarbeiter haben oder offline den master ebenfalls pushen“): der Wächter
// des Meisters rechnet je gehörtem Gerät seinen Werkzeugkasten (Macher von Deckel · Folge · p95 · letzte Landung · rote Macher) und seine
// Stufe mit DERSELBEN Uhr wie die Macher-Kachel (`kachelStufe`: orange ab 5 min, rot ab 10 min) — je Anlass ab seinem Beginn: OFFLINE
// (sein Wächter schweigt, ab dem letzten Hören), UNTER DECKEL (weniger Macher als sein Deckel, ab dem ersten Sehen — `seit` hält der
// Rufer), STILL (er führt Macher, keiner regt sich, ab der jüngsten Regung). Band wie die Kachel (Andon, Graban 2007): die Leuchte
// spricht nur, wenn sie sich selbst löscht — ein Anlass, der endet, fällt aus `seit`. → { name, stufe, anlass: [{ art, text, um, stufe }],
// zeilen: [[Feld, Wert]], rot: [Zeile], um }
// DER HAUSHALT IST EIN GRUND, KEIN STILLSTAND (Koordinator 6.12. 22:26: 2 von 4 an der Radeon, das Fenster bei 91 %, „Platz 0“ — ein
// Stoß bei jedem vollen Fenster wäre der Stoß „10 min in I“ in neuer Gestalt): drosselt der Haushalt (`drossel`: Prozent · Reset, aus
// scripts/lib/haushalt.cjs `haushaltRechnung`, Geld-Platz 0), steht „unter Deckel“ als WARTET mit diesem Grund — dieselbe Ursache, die
// `kachelStufe` für die Reihe der Tür kennt; gestoßen wird erst, wenn Platz DA ist und das Gerät trotzdem leer bleibt. TAUB (sein Wort
// im selben Zug: „ein Koordinator, der nicht quittiert, ist derselbe Fall wie ein Gerät, das still ist“): ein Wort an
// `koordinator@<gerät>`, das dort niemand quittierte (`g` im Protokoll), ab dem ältesten
// EIN ROT WECKT NUR, WER ES HEILEN KANN (werk 6; Schöpfer 7.12. 04:10 „formt euer system um euch selbst zu stärken … helft euch
// gegenseitig“; Fund Radeon 7.12. 05:58: „GERÄT DESKTOP-23QVBVH rot — still“ weckte den Koordinator der RADEON viermal in 1,5 h —
// 04:35 · 04:48 · 05:46 · 05:57 —, während der GTX-Koordinator lebte und werk5 Code schnitt): ein fremdes Gerät erreicht nur, was sein
// eigener Koordinator nicht heilen kann — OFFLINE (sein Wächter schweigt) und TAUB (sein Koordinator hört den Stoß nicht); still und
// unter Deckel heilt der Koordinator des Geräts selbst (der Stoß des roten Machers, `kachelWort`, erreicht ihn — hört er ihn nicht,
// wird daraus taub, und taub geht weiter). Band: ISA-18.2 / EEMUA 191 (Alarm-Management: ein Alarm, der vom Empfänger keine Handlung
// verlangt, ist ein Störalarm — Ziel ≤ 1 Alarm je 10 min je Bediener)
// DAS MASS DES GERÄTS (werk 6): still färbt ab `mass` orange und ab 2 × `mass` rot — `mass` ist das p90 der gemessenen Lücken zwischen
// zwei Lebenszeichen der Macher DIESES Geräts (`geraetMass`, ab massN Lücken; nie unter KACHEL.orangeMs, nie über massMax), nie eine
// Uhr für alle (die GTX 1050 braucht für Tausch und Bild länger als die Radeon)
// (platz1, A47; Bild :4496 11.12. 17:10–17:35: die OMEN 25 min ROT „offline“, ihre Tür antwortete in 104 ms, ihre Worte kamen) GEHÖRT IST
// DIE STIMME: jede Nachricht ihres Wächters im Raum (`gehoert`), nie nur sein Stand (`standUm`) — Chandra/Toueg 1996: jede Nachricht ist
// ein Lebenszeichen, Verdacht erst nach Schweigen über der Frist (Kubernetes-Probe 10 s × 3); steht der Stand bei sprechender Stimme,
// ist das die Art „stand“ (orange) mit ihrem Grund (`standGrund`), nie offline
const GERAET = Object.freeze({ arten: ["tod", "offline", "stand", "deckel", "still", "taub"], fern: ["tod", "offline", "taub"], hoertMs: 45e3, todMs: 30 * 60e3, massN: 5, massQ: 0.9, massMax: 30 * 60e3, lueckenN: 12 }); // prettier-ignore
function geraetKachel(G, seit, jetzt, mutante = null) {
    const arbeiter = Array.isArray(G.arbeiter) ? G.arbeiter : [];
    const dk = G.haushalt && Number.isInteger(G.haushalt.deckel) ? G.haushalt.deckel : null;
    // (platz7, A20a (3); Bild :4496 9.12. 21:03: „Macher 5/3“ an der OMEN bei vier lebenden Plätzen) DIE MACHER SIND DIE LEBENDEN PLÄTZE
    // der Schlange (`G.plaetze` aus scripts/lib/brief.cjs `schlangeZahl`), dieselbe Zahl wie die Ansicht — nie die Bäume des Wächters; trägt
    // der Stand keine Schlange, steht „–“ und kein Deckel urteilt. Mutante „Bäume zählen“
    const n = mutante === "Bäume zählen" ? arbeiter.length : Number.isFinite(G.plaetze) ? G.plaetze : null;
    const min = (ms) => Math.max(0, Math.round(ms / 60e3));
    // STILL ZÄHLT NUR, WER NICHT WARTET (werk 18; Bild 7.12. ≈ 01:20: die GTX rot „still — kein Macher regt sich seit 22 min“, ihr einziger
    // Macher himmel2 „wartet: welt lädt“ — dieselbe Ursache, die seine eigene Kachel „wartet“ färbt, kein Stillstand): ein Macher in der
    // Stufe „wartet“ ist kein stiller Macher
    const regsam = arbeiter.filter((a) => a.stufe !== "wartet");
    const jung = regsam.reduce((m, a) => Math.max(m, a.um || 0), 0);
    const M = Number.isFinite(G.mass) ? Math.min(GERAET.massMax, Math.max(KACHEL.orangeMs, G.mass)) : KACHEL.orangeMs;
    // die Stimme und der Stand (A47): ohne `standUm` (ein Stand alter Form) ist der Stand die Stimme; Mutante „gehört nur aus Stand“
    const standUm = Number.isFinite(G.standUm) ? G.standUm : G.gehoert || 0;
    const stimme = mutante === "gehört nur aus Stand" ? standUm : G.gehoert || 0;
    const uhr = (um) => (um ? new Date(um).toTimeString().slice(0, 5) : "–");
    const roh = {
        // (A38) DER TOD DES WÄCHTERS mit Grund und letzter Zeile — rot im ersten Stand seines Nachfolgers, nie erst nach rotMs (Armstrong 2003:
        // der Aufseher erhält den Ausgang des Kindes mit Grund); er steht todMs, dann gilt wieder das Gerät
        tod: G.tod && Number.isFinite(G.tod.um) && jetzt - G.tod.um < GERAET.todMs ? { um: G.tod.um, stufe: "rot", text: `Wächter starb ${new Date(G.tod.um).toTimeString().slice(0, 5)} — ${String(G.tod.grund || "?").slice(0, 60)}: „${String(G.tod.zeile || "").slice(0, 90)}“ (die Folge hob ihn)` } : null, // prettier-ignore
        // ein Wächter erneuert seinen Stand im 15-s-Takt; erst nach hoertMs zählt das Schweigen (der Raum nennt ihn ab 30 s „alt“)
        // — und dann ROT im selben Takt mit der Minute des Abgangs (A35; Armstrong 2003: der Aufseher nennt das tote Kind sofort, nicht nach 10 min)
        offline: jetzt - stimme > GERAET.hoertMs ? { um: stimme, stufe: "rot", text: `offline seit ${uhr(stimme)} — sein Wächter schweigt seit ${min(jetzt - stimme)} min, jeder Griff der Welt dort wird abgesagt` } : null, // prettier-ignore
        stand: jetzt - stimme <= GERAET.hoertMs && jetzt - standUm > GERAET.hoertMs ? { um: standUm, stufe: "orange", text: `Stand steht seit ${uhr(standUm)} — die Tür spricht (vor ${Math.round((jetzt - stimme) / 1e3)} s): ${String(G.standGrund || "Grund ungenannt").slice(0, 90)}` } : null, // prettier-ignore
        deckel: dk != null && n != null && n < dk ? { um: (seit && seit.deckel) || jetzt, text: `unter Deckel seit ${min(jetzt - ((seit && seit.deckel) || jetzt))} min${G.drossel ? ` — ${G.drossel}` : ""}`, warten: G.drossel || null } : null, // prettier-ignore
        taub: G.taub && G.taub.n ? { um: G.taub.um, text: `taub — ${G.taub.n} ${G.taub.n === 1 ? "Stoß" : "Stöße"} an seinen Koordinator ungehört, der älteste seit ${min(jetzt - G.taub.um)} min` } : null, // prettier-ignore
        still: arbeiter.length && jung && jetzt - jung >= M ? { um: jung, text: `still — kein Macher regt sich seit ${min(jetzt - jung)} min (Maß des Geräts ${min(M)} min)`, stufe: jetzt - jung >= 2 * M ? "rot" : "orange" } : null, // prettier-ignore
    };
    const anlass = GERAET.arten.filter((a) => roh[a]).map((art) => ({ art, ...roh[art], stufe: roh[art].stufe || kachelStufe({ buchstabe: "R", regung: roh[art].um, seit: 0 }, jetzt, roh[art].warten || null).stufe })); // prettier-ignore
    const RANG = { rot: 0, orange: 1, wartet: 2, klein: 3 };
    const stufe = anlass.reduce((s, a) => (RANG[a.stufe] < RANG[s] ? a.stufe : s), "klein");
    const rote = arbeiter.filter((a) => a.stufe === "rot").map((a) => a.name);
    const L = G.landung;
    const w = G.welt || {};
    const zeilen = [
        ["Macher", dk != null ? `${n ?? "–"}/${dk}` : String(n ?? "–")],
        ["Folge", w.folge || "–"],
        ["p95", Number.isFinite(w.p95) ? `${Math.round(w.p95)} ms` : "–"],
        ["Landung", L && Number.isFinite(L.um) ? `${L.name} vor ${min(jetzt - L.um)} min` : "–"],
        ["rot", rote.length ? rote.join(" · ") : "–"],
        // (platz3, A101) die Last: frei, GPU gesamt und ihr erster Täter — rot, wenn der Nerv der GPU-Last feuert (scripts/lib/raum-halter.cjs gpuNerv)
        ["Last", lastZelle(G.last)],
        // „gehört“ nur, wenn es schweigt (ISA-101: das Normale schweigt — und die Tafel entsteht nicht in jedem Takt neu)
        ...(roh.offline ? [["gehört", `vor ${min(jetzt - stimme)} min`]] : roh.stand ? [["Stand", `vor ${min(jetzt - standUm)} min`]] : []),
    ].map(([k, v]) => [k, String(v).slice(0, 40)]);
    const rot = [dk != null && n < dk && !G.drossel ? 0 : -1, w.folge === "ROT" ? 1 : -1, Number.isFinite(w.p95) && w.p95 > 33 ? 2 : -1, rote.length ? 4 : -1, G.last && require("./raum-halter.cjs").gpuNerv(w, G.last) ? 5 : -1, roh.offline ? 6 : -1].filter((i) => i >= 0); // prettier-ignore
    const k = { name: G.name, stufe, anlass, zeilen, rot, um: Math.max(stimme, jung), mass: M, frischMs: KACHEL.frischMs };
    const nerv = standSchweigtHaelt(G, k, jetzt);
    return nerv ? { ...k, nerv } : k;
}
// (platz1, A47; rein, O(1)) DER NERV DER ZELLE — STAND-SCHWEIGT, auf den Werten, die die Kachel ohnehin rechnet: „offline“ trägt nur ein
// Gerät, dessen Stimme länger als hoertMs schweigt (Schwelle 45 s, Chandra/Toueg 1996), und ein stehender Stand bei sprechender Stimme
// trägt seinen Grund (der Wächter sendet ihn, `werk-stimme`; der Empfänger nennt den verworfenen Umschlag) → "" (still) oder der Bruch
function standSchweigtHaelt(G, k, jetzt) {
    const art = (a) => (k.anlass || []).some((x) => x.art === a);
    const s = Math.round((jetzt - (G.gehoert || 0)) / 1e3);
    if (art("offline") && s * 1e3 <= GERAET.hoertMs) return `NERV STAND-SCHWEIGT: ${G.name} heißt offline, seine Stimme sprach vor ${s} s (Schwelle ${GERAET.hoertMs / 1e3} s, Chandra/Toueg 1996: jede Nachricht ist ein Lebenszeichen) · Täter scripts/lib/schritt.cjs geraetKachel`; // prettier-ignore
    if (art("stand") && !G.standGrund) return `NERV STAND-SCHWEIGT: der Stand von ${G.name} steht seit ${Math.round((jetzt - (G.standUm || 0)) / 1e3)} s bei sprechender Stimme ohne Grund · Täter scripts/lib/werkbank-buch-wache.cjs sende (der Wächter nennt nicht, warum er keinen Stand sendet)`; // prettier-ignore
    return "";
}
// (platz1, A47 rot → vorwärts) DER UMSCHLAG KÜRZT TIEF, NIE EIN FELD DER ANSICHT (Koordinator 11.12.: nach 950c1fcc leerte der Wächter
// der Radeon `schlange` ganz — „Stand gekürzt auf 30614 Zeichen: schlange“ —, Karte 2, Schlange, Plätze und Grok fielen aus der
// Meister-Ansicht; ein geleertes `welt` heißt dort „Tür schweigt“). Rein, auf einer Kopie: reicht der Stand über `grenze`, kürzt er
// (1) lange Texte stufenweise (240 → 120 → 60 Zeichen), (2) die längste Liste in der Tiefe, nie eine Reihe der Ansicht selbst
// (Arbeiter, Geräte, Plätze), (3) zuletzt ein entbehrliches Feld (Wunden, Eiche, Beendet, Tod) → { data, gekuerzt }. Die Grenze setzt
// der Signal-Dienst: `data` ≤ 65 536 Zeichen (signaling-server.js, subworld-net), der Wächter hält WERK.groesse darunter
const UMSCHLAG = Object.freeze({ text: [240, 120, 60], reihe: ["arbeiter", "geraete", "schlange.plaetze"], entbehrlich: ["wunden", "eiche", "beendet", "tod"], kopf: ["type", "pv", "geraet", "rolle", "tuer", "kopf", "seit", "voll", "mass"] }); // prettier-ignore
function standUmschlag(S, grenze, mutante = null) {
    const K = JSON.parse(JSON.stringify(S));
    let data = JSON.stringify(K);
    const gekuerzt = [];
    const merk = (w) => gekuerzt.includes(w) || gekuerzt.push(w);
    const kopf = new Set(UMSCHLAG.kopf);
    // jede Stelle (Eltern, Schlüssel, Pfad) unter den Feldern außer dem Kopf, bis Tiefe 5
    const stellen = (o, pfad, aus) => {
        for (const k of Object.keys(o)) {
            if (!pfad.length && kopf.has(k)) continue;
            const p = pfad.length ? `${pfad}.${k}` : k;
            aus.push([o, k, p]);
            if (o[k] && typeof o[k] === "object" && p.split(".").length < 5) stellen(o[k], p, aus);
        }
        return aus;
    };
    const ohneZahl = (p) => p.replace(/\.\d+(?=\.|$)/g, "");
    if (mutante === "ganzes Feld") {
        // die Mutante: der Weg von 950c1fcc — das größte Feld halbiert oder geleert
        for (let n = 0; data.length > grenze && n < 24; n++) {
            const [k] = Object.keys(K).filter((x) => !kopf.has(x) && x !== "arbeiter" && K[x] != null).map((x) => [x, JSON.stringify(K[x]).length]).sort((a, b) => b[1] - a[1])[0] || []; // prettier-ignore
            if (!k) break;
            K[k] = Array.isArray(K[k]) && K[k].length > 1 ? K[k].slice(0, K[k].length >> 1) : null;
            merk(k);
            data = JSON.stringify(K);
        }
        return { data, gekuerzt };
    }
    for (const L of UMSCHLAG.text) {
        if (data.length <= grenze) break;
        for (const [o, k, p] of stellen(K, "", [])) if (typeof o[k] === "string" && o[k].length > L) (o[k] = `${o[k].slice(0, L - 1)}…`), merk(`${ohneZahl(p)} ≤ ${L}`); // prettier-ignore
        data = JSON.stringify(K);
    }
    for (let n = 0; data.length > grenze && n < 64; n++) {
        const [o, k, p] = stellen(K, "", []).filter(([o, k, p]) => Array.isArray(o[k]) && o[k].length > 1 && !UMSCHLAG.reihe.includes(ohneZahl(p))).map((x) => [...x, JSON.stringify(x[0][x[1]]).length]).sort((a, b) => b[3] - a[3])[0] || []; // prettier-ignore
        if (!o) break;
        o[k] = o[k].slice(0, o[k].length >> 1);
        merk(`${ohneZahl(p)} halb`);
        data = JSON.stringify(K);
    }
    for (const e of UMSCHLAG.entbehrlich) {
        if (data.length <= grenze) break;
        if (K[e] != null) (K[e] = null), merk(`${e} leer`), (data = JSON.stringify(K));
    }
    return { data, gekuerzt };
}
// (rein, O(Felder)) DER NERV DES UMSCHLAGS: ein Feld der Ansicht (`schlange` mit Karte, `welt`, `geraete`, `arbeiter`, `haushalt`, `akt`),
// das der Stand vor dem Kürzen trug, fehlt danach nie, und keine Reihe der Ansicht wird kürzer → "" (still) oder der Bruch mit Täter
function standUmschlagHaelt(S, data) {
    let N = null;
    try {
        N = JSON.parse(data);
    } catch {
        return "NERV UMSCHLAG: der gekürzte Stand ist kein JSON · Täter scripts/lib/schritt.cjs standUmschlag";
    }
    const weg = ["schlange", "welt", "geraete", "arbeiter", "haushalt", "akt"].filter((k) => S[k] != null && N[k] == null);
    if (S.schlange && S.schlange.karte && N.schlange && !N.schlange.karte) weg.push("schlange.karte");
    const kuerzer = ["arbeiter", "geraete"].filter((k) => Array.isArray(S[k]) && (!Array.isArray(N[k]) || N[k].length < S[k].length));
    if (S.schlange && Array.isArray(S.schlange.plaetze) && N.schlange && (N.schlange.plaetze || []).length < S.schlange.plaetze.length) kuerzer.push("schlange.plaetze"); // prettier-ignore
    if (!weg.length && !kuerzer.length) return "";
    return `NERV UMSCHLAG: der Stand von ${S.geraet || "?"} verlor beim Kürzen ${[...weg.map((k) => `${k} ganz`), ...kuerzer.map((k) => `Reihen in ${k}`)].join(", ")} (${JSON.stringify(S).length} → ${data.length} Zeichen) · Täter scripts/lib/schritt.cjs standUmschlag`; // prettier-ignore
}
// der Selbsttest des Umschlags: ein Stand wie der der Radeon um 17:49 (Schlange mit langen Zeilen über dem Umschlag) passt hinein und trägt
// Karte, jede Zeile, jeden Platz, die Welt; der Nerv schweigt — die Mutante „ganzes Feld“ (der Weg von 950c1fcc) leert die Schlange, er feuert
function standUmschlagSelbsttest() {
    const f = [];
    const zeile = (b, i) => ({ id: `${b}${i}`, buch: "scripts/lib/brief.cjs", titel: `${"Der Brief liest die Zweige der Zeile als Erbe ".repeat(8)}${i}`, ort: "scripts/lib/brief.cjs:1214".repeat(6), sprosse: "s".repeat(300), halter: null }); // prettier-ignore
    const S = { type: "werk-stand", pv: 1, geraet: "Radeon", rolle: "meister", tuer: 4496, welt: { zustand: "steht", folge: "GRUEN" }, akt: { um: 1 }, haushalt: { usd: 1 }, wunden: [{ buch: "w".repeat(900) }], arbeiter: [1, 2, 3, 4, 5, 6, 7].map((i) => ({ name: `platz${i}`, buecher: ["a", "b", "c", "d"] })), geraete: [{ name: "OMEN" }, { name: "Radeon" }], schlange: { A: Array.from({ length: 60 }, (_, i) => zeile("A", i)), B: Array.from({ length: 30 }, (_, i) => zeile("B", i)), C: Array.from({ length: 10 }, (_, i) => zeile("C", i)), plaetze: [{ macher: "platz1", zeilen: ["A28"] }], karte: { heute: 900, sprossen: 1718 }, grok: { n: 1 } } }; // prettier-ignore
    const grenze = 30000;
    if (JSON.stringify(S).length <= grenze) f.push("UMSCHLAG: der Fall liegt nicht über dem Umschlag");
    const u = standUmschlag(S, grenze);
    const N = JSON.parse(u.data);
    if (u.data.length > grenze) f.push(`UMSCHLAG: ${u.data.length} Zeichen über ${grenze}`);
    if (!N.schlange || !N.schlange.karte || N.schlange.A.length !== 60 || N.schlange.C.length !== 10 || !N.welt || N.geraete.length !== 2 || N.arbeiter.length !== 7) f.push(`UMSCHLAG: ein Feld der Ansicht fiel (${u.gekuerzt.join(", ")})`); // prettier-ignore
    if (!S.schlange.A[0].sprosse.length || S.schlange.A[0].sprosse.length !== 300) f.push("UMSCHLAG: das Kürzen änderte den Stand des Wächters selbst");
    if (standUmschlagHaelt(S, u.data)) f.push(`UMSCHLAG: der Nerv feuert ohne Bruch — ${standUmschlagHaelt(S, u.data)}`);
    const klein = { ...S, schlange: { ...S.schlange, A: [], B: [], C: [] } };
    if (standUmschlag(klein, grenze).gekuerzt.length) f.push("UMSCHLAG: ein Stand unter dem Umschlag wurde gekürzt");
    const m = standUmschlag(S, grenze, "ganzes Feld");
    if (!/schlange ganz/.test(standUmschlagHaelt(S, m.data))) f.push("UMSCHLAG: die Mutante „ganzes Feld“ leerte die Schlange, der Nerv schwieg");
    return f;
}
// das Maß des Geräts (rein): `schritte` die Einträge der Tür (Map oder Objekt, je mit `luecken`) → ms (p90 der Lücken, nearest rank) oder
// null unter massN Lücken (dann gilt KACHEL.orangeMs)
function geraetMass(schritte) {
    const alle = [...(schritte instanceof Map ? schritte.values() : Object.values(schritte || {}))].flatMap((e) => (e && Array.isArray(e.luecken) ? e.luecken : [])).filter((l) => Number.isFinite(l) && l > 0).sort((a, b) => a - b); // prettier-ignore
    if (alle.length < GERAET.massN) return null;
    return Math.round(Math.min(GERAET.massMax, Math.max(KACHEL.orangeMs, alle[Math.ceil(GERAET.massQ * alle.length) - 1])));
}
// DIE REGUNG IM BAUM IST EIN LEBENSZEICHEN (werk 6; werk5 7.12.: Schnitt in werkbank.cjs, Selbsttest, Commit — ohne Tausch und Bild
// stand seine Kachel nach 10 min rot, zweimal falsch): die Tür kennt nur ihre Akte, der Wächter kennt den Baum — die Zeit der jüngsten
// Regung in git (Commit, Index, Zweig) und im Ordner (eine gespeicherte Datei außerhalb von artifacts · node_modules · .git · .claude).
// Rein: `schritte` aus `/akt`, `baumUm` Baum oder Zweig → ms → die Schritte, deren Kachel ab der jüngeren Regung neu steht (`kachel.baum`
// nennt sie); wer wartet oder gelandet ist, bleibt, wie die Tür ihn sah
function kachelImBaum(schritte, baumUm, jetzt) {
    const o = {};
    const B = baumUm || {};
    for (const [autor, s] of Object.entries(schritte || {})) {
        const k = s && s.kachel;
        const u = k && k.stufe !== "wartet" && !/^A$/.test(s.buchstabe) ? Math.max(B[s.baum] || 0, B[autor] || 0) : 0;
        o[autor] = u > (k ? k.um || 0 : 0) ? { ...s, kachel: { ...kachelStufe({ buchstabe: s.buchstabe, zeile: s.zeile, regung: u, seit: 0 }, jetzt), baum: u } } : s; // prettier-ignore
    }
    return o;
}
// das Gerät aus seinem Stand im Raum (rein): was die Kachel braucht — Haushalt (laufend, Deckel), Welt (Folge, p95), je Macher Stufe
// und letztes Lebenszeichen, die jüngste Landung (`beendet` mit Kopf). DAS LEBENSZEICHEN IST DAS JÜNGERE (tuer8; Schöpfer 8.12.: der
// OMEN-Block „still — kein Macher regt sich seit 6 min“, während recherche1 und leistung2 dort Schritte setzten): `kachel.um` ist die
// Regung, die die Tür sah; `aktivUm` die jüngste Regung, die der Wächter im Baum, an der Tür und im Studio sah — es zählt die jüngere
// (platz3, A101; rein) die Zelle „Last“ der Kachel: „3,2 GB frei · GPU 53 % chrome …“ oder „–“
function lastZelle(l) {
    if (!l || typeof l !== "object") return "–";
    if (l.fehler) return `nicht lesbar: ${l.fehler}`;
    const t = (l.top || [])[0];
    const frei = Number.isFinite(l.frei) ? `frei ${(l.frei / 1024).toFixed(1).replace(".", ",")} GB` : "";
    // der Täter in 40 Zeichen: das Profil der Welt ohne „chrome gpu-process anazh-“ und ohne sein Zufalls-Suffix (mkdtemp, 6 Zeichen)
    const gpu = Number.isFinite(l.gpu) ? `GPU ${l.gpu} %${t ? ` ${String(t[0]).replace(/^chrome gpu-process (anazh-)?/, "").replace(/-[A-Za-z0-9]{6}$/, "")}` : ""}` : "";
    return [frei, gpu].filter(Boolean).join(" · ") || "–";
}
// (platz3, A101; rein) die Last aus dem Stand: nur Zahlen, ≤ 3 Täter [Name ≤ 70, %, Art ≤ 12], ein Fehler ≤ 80
function lastAusStand(l) {
    const z = (v) => (Number.isFinite(v) ? v : null);
    if (l.fehler) return { um: z(l.um), fehler: String(l.fehler).slice(0, 80) };
    const o = { um: z(l.um) };
    for (const k of ["frei", "gesamt", "kern", "welt", "agenten", "geteilt", "gpu"]) o[k] = z(l[k]);
    o.top = (Array.isArray(l.top) ? l.top : []).slice(0, 3).filter((t) => Array.isArray(t)).map((t) => [String(t[0] || "?").slice(0, 70), z(t[1]) ?? 0, String(t[2] || "").slice(0, 12)]); // prettier-ignore
    return o;
}
function geraetAusStand(s) {
    const L = (Array.isArray(s.beendet) ? s.beendet : []).filter((e) => e && e.grund === "beendet" && Number.isFinite(e.um)).sort((a, b) => b.um - a.um)[0]; // prettier-ignore
    const h = s.haushalt && typeof s.haushalt === "object" ? s.haushalt : null;
    return {
        haushalt: h ? { laufend: h.laufend, ...(Number.isInteger(h.deckel) ? { deckel: h.deckel } : {}) } : null,
        welt: s.welt && typeof s.welt === "object" ? { folge: s.welt.folge === "ROT" ? "ROT" : s.welt.folge === "GRÜN" ? "GRÜN" : null, p95: Number.isFinite(s.welt.p95) ? s.welt.p95 : null, ...(Number.isFinite(s.welt.ms) ? { ms: s.welt.ms } : {}), ...(Number.isFinite(s.welt.tris) ? { tris: s.welt.tris } : {}), ...(Number.isFinite(s.welt.ungenannt) ? { ungenannt: s.welt.ungenannt } : {}) } : null, // prettier-ignore
        // (platz3, A101) DIE LAST DES GERÄTS — Speicher und GPU je Prozess mit Täter, wie der Wächter sie liest (scripts/lib/raum-halter.cjs ramKurz)
        ...(s.last && typeof s.last === "object" ? { last: lastAusStand(s.last) } : {}),
        arbeiter: (Array.isArray(s.arbeiter) ? s.arbeiter : []).slice(0, 16).map((a) => { const k = a && a.schritt && a.schritt.kachel; return { name: String((a && a.name) || "?").slice(0, 40), stufe: k ? k.stufe : null, um: Math.max((k && k.um) || 0, (a && a.aktivUm) || 0) }; }), // prettier-ignore
        landung: L ? { name: String(L.name).slice(0, 30), kopf: L.kopf || null, um: L.um } : null,
        ...(Number.isFinite(s.mass) ? { mass: s.mass } : {}),
        ...(s.tod && typeof s.tod === "object" && Number.isFinite(s.tod.um) ? { tod: { um: s.tod.um, grund: String(s.tod.grund || "").slice(0, 80), zeile: String(s.tod.zeile || "").slice(0, 160) } } : {}), // prettier-ignore
        // (platz7, A20a (3)) die lebenden Plätze des Geräts, wie die Schlange sie rechnet (scripts/lib/brief.cjs `schlangeZahl` → `hier`)
        ...(s.schlange && s.schlange.zahl && Number.isFinite(s.schlange.zahl.hier) ? { plaetze: s.schlange.zahl.hier } : {}),
    };
}
// das Wort des roten Geräts an den Koordinator des MEISTERS — EINES je Anlass (die Zeit ist sein Beginn + rotMs, die Kennung folgt daraus);
// ein fremdes Gerät spricht nur mit den Anlässen in `fern` (GERAET.fern: offline · taub — der Selbsttest reicht seine Mutante hinein)
function geraetWort(k, meister, fern = GERAET.fern) {
    return k.anlass.filter((a) => a.stufe === "rot" && (k.name === meister || fern.includes(a.art))).map((a) => ({ an: [`koordinator@${meister}`], text: `GERÄT ${k.name} ROT — ${a.text} · ${k.zeilen.slice(0, 5).map(([x, v]) => `${x} ${v}`).join(" · ")} — ein Wort an seinen Koordinator: \`wort --an koordinator@${k.name} "…"\``, um: a.um + (a.art === "tod" ? 0 : KACHEL.rotMs), stoss: true, art: a.art })); // prettier-ignore
}
const zeichenHeil = (v) => String(v == null ? "" : v).replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/->/g, "→");
// eine Zahl aus einem Wort der Methode („1 718“, „0,25“, „≤ 33 ms“ → 1718, 0.25, 33) oder NaN
const blattZahl = (s) => {
    const m = /-?\d[\d\s  ]*(?:[.,]\d+)?/.exec(String(s == null ? "" : s));
    return m ? Number(m[0].replace(/[\s  ]/g, "").replace(",", ".")) : NaN;
};
// das Soll in Teilen (tuer7): der Vergleich („≤ · < · ≥ · > · =“, ohne: gleich), seine Zahl und wie eine Zelle daneben zur Zahl wird —
// „ja · nein“ zählen 1 · 0 (bis hier stand „ja“ ohne Urteil: „Nerv provoziert feuert | ja | ja | ja“ war in keiner Mappe grün)
const RICHTUNG = Object.freeze({ ja: /^(ja|yes|true|an)$/i, nein: /^(nein|no|false|aus)$/i });
const sollBool = (x) => (RICHTUNG.ja.test(String(x == null ? "" : x).trim()) ? 1 : RICHTUNG.nein.test(String(x == null ? "" : x).trim()) ? 0 : NaN); // prettier-ignore
// (platz8) EIN BAND HAT KEINE RICHTUNG (Koordinator 10.12.: B9 von ankunft2 „B/H der Eiche | im Band 0,32–0,63 | 0,506 | 0,527“ fiel
// VERWORFEN — das Band las sich als „= 0,32“, beide Werte drin, der nähere hieß besser): „im Band a–b“ · „a–b m“ · „a..b“ · „a … b“ ·
// „zwischen a und b“ · „a bis b“ ist das Soll „∈“ [a, b]; gezählt wird nur der Abstand nach außen (0 = drin) — drin → drin ist gleich und
// im Soll. Bestand bis 2f824ae161: 4 Band-Zeilen (3 Köpfe + B9), 2 falsch geurteilt. Band: JCGM 106:2012 §3.3 / OIML G 1-106 (Toleranz-
// intervall [T_L, T_U] = das Intervall der zulässigen Werte, konform ist jeder Wert darin — keine Lage im Intervall ist besser). Mutante „Band blind“ (der Stand bis hier): „= a“.
const SOLL_BAND = /^(?:im\s+)?(?:Band\s+)?(?:zwischen\s+)?(-?\d+(?:[.,]\d+)?)\s*(?:[a-zA-Zµ%°]{1,4}\s*)?(?:–|—|-|…|\.\.\.?|bis|und)\s*(-?\d+(?:[.,]\d+)?)(?=\s|$|[a-zA-Zµ%°])/i; // prettier-ignore
const BRUCH = /^(\d+)\s*(?:\/|von)\s*(\d+)\b/;
const bruchZahl = (x) => {
    const m = BRUCH.exec(String(x == null ? "" : x).trim());
    return m && Number(m[2]) > 0 ? Number(m[1]) / Number(m[2]) : blattZahl(x);
};
function sollTeile(soll) {
    const s = zeichenHeil(soll).trim();
    const band = richtungMutante === "Band blind" ? null : SOLL_BAND.exec(s);
    if (band) {
        const [lo, hi] = [blattZahl(band[1]), blattZahl(band[2])].sort((x, y) => x - y);
        return { v: "∈", a: lo, b: hi, zahl: blattZahl };
    }
    // (platz7 A29) DER VERGLEICH STEHT, WO ER STEHT: „Abw ≤ 0,1 Grad“ (C3, b51ca5cdfd) las sich als „= 0,1“ — 0,117 → 0,055 hieß
    // „schlechter“; gilt ist der erste Vergleicher, vor dem nur Worte stehen (keine Zahl, kein Pfeil). Band: Shingo 1986 (Poka-yoke: der
    // Fehler hält an der Station, an der er entsteht). Mutante „Wort davor blind“ (der Stand bis hier): nur der Vergleicher am Anfang
    const m = /(≤|≥|<|>|=)/.exec(s);
    const vor = m ? s.slice(0, m.index) : "";
    const gilt = m && (m.index === 0 || (richtungMutante !== "Wort davor blind" && !/\d|[-–]\s*$/.test(vor)));
    const rest = gilt ? s.slice(m.index + 1).trim() : s;
    // (platz5 A134, Fund platz3 a439794be2) EIN BRUCH IST EINE QUOTE: „Stationen | 5/6 | 5/6 | 6/6“ las sich als „= 5“ — 6/6 hieß weiter
    // vom Soll, SCHLECHTER, die Landung fiel VERWORFEN. „a/b“ · „a von b“ zählt als a ÷ b, ohne Vergleicher „≥“ (erreicht von b; mehr ist
    // nie schlechter). Band: ISO 3534-1:2006 §2.10 (Anteil = Zahl der Treffer ÷ Zahl der Fälle). Mutante „Bruch blind“: der Stand bis hier
    if (richtungMutante !== "Bruch blind" && BRUCH.test(rest)) return { v: gilt ? m[1] : "≥", a: bruchZahl(rest), zahl: bruchZahl };
    const v = gilt ? m[1] : "=";
    const zahl = Number.isFinite(sollBool(rest)) ? sollBool : blattZahl;
    return { v, a: zahl(rest), zahl };
}
const sollVergleich = (v, b, a, hi = a) => ({ "≤": b <= a, "<": b < a, "≥": b >= a, ">": b > a, "=": b === a, "∈": b >= a && b <= hi })[v]; // prettier-ignore
// ist `ist` im Soll? „≤ 0,25“ · „< 33“ · „≥ 9“ · „> 0“ · „= 0“ (ohne Vergleich: gleich) · „ja“ — null, wenn eins von beiden keine Zahl trägt
function sollErfuellt(soll, ist) {
    const { v, a, b: hi, zahl } = sollTeile(soll);
    const b = zahl(ist);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    return sollVergleich(v, b, a, hi);
}
// DAS WISSEN AM ORT (tuer5 8.12.; Wort des Koordinators: „Das Wissen eines Kopfs ist eine Funktion der Linie und nicht des Zufalls, wer
// zuletzt landete“ — Basis-Köpfe mit Buchung 0 von 4: leib1 · schnee8 · patina7 · ferne1 maßen im K, keiner nannte die Sprosse; eine Lehre
// 6-mal neu gefunden, das E-Blatt fiel nach jeder Landung). Band: GAO-02-195 (2002) — 27 % der NASA-Manager kannten das Lehren-System
// nicht, 43 % legten nie eine Lehre ab; die Empfehlung: das Wissen an den Ort der Handlung schieben, nie suchen lassen.
// (rein) o = { dateien: [Pfad], texte: Map Pfad → Text, rumpfe: [Rumpf der Köpfe an diesen Dateien], sprossen: plan/worte.json `sprossen` }
// → [{ leiter, n, richter, woerter, warum: { st, wo } }] — je Leiter, die der Ort berührt, ihre nächste ungebuchte Sprosse, die stärkste
// Berührung und die mit Maß-Wort zuerst. Berühren heißt: (1) ein Buch des Orts ruft `_sprosse("<leiter>", n)`, (2) ein Kopf an diesen
// Dateien nennt die Leiter im Rumpf, (3) zwei Glieder des Leiter-Namens stehen im Dateinamen (stamm/bild-himmel.js → erleben.bild.himmel).
// Werkzeug, Blätter und Gesetz (scripts/ · .claude/ · docs/) berühren nie — die Selbsttests tragen Attrappen-Leitern (studio3 6.12.)
const ORT = Object.freeze({ max: 5, tage: 14, nie: /^(scripts|\.claude|docs|artifacts|vision|plan)\//, stufe: { 0: "das Feld Sprosse", 1: "_sprosse in", 2: "genannt in", 3: "im Namen von" } }); // prettier-ignore
// (rein, werkzeug2 A1) die Sprosse der eigenen Zeile („leiter#n“, brief.cjs zeileSprosse) aus der Wortliste → Angebot der Stufe 0 | null
function sprosseDerZeile(id, sprossen) {
    const m = /^([a-z]+(?:\.[a-z-]+)+)#(\d+)$/.exec(String(id || "").trim());
    const s = m ? (sprossen || []).find((x) => x.leiter === m[1] && Number(x.n) === Number(m[2])) : null;
    return m ? { leiter: m[1], n: Number(m[2]), richter: String((s && s.richter) || ""), woerter: (s && s.woerter) || [], blind: (s && s.blind) || [], warum: { st: 0, wo: "deiner Zeile der Schlange", n: 1 }, zeile: true } : null; // prettier-ignore
}
function sprossenAmOrt(o) {
    const sp = (o && o.sprossen) || [];
    const leitern = new Set(sp.map((s) => s.leiter));
    const welt = ((o && o.dateien) || []).filter((d) => !ORT.nie.test(d));
    if (!welt.length || !leitern.size) return [];
    const warum = new Map();
    const setze = (l, st, wo) => { if (!leitern.has(l)) return; const a = warum.get(l); if (a && a.st === st) a.n++; else if (!a || a.st > st) warum.set(l, { st, wo, n: 1 }); }; // prettier-ignore
    for (const d of welt) for (const m of String((o.texte && o.texte.get(d)) || "").matchAll(/_sprosse\(\s*"([a-z]+(?:\.[a-z-]+)+)",\s*\d+/g)) setze(m[1], 1, d); // prettier-ignore
    for (const r of o.rumpfe || []) for (const l of new Set([...String(r).matchAll(/\b([a-z]+(?:\.[a-z-]+){2,})\b/g)].map((m) => m[1]))) setze(l, 2, "Rümpfen der Köpfe am Ort"); // prettier-ignore
    for (const d of welt) {
        const t = new Set(d.split("/").pop().replace(/\.[a-z]+$/i, "").toLowerCase().split(/[-_.]/).filter((x) => x.length >= 3));
        for (const l of leitern) if (l.split(/[.-]/).filter((x) => t.has(x)).length >= 2) setze(l, 3, d);
    }
    const aus = [];
    for (const [l, w] of warum) {
        const s = sp.filter((x) => x.leiter === l).sort((a, b) => a.n - b.n);
        const nx = s.find((x) => x.naechste && !x.gebucht) || s.find((x) => !x.gebucht && x.n > (Number(x.heute) || 0));
        if (nx) aus.push({ leiter: l, n: nx.n, richter: String(nx.richter || ""), woerter: nx.woerter || [], warum: w });
    }
    return aus.sort((a, b) => a.warum.st - b.warum.st || b.warum.n - a.warum.n || (b.woerter.length ? 1 : 0) - (a.woerter.length ? 1 : 0) || a.leiter.localeCompare(b.leiter)).slice(0, ORT.max); // prettier-ignore
}
// eine Sprosse als Zeile: „erleben.bild.himmel#3 max_abweichung_ev ≤ 0.3 (_sprosse stamm/bild-himmel.js)“
const sprosseText = (a) => `${a.leiter}#${a.n} ${a.woerter.length ? a.woerter.map((w) => `${w.wort} ${w.richtung} ${w.soll}${w.einheit && w.einheit !== "zahl" ? " " + w.einheit : ""}`).join(" · ") : "(ohne Maß-Wort)"} (${ORT.stufe[a.warum.st]} ${a.warum.st === 2 ? `${a.warum.n} ` : ""}${a.warum.wo})`; // prettier-ignore
// K OHNE SPROSSE (rein): die Zeilen des Soll-Ist und das Angebot des Orts → null (gilt) oder der Text der Weigerung. Es gilt, wenn eine
// Zelle die Sprosse nennt (dieselbe Form, die `lande` bucht: scripts/lib/tafel-akte.cjs SPROSSE_NAME), wenn der Ort keine berührt, oder
// wenn eine Zeile „ohne Sprosse | <Grund>“ beim Namen sagt, warum dieser Kopf keine misst — nie still
const OHNE_SPROSSE = /^ohne\s+Sprosse\b/i;
// (platz2 A88) DAS OFFENE WORT (rein): `<leiter>#<n> <wort> | <Soll> | offen | <Grund>` → { grund } (der Grund ab 8 Zeichen, sonst "")
// oder null — ein Wort, das dieser Kopf nicht misst, steht beim Namen offen statt still oder mit einer Platzhalter-Zahl; es bucht nie,
// `lande` urteilt höchstens STUFE. Band: Cooper 1990 (Stage-Gate, 4 Urteile je Tor — Go · Kill · Hold · Recycle; Hold ist kein Go)
const OFFEN_ZELLE = /^offen$/i;
function kOffen(z) {
    if (!Array.isArray(z) || z.length < 3 || OHNE_SPROSSE.test(String(z[0] || "").trim()) || !OFFEN_ZELLE.test(String(z[2] == null ? "" : z[2]).trim())) return null; // prettier-ignore
    const g = z.slice(3).map((c) => String(c == null ? "" : c).trim()).filter(Boolean).join(" · ");
    return { grund: g.length >= 8 ? g : "" };
}
const OFFEN_FORM = (id, w) => `\`${id} ${w.wort} | ${w.richtung} ${w.soll}${w.einheit && w.einheit !== "zahl" ? " " + w.einheit : ""} | offen | <Grund ≥ 8 Zeichen: was der Kopf danach misst>\``; // prettier-ignore
// (platz2 A88) DER NERV DER PLATZHALTER-ZAHL — `platzhalterZahl` (rein, Zeuge): ein Wort der Sprosse deiner Zeile steht vorher = nachher
// mit derselben Zahl (platz3 B23a „0,67 | 0,67“, „0 % | 0 %“) — so schreibt man ein Wort, das man nicht misst; → null oder der Satz mit
// Ort, Wert und Täter. Schwelle 0 (Cooper 1990: ein ungemessenes Muss ist ein Hold, kein Go). Mutante „Platzhalter blind“.
// (platz2 A55, Wort des Koordinators) der Zeuge fragt den MESSER: nennt ein Messer des Laufs (`messer` = [[zahl, griff]]) das Wort,
// ist es gemessen und bleibt still, auch bei gleicher Zahl; ohne Messer feuert es. Mutante „Messer ungefragt“ (der Stand bis hier)
function platzhalterZahl(zeilen, angebot, mutante = null, messer = null) {
    const z0 = (angebot || []).find((x) => x.zeile);
    if (!z0 || mutante === "Platzhalter blind") return null;
    const M = require("./mappe.cjs");
    const W = [...z0.woerter, ...M.blindWoerter(z0.blind).filter((b) => !z0.woerter.some((w) => w.wort === b.wort))];
    const zj = M.kJe({ zeilen: (zeilen || []).filter(Array.isArray) }).je.get(`${z0.leiter} ${z0.n}`);
    if (!zj) return null;
    const gemessen = (w) => mutante !== "Messer ungefragt" && !!messerVon(w.wort, messer);
    const p = M.woerterLesen(W, zj.zeilen).filter((w) => Number.isFinite(w.wert) && w.vorher === w.wert && !gemessen(w));
    return p.length ? `NERV platzhalterZahl · ${p.map((w) => `${z0.leiter}#${z0.n} ${w.wort} vorher ${w.vorher} → jetzt ${w.wert}`).join(" · ")} — vorher = nachher, so steht ein Wort, das kein Kopf maß; misst dieser es nicht: ${p.map((w) => OFFEN_FORM(`${z0.leiter}#${z0.n}`, w)).join(" ; ")} (Schwelle 0, Cooper 1990: Hold ist kein Go) · Täter: das K des Laufs` : null; // prettier-ignore
}
function kOhneSprosse(zeilen, angebot, mutante = null) {
    const Z = (zeilen || []).filter(Array.isArray);
    const SN = require("./tafel-akte.cjs").SPROSSE_NAME;
    // (werkzeug2, A1) DIE SPROSSE DEINER ZEILE ist ein Muss (Cooper 1990: ein ungemessenes Muss-Kriterium hält das Tor): das K misst jedes
    // ihrer Wörter, das blinde Maß mit Schwelle eingeschlossen, mit Zahl — mit demselben Leser, den `lande` fährt (mappe.cjs kJe ·
    // woerterLesen); „ohne Sprosse“ gilt für sie nicht. Vorher erreichte sie das Tor nie: 4 Landungen mit Plan-Sprosse, 0 im K
    const z0 = (angebot || []).find((x) => x.zeile);
    if (z0) {
        const M = require("./mappe.cjs");
        const id = `${z0.leiter}#${z0.n}`;
        const W = [...z0.woerter, ...M.blindWoerter(z0.blind).filter((b) => !z0.woerter.some((w) => w.wort === b.wort))];
        const zj = M.kJe({ zeilen: Z }).je.get(`${z0.leiter} ${z0.n}`);
        // (platz2 A88) gedeckt ist ein Wort mit Zahl ODER beim Namen offen mit Grund (`kOffen`); still fehlen darf keins. Vorher kannte das
        // Tor nur „gemessen“ oder „verweigert“: 3 Läufe einer Nacht (B20, B15d, B23a) endeten ohne Landung oder schrieben eine Platzhalter-Zahl
        const gelesen = zj ? M.woerterLesen(W, zj.zeilen) : [];
        const fehlt = !zj ? W : gelesen.filter((w) => !Number.isFinite(w.wert) && !(w.offen && mutante !== "offen blind"));
        if (zj && !fehlt.length) return null;
        const zeile = (w) => `\`${id} ${w.wort} | ${w.richtung} ${w.soll}${w.einheit && w.einheit !== "zahl" ? " " + w.einheit : ""} | <vorher> | <nachher>\``; // prettier-ignore
        const ohneGrund = fehlt.filter((w) => w.offen === "");
        return `schritt K verweigert: deine Zeile der Schlange trägt die Sprosse ${id}${z0.richter ? ` („${z0.richter.slice(0, 160)}“)` : ""} — das Soll-Ist ${zj ? `misst ${fehlt.map((w) => w.wort).join(", ")} nicht mit Zahl` : "nennt sie nicht"}${ohneGrund.length ? ` (${ohneGrund.map((w) => w.wort).join(", ")} steht offen ohne Grund ab 8 Zeichen)` : ""}; ${W.length ? `die Zeile${fehlt.length > 1 ? "n" : ""} ${(zj ? fehlt : W).map(zeile).join(" ; ")} bucht sie bei \`lande\`` : `eine Zeile \`${id} <wort aus deinem Pflichtenheft> | <Soll> | <vorher> | <nachher>\` setzt ihr Wort ins Buch`} (auch rot: das Nachher ist eine Zahl); misst dein Kopf ein Wort nicht, nennt es ${(zj ? fehlt : W).slice(0, 2).map((w) => OFFEN_FORM(id, w)).join(" ; ") || OFFEN_FORM(id, { wort: "<wort>", richtung: "<Soll>", soll: "" })} beim Namen — die Sprosse bucht dann nicht, \`lande\` urteilt höchstens STUFE; „ohne Sprosse“ gilt für die Sprosse deiner Zeile nicht`; // prettier-ignore
    }
    if (Z.some((z) => z.some((c) => SN.test(String(c))))) return null;
    if (Z.some((z) => OHNE_SPROSSE.test(String(z[0])) && String(z.slice(1).join(" ")).trim().length >= 8)) return null;
    if (!angebot || !angebot.some((x) => x.woerter.length)) return null; // ohne Maß-Wort bucht `lande` nie (tafel-akte: „die Wortliste nennt kein Maß“)
    const a = angebot.find((x) => x.woerter.length) || angebot[0];
    return `schritt K verweigert: das Soll-Ist nennt keine Sprosse, und dein Ort berührt ${angebot.length}: ${angebot.map(sprosseText).join(" | ")} — die Zeile \`${a.leiter}#${a.n} ${(a.woerter[0] || {}).wort || "<wort der Liste>"} | <Soll> | <vorher> | <nachher>\` bucht sie bei \`lande\`; misst dein Kopf keine davon: die Zeile \`ohne Sprosse | <Grund>\``; // prettier-ignore
}
// DAS E-BLATT ÜBERLEBT DIE LANDUNG (rein): das genormte Nutzwert-Blatt → die Zeile `NUTZWERT <macher>: T1 G 15 · … · <eigen> G 13,3 → I 7,4
// ↔ II 5,2, Sieger I` (der Rumpf des Kopfs trägt sie, `lande` schreibt sie) — je Kriterium sein Anteil in %, aus `voll` (A14)
function nutzwertZeile(autor, E) {
    if (!E || E.art !== "nutzwert" || !Array.isArray(E.voll) || !Array.isArray(E.kopf)) return null;
    const su = E.zeilen.find((z) => z[0] === "Summe") || [];
    const va = E.kopf.slice(2);
    const j = ((E.mark || [])[0] || [])[1] - 2;
    if (!E.voll.length) return null;
    return `NUTZWERT ${autor}: ${E.voll.map((z) => `${String(z[0]).replace(/\s+·\s+|→/g, " ")} G ${String(z[1]).replace(".", ",")}`).join(" · ")} → ${va.map((v, i) => `${v} ${su[i + 2]}`).join(" ↔ ")}${va[j] ? `, Sieger ${va[j]}` : ""}`; // prettier-ignore
}
const NUTZWERT_ZEILE = /^NUTZWERT ([\w-]+): (.+?) → /m;
// der Rumpf mit der Zeile (rein): steht schon eine Zeile ihrer Art (`schon`), bleibt er; sonst vor die Fußzeilen (Co-Authored-By …), sonst
// ans Ende — NUTZWERT (tuer5) und URTEIL (lauf1, `landeUrteil`)
const rumpfMitNutzwert = (text, zeile) => rumpfMit(text, zeile, NUTZWERT_ZEILE);
function rumpfMit(text, zeile, schon) {
    const t = String(text || "").replace(/\s+$/, "");
    if (!zeile || schon.test(t)) return t;
    const i = t.search(/\n(?:Co-Authored-By|Signed-off-by):/i);
    if (i < 0) return `${t}${t.includes("\n") ? "\n" : "\n\n"}${zeile}`;
    const vor = t.slice(0, i).replace(/\s+$/, "");
    return `${vor}${vor.includes("\n") ? "\n" : "\n\n"}${zeile}\n\n${t.slice(i + 1)}`; // nur Betreff vor der Fußzeile: eine Leerzeile, sonst wird die Zeile Teil des Betreffs
}
// DIE VIER BLÄTTER WANDERN IN DEN RUMPF (rein, A42; Shingo 1986 Poka-Yoke: der Fehler hält VOR dem Schritt, 0 Fehler nach dem Tor) —
// die Blätter der Tür (A: LEHRE, I: QUELLE) und die fünf Zeilen des Briefs (1: GLIED, 4: WERKZEUG → GRIFF) → `<WORT> <macher>: …`; was
// der Rumpf schon trägt (`rumpfFelder` der Mappe), bleibt; was fehlt, nennt `fehlt` mit dem Griff, der es liefert (`lande` hält davor)
const RUMPF_VIER = Object.freeze([
    ["lehre", "LEHRE", 'das A-Blatt: `schritt A --blatt "… ; LEHRE | <Satz, den der nächste Macher liest>"`'],
    ["glied", "GLIED", "Zeile 1 des Briefs „GLIED: <Domäne>/<Glied> …“ (`brief … --fuenf <datei>`)"],
    ["quelle", "QUELLE", 'das I-Blatt: `schritt I --blatt "… ; Q <Autor Jahr> | <Zahl mit Einheit>"`'],
    ["griff", "GRIFF", "Zeile 4 des Briefs „WERKZEUG: <Bauteil, Kennwert, Nerv oder Griff>“ (`brief … --fuenf <datei>`)"],
]);
function rumpfVier(autor, blaetter, fuenf, rumpf, mutante) {
    if (mutante === "Blatt nur im Schritt") return { zeilen: [], fehlt: [] };
    const b = blaetter || {};
    const f5 = fuenf || {};
    // (platz1 A99) der Stempel am E trägt GLIED · QUELLE · GRIFF selbst — die fünf und das I-Blatt sind dann keine Pflicht
    const st = b.E && b.E.art === "stempel" ? b.E : null;
    const kurz = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, 240);
    const g = f5.gesetz ? require("./kette.cjs").gliedAusZeile1(String(f5.gesetz)) : null;
    const gName = g && g.glied && g.glied.name;
    const gRest = gName ? kurz(String(f5.gesetz).replace(/^.*?\bGLIED:\s*[^\s·,;—–()]+(?:\s*\/\s*[^\s·,;—–()]+)?[\s.·:—–-]*/, "")) : "";
    const I = b.I || {};
    const qs = [I.quelle, ...(I.quellen || []), st && st.quelle].filter((q) => Array.isArray(q) && kurz(q[0])).map((q) => `${kurz(q[0])} — ${kurz(q[1])}`); // prettier-ignore
    const wert = {
        lehre: kurz(b.A && b.A.lehre),
        glied: gName ? kurz(`${gName}${gRest ? ` · ${gRest}` : ""}`) : st ? kurz(`${st.glied} · ${st.ort}: ${st.zahl.join(" ")}`) : "",
        quelle: kurz([...new Set(qs)].join(" ; ")),
        griff: kurz(String(f5.werkzeug || (st && st.griff) || "").replace(/^\s*(?:4[.)]\s*)?WERKZEUG:\s*/i, "")),
    };
    const da = require("./mappe.cjs").rumpfFelder(rumpf);
    const zeilen = [];
    const fehlt = [];
    for (const [k, W, griff] of RUMPF_VIER) {
        if (da[k]) continue;
        if (wert[k]) zeilen.push(`${W} ${autor}: ${wert[k]}`);
        else fehlt.push({ feld: W, griff });
    }
    return { zeilen, fehlt };
}
const RUMPF_VIER_ZEILE = (W) => new RegExp(`^${W} [\\w-]+: `, "m");
// der Rumpf mit den vier Zeilen (rein): jede vor die Fußzeilen, keine doppelt
const rumpfMitVier = (text, zeilen) => (zeilen || []).reduce((t, z) => rumpfMit(t, z, RUMPF_VIER_ZEILE(z.split(" ")[0])), String(text || ""));
// DAS NUTZWERT-BLATT STEHT AUF DEM FUNDAMENT DER VISION (platz4 9.12., Schlange A14; Wort des Schöpfers 9.12., sein ALGEA-Blatt „Paarweiser
// Vergleich · Erfüllungsgrad“ — bis hier schrieb jeder Macher Kriterien, Gewichte und Noten aus dem Bauch, der Brief legte ihm die
// Median-Gewichte früherer Köpfe vor, `eStartzeilen`, gefallen): jedes E steht auf der BASIS — sieben Kriterien der Goldenen Definition,
// ihr Gewicht aus dem paarweisen Vergleich (EINE Quelle, nur der Schöpfer ändert sie) — und auf 3 bis 5 eigenen Kriterien des Machers,
// paarweise gewichtet (je Kriterium seine Siege P); Anteil 60 % Basis ↔ 40 % eigen. Die Erfüllung ist nie eine Note: die Tür rechnet sie
// aus einer KURVE über eine Zahl X (zunehmend · abnehmend · optimal über Xmin/Xopt/Xmax, `erfuellung`); wer eine MUSS-Forderung bricht,
// wird nicht benotet; liegt der Sieger < 10 % vorn, entscheiden die Gewichte, nicht die Fakten — dann gilt der umkehrbarere Entwurf (W2).
// Die Kriterien, in denen der Sieger gewann, sind die Zeilen seines K (`kVorlage`: die Vorhersage aus E ist das Soll, die Messung das Ist).
// Band: Zangemeister 1970 (Nutzwertanalyse, Σ G × E); VDI 2225 Bl. 3 (Wertskala der technischen Wertigkeit); Pahl/Beitz (Wertfunktion);
// Lörcks 2020, arXiv 2003.10978 (im einfachen paarweisen Vergleich hängen die Gewichte nur von n ab, w_i = 2i/((n−1)n) — das letzte
// Kriterium wiegt 0, darum P + 1: G = Gmax · (P + 1)/n; n = 7 → 21 Paare, G 10 · 8,6 · 7,1 · 5,7 · 4,3 · 2,9 · 1,4)
// je Kriterium: Kennung · Name · die Zahl X · Kurve [zu|ab, Xmin, Xmax] | [opt, Xmin, Xopt, Xmax] · wen es im Paar schlägt (die Paar-Entscheide
// des Koordinators 9.12. aus der Goldenen Definition: Bild schlägt alle · Wurzel alle außer Bild · Echtzeit Hebel, Entfaltung, Umkehrbarkeit,
// Aufwand · Hebel Entfaltung, Umkehrbarkeit, Aufwand · Entfaltung Umkehrbarkeit, Aufwand · Umkehrbarkeit Aufwand). Die Bänder der Kurven:
// T3 die Scheibe eines Buchs 1 ms je Bild (`buchScheibeVon`), T2 eine Quelle je Domäne (Gebot 4), W3 der Lauf: drei Runden in ≈ 3 h.
// DIE ZWEI SÄULEN DER VISION (platz8 9.12., Schlange A18; Schöpfer 9.12. 16:3x: „was sind die einheitlichen basis kriterien, die das
// mindset vorgeben … werden uns vor driften schützen und geben die stimmung der vision vor, physikalisch korrekt etc. prozedural,
// parametrisch?“): T5 TREUE — die Abweichung vom gemessenen Band der Quelle in % (ISO 3664:2009 nennt für den kritischen Vergleich
// ± 25 % der Bedingung: ab 25 % ist es ein anderes Bild, Erfüllung 0) — und W4 REICHWEITE — Arten · Größen · Epochen, die DERSELBE
// Parameter-Satz trägt (prozedural statt Einzelstück; ab 5 ist es ein Gesetz). n = 9 → 36 Paare, G 10 · 8,9 · 7,8 · 6,7 · 5,6 · 4,4 ·
// 3,3 · 2,2 · 1,1. Der Paar-Entscheid des Koordinators 9.12.: Bild > Treue > Wurzel > Echtzeit > Reichweite > Hebel > Entfaltung >
// Umkehrbarkeit > Aufwand — die Reihenfolge ändert nur der Schöpfer. T1 ist keine Schätzung mehr: „n/m“ — n der m Forderungen (M) des
// Pflichtenhefts, die das Bild des Entwurfs trägt (9.12. stand T1 fast überall auf 100). Ein E-Blatt auf der alten Basis bleibt gültig.
const NUTZWERT_BASIS = Object.freeze({
    gMax: 10,
    anteil: 0.6,
    eigenMin: 3,
    eigenMax: 5,
    vorsprung: 0.1,
    muss: Object.freeze(["zwilling", "failsoft", "bildzeit", "heiss"]),
    kriterien: Object.freeze(
        [
            ["T1", "Bild/Konsum-Tiefe", "% der Forderungen im Bild (n/m)", ["zu", 0, 100], "T5 T2 T3 W4 W1 T4 W2 W3"],
            ["T5", "Treue zur Quelle", "% Abweichung vom Band der Quelle", ["ab", 0, 25], "T2 T3 W4 W1 T4 W2 W3"],
            ["T2", "Wurzel, eine Quelle", "Quellen der Domäne", ["ab", 1, 3], "T3 W4 W1 T4 W2 W3"],
            ["T3", "Echtzeit", "Δ ms je Bild", ["ab", 0, 1], "W4 W1 T4 W2 W3"],
            ["W4", "Reichweite", "Arten · Größen · Epochen je Parameter-Satz", ["zu", 1, 5], "W1 T4 W2 W3"],
            ["W1", "Hebel", "Leser des Werkzeugs", ["zu", 0, 5], "T4 W2 W3"],
            ["T4", "Entfaltung", "gehaltene Werte", ["ab", 0, 3], "W2 W3"],
            ["W2", "Umkehrbarkeit", "fremde Dateien im Zug", ["ab", 0, 3], "W3"],
            ["W3", "Aufwand bis Bild", "min bis zum ersten Bild", ["ab", 10, 180], ""],
        ].map(([k, name, groesse, kurve, schlaegt]) => Object.freeze({ k, name, groesse, kurve: Object.freeze(kurve), schlaegt: schlaegt.split(" ").filter(Boolean) })), // prettier-ignore
    ),
});
// (rein) DIE GEWICHTE AUS DEM PAARWEISEN VERGLEICH: je Kriterium seine Siege P (n Kriterien: je 0 bis n − 1, Σ P = n(n − 1)/2 — jedes Paar
// genau einmal entschieden) → { g: Gmax · (P + 1)/n je Kriterium } oder { fehler }
// (rein) eine Zelle T1 → [_, n, m] oder null: „n/m“ (auch in Klammern hinter einer Zahl), sonst bei bekanntem m ein Prozent, das genau ein n trifft
function t1Zelle(c, mZahl) {
    const s = String(c == null ? "" : c);
    const nm = /^\s*(\d+)\s*\/\s*(\d+)\s*$/.exec(s) || /\(\s*(\d+)\s*\/\s*(\d+)\s*\)/.exec(s);
    if (nm) return nm;
    const p = blattZahl(s);
    if (!Number.isInteger(mZahl) || mZahl < 1 || !Number.isFinite(p) || /\/|[^\d\s%.,]/.test(s.trim())) return null;
    const ns = Array.from({ length: mZahl + 1 }, (_, n) => n).filter((n) => Math.abs((100 * n) / mZahl - p) <= 0.5);
    return ns.length === 1 ? [s, String(ns[0]), String(mZahl)] : null;
}
// (platz6, A21) DIE SIEGE AUS DER ORDNUNG: nennt der Macher statt der Siege eine Rangfolge (mehr = wichtiger, „2 · 1 · 1“ — 27 Absagen
// des E in den Läufen 9./10.12.), sind die Siege eindeutig — jedes Paar geht an das höhere, Gleichstand je ½. Quelle: Zangemeister 1976
// (Paarvergleich, Summe der Siege n·(n−1)/2, Unentschieden ½); ein gültiger Siege-Vektor bleibt, wie er steht
let paarMutante = null; // „ohne-halb“: der Gleichstand zählt 0 statt ½ — der Nerv muss es sehen
function paarAusOrdnung(v) {
    return v.map((a) => v.reduce((s, b) => s + (b < a ? 1 : 0) + (b === a ? (paarMutante === "ohne-halb" ? 0 : 0.5) : 0), -(paarMutante === "ohne-halb" ? 0 : 0.5))); // prettier-ignore
}
// NERV paar-summe: jedes Paar genau einmal entschieden heißt Σ Siege = n·(n−1)/2 (Zangemeister 1976) — still, bis die Ableitung bricht
const paarNerv = (P, n) => { const s = P.reduce((a, p) => a + p, 0); return s === (n * (n - 1)) / 2 ? null : `NERV paar-summe: die Siege aus der Ordnung summieren ${s} statt ${(n * (n - 1)) / 2} (Zangemeister 1976: jedes Paar genau einmal, Gleichstand ½) · Täter scripts/lib/schritt.cjs paarAusOrdnung`; }; // prettier-ignore
function paarGewichte(siege, gMax = NUTZWERT_BASIS.gMax) {
    const n = (siege || []).length;
    let P = (siege || []).map((s) => Number(String(s).trim().replace(",", ".")));
    const soll = (n * (n - 1)) / 2;
    const zahl = (siege || []).every((s) => /\d/.test(String(s))); // eine leere Zelle ist keine 0 (Shingo 1986: nie raten)
    const gueltig = (Q) => zahl && !Q.some((p) => !Number.isInteger(p) || p < 0 || p > n - 1) && Q.reduce((s, p) => s + p, 0) === soll;
    let aus = null;
    if (n > 1 && !gueltig(P) && P.every(Number.isFinite) && zahl) {
        aus = P;
        P = paarAusOrdnung(P);
        const nv = paarNerv(P, n);
        if (nv) return { fehler: nv };
    }
    if (!n || (!aus && !gueltig(P))) return { fehler: `die Siege P je Kriterium (${n} Kriterien: je 0 bis ${Math.max(0, n - 1)}, Summe ${soll} — jedes Paar genau einmal entschieden; eine Rangfolge mit Zahlen, mehr = wichtiger, nimmt die Tür auch), genannt ${(siege || []).join(" · ") || "keine"}` }; // prettier-ignore
    return { g: P.map((p) => (gMax * (p + 1)) / n), ...(aus ? { ordnung: `Siege aus der Ordnung ${aus.join(" · ")} → ${P.map((p) => String(p).replace(".", ",")).join(" · ")}` } : {}) }; // prettier-ignore
}
// (rein) die Siege der Basis aus ihren Paar-Entscheiden — jedes Paar genau einmal; ein Widerspruch ist ein Bruch der EINEN Quelle
function paarSiege(kriterien) {
    const ks = kriterien.map((x) => x.k);
    for (const a of kriterien) for (const b of kriterien) if (a !== b && a.schlaegt.includes(b.k) === b.schlaegt.includes(a.k)) return { fehler: `das Paar ${a.k}–${b.k} ist ${a.schlaegt.includes(b.k) ? "doppelt" : "nicht"} entschieden` }; // prettier-ignore
    return { siege: kriterien.map((x) => x.schlaegt.filter((k) => ks.includes(k)).length) };
}
const BASIS_G = (() => {
    const s = paarSiege(NUTZWERT_BASIS.kriterien);
    const g = s.siege ? paarGewichte(s.siege) : s;
    if (g.fehler) throw new Error(`NUTZWERT_BASIS: ${g.fehler}`);
    return Object.freeze(g.g);
})();
// (rein) DER ERFÜLLUNGSGRAD AUS DER KURVE (ALGEA „Erfüllungsgrad bestimmen“): `kurve` [zu|ab, Xmin, Xmax] | [opt, Xmin, Xopt, Xmax], `x` die
// Zahl → 0–10 (eine Stelle), linear zwischen den Stützen, außerhalb gesättigt; NaN ohne Zahl. zunehmend: 0 bei Xmin, 10 ab Xmax · abnehmend:
// 10 bis Xmin, 0 ab Xmax · optimal: 10 bei Xopt, 0 an Xmin und Xmax
function erfuellung(kurve, x) {
    const [art, a, b, c] = kurve || [];
    if (!Number.isFinite(x)) return NaN;
    const lin = (lo, hi, v) => (hi > lo ? Math.max(0, Math.min(1, (v - lo) / (hi - lo))) : v >= hi ? 1 : 0);
    const e = art === "zu" ? lin(a, b, x) : art === "ab" ? 1 - lin(a, b, x) : art === "opt" ? (x <= b ? lin(a, b, x) : 1 - lin(b, c, x)) : NaN; // prettier-ignore
    return Math.round(e * 100) / 10;
}
// (rein) die Kurve aus ihrem Wort: „zu 0/100“ · „ab 1/3“ · „opt 0/3/10“ (Komma als Dezimalzeichen) → [art, Xmin, (Xopt,) Xmax] | null
function kurveAus(text) {
    const m = /^\s*(zu|ab|opt)\w*\s+(-?[\d.,]+)\s*\/\s*(-?[\d.,]+)(?:\s*\/\s*(-?[\d.,]+))?\s*$/i.exec(String(text == null ? "" : text));
    if (!m) return null;
    const art = m[1].toLowerCase();
    const z = [m[2], m[3], m[4]].filter((v) => v != null).map((v) => Number(v.replace(",", ".")));
    if (z.some((v) => !Number.isFinite(v)) || z.length !== (art === "opt" ? 3 : 2) || z.some((v, i) => i && v <= z[i - 1])) return null;
    return [art, ...z];
}
const kurveText = (k) => `${k[0]} ${k.slice(1).join("/")}`;
// (rein) DAS NUTZWERT-BLATT RECHNEN: roh = { varianten: [Name], basis: { T1: [X je Entwurf], … }, eigen: [[Name, Kurve, P, [X je Entwurf]]],
// muss: [je Entwurf „-“ oder die gebrochenen MUSS] } → { blatt } oder { fehler } — die Kachel trägt EINE Zeile Basis, die eigenen, die Summe;
// `voll` je Kriterium [Kennung, Anteil %, Kurve, [X], [E]] für Mappe, Rumpf und K
function nutzwertRechnen(roh, Z = String) {
    const B = NUTZWERT_BASIS;
    if (Array.isArray(roh.kriterien)) return { fehler: `schritt --blatt E: die Note aus dem Bauch fiel (A14): die Basis T1 … W3 trägt je Entwurf eine Zahl X, deine ${B.eigenMin} bis ${B.eigenMax} eigenen Kriterien ihre Kurve, ihre Siege P und je Entwurf X` }; // prettier-ignore
    const va = (Array.isArray(roh.varianten) ? roh.varianten : []).map((v) => Z(v).trim()).filter(Boolean);
    if (va.length < 2 || va.length + 2 > BLATT.spaltenMax) return { fehler: `schritt --blatt E: 2 bis ${BLATT.spaltenMax - 2} Entwürfe in der ersten Zeile` };
    const xs = (cells) => { const x = (Array.isArray(cells) ? cells : []).slice(0, va.length).map(blattZahl); return x.length === va.length && x.every(Number.isFinite) ? x : null; }; // prettier-ignore
    const basis0 = roh.basis && typeof roh.basis === "object" ? roh.basis : {};
    // (A18) T1 ZÄHLT, ES SCHÄTZT NICHT: „n/m“ je Entwurf — n der m Forderungen (M) des Pflichtenhefts, die sein Bild trägt; kennt die Tür das
    // I (`roh.mZahl`), ist m dessen Zahl der M. Die Zahl X der Kurve ist 100 · n/m
    // (platz8, A24a) angenommen wird jede EINDEUTIGE Schrift (Postel 1981, RFC 793: „liberal in what you accept“): „3/4“, „75 % (3/4)“, und
    // kennt die Tür m, ein „%“, das genau EIN n von 0..m trifft (±0,5) — 25 der 51 E-Absagen in 46 Läufen 9./10.12. waren ein „100 | 75“
    const t1 = (Array.isArray(basis0.T1) ? basis0.T1 : []).slice(0, va.length).map((c) => t1Zelle(c, roh.mZahl)); // prettier-ignore
    if (basis0.T1 && (t1.length !== va.length || t1.some((m) => !m || !(Number(m[2]) > 0) || Number(m[1]) > Number(m[2])))) return { fehler: `schritt --blatt E: T1 zählt die Forderungen (M) deines Pflichtenhefts, die das Bild des Entwurfs trägt: „T1 | 3/4 | 2/4“ (n von m, keine Schätzung in %)` }; // prettier-ignore
    if (basis0.T1 && Number.isInteger(roh.mZahl) && t1.some((m) => Number(m[2]) !== roh.mZahl)) return { fehler: `schritt --blatt E: T1 zählt gegen die ${roh.mZahl} Forderungen (M) deines Pflichtenhefts: „T1 | n/${roh.mZahl} | …“` }; // prettier-ignore
    const basis = { ...basis0, ...(basis0.T1 ? { T1: t1.map((m) => String(Math.round((1000 * Number(m[1])) / Number(m[2])) / 10)) } : {}) };
    const fehlt = B.kriterien.filter((k) => !xs(basis[k.k]));
    if (fehlt.length) return { fehler: `schritt --blatt E: die Basis trägt je Entwurf eine Zahl: ${fehlt.map((k) => `${k.k} ${k.name} (${k.groesse})`).join(" · ")}` }; // prettier-ignore
    const eigen = Array.isArray(roh.eigen) ? roh.eigen.filter(Array.isArray) : [];
    if (eigen.length < B.eigenMin || eigen.length > B.eigenMax) return { fehler: `schritt --blatt E: ${B.eigenMin} bis ${B.eigenMax} eigene Kriterien (genannt ${eigen.length}): „<Kriterium mit Einheit> | zu Xmin/Xmax · ab Xmin/Xmax · opt Xmin/Xopt/Xmax | P <Siege> | <X je Entwurf>“` }; // prettier-ignore
    const E = [];
    for (const [name, kt, , x] of eigen) {
        const k = kurveAus(kt);
        if (!Z(name).trim() || !k || !xs(x)) return { fehler: `schritt --blatt E: das eigene Kriterium „${Z(name)}“ trägt ${!k ? `keine Kurve („${Z(kt)}“ — zu Xmin/Xmax · ab Xmin/Xmax · opt Xmin/Xopt/Xmax, Xmin < Xmax)` : `nicht je Entwurf eine Zahl X`}` }; // prettier-ignore
        E.push({ k: Z(name).trim(), kurve: k, x: xs(x) });
    }
    const pg = paarGewichte(eigen.map((z) => String(z[2] == null ? "" : z[2]).replace(/^\s*P\s*/i, "")));
    if (pg.fehler) return { fehler: `schritt --blatt E: ${pg.fehler}` };
    const muss = Array.isArray(roh.muss) ? roh.muss.slice(0, va.length).map((c) => Z(c).trim().toLowerCase()) : [];
    if (muss.length !== va.length) return { fehler: `schritt --blatt E: die Zeile MUSS trägt je Entwurf eine Zelle — „-“ (hält ${B.muss.join(" · ")}) oder die gebrochenen; für deine ${va.length}: „MUSS | ${va.map(() => "-").join(" | ")}“` }; // prettier-ignore
    const bruch = muss.map((c) => (/^(-|–|0|keine?|ja)?$/.test(c) ? [] : c.split(/[\s,+]+/).filter(Boolean)));
    const fremd = bruch.flat().filter((w) => !B.muss.includes(w));
    if (fremd.length) return { fehler: `schritt --blatt E: MUSS kennt ${B.muss.join(" · ")} (genannt ${fremd.join(" · ")})` };
    const sb = BASIS_G.reduce((s, g) => s + g, 0);
    const se = pg.g.reduce((s, g) => s + g, 0);
    const r1 = (v) => Math.round(v * 10) / 10;
    const voll = [...B.kriterien.map((k, i) => ({ k: k.k, anteil: (100 * B.anteil * BASIS_G[i]) / sb, kurve: k.kurve, x: xs(basis[k.k]) })), ...E.map((e, i) => ({ ...e, anteil: (100 * (1 - B.anteil) * pg.g[i]) / se }))].map((c) => ({ ...c, e: c.x.map((x) => erfuellung(c.kurve, x)) })); // prettier-ignore
    const summe = va.map((_, j) => Math.round(voll.reduce((s, c) => s + c.anteil * c.e[j], 0)) / 100);
    const eb = va.map((_, j) => r1(voll.slice(0, B.kriterien.length).reduce((s, c) => s + c.anteil * c.e[j], 0) / (100 * B.anteil)));
    const frei = va.map((_, j) => j).filter((j) => !bruch[j].length).sort((a, b) => summe[b] - summe[a] || a - b);
    if (!frei.length) return { fehler: `schritt --blatt E: kein Entwurf hält die MUSS-Forderungen (${va.map((v, j) => `${v}: ${bruch[j].join("+")}`).join(" · ")}) — ein neuer Entwurf im P` }; // prettier-ignore
    // DER VORSPRUNG: < 10 % vor dem Zweiten heißt „Gewichte entscheiden, nicht Fakten“ — dann der umkehrbarere der beiden (W2), gleich: der erste
    let w = frei[0];
    let eng = null;
    if (frei.length > 1) {
        const [a, b] = frei;
        const v = summe[b] > 0 ? (summe[a] - summe[b]) / summe[b] : Infinity;
        const w2 = B.kriterien.findIndex((k) => k.k === "W2");
        if (v < B.vorsprung) (w = voll[w2].e[b] > voll[w2].e[a] ? b : a), (eng = Math.round(v * 100));
    }
    const zeilen = [[`Basis ${Math.round(B.anteil * 100)} % (T1…W4)`, String(Math.round(B.anteil * 100)), ...eb.map(String)], ...E.map((e, i) => [Z(e.k), String(r1(voll[B.kriterien.length + i].anteil)), ...voll[B.kriterien.length + i].e.map(String)]), ["Summe", "100", ...va.map((_, j) => (bruch[j].length ? `✕ ${bruch[j].join("+")}` : String(summe[j])))]]; // prettier-ignore
    const n = zeilen.length - 1;
    const b = { art: "nutzwert", kopf: ["Kriterium", "G %", ...va], zeilen, mark: [[n, w + 2]], rot: va.map((_, j) => (bruch[j].length ? [n, j + 2] : null)).filter(Boolean) }; // prettier-ignore
    b.summe = `${va.map((v, j) => `${v} ${bruch[j].length ? "✕" : summe[j]}`).join(" ↔ ")}, Sieger ${va[w]}${eng != null ? ` · Gewichte entscheiden, nicht Fakten (${eng} %) → umkehrbarer` : ""}${pg.ordnung ? ` · ${pg.ordnung}` : ""}`; // prettier-ignore
    b.voll = voll.map((c) => [c.k, r1(c.anteil), kurveText(c.kurve), c.x, c.e]);
    b.eng = eng;
    return { blatt: b };
}
// (rein) DIE ZEILEN DES K AUS DEM E (A14 (5): Vorhersage aus E ↔ Messung in K): die Kriterien, in denen der Sieger vor dem Zweiten lag,
// nach Anteil × Vorsprung, höchstens `n` — je „<Kennung> <Größe> | <Soll aus der Zahl des Siegers> | <vorher> | <nachher>“; die Kurve
// gibt die Richtung (zu ≥ · ab ≤ · opt zur Mitte). Ohne Zweiten: die schwersten. → [Zeile]
function kVorlage(E, n = BLATT.zeilenMax - 2) {
    if (E && E.art === "stempel" && Array.isArray(E.zahl)) return [`${E.zahl[0]} | ${String(zeichenHeil(E.zahl[1])).split("→").pop().trim()} | <vorher> | <nachher>`]; // (platz1 A99) // prettier-ignore
    if (!E || E.art !== "nutzwert" || !Array.isArray(E.voll)) return [];
    const w = ((E.mark || [])[0] || [])[1] - 2;
    const su = (E.zeilen.find((z) => z[0] === "Summe") || []).slice(2);
    const zw = su.map((s, j) => [Number(s), j]).filter(([s, j]) => j !== w && Number.isFinite(s)).sort((a, b) => b[0] - a[0])[0];
    const B = new Map(NUTZWERT_BASIS.kriterien.map((k) => [k.k, k]));
    const je = E.voll.map(([k, anteil, kt, x, e]) => ({ k, kt, x: x[w], d: anteil * (zw ? e[w] - e[zw[1]] : 1) })).filter((c) => c.d > 0).sort((a, b) => b.d - a.d).slice(0, n); // prettier-ignore
    return je.map((c) => {
        const k = kurveAus(c.kt);
        const v = k[0] === "zu" || (k[0] === "opt" && c.x <= k[2]) ? "≥" : "≤";
        return `${c.k}${B.has(c.k) ? ` ${B.get(c.k).groesse}` : ""} | ${v} ${c.x} | <vorher> | <nachher>`;
    });
}
// der Name einer INDEX-Zeile („<ordner>/<datei>“, kein Laufwerk, kein Pfad nach oben) — die Form, die REF trägt (A18)
const REF_NAME = /^[A-Za-z0-9][\w.-]*\/[^/\\:]+$/;
// (platz7 A29) DIE KARTE IST EINE FUNKTION DES BRIEFS: ein Brief „ohne Studio“, der keinen Ort der Welt nennt (die Werkbank selbst),
// hat kein Weltbild — bis hier forderten das Tor (`blattNorm` A) und die Mappe genau vier Bilder, und ein Apparat-Kopf erfand sie
// (Selbsttest der Mappe: r/v/n/s.png) oder hielt mit HALT. Band: Shingo 1986 (Zero Quality Control, Poka-yoke: 0 Fehlteile, weil die
// Prüfung an der Station steht, an der der Fehler entsteht — eine Regel, gelesen am Tor, an der Tür und in der Mappe)
// (werkzeug1 A80) die Tür eines Studios (447x) ist kein Ort der Welt — bis hier machte „Tür 4471“ den Brief zu einem an der Welt
const KARTE = Object.freeze({ welt: 4, werkbank: 0, weltOrt: /eingef(ä|ae)delt|spawn|markt|dorf|t(ü|ue)r\s*(?!447\d)\d{4}|:(?!447\d)\d{4}\b|\bomen\b|radeon|an der welt/i }); // prettier-ignore
let karteMutante = null; // „vier immer“: die Karte fordert vier Bilder wie bis hier — der Selbsttest muss sie sehen
// der Brief des Rufers (`briefVon`, `briefDesRufers`) → { ort, werktisch } — die Sicht, die schrittBild, Tor und Mappe lesen
function briefSicht(br) {
    // (A87) dazu das Feld „ohne Welt“ der Zeile der Schlange (scripts/lib/brief.cjs zeileOhneWelt) — es zählt wie Zeile 2
    return br && !br.fremd ? { ort: (br.fuenf && br.ort) || "", werktisch: (br.fuenf && br.fuenf.werktisch) || br.studio || "", ...(br.ohneWelt ? { ohneWelt: String(br.ohneWelt) } : {}) } : null; // prettier-ignore
}
// (rein) nennt ein Brief ohne Studio einen Ort der Welt (Zeile 2 oder 5: eingefädelt, Tür, Spawn, Markt …)? „die Werkbank selbst“ nie
function briefAnWelt(s) {
    const w = String((s && s.werktisch) || "");
    return /ohne Studio/i.test(w) && !/die werkbank selbst/i.test(w) && !briefOhneWelt(s) && KARTE.weltOrt.test(`${w} ${(s && s.ort) || ""}`);
}
// (rein; werkzeug1 A80) sagt der Brief „ohne Welt“ (oder „keine Welt“)? Dann verlangen Karte, Vorher, Paar und Motiv kein Bild der Welt —
// sein Bild ist das Studio neben der Referenz (bis hier forderten Vorher und Paar eines; 2 von 2 Briefen „ohne Welt“ am 12.12.)
// (rein; werkzeug2 A87) die Zeile, die `tausch` und `blick` eines Laufs an einer Zeile mit dem Feld „ohne Welt“ vorn sagen, sonst null
function ohneWeltHinweis(br) {
    const s = briefSicht(br);
    return s && s.ohneWelt ? `OHNE WELT: deine Zeile fordert kein Bild der Welt („${s.ohneWelt.slice(0, 160)}“) — Karte, Vorher, Paar und Motiv lesen ihr Bild, dieser Griff ist ein Zeuge, kein Richter` : null; // prettier-ignore
}
function briefOhneWelt(s) {
    return !!(s && s.ohneWelt) || /\b(ohne|keine) Welt(?![\wäöüß])/i.test(`${(s && s.werktisch) || ""} ${(s && s.ort) || ""}`);
}
// (rein) die Zahl der Bilder, die die Karte A trägt: 0 für die Werkbank selbst (ohne Studio, ohne Ort der Welt), sonst 4 — ohne Brief 4
function karteBilder(s) {
    if (!s || (s.ort === undefined && s.werktisch === undefined)) return KARTE.welt;
    if (briefOhneWelt(s)) return KARTE.werkbank;
    return /ohne Studio/i.test(String(s.werktisch || "")) && !briefAnWelt(s) ? KARTE.werkbank : KARTE.welt;
}
// (rein; platz6 A124) DIE SCHULD DES BILDES: die Kachel fordert in R ein Bild nur, wo die Zeile eine Welt (karteBilder > 0) oder ein
// Studio trägt — eine Zeile ohne beides zeigt ihr Blatt ohne Rot (bis hier 1 von 1 R-Kacheln dauerrot, A120 ohne Welt). Band: ISA-18.2 /
// IEC 62682 (nach Emerson 2010): stehende Alarme < 5 je Tag, ein Alarm nur, wo eine Handlung geschuldet ist
let bildMutante = null; // „nie geschuldet“: auch die Welt-Zeile schuldete kein Bild — der Selbsttest muss sie sehen
function bildGeschuldet(s) {
    if (bildMutante) return false;
    if (!s || (s.ort === undefined && s.werktisch === undefined)) return true;
    const w = String(s.werktisch || "");
    if (w.trim() && !/ohne Studio|die werkbank selbst/i.test(w)) return true;
    return karteBilder(s) > 0;
}
// (rein; werkzeug2 11.12., Schlange A55) DIE KARTE FÜLLT DIE WERKBANK: die vier Bilder der Karte kennt die Werkbank — die Referenz aus
// dem I (`refVon`), das Vorher aus `vorherFest`, Nachher und Sicht aus dem Abnahme-Buch; der Macher tippt nur, was nur er weiß (Note,
// Lehre). `bilder` die Zellen der Zeile B, `q` = [referenz, vorher, nachher, sicht] (null = unbekannt): eine Zelle „auto“ oder „-“
// nimmt ihr Bild, „B | auto“ alle vier, eine Karte an der Welt ohne B ebenso; ein getippter Pfad gewinnt immer, ein unbekanntes
// bleibt leer (blattNorm nennt es). arXiv 2604.22750 (2026): die Eingabe trägt 97–99 % der Tokens — jede getippte Zelle zahlt jeder Ruf
const KARTE_AUTO = /^(?:auto|-)$/i;
function karteFuellen(bilder, q, karte = KARTE.welt) {
    const b = Array.isArray(bilder) ? bilder.map((p) => String(p || "").trim()) : [];
    const alle = (b.length === 1 && KARTE_AUTO.test(b[0])) || (!b.length && karte === KARTE.welt);
    if (!alle && !b.some((p) => KARTE_AUTO.test(p))) return b;
    return (alle ? ["auto", "auto", "auto", "auto"] : b).map((p, i) => (KARTE_AUTO.test(p) ? String((q || [])[i] || "") : p));
}
// (rein) der Messer des Laufs, den ein Name meint: der eine Name enthält den anderen (`kNorm`) oder sie teilen ≥ min(2, n) tragende
// Worte (`kWorte`, wie `kSollQuelle`) → [zahl, griff] oder null; bei mehreren gewinnt der mit den meisten geteilten Worten
function messerVon(name, messer) {
    const k = kNorm(name);
    const w = kWorte(name);
    let best = null;
    let bestN = 0;
    for (const m of Array.isArray(messer) ? messer : []) {
        if (!Array.isArray(m)) continue;
        const n = kNorm(m[0]);
        if (n && k && (n === k || n.includes(k) || k.includes(n))) return m;
        const mw = kWorte(m[0]);
        const geteilt = mw.filter((y) => w.some((x) => x.startsWith(y) || y.startsWith(x))).length;
        if (mw.length && geteilt >= Math.min(2, mw.length) && geteilt > bestN) [best, bestN] = [m, geteilt];
    }
    return best;
}
const kZahl = (x) => {
    const v = typeof x === "string" && /^\s*-?\d+(?:[.,]\d+)?\s*$/.test(x) ? Number(x.replace(",", ".")) : x;
    return Number.isFinite(v) ? String(Math.round(v * 1000) / 1000).replace(".", ",") : "";
};
// (rein; platz2 13.12., Schlange A55) DAS SOLL-IST FÜLLT DIE WERKBANK wie die Karte: eine Zelle „auto“ oder „-“ einer K-Zeile nimmt das
// Soll aus der Forderung (M) des I mit denselben Worten, das Vorher aus dem Messer des Blatts P (genommen vor dem ersten Tausch,
// `stand.vorher`) und das Nachher aus demselben Messer jetzt gelesen (`jetzt` = {zahl: wert}); der Macher tippt nur, was nur er weiß
// (Größe ohne Messer, Grund). EINE Quelle je Zahl: weicht eine getippte Zahl vom Messer ab, gewinnt der Messer und `abweich` nennt
// beide; ein Soll ohne Forderung steht in `fehlt` (die Tür weigert sich beim Namen); ein Vorher/Nachher ohne Messer wird das offene
// Wort von A88 (`kOffen`: „offen | <Grund>“), nie eine zweite Form. `I` = Zeilen ["M", Name, Soll] (das I und das Soll der Zeile).
// Shingo 1986 (Poka-Yoke: die Form hält den Fehler) · arXiv 2604.22750 (2026: die Eingabe trägt 97–99 % der Tokens). Mutante „K von Hand“
function kFuellen(zeilen, stand, jetzt, I, mutante = null) {
    const Z = (Array.isArray(zeilen) ? zeilen : []).filter(Array.isArray);
    if (mutante === "K von Hand") return { zeilen: Z, fehlt: [], abweich: [], gefuellt: 0 };
    const messer = stand && Array.isArray(stand.messer) ? stand.messer : [];
    const vorher = (stand && stand.vorher) || {};
    const J = jetzt || {};
    const F = (I && Array.isArray(I.zeilen) ? I.zeilen : []).filter((z) => Array.isArray(z) && z[0] === "M" && /\d/.test(String(z[2] || ""))).map((z) => ({ w: kWorte(z[1]), soll: String(z[2]).trim() })); // prettier-ignore
    const fehlt = [];
    const abweich = [];
    let gefuellt = 0;
    const aus = Z.map((z) => {
        const c = [0, 1, 2, 3].map((i) => String(z[i] == null ? "" : z[i]).trim());
        if (OHNE_SPROSSE.test(c[0])) return z;
        const m = messerVon(c[0], messer);
        const auto = [1, 2, 3].some((i) => KARTE_AUTO.test(c[i]));
        if (!auto && !m) return z;
        const w = kWorte(c[0]);
        const f = F.map((x) => ({ x, n: x.w.filter((y) => w.some((v) => v.startsWith(y) || y.startsWith(v))).length })).filter((o) => o.n && o.n >= Math.min(2, o.x.w.length)).sort((a, b) => b.n - a.n)[0]; // prettier-ignore
        const q = [null, f ? f.x.soll : "", m && vorher[m[0]] ? kZahl(vorher[m[0]].wert) : "", m ? kZahl(J[m[0]]) : ""];
        const r = c.slice();
        for (const i of [1, 2, 3]) {
            if (KARTE_AUTO.test(c[i])) {
                if (q[i]) [r[i], gefuellt] = [q[i], gefuellt + 1];
                else if (i === 1) fehlt.push(`${c[0]}: Soll (keine Forderung des I mit ihren Worten)`);
                else r[i] = "";
            } else if (i > 1 && q[i] && kZahl(c[i]) && kZahl(c[i]) !== q[i]) {
                abweich.push(`${c[0]} ${i === 2 ? "vorher" : "nachher"} getippt ${c[i]}, Messer ${q[i]}`);
                r[i] = q[i];
            }
        }
        if (!r[2] || !r[3]) {
            const g = !r[2] ? `vorher ohne Messer im P (kein Vorher vor dem Tausch)${r[3] ? `, nachher ${r[3]}` : ""}` : `nachher ohne Messer jetzt (vorher ${r[2]})`; // prettier-ignore
            return [c[0], r[1], "offen", g];
        }
        return r;
    });
    return { zeilen: aus, fehlt, abweich, gefuellt };
}
// das Blatt des Machers (rein) → { blatt } oder { fehler }: `roh` ist die Eingabe je Buchstabe (siehe `werkbank.cjs schritt --blatt`);
// `o.karte` die Zahl der Bilder aus dem Brief (`karteBilder`)
function blattNorm(buchstabe, roh, o = {}) {
    const art = BLATT.arten[buchstabe];
    if (!art) return { fehler: `schritt --blatt: ${buchstabe} zeigt das Bild (R das Studio-Auge) — ein Blatt tragen I · P · E · K · A` }; // prettier-ignore
    if (!roh || typeof roh !== "object") return { fehler: "schritt --blatt: das Blatt ist kein Objekt" };
    // (netz1 8.12.) „<=“ · „>=“ · „->“ werden ihr Zeichen, BEVOR das Sieb die Winkel streicht — bis hier stand „≤ 1“ als „= 1“ und „0 → 1“ als
    // „0 - 1“ im Blatt (nah1: „0 - = 1“), und das Urteil las den Vergleich falsch. (platz6, A21a) ein einzelnes „>“ · „<“ bleibt: das Sieb
    // strich es, „> 0“ stand als „= 0“ im Blatt — `sollTeile` liest beide Winkel, die Mappe setzt jede Zelle durch `esc` (mappe.cjs)
    const Z = (v) => zeichenHeil(v).replace(/[\u0000-\u001f]/g, "").slice(0, BLATT.zelleMax); // eslint-disable-line no-control-regex
    const zeilen = Array.isArray(roh.zeilen) ? roh.zeilen.filter(Array.isArray) : [];
    const zu = (n, was) => (n > BLATT.zeilenMax ? `schritt --blatt: ${n} ${was} — die Kachel trägt ${BLATT.zeilenMax}` : null);
    let b;
    if (buchstabe === "E" && roh.art === "stempel") {
        // (platz1 A99) der Stempel kommt aus `stempelAus` (Text) oder als JSON derselben Felder — die Felder prüft derselbe Leser
        const s = roh.ort === undefined ? null : stempelAus([["ORT", roh.ort], ["ZAHL", ...[].concat(roh.zahl || [])], ["BILD", roh.bild], ["GLIED", roh.glied], ["Q", ...[].concat(roh.quelle || [])], ["GRIFF", roh.griff]]); // prettier-ignore
        if (!s || s.fehler) return { fehler: (s && s.fehler) || `schritt --blatt E (Stempel): die Form "${STEMPEL_FORM}"` };
        const r = s.roh;
        b = { art: "stempel", kopf: ["", "Stempel", ""], zeilen: [["ORT", Z(r.ort), ""], ["ZAHL", Z(r.zahl[0]), Z(r.zahl[1])], ["BILD", Z(r.bild), ""], ["GLIED", Z(r.glied), ""], ["Q", Z(r.quelle[0]), Z(r.quelle[1])], ["GRIFF", Z(r.griff), ""]], mark: [[1, 2]], rot: [], ort: r.ort, zahl: r.zahl, bild: r.bild, glied: r.glied, quelle: r.quelle, griff: r.griff }; // prettier-ignore
        b.summe = `Stempel · ${r.zahl[0]} ${zeichenHeil(r.zahl[1])}`.slice(0, 120);
        return { blatt: b };
    }
    if (art === "pflichtenheft") {
        // [M|W, Anforderung, Soll] — ohne eine Forderung (M) ist es kein Pflichtenheft
        // (platz8, A20) ALLE MÄNGEL IN EINER ABSAGE: bis hier wies der Schritt je Ruf EINEN ab (der Lauf A20 9.12.: fünf Rufe bis zum I-Blatt —
        // Zahl, Quelle, REF, PROFI, eine Zeile ohne M —, jeder ein Zug in der Stufe „Brief“, die 64 % der Macher-Zeit trägt). Band: Shingo 1986
        // (Poka-Yoke: der Fehler wird an der Quelle ganz angezeigt, nicht Stück für Stück entdeckt)
        const mangel = [];
        if (!zeilen.length || zu(zeilen.length, "Anforderungen")) mangel.push(zu(zeilen.length, "Anforderungen") || 'schritt --blatt I: {"zeilen":[["M","<Anforderung>","<Soll mit Zahl>"],["W",…]]}'); // prettier-ignore
        const ohneMW = zeilen.filter((z) => !/^[MW]$/.test(String(z[0])));
        if (ohneMW.length) mangel.push(`schritt --blatt I: jede Zeile beginnt mit M (Forderung) oder W (Wunsch) — nicht: ${ohneMW.slice(0, 3).map((z) => `„${String(z.join(" | ")).slice(0, 60)}“`).join(" · ")} (ein „;“ im Text teilt die Zeile)`); // prettier-ignore
        if (zeilen.length && !zeilen.some((z) => z[0] === "M")) mangel.push("schritt --blatt I: keine Forderung (M) — das Pflichtenheft nennt mindestens eine");
        // DIE QUELLE STEHT AM PFLICHTENHEFT (kachel1 7.12.; Schöpfer ≈ 18:15: „nichts einheitliches bei I wie referenzbilder und quellen“):
        // die äußere Quelle mit Jahr und Zahl (champion.md IPERKA 4 — aus ihr wird das Band) ist Pflicht, das Referenzbild ein Name
        // daneben; die Kachel zeichnet beide unter den Forderungen. Ohne Quelle kein I-Blatt — der Sprung nach P weigert sich beim Namen
        const q = Array.isArray(roh.quelle) ? roh.quelle.map(Z) : [];
        if (!/\b(1[5-9]|20)\d\d\b/.test(q[0] || "") || !/\d/.test(q[1] || "")) mangel.push(`schritt --blatt I: die Quelle fehlt — „Q <Autor Jahr> | <Zahl mit Einheit>“ (IPERKA 4: eine äußere Quelle mit Jahr und Zahl, aus ihr wird das Band)${q[0] ? ` — genannt „${q.join(" | ")}“` : ""}`); // prettier-ignore
        // DIE REFERENZ WIRD KONSUMIERT (platz8 9.12., Schlange A18 — es fällt „REF | <Referenzbild>“ als bloßer Name, gekürzt auf den
        // Dateinamen): REF ist der Name einer Zeile eines INDEX unter referenz/anker („<ordner>/<datei>“; ob es sie gibt, prüft der Griff
        // `schritt I` am Baum, scripts/lib/referenz.cjs `refNein`, und nennt die passenden Anker beim Pfad), dazu PROFI — wie löst Weltklasse
        // es, mit Quelle und Jahr (champion.md I-4). Die Mappe legt das Foto dieser Zeile neben das Nachher-Bild (scripts/lib/mappe.cjs).
        // Ein laufendes I-Blatt der Tür bleibt, wie es ist — nur ein neues weist ab
        // (platz1 A62) „REF | -“ heißt: die Zeile trägt keinen Gegenstand — der Griff `schritt I` nimmt es nur an einer Karte ohne Weltbild
        const ref = /^[-–—]$/.test(String(roh.referenz || "").trim()) ? "-" : REF_NAME.test(String(roh.referenz || "").trim().replace(/\\/g, "/").replace(/^referenz\/anker\//, "")) ? String(roh.referenz).trim().replace(/\\/g, "/").replace(/^referenz\/anker\//, "").slice(0, 200) : ""; // prettier-ignore
        if (!ref) mangel.push(`schritt --blatt I: REF ist eine Zeile eines INDEX unter referenz/anker — „REF | <ordner>/<datei>“ (\`referenz suche "<wort>"\`; passt keiner: \`referenz neu <ordner> <url> --lizenz … --mass "…" --beleg "…"\`)${roh.referenz ? ` — genannt „${String(roh.referenz).slice(0, 80)}“` : ""}`); // prettier-ignore
        // (platz8, A24a) PROFI IST DIE QUELLE, wo keine eigene Zeile steht: champion.md I-3 „die Profis: mindestens EINE äußere Quelle mit
        // ZAHL“ — die Q-Zeile trägt sie schon (25 der 30 PROFI-Absagen in 46 Läufen fehlten nur als Zeile); genannt wird die zweite Quelle, sonst die erste
        const qPr = (Array.isArray(roh.quellen) && roh.quellen[0]) || roh.quelle;
        const pr = Array.isArray(roh.profi) ? roh.profi.map(Z) : Array.isArray(qPr) ? [Z(qPr[1]), Z(qPr[0])] : [];
        if (!pr[0] || !/\b(1[5-9]|20)\d\d\b/.test(pr.join(" "))) mangel.push(`schritt --blatt I: PROFI fehlt — „PROFI | <wie löst Weltklasse es> | <Quelle mit Jahr>“ (champion.md I-4: die Profis, nie nur das eigene Bild)${pr[0] ? ` — genannt „${pr.join(" | ")}“` : ""}`); // prettier-ignore
        if (mangel.length) return { fehler: mangel.length === 1 ? mangel[0] : `schritt --blatt I: ${mangel.length} Mängel in einer Absage — ${mangel.map((m, i) => `(${i + 1}) ${m.replace(/^schritt --blatt I: /, "")}`).join(" · ")}` }; // prettier-ignore
        const ri = roh.ref && typeof roh.ref === "object" ? { url: String(roh.ref.url || "").slice(0, 200), lizenz: Z(roh.ref.lizenz), mass: zeichenHeil(roh.ref.mass || "").replace(/[\u0000-\u001f]/g, " ").slice(0, 160) } : null; // eslint-disable-line no-control-regex
        b = { art, kopf: ["", "Anforderung", "Soll"], zeilen: zeilen.map((z) => [z[0], Z(z[1]), Z(z[2])]), mark: zeilen.map((z, i) => (z[0] === "M" ? [i, 0] : null)).filter(Boolean), rot: [], quelle: [q[0], q[1]], ...(Array.isArray(roh.quellen) && roh.quellen.length ? { quellen: roh.quellen.slice(0, 3).map((x) => [Z(x[0]), Z(x[1])]) } : {}), referenz: ref, profi: [pr[0], pr.slice(1).join(" | ")], ...(ri ? { ref: ri } : {}) }; // prettier-ignore
        b.summe = `${zeilen.filter((z) => z[0] === "M").length} M · ${zeilen.filter((z) => z[0] === "W").length} W`;
    } else if (art === "morphkasten") {
        // [Teilfunktion, Lösung 1, Lösung 2, …] und der Pfad (je Zeile die Nummer der gewählten Lösung, ab 1)
        const pfad = Array.isArray(roh.pfad) ? roh.pfad.map(Number) : [];
        if (!zeilen.length || zu(zeilen.length, "Teilfunktionen")) return { fehler: zu(zeilen.length, "Teilfunktionen") || 'schritt --blatt P: {"zeilen":[["<Teilfunktion>","<Lösung 1>","<Lösung 2>"]],"pfad":[2]}' }; // prettier-ignore
        const breit = Math.max(...zeilen.map((z) => z.length));
        if (breit > BLATT.spaltenMax || zeilen.some((z) => z.length < 3)) return { fehler: `schritt --blatt P: je Teilfunktion 2 bis ${BLATT.spaltenMax - 1} Lösungen` }; // prettier-ignore
        if (pfad.length !== zeilen.length || pfad.some((p, i) => !Number.isInteger(p) || p < 1 || p >= zeilen[i].length)) return { fehler: `schritt --blatt P: der Pfad nennt je Teilfunktion die Nummer ihrer Lösung (${zeilen.length} Zahlen ab 1)` }; // prettier-ignore
        // (platz1, A37) der Vorversuch ist Pflicht: Teilfunktion und Ort, zwei Zellen
        const vv = (Array.isArray(roh.vorversuch) ? roh.vorversuch : []).map(Z).filter(Boolean);
        if (vv.length < 2) return { fehler: `schritt --blatt P: der Vorversuch fehlt (A37; Boehm 1988: jede Runde beginnt mit dem größten Risiko) — die Zeile „${VORVERSUCH_FORM}“ neben dem Kasten${vv.length ? `, genannt nur „${vv[0]}“` : ""}` }; // prettier-ignore
        b = { art, kopf: ["Teilfunktion", ...Array.from({ length: breit - 1 }, (_, i) => String(i + 1))], zeilen: zeilen.map((z) => [...z.map(Z), ...Array(breit - z.length).fill("")]), mark: pfad.map((p, i) => [i, p]), rot: [], vorversuch: [vv[0], vv.slice(1).join(" | ")] }; // prettier-ignore
        // (werkzeug2 A37) jeder Messer trägt seine Zahl und einen Griff oder Beleg, den der erste Tausch lesen kann (`messerGriff`)
        // der Griff ist ein Pfad oder ein Ausdruck: er trägt 160 Zeichen, nie die 40 einer Zelle (ein abgeschnittener Pfad läse nichts)
        const ms = (Array.isArray(roh.messer) ? roh.messer : []).filter(Array.isArray).map((m) => m.map((c, i) => (i ? zeichenHeil(c).replace(/[\u0000-\u001f]/g, "").slice(0, 160) : Z(c))).filter(Boolean)); // eslint-disable-line no-control-regex
        const halb = ms.find((m) => m.length < 2 || !messerGriff(m.slice(1).join(" | ")));
        if (halb) return { fehler: `schritt --blatt P: der Messer „${halb[0] || "?"}“ trägt ${halb.length < 2 ? "keinen Griff oder Beleg" : `„${halb.slice(1).join(" | ")}“ — weder Griff noch Beleg`} (A37) — „${MESSER_FORM}“` }; // prettier-ignore
        if (ms.length) b.messer = ms.map((m) => [m[0], m.slice(1).join(" | ")]);
        b.summe = `Pfad ${pfad.join("·")} aus ${zeilen.reduce((n, z) => n * (z.length - 1), 1)} Kombinationen · Vorversuch „${b.vorversuch[0]}“ an ${b.vorversuch[1]}${ms.length ? ` · ${ms.length} Messer` : ""}`; // prettier-ignore
    } else if (art === "nutzwert") {
        // DAS NUTZWERT-BLATT AUF DER BASIS (A14, `nutzwertRechnen`): die sieben Kriterien der Basis mit ihrer Zahl X, 3 bis 5 eigene mit Kurve
        // und Siegen P, die Zeile MUSS — die Tür rechnet Gewicht, Erfüllung, Filter, Vorsprung und Sieger; der Macher schreibt nie eine Note
        // (platz7, A21) DER GRUND VOR DER FORM: bis hier stand jede Absage des E als „<Form, ≈ 900 Zeichen> — <Grund>“, der Grund hinter
        // dem Rand jeder Kachel und jedes gekappten Lesers (10.12.: ein Lauf hing an `schritt E`, sah „nur die Form, ohne Grund“ und fand K und
        // `lande` gesperrt). Band: Nielsen 1994, Heuristik 9 („error messages … precisely indicate the problem“) — das Problem steht vorn
        const r = nutzwertRechnen(roh, Z);
        if (r.fehler) return { fehler: `${r.fehler} — die Form: „${BLATT_FORM.E}“` };
        b = r.blatt;
    } else if (art === "karte") {
        // DIE KARTE (werk19; Wort des Schöpfers an die OMEN 7.12.: „am Schluss steht die Karte — Referenzfoto · vorher · nachher · nachher in
        // der Sicht der Referenz“, die Forderungen aus I benotet, die Lehre fließt zu den anderen): vier Bilder (die Pfade ganz, die Zelle
        // ihr Name), je Forderung Note 0–10 und Ist, EINE Lehre — `lande` liest sie aus dem Abnahme-Buch des Baums
        const bilder = Array.isArray(roh.bilder) ? roh.bilder.map((p) => String(p || "").trim()) : [];
        const noten = Array.isArray(roh.noten) ? roh.noten.filter(Array.isArray) : [];
        const lehre = zeichenHeil(roh.lehre || "").replace(/[\u0000-\u001f]/g, " ").trim(); // eslint-disable-line no-control-regex
        // DIE REFLEXION (werk21; Wort des Schöpfers 7.12. 14:46: „was hätte ihn effizienter, schneller, qualitativer besser gemacht?“) —
        // UMWEG · QUELLE · GRIFF stehen EINMAL, im Commit-Rumpf des Kopfs (mappe2 8.12.: tuer1 schrieb sie in den Rumpf, die Mappe las das
        // Blatt A und stand ROT); die Mappe, der Brief des Nachfolgers und der Koordinator lesen sie dort (scripts/lib/mappe.cjs `kopfRumpf`)
        if (REFLEXION.some((k) => String((roh.reflexion || {})[k] || "").trim())) return { fehler: `schritt --blatt A: ${REFLEXION.filter((k) => String((roh.reflexion || {})[k] || "").trim()).map((k) => k.toUpperCase()).join(" · ")} stehen im Commit-Rumpf des Kopfs (\`UMWEG <macher>: …\` · \`Quelle: …\` · \`GRIFF <macher>: …\`), nie im Blatt A — die Mappe liest sie dort` }; // prettier-ignore
        const form = "schritt --blatt A: „B | <Referenz> | <vorher> | <nachher> | <Sicht der Referenz> ; N <Forderung> | <Note> | <Ist> ; LEHRE | <Satz>“ (UMWEG · QUELLE · GRIFF im Commit-Rumpf)"; // prettier-ignore
        // (platz7 A29) die Zahl der Bilder ist eine Funktion des Briefs (`karteBilder`): an der Welt genau vier, die Werkbank selbst keins
        // oder vier — ohne Brief (o.karte fehlt) gilt die Welt
        const soll = o.karte === KARTE.werkbank && karteMutante !== "vier immer" ? [KARTE.werkbank, KARTE.welt] : [KARTE.welt];
        if (!soll.includes(bilder.length) || bilder.some((p) => !p)) return { fehler: `${form} — die Karte trägt ${soll.length > 1 ? "kein Bild oder genau vier Bilder (die Werkbank selbst)" : "genau vier Bilder (ein Ort der Welt)"} (${bilder.filter(Boolean).length} genannt)` }; // prettier-ignore
        // (platz1, A98) OHNE | <Form von ZU> | <Grund>: das fehlende Bild beim Namen — `landeUrteil` liest es für die STUFE ohne ZU
        const ohneRoh = (Array.isArray(roh.ohne) ? roh.ohne.filter(Array.isArray) : []).map((z) => [zeichenHeil(z[0] || "").trim(), zeichenHeil(z[1] || "").trim()]); // prettier-ignore
        if (ohneRoh.some((z) => !z[0] || !z[1])) return { fehler: "schritt --blatt A: „OHNE | <Form von ZU: Vorher-Bild · Studio-Bild · Welt-Paar · Soll aus dem MASS> | <Grund>“ — Form und Grund" }; // prettier-ignore
        // (platz1, A98b) JE FORM VON ZU EIN EINTRAG, KEIN DECKEL: die OHNE-Zeilen zählen nicht gegen die Forderungen und leben ungeschnitten in
        // `b.ohne` — bis hier schnitt die Zelle bei zelleMax „Vorher-Bild, Studio-Bild, Referenz-Bild, Welt-Paar“ hinter „Referenz-Bild,“ ab,
        // Welt-Paar fiel still aus dem Blatt und A97 stand > 30 Rufe von K im Soll bis zur Landung (Shingo 1986: der Fehler hält am Ort)
        const ohne = ohneFormen(ohneRoh);
        if (!noten.length || noten.length + 2 > BLATT.zeilenMax) return { fehler: `${form} — 1 bis ${BLATT.zeilenMax - 2} Forderungen mit Note (OHNE-Zeilen zählen nicht; mehrere Formen in EINER: „OHNE | Studio-Bild, Welt-Paar | <Grund>“)` }; // prettier-ignore
        const platz = BLATT.zeilenMax - 2 - noten.length;
        const ohneZeilen = ohne.length <= platz ? ohne.map((z) => ["OHNE", Z(z[0]), "–", Z(z[1])]) : platz ? [["OHNE", Z(ohne.map((z) => z[0]).join(" · ")), "–", Z(ohne[0][1])]] : []; // prettier-ignore
        if (noten.some((n) => !(Number(n[1]) >= 0 && Number(n[1]) <= BLATT.notenMax))) return { fehler: `schritt --blatt A: jede Note von 0 bis ${BLATT.notenMax}` }; // prettier-ignore
        if (!lehre) return { fehler: `${form} — die Lehre fehlt (ein Satz, den der nächste Macher liest)` };
        if (lehre.length > 240) return { fehler: `schritt --blatt A: die Lehre trägt ${lehre.length} Zeichen — höchstens 240, kürzen` };
        const name = (p) => p.split(/[\\/]/).pop();
        // (kachel1) das Journal der Stufen mit Tokens, wenn der Rufer es aus dem Transkript las (scripts/lib/haushalt.cjs `journalVon`):
        // [Buchstabe, s, Tokens aus] je Stufe — die Kachel zeichnet es als Streifen; ohne es zeichnet sie die Uhr der Tür (`stufen`)
        const journal = (Array.isArray(roh.journal) ? roh.journal : []).filter((j) => Array.isArray(j) && SCHRITT.buchstaben.includes(String(j[0]))).slice(0, 6).map((j) => [String(j[0]), Math.max(0, Math.round(Number(j[1]) || 0)), Math.max(0, Math.round(Number(j[2]) || 0))]); // prettier-ignore
        b = { art, ...(journal.length ? { journal } : {}), kopf: ["", "Forderung", "Note", "Ist"], zeilen: [["B", ...(bilder.length ? bilder.map((p) => Z(name(p))) : ["die Werkbank selbst trägt kein Weltbild"])], ...noten.map((n) => ["N", Z(n[0]), String(Number(n[1])), Z(n[2])]), ...ohneZeilen, ["LEHRE", Z(lehre)]], ...(ohne.length ? { ohne: ohne.map(([f, g]) => [f.slice(0, 60), g.slice(0, 120)]) } : {}), bilder: bilder.map((p) => p.slice(0, 260)), lehre, mark: [], rot: noten.map((n, i) => (Number(n[1]) < 5 ? [i + 1, 2] : null)).filter(Boolean) }; // prettier-ignore
        b.summe = `Note ${Math.round((noten.reduce((s, n) => s + Number(n[1]), 0) / noten.length) * 10) / 10} über ${noten.length} Forderung(en)${ohne.length ? ` · OHNE ${ohne.map((z) => z[0]).join(", ")}` : ""}`; // prettier-ignore
    } else {
        // [Größe, Soll, vorher, nachher] — die Tür rechnet, ob „nachher“ im Soll steht (grün) oder nicht (rot); ohne Zahl kein Urteil
        // (platz5, A24a3) das Soll-Ist trägt 7 ± 2 Größen (Miller 1956): das Soll der Zeile, die Leistung und das Erbe des E stehen Pflicht
        // darin — bei 7 wies es 21 von 38 Läufen ab und der Macher strich eine Zeile, die das Urteil braucht
        const kzu = (n) => (n > BLATT.kZeilenMax ? `schritt --blatt: ${n} Größen — das Soll-Ist trägt ${BLATT.kZeilenMax}` : null);
        if (!zeilen.length || kzu(zeilen.length)) return { fehler: kzu(zeilen.length) || 'schritt --blatt K: {"zeilen":[["<Größe>","≤ 33 ms","48","31"]]}' }; // prettier-ignore
        const zk = kSollErben(zeilen, o.I, kSollMutante);
        const ok = zk.map((z) => sollErfuellt(z[1], z[3]));
        b = { art, kopf: ["Größe", "Soll", "vorher", "nachher"], zeilen: zk.map((z) => [Z(z[0]), Z(z[1]), Z(z[2]), Z(z[3])]), mark: ok.map((o, i) => (o === true ? [i, 3] : null)).filter(Boolean), rot: ok.map((o, i) => (o === false ? [i, 3] : null)).filter(Boolean) }; // prettier-ignore
        // (platz1 A62, Fund 37e266e90b) DIE GRENZE BEIM SCHREIBEN: das Blatt nennt, wie viele Größen es noch trägt und welche Zelle es auf
        // BLATT.zelleMax kappte — bevor ein Macher an der zehnten eine echte Zeile streicht (bis hier sprach die Grenze erst beim Bruch)
        const kappt = zeilen.flatMap((z) => z.slice(0, 4).filter((c) => String(c == null ? "" : c).length > BLATT.zelleMax).map((c) => `„${String(c).slice(0, 12)}…“`)); // prettier-ignore
        b.summe = `${ok.filter((o) => o === true).length} von ${zeilen.length} im Soll`;
        b.grenze = `${zeilen.length} von ${BLATT.kZeilenMax} Größen, noch ${BLATT.kZeilenMax - zeilen.length}${kappt.length ? ` · gekappt auf ${BLATT.zelleMax} Zeichen: ${kappt.join(" ")}` : ""}`; // prettier-ignore
        // (platz1 A62) `lande` liest die GESPEICHERTEN Zellen (je ≤ 40 Zeichen, BLATT.zelleMax) — derselbe Leser urteilt hier über sie
        const rund = kZellenRund(kSollErben(b.zeilen, o.I, kSollMutante), schreibMutante);
        if (rund) return { fehler: rund };
        const gleich = b.zeilen.map((z) => z[0]).filter((n, i, a) => a.indexOf(n) !== i);
        if (gleich.length && schreibMutante !== "Schreiben blind") return { fehler: `schritt --blatt K: ${gleich.length + 1} Zeilen heißen in ihren ersten ${BLATT.zelleMax} Zeichen „${gleich[0]}“ — die Mappe hält jede Zeile an ihrem ganzen Namen, schreib den Unterschied nach vorn` }; // prettier-ignore
    }
    const n = Buffer.byteLength(JSON.stringify(b));
    if (n > BLATT.bytesMax) return { fehler: `schritt --blatt: ${n} Byte — ein Blatt reist mit höchstens ${BLATT.bytesMax}` };
    return { blatt: b };
}
// DAS BLATT IN EINER ZEILE (werk 15; Vorversuch 6.12. ab 14:21 an der Radeon, 36 Macher: 122 Rufe in I · P · E · K, 22 mit Blatt — jedes
// der 22 als JSON-Datei, ein Schreib-Akt mehr je Blatt, zwei brachen an der Form): Zeilen getrennt durch „;“ oder Zeilenumbruch, Zellen
// durch „|“ — I `M Forderung | Soll ; W Wunsch | Soll` · P `Teilfunktion | Lösung | *gewählt` (der Stern ist der Pfad) · E `I | II ; T1 | 80 | 60 ;
// … ; <eigenes> | zu 0/10 | P 2 | 7 | 4 ; MUSS | - | zwilling` (A14: die erste Zeile nennt die Entwürfe, die Tür rechnet) · K `Größe | Soll | vorher | nachher`. Band:
// Sobek & Smalley 2008 (Toyota A3: EIN Blatt, ≈ 7 Felder — „form over substance“ ist der erste Fehler); Nygard 2011 (ADR: 5 Felder,
// 1–2 Seiten). → { roh } für `blattNorm` oder { fehler }
const REFLEXION = Object.freeze(["umweg", "quelle", "griff"]);
// (platz1, A37) DER VORVERSUCH STATT DES CHOKEPOINTS: die Zeile „Chokepoint“ fällt (ihr Ort ist Zeile 5 der fünf, DER EINE ORT — das
// P nannte ihn ein zweites Mal); an ihre Stelle tritt „Vorversuch | <riskanteste Teilfunktion> | <kleinster Ort, der sie zeigt>“, das
// erste `schritt R "<Ergebnis>"` nach E ist sein Ergebnis, und erst damit geht die Zwischenpräsentation. Band: Boehm 1988 (die Spirale
// beginnt jede Runde mit der Analyse des größten Risikos und dem Prototyp, der es auflöst); Boehm 1981 (ein Fehler, spät gefunden, kostet
// bis 100-mal mehr als beim Entwurf); Cooper 1990 (Stage-Gate: das Tor nach dem Konzept prüft Ergebnisse, nie Absichten)
const CHOKE = /^Chokepoint\b/i;
const VORVERSUCH = /^Vor-?\s*versuch\b/i;
const VORVERSUCH_FORM = "Vorversuch | <riskanteste Teilfunktion> | <kleinster Ort, der sie zeigt>";
// (werkzeug2 A37; Fund 42494d3974: B3d Ruf 106 und 105, B19 Ruf 108 endeten ohne Landung — das Vorher einer Zahl fehlte, als das Werk
// schon getauscht stand) DER MESSER JEDER ZAHL: das Blatt P nennt neben dem Kasten für jede Zahl der Zeile und der Sprosse
// (brief.cjs `postenDerZeile`) ihren Messer — einen Griff („lies <ausdruck>“, an der Tür gelesen) oder einen Beleg (<datei> oder
// <rev>:<datei>); der ERSTE Tausch des Laufs nimmt mit ihm das Vorher selbst oder weigert sich beim Namen des Messers. Band: iSixSigma 2024
// (die Baseline sind die Punkte VOR der Änderung, nach ihr ist sie nicht mehr zu haben); Shingo 1986 (Poka-Yoke: die Form hält den Fehler)
const MESSER = /^Messer:?$/i; // die Zelle allein (wie REF, PROFI): eine Teilfunktion „Messer in Blatt P“ bleibt Teilfunktion
const MESSER_FORM = 'Messer | <Zahl der Zeile oder Sprosse> | lies "<ausdruck>" oder <datei> oder <rev>:<datei>';
// (rein) der Griff eines Messers: {art:"lies", code} · {art:"beleg", rev, datei} · null (weder Griff noch Beleg)
function messerGriff(g) {
    const s = zeichenHeil(String(g == null ? "" : g)).trim();
    let m = /^lies\s+[„“"'`]?(.+?)[“”"'`]?$/i.exec(s);
    if (m) return { art: "lies", code: m[1] };
    if (/^blind\s+epoche$/i.test(s)) return { art: "blind", wort: "epoche" }; // (werkzeug2 A91) der blinde Beobachter der Epoche
    m = /^(?:beleg\s+)?(?:([\w./-]{2,}):)?((?:[A-Za-z]:)?[\w./\\-]+\.\w+)$/i.exec(s);
    return m ? { art: "beleg", rev: m[1] || null, datei: m[2].replace(/\\/g, "/") } : null;
}
// (rein; werkzeug2 13.12., Schlange A91) DER BLINDE BEOBACHTER DER EPOCHE (mensch.fahrzeug.gestalt#2, Richter „Epoche ± 1 Jh. ≥ 70 %“;
// Wort blind_epoche_jh_pct): der Beobachter kennt die Antwort nicht — er sieht nur den gebauten UMRISS einer Probe (die Seitenansicht
// des Baus, vehicle-core `seitenSilhouette`, gelesen mit den MASSEN des Bildes: Streckung L/H, Oberlinie und Füllung je Zehntel der
// Länge, referenz-bogen `masse`) und nennt das Jahr des nächsten DATIERTEN VORBILDS (die Maß-Hüllen der Museen und Hersteller,
// vehicle-core `huellenDatiert`: Berline 1740 … F-150 2024 — nie die Kern-Form: ein Prototyp aus demselben Kern misst dessen
// Eindeutigkeit, nicht das Wort); richtig ist, was ± 100 a am wahren Jahr liegt, der Zufall ist der Anteil der Vorbilder in diesem
// Fenster. Die Proben sind die Gattungen MIT Zeit-Stufe (ohne Rumpf und Einspur) je Jahr der Achse und der Garage, das ein Vorbild
// im Fenster hat (die übrigen Jahre stehen beim Namen: `ohneVorbild`). Band: Lee, Efros, Hebert 2013 (ICCV, CarDb 1920er–1990er:
// Fehler im Mittel 8,56 a) — `fehlerA` ist derselbe mittlere Fehler in Jahren
const EPOCHE_FENSTER = 100;
const EPOCHE_GARAGE = [1923, 1959, 1969, 2024]; // die Jahre der Garage (worlds/garage/garage.js `jahrDerEpoche`)
const EPOCHE_ZELLE = 0.04; // m, das Raster des Umrisses (ein Zehntel eines 3,4-m-Wagens trägt 8 Spalten)
let _epocheKern = null;
// ein Raster (y nach oben, Zeile j · W) → [Merkmale, Merkmale gespiegelt] mit Merkmale = [ln L/H, Oberlinie × 10, Füllung × 10] — der
// Beobachter weiß nicht, wo vorn ist; null ohne Umriss
function epocheUmrissMerkmale(R, W, H) {
    const m = new Uint8Array(W * H), s = new Uint8Array(W * H); // prettier-ignore
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (R[j * W + i]) (m[(H - 1 - j) * W + i] = 1), (s[(H - 1 - j) * W + W - 1 - i] = 1); // prettier-ignore
    const K = _epocheKern || (_epocheKern = require("./referenz-bogen.cjs").KERN());
    const f = (x) => { const M = K.masse(x, W, H); return M && [Math.log(M.streckung), ...M.ober, ...M.fuell]; }; // prettier-ignore
    const a = f(m);
    return a ? [a, f(s)] : null;
}
// die Maß-Hülle eines Vorbilds als Raster derselben Zelle (y nach oben)
function epocheHuelleRaster(VC, V, Z) {
    const W = Math.ceil(V.L / Z) + 1, H = Math.ceil((1.1 * V.H) / Z) + 1; // prettier-ignore
    const R = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (VC.huelleInnen(V, (i + 0.5) * Z, (j + 0.5) * Z)) R[j * W + i] = 1; // prettier-ignore
    return { R, W, H };
}
// prototypen [{jahr, m}] · proben [{name, jahr, m: Merkmale | [Merkmale, gespiegelt]}] → {wert %, zufall %, fehlerA (mittlerer Fehler
// in Jahren), n, richtig, falsch [[name, jahr, gesehen]], gesehen [[jahr, gesehen]]}
function epocheBlind(prototypen, proben) {
    let richtig = 0, zufall = 0, fehler = 0; // prettier-ignore
    const falsch = [], gesehen = []; // prettier-ignore
    for (const p of proben) {
        const vs = Array.isArray(p.m[0]) ? p.m : [p.m];
        let best = null, bd = Infinity; // prettier-ignore
        for (const q of prototypen)
            for (const v of vs) {
                const d = q.m.reduce((s, x, i) => s + (x - v[i]) ** 2, 0);
                if (d < bd) [best, bd] = [q, d];
            }
        gesehen.push([p.jahr, best && best.jahr]);
        if (best) fehler += Math.abs(best.jahr - p.jahr);
        if (best && Math.abs(best.jahr - p.jahr) <= EPOCHE_FENSTER) richtig++;
        else falsch.push([p.name, p.jahr, best && best.jahr]);
        zufall += prototypen.filter((q) => Math.abs(q.jahr - p.jahr) <= EPOCHE_FENSTER).length / Math.max(1, prototypen.length);
    }
    const n = proben.length;
    const pct = (x) => (n ? Math.round((1000 * x) / n) / 10 : null);
    return { wert: pct(richtig), zufall: pct(zufall), fehlerA: n ? Math.round(fehler / n) : null, n, richtig, falsch, gesehen };
}
// DER NERV (Ratsche, O(1) auf Werten, die der Beobachter ohnehin rechnet): die Proben des frühesten und des spätesten Jahrs MÜSSEN im
// Median in ihrem Fenster gelesen werden — sonst trägt der gebaute Umriss die Zeit nicht (alle Jahre gleich) oder das Jahr der
// Probe ist vertauscht → der Satz des Bruchs (Ort, Jahr → gesehen, Schwelle, Täter) oder null
function epocheBlindHaelt(jahr, gesehen) {
    if (Number.isFinite(gesehen) && Math.abs(gesehen - jahr) <= EPOCHE_FENSTER) return null;
    return `NERV epocheBlindHaelt: die Proben ${jahr} lesen im Median als ${gesehen} (Schwelle ± ${EPOCHE_FENSTER} a, Lee 2013: 8,56 a) · Täter vehicle-core.js buildInstance (der Umriss der Epoche) oder das Jahr der Probe`; // prettier-ignore
}
// die Prototypen (die datierten Hüllen) und die Proben (der gebaute Umriss je Gattung und Jahr, Stufe 1 des Baus; VC = vehicle-core
// in node) → {prototypen, proben, ohneVorbild}
function epocheProben(VC) {
    const prototypen = [];
    for (const d of VC.huellenDatiert()) {
        const H = epocheHuelleRaster(VC, d.V, EPOCHE_ZELLE);
        const m = epocheUmrissMerkmale(H.R, H.W, H.H);
        if (m) prototypen.push({ jahr: d.jahr, ort: d.ort, m: m[0] });
    }
    const jahre = [...new Set([...VC.EPOCHE_GESETZ.filter((E) => Number.isFinite(E.jahr)).map((E) => E.jahr), ...EPOCHE_GARAGE])].sort((a, b) => a - b); // prettier-ignore
    const mit = jahre.filter((j) => prototypen.some((q) => Math.abs(q.jahr - j) <= EPOCHE_FENSTER));
    const ohne = new Set(VC.OHNE_ZEIT || []);
    const proben = [];
    for (const [name, pre] of Object.entries(VC.PRESETS || {})) {
        const X = Object.assign({}, pre.s, pre.fx);
        if (ohne.has(X.topo) || X.einspur) continue;
        for (const jahr of mit) {
            const g = VC.buildInstance(name, 0, 1, { epoche: VC.epocheAusJahr(jahr) });
            const S = g && VC.seitenSilhouette(g, EPOCHE_ZELLE);
            const m = S && epocheUmrissMerkmale(S.R, S.W, S.H);
            if (m) proben.push({ name, jahr, m });
        }
    }
    return { prototypen, proben, ohneVorbild: jahre.filter((j) => !mit.includes(j)) };
}
// der Beobachter über den Proben → {wert, zufall, fehlerA, n, richtig, falsch, bruch, je, ohneVorbild}; Mutante „Epoche vertauscht“:
// jede Probe trägt das Jahr am anderen Ende der Achse (das Werk der Kutsche heißt 2025)
function epocheBlindAus(P, mutante = null) {
    const mit = [...new Set(P.proben.map((p) => p.jahr))].sort((a, b) => a - b);
    const proben = mutante === "Epoche vertauscht" ? P.proben.map((p) => Object.assign({}, p, { jahr: mit[mit.length - 1 - mit.indexOf(p.jahr)] })) : P.proben; // prettier-ignore
    const r = epocheBlind(P.prototypen, proben);
    const median = (j) => { const g = r.gesehen.filter((x) => x[0] === j && Number.isFinite(x[1])).map((x) => x[1]).sort((a, b) => a - b); return g.length ? g[(g.length - 1) >> 1] : null; }; // prettier-ignore
    r.bruch = mit.length ? [...new Set([mit[0], mit[mit.length - 1]])].map((j) => epocheBlindHaelt(j, median(j))).filter(Boolean) : [];
    r.je = {};
    for (const p of proben) r.je[p.name] = (r.je[p.name] || 0) + 1;
    for (const [nm] of r.falsch) r.je[nm] -= 1;
    delete r.gesehen;
    r.ohneVorbild = P.ohneVorbild;
    return r;
}
// DER MESSER am gebauten Umriss gegen die datierten Vorbilder (VC = vehicle-core in node)
function epocheBlindMessen(VC, mutante = null) {
    return epocheBlindAus(epocheProben(VC), mutante);
}
// der Selbsttest am echten Bau: zwei Läufe gleich (Streuung 0), der Nerv still, auf der vertauschten Epoche feuert er; die Zeile
// MESSER nennt die Zahl des Worts, den Zufall, den mittleren Fehler gegen das Band und die Fehlgriffe
function epocheBlindSelbsttest(VC) {
    const f = [];
    const P = epocheProben(VC);
    const a = epocheBlindAus(P), b = epocheBlindAus(epocheProben(VC)), v = epocheBlindAus(P, "Epoche vertauscht"); // prettier-ignore
    if (JSON.stringify(a) !== JSON.stringify(b)) f.push(`blind epoche streut: ${a.wert} gegen ${b.wert}`);
    if (a.bruch.length) f.push(a.bruch[0]);
    if (!v.bruch.length) f.push("der Nerv epocheBlindHaelt schweigt auf der vertauschten Epoche");
    if (!(a.n > 0) || P.prototypen.length < 2) f.push(`der Beobachter sieht ${a.n} Proben gegen ${P.prototypen.length} Vorbilder`);
    const fe = [...new Set(a.falsch.map((x) => `${x[0]} ${x[1]}→${x[2]}`))].slice(0, 12).join(", ");
    console.log(`MESSER blind_epoche_jh_pct ${a.wert} % (${a.richtig} von ${a.n}, Zufall ${a.zufall} %, Fehler ${a.fehlerA} a, Lee 2013 8,56 a) · Vorbilder ${P.prototypen.length} · Bruch ${a.bruch.length} · vertauscht ${v.wert} % Bruch ${v.bruch.length} · ohne Vorbild ${a.ohneVorbild.join(" ")} · falsch: ${fe}`); // prettier-ignore
    return f;
}
// (rein) die Posten ohne Messer: ein Posten ist gedeckt, wenn ein Messer ihn nennt (ein tragendes Wort geteilt, `kWorte`, oder der eine
// Name enthält den anderen, `kNorm`) → [Name]. Mutante „Messer blind“ (der Stand bis hier: P ohne Messer ging durch)
function messerLuecken(posten, messer, mutante = null) {
    if (mutante === "Messer blind") return [];
    const M = (Array.isArray(messer) ? messer : []).filter(Array.isArray).map((m) => ({ n: kNorm(m[0]), w: kWorte(m[0]) }));
    const teilt = (a, b) => a.some((x) => b.some((y) => x.startsWith(y) || y.startsWith(x)));
    const namen = (Array.isArray(posten) ? posten : []).map((p) => String(p && typeof p === "object" ? p.name || "" : p || "").trim()).filter(Boolean); // prettier-ignore
    return [...new Set(namen)].filter((name) => { const k = kNorm(name); return !M.some((m) => (m.n && k && (m.n.includes(k) || k.includes(m.n))) || teilt(m.w, kWorte(name))); }); // prettier-ignore
}
// (rein) DER NERV DES ERSTEN TAUSCHS — `messerHaelt`: geht ein Tausch des Laufs, steht für JEDEN Messer ein Vorher, genommen vor ihm
// (stand = {messer:[[zahl, griff]], vorher:{zahl:{um,wert}}}) → null oder der Bruch mit Ort, Wert und Täter. Mutante „Vorher blind“
function messerHaelt(stand, tauschUm, mutante = null) {
    if (mutante === "Vorher blind" || !stand || !Array.isArray(stand.messer)) return null;
    const v = stand.vorher || {};
    const ohne = stand.messer.filter((m) => !(v[m[0]] && Number.isFinite(v[m[0]].um) && v[m[0]].um <= tauschUm)).map((m) => m[0]);
    return ohne.length ? `NERV messerHaelt · ${ohne.length} von ${stand.messer.length} Messern ohne Vorher vor dem Tausch (${ohne.join(", ")}) · Schwelle 0 (iSixSigma 2024: die Baseline liegt VOR der Änderung) · Täter: scripts/werkbank.cjs tausch` : null; // prettier-ignore
}
const BLATT_NAME = Object.freeze({ I: "Pflichtenheft", P: "Morphkasten", E: "Stempel", K: "Soll-Ist", A: "Karte" });
// DER STEMPEL (platz1 A99; Schöpfer: „Bau → Tausch → Bild“ — der Lauf trug 24 Protokoll-Rufe, der erste Bau stand bei Ruf 68, Bau + Tausch
// + Bild 14 % der Rufe): I · P · E sind EIN Blatt am E — der eine Ort, die Zahl mit ihrem Soll, das Bild-Soll, das Glied, die Quelle und der
// Griff, der bleibt. Aus ihm liest `rumpfVier` GLIED · QUELLE · GRIFF und `forderungOhneK` die Forderung; die Fünf-Zeilen-Datei, der zweite
// Brief, Pflichtenheft und Morphkasten als Pflicht vor dem Bau fallen (beide bleiben als Blatt angenommen). Band: Reinertsen 2009 (Kingman:
// bei 80 % Auslastung wartet ein Auftrag 4 × seine Bedienzeit — jeder Stapel vor dem Bau verlängert die Durchlaufzeit). (rein) Zeilen → { roh } | { fehler }
const STEMPEL_FORM = "ORT | <Datei:Zeile, Funktion> ; ZAHL | <Größe> | <vorher> → <Soll> ; BILD | <was das Bild nachher zeigt> ; GLIED | <Domäne>/<Glied> ; Q | <Autor Jahr> | <Zahl mit Einheit> ; GRIFF | <Werkzeug, das bleibt>"; // prettier-ignore
const STEMPEL = /^(?:ORT|ZAHL|BILD|GLIED|Q|GRIFF):?$/i;
function stempelAus(zeilen) {
    const zelle = (k) => {
        const z = (zeilen || []).find((x) => Array.isArray(x) && String(x[0]).trim().replace(/:$/, "").toUpperCase() === k);
        return z ? z.slice(1).map((c) => String(c == null ? "" : c).trim()).filter(Boolean) : [];
    };
    const [ort, zahl, bild, glied, q, griff] = ["ORT", "ZAHL", "BILD", "GLIED", "Q", "GRIFF"].map(zelle);
    const g = glied[0] ? require("./kette.cjs").gliedAusZeile1(`GLIED: ${glied.join(" ")}`) : null;
    const mangel = [];
    if (!ort.length) mangel.push("ORT | <Datei:Zeile, Funktion>");
    if (zahl.length < 2 || !/\d[^]*?(?:→|->)[^]*?\d/.test(zahl.slice(1).join(" "))) mangel.push(`ZAHL | <Größe> | <vorher> → <Soll>${zahl.length ? ` (genannt „${zahl.join(" | ")}“)` : ""}`); // prettier-ignore
    if (!bild.length) mangel.push("BILD | <was das Bild nachher zeigt>");
    if (!g || !g.glied || !g.glied.name) mangel.push(`GLIED | <Domäne>/<Glied> der Kette (scripts/lib/kette.cjs)${glied.length ? ` (genannt „${glied.join(" ")}“)` : ""}`); // prettier-ignore
    if (!/\b(1[5-9]|20)\d\d\b/.test(q[0] || "") || !/\d/.test(q.slice(1).join(" "))) mangel.push("Q | <Autor Jahr> | <Zahl mit Einheit>");
    if (!griff.length) mangel.push("GRIFF | <Werkzeug, das bleibt>");
    if (mangel.length) return { fehler: `schritt --blatt E (Stempel): ${mangel.length} fehlt — ${mangel.join(" · ")}; die Form: "${STEMPEL_FORM}"` }; // prettier-ignore
    const kurz = (s, n = 160) => String(s).replace(/\s+/g, " ").slice(0, n);
    return { roh: { art: "stempel", ort: kurz(ort.join(" | ")), zahl: [kurz(zahl[0], 80), kurz(zahl.slice(1).join(" "), 80)], bild: kurz(bild.join(" | ")), glied: g.glied.name, quelle: [kurz(q[0], 80), kurz(q.slice(1).join(" | "), 80)], griff: kurz(griff.join(" | "), 240) } }; // prettier-ignore
}
function blattText(buchstabe, text) {
    let zeilen =String(text == null ? "" : text).split(/\s*[;\n]\s*/).map((z) => z.trim()).filter(Boolean).map((z) => z.split(/\s*\|\s*/)); // prettier-ignore
    if (!zeilen.length) return { fehler: `schritt --blatt ${buchstabe}: leer` };
    if (buchstabe === "E" && zeilen.some((z) => /^ORT:?$/i.test(z[0]))) return stempelAus(zeilen);
    if (buchstabe === "I") {
        // „Q <Autor Jahr> | <Zahl>“ die Quelle, „REF | <ordner>/<datei>“ die INDEX-Zeile, „PROFI | <wie> | <Quelle Jahr>“ — neben den Forderungen, nie eine Forderung
        // (platz5, A24a3) JEDE „Q …“ ist eine Quelle: bis hier fiel die zweite unter die Forderungen und wies das Blatt ab (38 Läufe 9./10.12.:
        // 43 Absagen des I, die meisten zwei Quellen). Band: Shingo 1986 (Poka-Yoke) — angenommen wird, was eindeutig ist, nie geraten
        // (platz8, A24a) EINDEUTIG HEISST AUCH: eine Zeile ohne Marke direkt nach einer Zeile, der noch Zellen fehlen, ist ihr Rest (ein „;“ im
        // Text — 5 der 30 PROFI-Absagen), und „Q | Autor Jahr | Zahl“ ist dieselbe Quelle wie „Q Autor Jahr | Zahl“. Band: Postel 1981
        const marke = (z) => /^[MWQ](?:\s+\S|$)/.test(z[0]) || /^(?:REF|PROFI):?$/i.test(z[0]);
        const nackt = (z) => /^(?:[MWQ]|PROFI:?)$/i.test(z[0]);
        const zs = [];
        for (const z of zeilen) {
            const v = zs[zs.length - 1];
            if (!v || marke(z) || !marke(v) || v.length >= (nackt(v) ? 3 : 2)) zs.push(z);
            else if (v.length === 1 && /^(?:[MWQ]|REF:?|PROFI:?)$/i.test(v[0])) v.push(...z);
            else {
                v[v.length - 1] += `; ${z[0]}`;
                v.push(...z.slice(1));
            }
        }
        zeilen = zs.map((z) => (z[0] === "Q" && z.length > 1 ? [`Q ${z[1]}`, ...z.slice(2)] : z));
        const qs = zeilen.filter((z) => /^Q\s+\S/.test(z[0]));
        const q = qs[0];
        const r = zeilen.find((z) => /^REF:?$/i.test(z[0]));
        const pr = zeilen.find((z) => /^PROFI:?$/i.test(z[0]));
        const f = zeilen.filter((z) => !qs.includes(z) && z !== r && z !== pr).map((z) => { const m = /^([MW])\s+(.+)$/.exec(z[0]); return m ? [m[1], m[2], ...z.slice(1)] : z; }); // prettier-ignore
        const qa = (z) => [z[0].replace(/^Q\s+/, ""), z.slice(1).join(" | ")];
        return { roh: { zeilen: f, ...(q ? { quelle: qa(q), ...(qs.length > 1 ? { quellen: qs.slice(1).map(qa) } : {}) } : {}), ...(r ? { referenz: r.slice(1).join(" | ") } : {}), ...(pr ? { profi: pr.slice(1) } : {}) } }; // prettier-ignore
    }
    if (buchstabe === "P") {
        // (platz1, A37) die Zeile „Chokepoint“ fällt beim Namen (vorher: ihre einzige Lösung galt gewählt, ihr Rand „stirbt“); der
        // Vorversuch ist keine Teilfunktion mit Lösungen, er steht neben dem Kasten — ohne Stern, nie in den Kombinationen
        const ch = zeilen.find((z) => CHOKE.test(z[0]));
        if (ch) return { fehler: `schritt --blatt P: die Zeile „${ch[0]}“ fiel (A37) — dein Chokepoint ist Zeile 5 deiner fünf (DER EINE ORT); an ihre Stelle tritt „${VORVERSUCH_FORM}“` }; // prettier-ignore
        // (platz8, A24a) der Stern darf hinter der Nummer der Lösung stehen („II *Raster“ — 7 Absagen des P in 46 Läufen); er fällt beim Lesen
        const STERN = /^(?:([IVX]+)\s+)?\*\s*/;
        const vi = zeilen.findIndex((z) => VORVERSUCH.test(z[0]));
        const vorversuch = vi < 0 ? null : zeilen.splice(vi, 1)[0].slice(1).map((c) => c.replace(STERN, (_, r) => (r ? `${r} ` : "")));
        // (werkzeug2 A37) die Zeilen „Messer | <Zahl> | <Griff oder Beleg>“ stehen neben dem Kasten wie der Vorversuch
        const messer = [];
        for (let i = zeilen.length - 1; i >= 0; i--) if (MESSER.test(zeilen[i][0])) messer.unshift(zeilen.splice(i, 1)[0].slice(1));
        // (platz6, A21) die Kopfzeile „Teilfunktion | Lösung 1 | …“ (ohne Stern) ist der Kopf der Tabelle, keine Teilfunktion — 11 Absagen des P
        if (zeilen.length > 1 && /^(Teil-?\s*funktion(en)?|Funktion)\b/i.test(zeilen[0][0]) && !zeilen[0].some((c) => STERN.test(c))) zeilen.shift(); // prettier-ignore
        const pfad = zeilen.map((z) => z.slice(1).findIndex((c) => STERN.test(c)) + 1);
        // die Absage zeigt die Form aus den EIGENEN Zellen: die Zeile ohne Stern, ihre letzte Lösung gesternt (Shingo 1986: der Fehler zeigt seine Heilung)
        const ohne = zeilen[pfad.findIndex((x) => x < 1)];
        if (ohne) return { fehler: `schritt --blatt P: markiere je Teilfunktion die gewählte Lösung mit * („${ohne[0]}“ trägt keinen) — je Zeile EINE Teilfunktion mit 2 bis 5 Lösungen, z. B. „${ohne.length > 2 ? [...ohne.slice(0, -1), `*${ohne[ohne.length - 1]}`].join(" | ") : `${ohne[0]} | ${ohne[1] || "<Lösung>"} | *<gewählt>`}“` }; // prettier-ignore
        return { roh: { zeilen: zeilen.map((z) => z.map((c) => c.replace(STERN, (_, r) => (r ? `${r} ` : "")))), pfad, ...(vorversuch ? { vorversuch } : {}), ...(messer.length ? { messer } : {}) } }; // prettier-ignore
    }
    if (buchstabe === "A") {
        const b = zeilen.find((z) => z[0] === "B");
        const l = zeilen.find((z) => /^LEHRE:?$/i.test(z[0]) || /^LEHRE:/i.test(z[0]));
        return { roh: { bilder: b ? b.slice(1) : [], noten: zeilen.filter((z) => /^N\s+/.test(z[0])).map((z) => [z[0].replace(/^N\s+/, ""), z[1], z[2]]), ohne: zeilen.filter((z) => /^OHNE$/i.test(z[0])).map((z) => [z[1] || "", z.slice(2).join(" | ")]), lehre: l ? (l[1] != null ? l.slice(1).join(" | ") : l[0].replace(/^LEHRE:\s*/i, "")) : "", reflexion: Object.fromEntries(REFLEXION.map((k) => [k, (zeilen.find((z) => z[0].toLowerCase() === k) || []).slice(1).join(" | ")]).filter((x) => x[1])) } }; // prettier-ignore
    }
    if (buchstabe === "E") {
        // (A14) die erste Zeile nennt die Entwürfe; „T1 … W3 | <X je Entwurf>“ die Basis, „<Kriterium> | <Kurve> | P <Siege> | <X je Entwurf>“
        // ein eigenes (die zweite Zelle ist eine Kurve), „MUSS | - | zwilling …“ die Forderungen je Entwurf
        const [kopf, ...rest] = zeilen;
        const basis = {};
        const eigen = [];
        let muss = null;
        for (const z of rest) {
            const k = /^(T[1-5]|W[1-4])(?![\w])/i.exec(z[0]);
            if (/^MUSS\b/i.test(z[0])) muss = z.slice(1);
            else if (k && !kurveAus(z[1])) basis[k[1].toUpperCase()] = z.slice(1);
            else eigen.push([z[0], z[1], z[2], z.slice(3)]);
        }
        return { roh: { varianten: kopf, basis, eigen, ...(muss ? { muss } : {}) } };
    }
    return { roh: { zeilen } };
}
// (platz5 A134) KEIN BLATT IST PFLICHT: das fällige Blatt je Buchstabe (`blattFehlt`, „EK“), die Weigerung des Sprungs (`sprungFehlt`)
// und die rote Marke „E ohne Nutzwert“ der Kachel fielen — das Urteil trägt die EINE Zahl im Betreff gegen das Soll der Zeile und
// NICHT BESSER; ein Blatt, das ein Macher freiwillig legt, bleibt angenommen, gelesen und gezeigt, nur nie ein Tor
// (platz1 A62) DIE FOLGE DER RÜCKFAHRT (ABBA, die Drift fällt heraus): b ist eine zweite Lesung nach dem Zurück, nie a abgeschrieben —
// eine Wiederholung ist eine neue Beobachtung unter denselben Bedingungen (JCGM 100:2008 §4.2, n ≥ 2 unabhängige Lesungen)
const RUECKFAHRT = "Rückfahrt in der Folge a vorher · tausch · c nachher · d nachher · tausch --zurueck · b vorher; b = a ist eine Kopie, keine Streuung";
// die Form je Blatt in EINER Zeile (`blattText`) — die Weigerung nennt sie, damit das Nachreichen ein Ruf ist
// (platz3, A66) DIE UNVERÄNDERLICHE HAT EINE BENANNTE FORM: was gleich bleiben soll („byte-gleich“, „9 | 9 | 9“), misst die Zahl seiner
// Abweichungen — die Referenz gegen sich selbst zählt nicht (`richtungZeile`), ein Wächter „≤ 0 · 0 → 0“ zählt
const UNVERAENDERLICH_FORM = "<Größe> Abweichungen | ≤ 0 | 0 | 0";
const BLATT_FORM = Object.freeze({ I:"M <Forderung> | <Soll mit Zahl> ; W <Wunsch> | <Soll> ; Q <Autor Jahr> | <Zahl mit Einheit> ; REF | <ordner>/<datei> aus einem INDEX unter referenz/anker ; PROFI | <wie löst Weltklasse es> | <Quelle mit Jahr>", P: `<Teilfunktion> | <Lösung> | *<gewählt> ; … ; ${VORVERSUCH_FORM}`, E: STEMPEL_FORM, E_NUTZWERT: `I | II ; ${NUTZWERT_BASIS.kriterien.map((k) => (k.k === "T1" ? `T1 ${k.groesse} | <n/m I> | <n/m II>` : `${k.k} ${k.groesse} | <X I> | <X II>`)).join(" ; ")} ; <eigenes Kriterium mit Einheit> | zu Xmin/Xmax · ab Xmin/Xmax · opt Xmin/Xopt/Xmax | P <Siege im Paar> | <X I> | <X II> ; (3 bis 5 eigene) ; MUSS | - | <gebrochen: ${NUTZWERT_BASIS.muss.join(" ")}>`, K: `<leiter>#<n> <wort der Liste> | <Soll> | <vorher> | <nachher> ; Bildzeit ms | ≤ 33 | <a> rück <b> | <c> rück <d> ; ${UNVERAENDERLICH_FORM} (eine Unveränderliche, nie „9 | 9 | 9“) ; <Größe> | … (${RUECKFAHRT})`, A: "B | <Referenz.png> | <vorher.png> | <nachher.png> | <Sicht der Referenz.png> ; N <Forderung aus I> | <Note 0–10> | <Ist> ; LEHRE | <ein Satz für die anderen>" }); // prettier-ignore
// DIE ÜBERGÄNGE DER TÜR (werk 7, platz1 A134, platz5 A134): jeder Weg in einen Buchstaben geht ohne Blatt — der Ruf beim Namen, der
// abgeleitete (Tausch R, Bild K) und die Landung; das Tor zum Koordinator öffnet das erste Bild (`K_BILD`)
const SPRUNG_MUTANTEN = ["lesen-neu", "uebergabe-leer", "tor-wort"];
const K_BILD = /^(bild|sieh)$/; // (platz1 A134) die Akte, deren Bild das Tor öffnet (SCHRITT.abgeleitet → K)
let sprungMutante = null; // nur `sprungSelbsttest` setzt sie (try/finally)
// DIE FÜNF ZEILEN DES KOORDINATORS IM SYSTEM (werk 15; bis hier lagen sie als freie Datei neben dem System, im Scratchpad des Koordinators):
// `brief <buch> --fuenf <datei>` liest „1. GESETZ: …“ bis „5. DER EINE ORT: …“ (oder JSON mit denselben Namen), setzt sie in den Brief und
// legt sie am Buch ab (`anazh-werk-briefe.json`); Zeile 5, der Ort mit seiner Zahl vorher → Soll, ist der Kopf des Pflichtenhefts — sie
// steht in der Kachel, im roten Wort und über dem Soll-Ist. → { fuenf: { gesetz, werktisch, referenz, werkzeug, ort }, ort } oder { fehler }
const FUENF = Object.freeze({ namen: ["gesetz", "werktisch", "referenz", "werkzeug", "ort"], zeichenMax: 1500, ortMax: 240 });
// DIE ABNAHME STEHT NIE NEBEN DER WELT (werk 2): eine Zeile, die ein Neu-Laden, einen Lauf in Node oder eine Linse zur Abnahme macht,
// weist `brief --fuenf` ab, bevor ein Macher sie liest — die drei Fälle vom 6./7.12.: Koordinator-Brief himmel1/himmel2 („der
// Koordinator lädt neu“), Radeon-Brief fluss 46 („Ort: Node, der Wächter als reine Funktion“), himmel2 (Linse 61/61, die Landung vor
// dem Bild). Ein Satz, der verneint, abweist oder einen Fall nennt, und jedes Zitat „…“ urteilen nie
const FUENF_ABNAHME = Object.freeze([
    // das Neu-Laden urteilt an seiner ROLLE (werk 11, \`FUENF_ROLLE\`), nie am Wort — das dritte Feld
    ["ein Neu-Laden", /\b(?:l[äa]dt|laden|lade)\b[^.;,—]{0,24}\bneu\b|\bneu(?:-|\s+)(?:ge)?laden\b|\breload\b|\bkalt(?:e[mns]?)?\s+(?:Laden|Start)\b|\bNeustart\b/i, true], // prettier-ignore
    ["Node", /\bOrt:\s*Node\b|\bNode\b[^.;—]{0,40}\breine Funktion\b|\bheadless\b/i],
    ["eine Linse", /\bLinse\b[^.;—]{0,20}\b\d+\s*\/\s*\d+\b|\blanden?\b[^.;—]{0,20}\bvor dem Bild\b|\bLandung vor dem Bild\b/i],
    // ein Satz, der eine Linse, ein Gate oder einen Lauf in Node beim Namen zur Abnahme oder zum Beweis macht (werk 3), in beiden Reihenfolgen
    ["eine Linse oder Node", /\b(?:Abnahme|Beweis|abgenommen|nimmt\s+ab)\b[^.;—]{0,60}(?:\bLinse\b|\bgate:|\bdiag-[\w-]+|\bnode\s+scripts\b|\bNode\b)|(?:\bLinse\b|\bgate:[\w-]+|\bdiag-[\w-]+|\bnode\s+scripts\/\S+|\bNode\b)[^.;—]{0,60}\b(?:als|ist(?:\s+die)?|=)\s+(?:die\s+)?(?:Abnahme|Beweis)\b/i], // prettier-ignore
]);
// DIE ROLLE, NIE DAS WORT (werk 11; Gebot 10, Schöpfer 6.12. „System statt Hand“): ein Neu-Laden ist nur dort Abnahme, wo sein Satz die
// Abnahme nennt — ihr Wort (Abnahme · abgenommen · nimmt ab · Beweis) oder ihr Werkzeug (\`blick\` · \`tausch\` · \`probe …\` · \`lande\`,
// „dann … blick/Bild/lande“: „der Koordinator lädt neu, dann zeigt \`blick\` das Bild“). Als GEGENSTAND des Buchs steht es frei — gemessen
// 7.12. 08:3x am Brief werk9 (Zeile 2 die Lade-Wege als Werktisch, Zeile 3 das kalte Laden der Folge als Befund, die Abnahme als \`blick\`):
// Exit 1, der Koordinator schrieb von Hand um
const FUENF_ROLLE = /\b(?:Abnahme|abgenommen|abnehmen|nimmt\s+ab|Beweis)\b|`(?:blick|tausch|probe|lande)\b[^`]*`|\b(?:dann|danach)\b[^.;]{0,40}\b(?:blick|Bild|lande)\b/i; // prettier-ignore
const FUENF_NEIN = /(?:^|[^\wäöüß])(?:nie|niemals|kein\w*|ohne|nicht|statt|verboten|unmöglich|f[äa]ll(?:t|en)|Fälle|Fall|abgewiesen|weist)(?![\wäöüß])/i; // prettier-ignore
// \`mutante\` (nur der Selbsttest, scripts/lib/brief.cjs \`briefSelbsttest\`): „rolle-blind“ (das Wort allein, der Stand bis werk 11) ·
// „abnahme-blind“ (kein Satz nennt je die Abnahme)
function fuenfAbnahmeFalsch(f, mutante = null) {
    const aus = [];
    for (const k of FUENF.namen)
        for (const satz of String(f[k] || "").replace(/„[^“]*“|"[^"]*"/g, "«»").split(/;|\s[—–]\s|\.\s+(?=[A-ZÄÖÜ])|\n/)) {
            if (FUENF_NEIN.test(satz)) continue;
            for (const [wort, re, rolle] of FUENF_ABNAHME) {
                if (!re.test(satz)) continue;
                if (rolle && mutante !== "rolle-blind" && (mutante === "abnahme-blind" || !FUENF_ROLLE.test(satz))) continue;
                aus.push({ fach: k, wort, satz: satz.trim().slice(0, 120) });
            }
        }
    return aus;
}
function fuenfLesen(text, mutante = null) {
    const t = String(text == null ? "" : text).replace(/\r/g, "").replace(/^﻿/, "");
    let o = {};
    if (/^\s*\{/.test(t)) {
        try {
            o = JSON.parse(t);
        } catch (e) {
            return { fehler: `brief --fuenf: kein JSON (${String(e.message).slice(0, 80)})` };
        }
    } else {
        const teile = t.split(/^[ \t]*([1-5])[.)][ \t]+/m);
        for (let i = 1; i + 1 < teile.length; i += 2) {
            const k = FUENF.namen[Number(teile[i]) - 1];
            if (!o[k]) o[k] = teile[i + 1];
        }
        // (platz8, A20) FÜNF ZEILEN OHNE NUMMER in ihrer Reihenfolge — PLATZ-KREIS Schritt 2 nennt sie so („Zeile 1 … · 2 WERKTISCH · …“),
        // bis hier wies der Griff sie ab („es fehlt gesetz · werktisch · …“), ein Zug je Macher in der Stufe „Brief“
        const roheZeilen = t.split("\n").map((z) => z.trim()).filter(Boolean);
        if (teile.length === 1 && roheZeilen.length === FUENF.namen.length) FUENF.namen.forEach((k, i) => (o[k] = roheZeilen[i]));
    }
    const f = {};
    for (const k of FUENF.namen) f[k] = String(o[k] == null ? "" : o[k]).trim().replace(/^[A-ZÄÖÜ][A-ZÄÖÜ ,-]{2,40}(?::|\s+—)\s*/, ""); // prettier-ignore
    // EINE ZEILE ÜBER IHRER LÄNGE WIRD ABGEWIESEN, NIE STILL GEKAPPT (werk19, Wort des Koordinators 7.12.): bis hier schnitt `.slice` jedes
    // Fach bei FUENF.zeichenMax ab, der Macher las einen halben Satz ohne Zeichen
    const lang = FUENF.namen.filter((k) => f[k].length > FUENF.zeichenMax);
    if (lang.length) return { fehler: `brief --fuenf: ${lang.map((k) => `Zeile ${FUENF.namen.indexOf(k) + 1} (${k}) trägt ${f[k].length} Zeichen`).join(" · ")} — höchstens ${FUENF.zeichenMax}, kürzen` }; // prettier-ignore
    const fehlt = FUENF.namen.filter((k) => !f[k]);
    if (fehlt.length) return { fehler: `brief --fuenf: es fehlt ${fehlt.join(" · ")} — fünf nummerierte Zeilen „1. GESETZ: …“ · „2. WERKTISCH: …“ · „3. REFERENZ: …“ · „4. WERKZEUG: …“ · „5. DER EINE ORT: …“` }; // prettier-ignore
    const falsch = fuenfAbnahmeFalsch(f, mutante);
    if (falsch.length) return { fehler: `brief --fuenf: ${falsch.map((x) => `Zeile ${FUENF.namen.indexOf(x.fach) + 1} (${x.fach}) macht ${x.wort} zur Abnahme: „${x.satz}“`).join(" · ")} — die Abnahme ist \`probe … -- bild\` (oder \`tausch\` → \`blick\`) an der Tür, dann \`lande\`; \`lande\` nimmt keinen Kopf ohne sie — schreib den Werktisch als Tür und Bild` }; // prettier-ignore
    // DER WERKTISCH IST EIN STUDIO (werk19; Fund der OMEN 7.12.: in 10 von 13 Fünf-Feld-Dateien nannte Zeile 2 kein Studio, nur Baum und
    // Zweig): Zeile 2 nennt `worlds/<name>` — oder die Ausnahme ausdrücklich („ohne Studio: <Grund>“)
    if (!/\bworlds\/[\w-]+/.test(f.werktisch) && !/ohne Studio:\s*\S/i.test(f.werktisch)) return { fehler: `brief --fuenf: Zeile 2 (werktisch) nennt kein Studio — \`worlds/<name>\` oder „ohne Studio: <Grund>“` }; // prettier-ignore
    const ort = f.ort.split(/\n\s*\n/)[0].replace(/\s+/g, " ").trim();
    return { fuenf: f, ort: ort.length > FUENF.ortMax ? ort.slice(0, FUENF.ortMax - 1).replace(/\s\S*$/, "") + "…" : ort };
}
// der letzte Kontakt eines Autors (rein): sein Eintrag oder sein letzter Akt an der Tür (`je`: Autor → { seit })
const kontaktVon = (e, je, autor) => Math.max(e.kontakt || e.seit || 0, (je && je[autor] && je[autor].seit) || 0);
// fällt der Eintrag aus dem Feld? „weg“ (aus dem Gedächtnis), „still“ (gelandet, nur nicht mehr im Bild) oder null
function schrittAus(e, je, autor, jetzt) {
    const k = kontaktVon(e, je, autor);
    if (jetzt - k > SCHRITT.fortMs) return "weg";
    if (e.buchstabe === "A" && jetzt - k > SCHRITT.aMs) return "still";
    return null;
}
// räumt das Gedächtnis der Tür (die Karte der Einträge): was „weg“ ist, fällt — eine Zeile des Koordinators an ihn mit
function schrittAltern(map, je, jetzt) {
    for (const [autor, e] of map) if (schrittAus(e, je, autor, jetzt) === "weg" && !(e.an && e.an.length)) map.delete(autor);
}
// der nächste Eintrag (rein bis auf `dauern`): `ev` ist { buchstabe, zeile } (der Ruf des Machers), { zug: true|false } (ein Tausch-Akt
// mit seinem Urteil) oder { lande: "<Betreff>" }. Rückgabe { e, zeile? } — `zeile` geht vor seine nächste Antwort
// `autor`: sein Brief beginnt den Lauf (`briefUm`); jeder Weg in einen Buchstaben geht ohne Blatt (platz5 A134)
// `briefe` (A73, die Briefe der Tür): jeder Weg in den Stand — Wort, Zug, Akt — liest die Zeit des eigenen Briefs (`laufStand`)
function schrittFort(e, ev, jetzt, dauern, autor = null, briefe = null) {
    const br = autor ? briefVon(briefe, autor) : null;
    const bu = Math.max(Number(ev && ev.briefUm) || 0, br && !br.fremd ? Number(br.um) || 0 : 0);
    const r = schrittFortRoh(e, bu ? { ...ev, briefUm: bu } : ev, jetzt, dauern);
    if (r.e) r.e = { ...r.e, kontakt: jetzt }; // jeder Ruf, Zug, jede Landung ist Kontakt (`schrittAus`)
    // … und ein Lebenszeichen der Kachel (`kachelStufe`), außer ein Lese-Akt: wer nur fragt, regt die Arbeit nicht
    // DIE LÜCKE IST DAS MASS DES GERÄTS (werk 6): die Zeit vom letzten Lebenszeichen bis zu diesem, solange er an DERSELBEN Aufgabe
    // arbeitet (nie über „A“, nie länger als GERAET.massMax) — sie reist am Eintrag über jede Aufgabe, `geraetMass` liest sie
    if (r.e && e && Array.isArray(e.luecken) && !r.e.luecken) r.e.luecken = e.luecken;
    if (r.e && (!ev.art || KACHEL.regung.includes(ev.art))) {
        const l = e && e.regung && !/^A/.test(e.buchstabe) && r.e.aufgabe === e.aufgabe ? jetzt - e.regung : 0;
        if (l > 0 && l <= GERAET.massMax) r.e.luecken = [...(e.luecken || []), l].slice(-GERAET.lueckenN);
        r.e.regung = jetzt;
    }
    return r;
}
// DAS JOURNAL DER STUFEN AN DER UHR DER TÜR (kachel1 7.12.; Schöpfer 14:46 „Journal je IPERKA-Stufe“, 18:15 „A = … das Journal der
// Stufen“): beim Wechsel des Buchstabens geht die Zeit des alten in seine Stufe (`stufen`: Buchstabe → ms; „A?“ zählt als K, es ist
// Bauen) — dieselbe Aufgabe trägt sie fort, eine neue beginnt leer. Die Kachel zeichnet sie an A als sechs Balken; die Tokens je Stufe
// liest der Rufer aus dem Transkript (scripts/lib/haushalt.cjs `journalVon`), nie die Tür. Band: Ericsson & Simon 1993 (die Spur der
// Handlung statt des Berichts im Nachhinein)
function stufenFort(alt, b, jetzt) {
    const st = { ...(alt.stufen || {}) };
    const vor = alt.buchstabe === "A?" ? "K" : String(alt.buchstabe || "").charAt(0);
    if (vor && SCHRITT.buchstaben.includes(vor) && alt.seit && vor !== String(b).charAt(0)) st[vor] = (st[vor] || 0) + Math.max(0, jetzt - alt.seit); // prettier-ignore
    return st;
}
// (rein; platz8 10.12., A24a) DIE ZEIT DES BLATTS: jedes Blatt trägt `um`, das I dazu je Forderung (M) die Zeit, zu der ihr Soll ZUERST
// stand (`sollUm`, Schlüssel scripts/lib/mappe.cjs `sollSchluessel`) — ein wiederholtes I erbt sie, ein gelockertes Soll ist ein neuer
// Schlüssel mit neuer Zeit. Daran liest buchtAus, ob das Wort einer Sprosse ohne Maß vor der ersten Messung stand (Kaplan & Irvin 2015)
function blattZeit(b, blatt, alt, jetzt) {
    if (b !== "I") return { ...blatt, um: jetzt };
    const vor = (alt && alt.sollUm) || {};
    const key = require("./mappe.cjs").sollSchluessel;
    return { ...blatt, um: jetzt, sollUm: Object.fromEntries((blatt.zeilen || []).filter((z) => z[0] === "M").map((z) => [key(z[2]), Number.isFinite(vor[key(z[2])]) ? vor[key(z[2])] : jetzt])) }; // prettier-ignore
}
// die Stufen jetzt in s (rein): die laufende Stufe mit ihrer Zeit bis `jetzt`
function stufenJetzt(e, jetzt) {
    const st = stufenFort(e, "", jetzt);
    return Object.fromEntries(Object.entries(st).map(([b, ms]) => [b, Math.round(ms / 1000)]));
}
// DIE RUNDEN DES SOLL-IST (netz1 8.12.; Schöpfer: „wieso der agent nicht in r1, k1, r2, k2 bis k3 iteriert, wenn er die mängel selbst noch
// sieht, was vom soll fehlt?“): jedes K-Blatt ist die Zahl EINER Runde — nach einem Zug die nächste (K1 · K2 · K3), ohne Zug ersetzt es die
// laufende; höchstens drei, das vierte ersetzt K3. → { kRunden, zugSeitK }
function kRundeSetzen(e, blatt) {
    const R = (e && e.kRunden) || [];
    const neu = (!R.length || e.zugSeitK ? [...R, blatt] : [...R.slice(0, -1), blatt]).slice(-SCHRITT.kRundenMax); // (platz1 A99) ohne Deckel
    return { kRunden: neu, zugSeitK: false };
}
// DIE LANDUNG IST EINE FUNKTION DER RICHTUNG, NICHT DES ZIELS (tuer7 8.12.; Schöpfer ≈ 23:0x: „ob wir nicht mehr landen, auch wenn die
// Zwischenstufe schon besser ist als die Gegenwart“ — bis hier verweigerten `lande` und `schritt A` nach K1 außer Soll bis K3 (netz1
// c0c6925d): leistung2 p95 63,3 → 41,4 ms, Neuaufnahmen 88 → 0, vier Zeilen besser, keine schlechter — ungelandet, sein heißer Tausch
// hielt die Welt). Band: Google eng-practices 2019 („approve once it definitely improves … there is no perfect code, only better code“);
// DORA 2023 (Vorlaufzeit elite < 1 Tag: kleine Schübe statt eines gehaltenen großen). Die Runden zählen weiter (K1 · K2 · K3 als Spalten
// der Mappe, `kRundeSetzen`), sie sperren nie.
// (rein) DER NERV DER RICHTUNG, O(1) je Zeile — [Größe, Soll, vorher, nachher] → { richtung: "besser" | "gleich" | "schlechter", imSoll,
// weg } oder null (ohne Zahl, die Zeile „ohne Sprosse“). Die Richtung kommt aus dem Vergleich des Solls: „≤ · <“ kleiner ist besser,
// „≥ · >“ größer, „=“ (ohne Vergleich) näher am Soll; „ja · nein“ zählen 1 · 0. Schlechter heißt WEITER VOM SOLL ALS VORHER — eine Zahl
// im Soll ist nie schlechter (das Soll ist der Vertrag). `weg`: der Anteil des Wegs vorher → Soll, den nachher ging (0–1)
let richtungMutante = null; // „blind“: die Richtung des Solls fällt (größer ist immer besser) — der Selbsttest muss sie sehen
const VORHER_LEER = /^(|–|—|-|ungemessen|ohne Zahl)$/i; // (A18) das Vorher ohne Messung
// (werkzeug2 A61, Befund 12.12.) DIE ZELLE TRÄGT IHRE STREUUNG: „36,1 ±2,6“ oder „37,7 rück 33,5“ (die zweite Messung DESSELBEN Stands,
// der Rückweg `tausch --zurueck` fährt sie ohnehin) → { wert: Mittel der Messungen, streu: ± oder ihre Spanne }; ohne beides wie bis hier
// (streu 0). Bis hier hieß jede Zeile „schlechter“, deren Nachher um ein Zehntel weiter vom Soll lag — drei Züge der Nacht fielen so an
// der Bildzeit von :4851, deren Rückweg dieselbe Spanne zeigte. Band: NIST/SEMATECH e-Handbook 2012 §1.3.5.3 (zwei Mittel verschieden
// erst bei |T| > 1,9673, α 0,05); Georges, Buytaert & Eeckhout 2007 (bis 16 % der Vergleiche irreführend ohne Vertrauensband).
// Mutante „Streuung blind“ (der Stand bis hier): die Zelle zählt nur ihre erste Zahl.
// GEMESSEN ODER BEHAUPTET (Koordinator 12.12.: „ein freihändiges ± wäscht jeden echten Rückschritt durch“): „rück b“ ist gemessen, ein
// nacktes „±s“ behauptet; ein behauptetes Band über 10 % des Werts (`behauptetMax`, die Schwelle des Koordinators) urteilt wie ohne
// Streuung. Mutante „Behauptung frei“: jedes ± gilt
const STREU = Object.freeze({ pm: /(?:±|\+\/?-)\s*(\d+(?:[.,]\d+)?)/, rueck: /(?:zur(?:ü|ue)ck|r(?:ü|ue)ck)\s*:?\s*(-?\d+(?:[.,]\d+)?)/i, behauptetMax: 0.1 }); // prettier-ignore
function zelleMessung(x, zahl) {
    const s = String(x == null ? "" : x);
    const w = zahl(s);
    if (zahl !== blattZahl || !Number.isFinite(w) || richtungMutante === "Streuung blind") return { wert: w, streu: 0, art: "" };
    const pm = STREU.pm.exec(s);
    const r = STREU.rueck.exec(s);
    const b = r ? blattZahl(r[1]) : NaN;
    // (platz1 A62) „31 rück 31“ ist EINE Lesung zweimal geschrieben, keine gemessene Streuung 0 (JCGM 100:2008 §4.2); Mutante „Kopie gilt“
    if (Number.isFinite(b) && b === w && richtungMutante !== "Kopie gilt") return { wert: w, streu: 0, art: "kopie" };
    if (Number.isFinite(b)) return { wert: (w + b) / 2, streu: Math.abs(w - b), art: "gemessen" };
    const plus = pm ? blattZahl(pm[1]) : 0;
    if (!(plus > 0)) return { wert: w, streu: 0, art: "" };
    const zuWeit = plus > STREU.behauptetMax * Math.abs(w) && richtungMutante !== "Behauptung frei";
    return { wert: w, streu: zuWeit ? 0 : plus, art: zuWeit ? "zu weit" : "behauptet", plus };
}
const komma = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
const streuWort = (r) =>
    r.streu > 0
        ? `über der ${r.streuArt === "gemessen" ? "gemessenen" : "behaupteten"} Streuung ±${komma(r.streu)}`
        : r.streuArt === "zu weit"
          ? `ohne Streuung: das behauptete ±${komma(r.plus)} liegt über ${STREU.behauptetMax * 100} % des Werts, miss die Rückfahrt (rück b)`
          : r.streuArt === "kopie"
            ? "ohne Streuung: die Rückfahrt trägt denselben Wert wie die Hinfahrt — eine Kopie, keine zweite Lesung (JCGM 100:2008 §4.2)"
            : "ohne Streuung";
// (A61) DIE SCHREIBWEISE AM ORT DES SCHREIBENS: ein K mit einer Zeile in ms ohne gemessene Streuung → der Satz, der sie nennt, sonst null
function streuHinweis(zeilen) {
    const ms = (zeilen || []).filter((z) => Array.isArray(z) && /\bms\b|bildzeit/i.test(`${z[0]} ${z[1]}`) && Number.isFinite(blattZahl(String(z[3] || ""))));
    const ohne = ms.filter((z) => ![z[2], z[3]].some((c) => zelleMessung(c, blattZahl).art === "gemessen"));
    if (!ohne.length) return null;
    const kopie = ohne.filter((z) => [z[2], z[3]].some((c) => zelleMessung(c, blattZahl).art === "kopie")).map((z) => z[0]);
    if (kopie.length) return `STREUUNG · ${kopie.join(" · ")}: die Rückfahrt ist eine Kopie der Hinfahrt (a rück a) — sie zählt als keine Streuung; ${RUECKFAHRT}`; // prettier-ignore
    return `STREUUNG · ${ohne.map((z) => z[0]).join(" · ")} ohne gemessene Streuung — schreib die Bildzeit als hin \`a rück b\` → \`c rück d\` (die Rückfahrt fährst du ohnehin: \`tausch --zurueck\`); ohne sie heißt jede Zehntel-ms weiter vom Soll „schlechter“`; // prettier-ignore
}
function richtungZeile(z) {
    if (!Array.isArray(z) || OHNE_SPROSSE.test(String(z[0] || "").trim())) return null;
    const { v: v0, a, b: hi, zahl } = sollTeile(z[1]);
    const v = richtungMutante === "blind" ? "≥" : v0;
    const [mv, mn] = [zelleMessung(z[2], zahl), zelleMessung(z[3], zahl)];
    const groesser = mn.streu > mv.streu || (!mv.art && mn.art) ? mn : mv;
    const [vor, nach, streu] = [mv.wert, mn.wert, groesser.streu];
    // EIN UNGEMESSENES VORHER IST „–“, NIE 0 (platz8 9.12., Schlange A18; B2 wurde VERWORFEN, weil ein ungemessenes Vorher als 0 stand und
    // das erste gemessene −0,4 „schlechter“ hieß): „–“ · „—“ · „ungemessen“ · leer zählt die Zeile als NEU — im Soll gezählt, nie besser,
    // nie schlechter (es gibt keinen Vergleich); die Mutante „ungezaehlt“ zählt es wie bis hier nicht (der Macher schrieb darum 0)
    if (Number.isFinite(a) && Number.isFinite(nach) && VORHER_LEER.test(String(z[2] == null ? "" : z[2]).trim()) && richtungMutante !== "ungezaehlt") return { richtung: "neu", imSoll: sollVergleich(v, nach, a, hi), weg: sollVergleich(v, nach, a, hi) ? 1 : 0 }; // prettier-ignore
    if (![a, vor, nach].every(Number.isFinite)) return null;
    // (platz1 A62, Fund 37e266e90b) EINE REFERENZ GEGEN SICH SELBST IST KEINE MESSUNG: „Faltung | 27 | 27 | 27“ (B19, 05:05) zählte im Soll und
    // trug 5 von 8, obwohl nur 2 der bewegten Zeilen besser waren — Soll ohne Vergleich (oder „=“), vorher und nachher dieselbe Zahl zählt
    // nicht mit (ein Wächter „≤ 0 · 0 → 0“, „= 0“ oder „ja · ja → ja“ bleibt gezählt); Mutante „Referenz zaehlt“ (der Stand bis hier)
    if (v === "=" && hi == null && a !== 0 && zahl !== sollBool && vor === a && nach === a && richtungMutante !== "Referenz zaehlt") return null;
    const imSoll = sollVergleich(v, nach, a, hi);
    // das Band zählt nur den Abstand nach außen (0 = drin): besser heißt, er sinkt; drin → drin ist gleich
    const abstand = (x) => (v === "∈" ? Math.max(0, a - x, x - hi) : v === "≤" || v === "<" ? Math.max(0, x - a) : v === "≥" || v === ">" ? Math.max(0, a - x) : Math.abs(x - a)); // prettier-ignore
    const dVor = abstand(vor);
    const dNach = imSoll ? 0 : abstand(nach);
    // ein Unterschied in der Streuung ist keine Richtung — weder besser noch schlechter (das Soll urteilt weiter am Mittel)
    const rauschen = streu > 0 && Math.abs(nach - vor) <= streu;
    const richtung = rauschen ? "gleich" : dNach < dVor ? "besser" : dNach > dVor && !imSoll ? "schlechter" : "gleich";
    const weg = rauschen && !imSoll ? 0 : dVor > 0 ? Math.max(0, Math.min(1, (dVor - dNach) / dVor)) : imSoll ? 1 : 0;
    return { richtung, imSoll, weg, streu, streuArt: groesser.art, plus: groesser.plus };
}
// (rein) DAS URTEIL DER RICHTUNG über ein Soll-Ist → { je, schlechter: [Satz], offen: [Satz mit Prozent des Wegs], imSoll, gezaehlt }
function richtungK(zeilen) {
    const Z = (zeilen || []).filter(Array.isArray);
    const je = Z.map(richtungZeile);
    const satz = (i) => `${Z[i][0]} ${Z[i][2]} → ${Z[i][3]} (Soll ${Z[i][1]})`;
    // (A61) „schlechter“ nennt die Streuung, gegen die es urteilte — oder dass die Zeile keine trug
    const schlechter = je.flatMap((r, i) => (r && r.richtung === "schlechter" ? [`${satz(i).slice(0, -1)}, ${streuWort(r)})`] : [])); // prettier-ignore
    const offen = je.flatMap((r, i) => (r && !r.imSoll && r.richtung !== "schlechter" ? [`${satz(i)} ${Math.floor(r.weg * 100)} % des Wegs`] : [])); // prettier-ignore
    return { je, schlechter, offen, imSoll: je.filter((r) => r && r.imSoll).length, gezaehlt: je.filter(Boolean).length };
}
// DAS URTEIL DES LAUFS (lauf1 9.12.; Schöpfer 9.12. ≈ 11:2x, der Lauf eines Machers: „GRÜN · BESSER · NICHT BESSER“ — bis hier landete
// jeder Kopf halb, dessen Zeilen alle GLEICH außer Soll standen (die Richtung, tuer7), und die Halb-Wand (platz1 f62482d7, `landeBlocker`)
// hielt jeden BESSER-Kopf an, der keinen fremden Blocker nannte — sie kannte kein „besser“, und ein Passierschein ist keine Zahl).
// Band: Cooper 1990 (Stage-Gate: am Tor genau ein Urteil — Go · Kill · Hold · Recycle); Russell & Norvig 2010 (Hill-Climbing: 14 % der
// Starts erreichen den Gipfel, 86 % stehen auf einem Plateau — ein Schritt ohne Gewinn ist kein Schritt; die Ratsche hält jeden Gewinn);
// Toyota/BBC 2007 (Georgetown ≈ 2000 Andon-Züge je Woche, die Linie hält nur beim Fehler, nie am fremden). Gebot 10: die Halb-Wand fällt.
// (rein) `s` der Stand des Machers (`schrittBild`, sein K), `autor` sein Name, `pfad` der gewählte Entwurf (`pfadAus`), `rot` die roten
// Zeilen seiner Mappe (sie urteilen nie, sie stehen offen beim Namen) → null (ohne K-Blatt — dann urteilt `urteilDerTuer` aus dem Betreff) |
// { urteil: "GRÜN" | "STUFE" | "VERWORFEN", zeile (die Zeile `URTEIL <autor>: …` im Rumpf), grund, verworfen (`verworfen: <Pfad> weil <Zahl>`) }:
//   GRÜN       jede gezählte Zeile des Soll-Ist im Soll — der Kopf landet, die Zeile der Schlange ist zu
//   STUFE      mindestens eine Zeile besser, keine schlechter (ein neuer Bruch steht als Zeile im K und ist dort schlechter) — der Kopf
//              landet, die Zeile der Schlange bleibt oben offen, sein Nachher (die K-Zahlen der Zeile URTEIL) ist ihr neues Vorher
//   VERWORFEN  eine Zeile schlechter, keine besser oder keine Zahl mit Soll, vorher und nachher — `lande` verweigert, der Zug geht mit
//              `tausch … --zurueck`, der Pfad steht im Erbe der Zeile
//   HALT       (platz3) er würde landen, aber eine Forderung aus I trägt keine gemessene K-Zeile oder ein Blatt der Mappe fehlt — `lande`
//              verweigert mit EINER Zeile (`schlussZeile`), nichts geht ins Erbe; GRÜN und STUFE tragen nie eine Lücke
// Mutanten: „gleich landet“ (alles gleich außer Soll wird STUFE — der Fall bis hier) · „schlechter landet“ (eine schlechtere Zeile hält nicht)
const URTEIL_ZEILE = /^URTEIL \S+: /m;
const URTEIL = Object.freeze({ zeileMax: 900, pfadMax: 240 });
// (rein) der gewählte Entwurf aus den Blättern: je Teilfunktion des Morphkastens die markierte Lösung, dazu der Sieger des Nutzwerts
function pfadAus(B) {
    const P = B && B.P;
    const E = B && B.E;
    const teile = P && P.art === "morphkasten" ? (P.mark || []).map(([i, j]) => (P.zeilen[i] ? `${P.zeilen[i][0]}: ${P.zeilen[i][j]}` : "")).filter(Boolean) : []; // prettier-ignore
    const j = E && E.art === "nutzwert" ? ((E.mark || [])[0] || [])[1] : null;
    const sieger = j != null && E.kopf ? E.kopf[j] : null;
    return [...(sieger ? [`Sieger ${sieger}`] : []), ...teile].join(" · ").slice(0, URTEIL.pfadMax) || "ohne Pfad";
}
// (platz6) JEDE FORDERUNG TRÄGT IHRE K-ZEILE (Schlange A13 (2); 9.12.: B1 von platz4 und B10 von platz6 schlossen GRÜN, obwohl Boot-Zeit und
// Empfang an zweiter Seite aus I nie gemessen standen — GRÜN hieß „jede GEMESSENE Zeile im Soll“): eine Forderung (M) des Pflichtenhefts
// ist gedeckt, wenn eine Zeile des Soll-Ist dasselbe Soll trägt oder ihr Name die Forderung nennt (oder umgekehrt). Eine ungedeckte
// Forderung macht aus GRÜN eine STUFE — die Zeile bleibt oben offen, bis ein Lauf sie misst. Band: Cooper 1990 (Stage-Gate: ein Tor
// ohne gemessenes Kriterium ist kein Go); VDI 2221 (jede Forderung wird geprüft, ein Wunsch darf offen bleiben). (rein) → [Anforderung]
const kNorm = (s) => String(s == null ? "" : s).toLowerCase().replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/[\s„“"'`]+/g, "");
// (rein, platz7 A29; FUND platz6 C3: „<= 0,1“ in I und „≤ 0,1 °“ in K standen als zwei Soll — die Wand hielt den Lauf) GLEICHES SOLL IN JEDER
// SCHREIBWEISE: Vergleich + Zahl (+ Band-Ende) entscheiden, nicht Zeichen, Einheit oder das Vorher der Kopf-Form („3 → ≤ 0“ ist „≤ 0“); ein
// Soll ohne Zahl bleibt beim Text (`kNorm`). Mutante „Schreibweise blind“ (der Stand bis hier: `kNorm` gleich)
const sollKern = (s) => zeichenHeil(s).split("→").pop().trim();
function sollGleich(x, y, mutante = null) {
    if (mutante === "Schreibweise blind") return !!kNorm(x) && kNorm(x) === kNorm(y);
    const [a, b] = [sollKern(x), sollKern(y)];
    const [p, q] = [sollTeile(a), sollTeile(b)];
    // die Einheit (was hinter der Zahl steht) trennt nur, wenn beide eine tragen: „≤ 0,1“ ist „≤ 0,1 °“, „≤ 0 ms“ ist nie „≤ 0 %“
    const [e, f] = [a, b].map((t) => kNorm(String(t).replace(/^[^\d-]*-?\d[\d\s  ]*(?:[.,]\d+)?/, "")));
    if (Number.isFinite(p.a) && Number.isFinite(q.a)) return p.v === q.v && p.a === q.a && p.b === q.b && (!e || !f || e === f);
    return !!kNorm(a) && kNorm(a) === kNorm(b);
}
// die tragenden Wörter einer Zelle (≥ 5 Buchstaben, Umlaute gefaltet) — die K-Zelle ist auf 40 Zeichen geschnitten, ein Wort gilt auch
// als Anfang des anderen (`wirku` ↔ `wirkung`)
const K_LEER = new Set(["gleich", "nicht", "einer", "seite", "zeile", "durch", "unter", "ueber", "keine", "jeder", "allen"]);
const kWorte = (s) => String(s == null ? "" : s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").split(/[^a-z0-9]+/).filter((w) => w.length >= 5 && !K_LEER.has(w)); // prettier-ignore
// (platz1 A99) ohne Pflichtenheft ist die ZAHL des Stempels die Forderung: „<Größe> | <vorher> → <Soll>“ — EIN Leser für `forderungOhneK`
// und `forderungUngezaehlt` (A99b: der zweite las `s.blaetter.I` allein und stürzte am Lauf mit Stempel ohne I)
function forderungBlatt(s) {
    const E = s && s.blaetter && s.blaetter.E;
    const st = E && E.art === "stempel" && Array.isArray(E.zahl) ? { zeilen: [["M", E.zahl[0], String(zeichenHeil(E.zahl[1])).split("→").pop().trim()]] } : null; // prettier-ignore
    return (s && s.blaetter && s.blaetter.I) || st;
}
function forderungOhneK(s, Z = null, mutante = null) {
    const I = forderungBlatt(s);
    if (mutante === "Forderung blind" || !I || !Array.isArray(I.zeilen)) return [];
    // nur eine GEMESSENE Zeile deckt (Soll, vorher und nachher als Zahl, `richtungK`) — „ohne Sprosse | Rot zuerst, OMEN-Ladeschirm“ nie
    const Zs = (Z || ((s.blaetter.K && s.blaetter.K.zeilen) || [])).filter(Array.isArray);
    const r = richtungK(Zs);
    const K = Zs.filter((_, i) => r.je[i]).map((z) => ({ soll: z[1], worte: kWorte(z[0]) }));
    const teilt = (a, b) => a.some((x) => b.some((y) => x.startsWith(y) || y.startsWith(x)));
    return I.zeilen.filter((z) => Array.isArray(z) && z[0] === "M").filter((z) => !K.some((k) => sollGleich(k.soll, z[2], mutante) || teilt(k.worte, kWorte(z[1])))).map((z) => String(z[1])); // prettier-ignore
}
// (platz8, A24a) DAS SOLL DER ZEILE IST EINE PFLICHT-K-ZEILE (Koordinator 9.12. 22:3x: „A18 schloss mit ‚zu‘ ohne sein eigenes Soll“ —
// 857d58f7a7 maß sechs eigene Forderungen GRÜN, keine der vier Zahlen, die der Titel der Zeile als Soll trug): das Soll steht im TITEL der
// Zeile der Schlange („· Soll: <Name> a → b, …“ an A/B, „· Wort <wort> ≤ x“ an C) — `sollPosten` liest es als Posten { name, soll }, und
// `landeUrteil` macht aus GRÜN eine STUFE, solange ein Posten keine gemessene K-Zeile trägt (die Zeile bleibt oben offen). Ein Posten ist
// gedeckt, wenn eine gemessene K-Zeile zwei seiner tragenden Wörter teilt (alle, hat er weniger), oder dasselbe Soll und ein Wort — ohne
// tragendes Wort („Ruf 40 ≤ 110 k“) dasselbe Soll. Band: Cooper 1990 (Stage-Gate: ein Must-meet ist ein Ja/Nein-Knockout vor dem Go — 4
// Urteile je Tor, Hold ist kein Go). (rein) Titel → [{ name, soll }]
const SOLL_KOPF = /(?:^|·\s*|\.\s+)Soll\b(?:[^:·]{0,200}:)?\s*/;
const SOLL_BLOSS = /(?:^|\s)(-?\d[\d.,]*)(?=\s|$)/; // „Ringe im Bild 0 an beiden Türen“ · „0 neue Puffer“: die bloße Zahl ist das Soll (=)
const SOLL_WORT = /(?:^|·\s*)Wort\s+/;
const SOLL_ENDE = /\.\s+[A-ZÄÖÜ„]|\.\s*$|\s·\s+(?:[A-ZÄÖÜ]{3,}\b|Gesetz\b|Ort\b|Sprosse\b|Gerät\b|Befund\b|Hindernis\b|Band\b)/;
// (platz5 A134) der Pfeil der Zeile ist „→“ ODER „->“ — bis hier las SOLL_VGL das „>“ von „1 -> 0“ als Soll „> 0“ (A134: NICHT BESSER an 1 → 0)
const SOLL_PFEIL = /(?:(-?\d[\d.,]*)\s*[^\s\d→>-]{0,4}\s*)?(?:→|->)\s*(≤|≥|<=|>=|<|>|=)?\s*(-?\d[\d.,]*)\s*([a-zA-Zµ%°]{1,4}\b|[%°])?/;
const SOLL_VGL = /(≤|≥|<=|>=|<|>|=)\s*(-?\d[\d.,]*)\s*([a-zA-Zµ%°]{1,4}\b|[%°])?/;
// DER VERGLEICH IN WORTEN (platz8, A24a; Fund a51d51978e): „kein Bild über 50 ms“ las SOLL_BLOSS als „= 50“ — die Zeile A16 konnte
// nie schließen, weil jede bessere Zahl am „=“ scheiterte. Das Wort vor der Zahl IST der Vergleich, eine Verneinung davor kehrt ihn
// um (über → ≤, unter → ≥); „höchstens/bis“ ist ≤, „mindestens“ ist ≥. Mutante „Wort blind“: der Selbsttest liest wieder „= 50“.
const WORTVGL = Object.freeze({ über: ">", ueber: ">", "mehr als": ">", unter: "<", "weniger als": "<", höchstens: "≤", hoechstens: "≤", maximal: "≤", bis: "≤", mindestens: "≥", wenigstens: "≥" }); // prettier-ignore
const SOLL_WORTVGL = new RegExp(`(?:^|\\s)(${Object.keys(WORTVGL).join("|")})\\s+(-?\\d[\\d.,]*)\\s*([a-zA-Zµ%°]{1,4}\\b|[%°])?`, "i");
const SOLL_NEIN = /(?:^|\s)(?:kein(?:e|en|em|er|es)?|nie|nicht)(?=\s|$)/i;
const zahlVon = (s) => Number(String(s).replace(/\s/g, "").replace(",", "."));
function postenAus(teil) {
    const s = String(teil || "").trim();
    const p = SOLL_PFEIL.exec(s);
    const v = p ? null : SOLL_VGL.exec(s);
    const m = p || v;
    if (!m) {
        // (platz8, A24a) ein Pfeil ohne Zahl dahinter ist ein Soll in Worten („0 von 58 → jeder neue Lauf …“, A18a) — keine Zahl der Zeile
        if (/→|->/.test(s)) return null;
        const w = SOLL_WORTVGL.exec(s);
        if (w) {
            const vor = s.slice(0, w.index);
            const nein = SOLL_NEIN.test(vor);
            const name = `${vor.replace(SOLL_NEIN, " ")} ${s.slice(w.index + w[0].length)}`.replace(/\s+/g, " ").trim();
            const vgl = WORTVGL[w[1].toLowerCase()];
            return /[a-zA-ZäöüÄÖÜ]{3}/.test(name) ? { name, soll: `${nein ? { ">": "≤", "<": "≥" }[vgl] || vgl : vgl} ${w[2]}${w[3] ? ` ${w[3]}` : ""}` } : null; // prettier-ignore
        }
        const b = SOLL_BLOSS.exec(s);
        const rest = b ? `${s.slice(0, b.index)} ${s.slice(b.index + b[0].length)}`.replace(/\s+/g, " ").trim() : "";
        return b && /[a-zA-ZäöüÄÖÜ]{3}/.test(rest) ? { name: rest, soll: `= ${b[1]}` } : null;
    }
    const name = s.slice(0, m.index).replace(/[\s(:]+$/, "").trim();
    if (!name) return null;
    let vgl = p ? p[2] : v[1];
    if (p && !vgl) vgl = p[1] == null ? "=" : zahlVon(p[3]) < zahlVon(p[1]) ? "≤" : zahlVon(p[3]) > zahlVon(p[1]) ? "≥" : "=";
    const zahl = p ? p[3] : v[2];
    const einheit = (p ? p[4] : v[3]) || "";
    return { name, soll: `${vgl.replace("<=", "≤").replace(">=", "≥")} ${zahl}${einheit ? ` ${einheit}` : ""}` };
}
// (platz8, A24a dritter Lauf; Koordinator 10.12.: „1364f3189f schloss A24a und A24 … KEINE Zeile zum eigenen Soll“) DER PRÜFSTAND DES
// SOLLS: der Kopf des Solls nennt, WO gemessen wird („Soll an zwei echten Läufen anderer Plätze nach dem Kopf: …“) — bis hier warf
// `sollPosten` ihn weg, und die K-Zeilen „Ruf 40 – → 82“ · „Rufe bis K 190 → 49“, gemessen am EIGENEN Lauf vor dem Kopf, deckten ein
// Soll, das nur fremde Läufe nach dem Kopf messen können. Nennt der Kopf „nach dem Kopf“, „anderer Plätze/Macher“ oder n ≥ 2 Läufe,
// trägt jeder Posten `fremd` = n (ohne Zahl 1): eine K-Zeile deckt ihn nur, wenn ihr Name n Macher außer dem Autor nennt („Rufe ankunft2
// platz7“). Band: CAST 1989 (NEJM 321:406) — das Surrogat (Arrhythmie unterdrückt) stand im Soll, der Endpunkt nicht: 33/730 (4,5 %)
// gegen 9/725 (1,2 %) Todesfälle (Fleming & DeMets 1996: gemessen wird am Endpunkt, nie am Surrogat). Mutante „Prüfstand blind“
const ZAHLWORT = Object.freeze({ einem: 1, einen: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fünf: 5 });
function pruefstandAus(kopf) {
    const k = String(kopf || "");
    const n = (/\b(einem|einen|einer|zwei|drei|vier|fünf|\d+)\s+(?:\S+\s+){0,2}?Läuf/i.exec(k) || [])[1];
    const zahl = n ? ZAHLWORT[n.toLowerCase()] || Number(n) || 1 : 1;
    return /nach dem Kopf|nach der Landung|anderer (?:Plätze|Macher)/i.test(k) || zahl >= 2 ? zahl : 0;
}
// (platz1, A62) DIE KLAMMER IST EIN GLIED: der Titel A62 „Landeversuche, die an der Form des K scheitern, an einem echten Blatt (das K
// von B14e, artifacts/meister-1212) 2 → 0“ zerfiel am Komma IN der Klammer — der Posten hieß „artifacts/meister-1212)“, sein Subjekt
// fiel als Stück ohne Zahl weg, und keine K-Zeile konnte ihn decken (URTEIL STUFE, 1 von 4 offen). Getrennt wird nur auf Klammer-Tiefe 0,
// ein Stück ohne Zahl ist der Anfang des Namens des nächsten Postens im selben Abschnitt (bis „;“ oder „·“). Band: Sassaman, Patterson,
// Bratus 2013 (LangSec: zwei Leser derselben Zeile, Schwelle der Abweichung 0). Mutante „Klammer blind“ (der Stand bis hier)
function sollGlieder(rest, mutante) {
    if (mutante === "Klammer blind") return rest.split(/(\s·\s|,\s|;\s)/).reduce((a, x, i) => (i % 2 ? (a[a.length - 1].ende = !/,/.test(x), a) : [...a, { t: x, ende: true }]), []); // prettier-ignore
    const r = [];
    let tiefe = 0;
    let von = 0;
    for (let i = 0; i < rest.length; i++) {
        const c = rest[i];
        if (c === "(") tiefe++;
        else if (c === ")") tiefe = Math.max(0, tiefe - 1);
        if (tiefe) continue;
        const sep = /^(?:\s·\s|,\s|;\s)/.exec(rest.slice(i, i + 3));
        if (!sep) continue;
        r.push({ t: rest.slice(von, i), ende: !/,/.test(sep[0]) });
        von = i + sep[0].length;
        i = von - 1;
    }
    return [...r, { t: rest.slice(von), ende: true }];
}
function sollPosten(titel, mutante = null) {
    const t = String(titel || "");
    const m = SOLL_KOPF.exec(t) || SOLL_WORT.exec(t);
    if (!m) return [];
    let rest = t.slice(m.index + m[0].length);
    const e = SOLL_ENDE.exec(rest);
    if (e) rest = rest.slice(0, e.index);
    const fremd = pruefstandAus(m[0]);
    const posten = [];
    let vor = [];
    for (const { t: teil, ende } of sollGlieder(rest, mutante)) {
        const p = postenAus(teil);
        if (p) posten.push(vor.length && mutante !== "Klammer blind" ? { ...p, name: [...vor, p.name].join(", ") } : p);
        vor = p || ende ? [] : [...vor, teil.trim()].filter(Boolean);
    }
    return posten.map((p) => (fremd ? { ...p, fremd } : p));
}
// (platz1, A62, rein) DIE K-SCHREIBWEISE EINES POSTENS: ein Name über BLATT.zelleMax kappt die Zelle mitten im Wort („…am B14e-Blat“) —
// der Brief nennt statt seiner die tragenden Wörter in ihrer Folge, bis 40 Zeichen; sie deckt den Posten, wenn der Macher sie abschreibt
function postenK(p) {
    const name = String((p && p.name) || "");
    if (name.length <= BLATT.zelleMax) return name;
    const w = name.split(/[^0-9A-Za-zÄÖÜäöüß-]+/).filter((x) => kWorte(x).length);
    const k = w.reduce((a, x) => (`${a} ${x}`.trim().length <= BLATT.zelleMax ? `${a} ${x}`.trim() : a), "");
    return k || name.slice(0, BLATT.zelleMax);
}
// (rein) die Macher, die der Name einer K-Zeile nennt, außer dem Autor („Rufe ankunft2 platz7“ → 2) — ein Macher-Name endet auf Ziffern
const MACHER_IM_NAMEN = /\b[a-z][a-z-]{2,}\d+[a-z]?\b/g;
const fremdeMacher = (name, autor) => new Set((String(name || "").match(MACHER_IM_NAMEN) || []).filter((x) => x !== String(autor || ""))).size;
// (rein, O(1) je Posten) die Posten ohne gemessene K-Zeile → ["<id>: <name> <soll>"]; Mutante „Zeilen-Soll blind“ (der Stand bis hier)
// (platz9, Schlange A44; Koordinator 11.12.: „der Schluss einer Zeile urteilt am WERT, nicht an der Existenz der K-Zeile“ — a2841fcc66 schloss
// B1c „zu“, weil „Nachrichten an den Faden je Sprung 0 → 0 (Soll ≤ 0)“ mit EINEM Wort („Sprung“) und gleichem Soll „Bauten im Blick ohne
// Bild 3 s nach dem Sprung ≤ 0“ deckte) EIN POSTEN ZÄHLT ERST MIT EINER K-ZEILE IM SOLL, die seine tragenden Wörter nennt (zwei, alle hat
// er weniger); gleiches Soll allein deckt nur einen Posten ohne tragendes Wort („Ruf 40 ≤ 110 k“). Band: Cooper 1990 (Stage-Gate: ein
// verfehltes Must-meet ist ein Knockout, 0 % Go). Mutanten „Wert blind“ (eine K-Zeile außer Soll deckt) · „ein Wort deckt“ (gleiches Soll und
// ein geteiltes Wort decken — beides der Stand bis hier)
function sollOhneK(posten = [], Z = [], mutante = null, autor = "") {
    if (mutante === "Zeilen-Soll blind" || !(posten || []).length) return [];
    const Zs = (Z || []).filter(Array.isArray);
    const r = richtungK(Zs);
    // (platz1, A62) die Zelle, die BLATT.zelleMax kappte, endet in einem Stummel („…am B14e-Blat“): er zählt als Anfang eines Worts
    // (geteilt liest Anfänge ohnehin); Mutante „Stummel blind“ (der Stand bis hier: kWorte warf ihn unter 5 Zeichen weg)
    const stummel = (n) => { const s = String(n == null ? "" : n); const x = s.length >= BLATT.zelleMax && mutante !== "Stummel blind" ? /([A-Za-zÄÖÜäöüß]{4})$/.exec(s) : null; return x ? kWorte(`${x[1]}x`).map((y) => y.slice(0, -1)) : []; }; // prettier-ignore
    const K = Zs.filter((_, i) => r.je[i] && (r.je[i].imSoll || mutante === "Wert blind")).map((z) => ({ soll: z[1], worte: [...kWorte(z[0]), ...stummel(z[0])], fremd: fremdeMacher(z[0], autor) })); // prettier-ignore
    const geteilt = (a, b) => b.filter((y) => a.some((x) => x.startsWith(y) || y.startsWith(x))).length;
    const einWort = mutante === "ein Wort deckt";
    return posten.filter((p) => {
        const w = kWorte(p.name);
        const amStand = (k) => !p.fremd || mutante === "Prüfstand blind" || k.fremd >= p.fremd;
        return !K.some((k) => { const n = geteilt(k.worte, w); return amStand(k) && ((w.length && n >= Math.min(2, w.length)) || (sollGleich(k.soll, p.soll, mutante) && ((einWort && n >= 1) || !w.length))); }); // prettier-ignore
    }).map((p) => `${p.id ? `${p.id}: ` : ""}${p.name} ${p.soll}${p.fremd ? ` [an ${p.fremd} ${p.fremd === 1 ? "Lauf" : "Läufen"} anderer Plätze nach dem Kopf]` : ""}`.slice(0, 160)); // prettier-ignore
}
// (platz3, Schlange A66) DAS TOR K NENNT JEDE ZEILE, DIE ES NICHT ZÄHLT, MIT GRUND UND DER SCHREIBWEISE, DIE ZÄHLT. Drei Läufe des 12.12.
// liefen still durch `schritt K` und hielten erst in `lande`: werkzeug2 „Wagen byte-gleich | 9 | 9 | 9“ (die Referenz gegen sich selbst zählt
// seit 2140132ff2 nicht, die Forderung stand ohne K-Zeile — HALT), werkzeug1 (das Soll-Ist der Sprosse nahm das Tor nicht), platz1 („SOLL DER
// ZEILE ohne K-Zeile 1 von 3“ erst in `lande`). Band: Shingo 1986 (Poka-yoke: der Fehler hält an der Station, an der er entsteht, mit dem
// Grund am Ort — 0 Fehler über die Station hinaus). EIN Rechner: `landeUrteil` trägt `ungezaehlt`, `schritt K` und `lande` drucken es; die
// Forderung trägt denselben Grund in der Lücke (`laufLuecken`). Mutante „Grund blind“ (der Stand bis hier: der allgemeine Griff); die
// Unveränderliche hat ihre Form im Brief (`UNVERAENDERLICH_FORM`, BLATT_FORM.K)
// (rein) der Grund, aus dem `richtungZeile` eine Zeile nicht zählt, und die Schreibweise, die zählt → {grund, form, art} oder null (gezählt)
function kZeileGrund(z) {
    if (!Array.isArray(z) || OHNE_SPROSSE.test(String(z[0] || "").trim()) || richtungZeile(z)) return null;
    const of = kOffen(z);
    if (of && of.grund) return null; // (platz2 A88) beim Namen offen: kein Ungezähltes, die Zeile URTEIL trägt es als OFFEN
    if (of) return { art: "offen ohne Grund", grund: `offen ohne Grund (ab 8 Zeichen: was der Kopf danach misst)`, form: `${String(z[0] || "").trim()} | ${String(z[1] || "").trim()} | offen | <Grund ≥ 8 Zeichen>` }; // prettier-ignore
    const { a, zahl } = sollTeile(z[1]);
    const [vor, nach] = [zelleMessung(z[2], zahl).wert, zelleMessung(z[3], zahl).wert];
    const name = String(z[0] || "").trim();
    const zelle = (x, y) => (x == null || String(x).trim() === "" ? y : String(x).trim());
    if (!Number.isFinite(a)) return { art: "Soll ohne Zahl", grund: `Soll ohne Zahl („${zelle(z[1], "leer")}“ trägt keinen Vergleich mit Zahl)`, form: `${name} | ≤ <Zahl> | ${zelle(z[2], "–")} | ${zelle(z[3], "<nachher>")}` }; // prettier-ignore
    if (!Number.isFinite(nach) || (!Number.isFinite(vor) && !VORHER_LEER.test(zelle(z[2], "")))) return { art: "Messung ohne Zahl", grund: `Messung ohne Zahl (vorher „${zelle(z[2], "leer")}“, nachher „${zelle(z[3], "leer")}“; ein ungemessenes Vorher ist „–“)`, form: `${name} | ${zelle(z[1], "")} | ${Number.isFinite(vor) ? z[2] : "–"} | <Zahl>` }; // prettier-ignore
    const neu = `${name.replace(/\s*[-\w]*gleich\b/gi, "").trim() || name} Abweichungen`.slice(0, BLATT.zelleMax);
    return { art: "Referenz gegen sich selbst", grund: `Referenz gegen sich selbst (Soll ${a} ohne Vergleich, vorher = nachher = Soll — kein Vergleich, keine Messung; die Größe zählt dann die ABWEICHUNG, nie das Gleiche)`, form: `${neu} | ≤ 0 | 0 | 0` }; // prettier-ignore
}
const teiltWort = (a, b) => a.some((x) => b.some((y) => x.startsWith(y) || y.startsWith(x)));
const nennt = (x, y) => { const [p, q] = [kNorm(x), kNorm(y)]; return (!!p && !!q && (p.includes(q) || q.includes(p))) || teiltWort(kWorte(x), kWorte(y)); }; // prettier-ignore
// (rein) jede Forderung (M) aus I ohne K-Zeile mit ihrem Grund → [{name, soll, grund, form}] — dieselbe Liste wie `forderungOhneK`
function forderungUngezaehlt(s, Z = null, mutante = null) {
    const namen = forderungOhneK(s, Z, mutante);
    if (!namen.length) return [];
    const I = forderungBlatt(s).zeilen.filter((z) => Array.isArray(z) && z[0] === "M");
    const Zs = (Z || ((s.blaetter.K && s.blaetter.K.zeilen) || [])).filter((z) => Array.isArray(z) && !OHNE_SPROSSE.test(String(z[0] || "").trim())); // prettier-ignore
    return namen.map((name) => {
        const m = I.find((z) => String(z[1]) === name) || ["M", name, ""];
        const soll = sollKern(String(m[2] || "")) || "<Soll>";
        const nah = Zs.find((z) => nennt(z[0], name));
        const g = nah && kZeileGrund(nah);
        if (g) return { name, soll, grund: `die K-Zeile „${nah[0]}“ zählt nicht: ${g.grund}`, form: nennt(g.form.split("|")[0], name) ? g.form : `${name} | ${soll} | – | <nachher>` }; // prettier-ignore
        const w = kWorte(name);
        const form = `${name.slice(0, BLATT.zelleMax)} | ${soll} | ${nah ? zeichenHeil(String(nah[2] || "–")).trim() || "–" : "–"} | ${nah ? zeichenHeil(String(nah[3] || "<nachher>")).trim() : "<nachher>"}`; // prettier-ignore
        if (!w.length) return { name, soll, grund: `kein tragendes Wort (ein Wort trägt ab 5 Buchstaben, nie ${[...K_LEER].slice(0, 4).join(" · ")} …) und keine gezählte K-Zeile mit dem Soll „${soll}“`, form }; // prettier-ignore
        return { name, soll, grund: nah ? `die K-Zeile „${nah[0]}“ nennt sie, ihr Soll „${nah[1]}“ ist nicht „${soll}“ und ihr Name teilt kein tragendes Wort (${w.join(" · ")})` : `keine gezählte K-Zeile teilt ein tragendes Wort (${w.join(" · ")}) oder das Soll „${soll}“`, form }; // prettier-ignore
    });
}
// (rein) jeder Posten des Titels ohne K-Zeile mit seinem Grund → [{name, soll, grund, form}] — dieselbe Liste wie `sollOhneK`
function postenUngezaehlt(posten = [], Z = [], mutante = null, autor = "") {
    const Zs = (Z || []).filter((z) => Array.isArray(z) && !OHNE_SPROSSE.test(String(z[0] || "").trim()));
    return (posten || []).filter((p) => p && sollOhneK([p], Z, mutante, autor).length).map((p) => {
        const w = kWorte(p.name);
        const soll = sollKern(String(p.soll || "")) || "<Soll>";
        const nah = Zs.map((z) => ({ z, n: w.filter((y) => kWorte(z[0]).some((x) => x.startsWith(y) || y.startsWith(x))).length })).filter((x) => x.n).sort((x, y) => y.n - x.n)[0]; // prettier-ignore
        const g = nah && kZeileGrund(nah.z);
        const r = nah && !g ? richtungZeile(nah.z) : null;
        const form = `${postenK(p)} | ${soll} | ${r ? zeichenHeil(String(nah.z[2])).trim() : "–"} | ${r ? zeichenHeil(String(nah.z[3])).trim() : "<nachher>"}`; // prettier-ignore
        const name = p.name.slice(0, 80);
        if (g) return { name, soll, grund: `die K-Zeile „${nah.z[0]}“ zählt nicht: ${g.grund}`, form: g.art === "Referenz gegen sich selbst" ? `${postenK(p)} | ≤ 0 | 0 | 0` : form }; // prettier-ignore
        if (!nah) return { name, soll, grund: w.length ? `keine K-Zeile nennt seine tragenden Wörter (${w.slice(0, 4).join(" · ")})` : `kein tragendes Wort und keine K-Zeile im Soll mit dem Soll „${soll}“`, form }; // prettier-ignore
        if (r && !r.imSoll) return { name, soll, grund: `die K-Zeile „${nah.z[0]}“ steht außer Soll (Soll ${nah.z[1]}, nachher ${nah.z[3]})`, form }; // prettier-ignore
        if (p.fremd && fremdeMacher(nah.z[0], autor) < p.fremd) return { name, soll, grund: `die K-Zeile „${nah.z[0]}“ misst an ${fremdeMacher(nah.z[0], autor)} statt ${p.fremd} Läufen anderer Plätze`, form }; // prettier-ignore
        return { name, soll, grund: `die K-Zeile „${nah.z[0]}“ teilt ${nah.n} von ${Math.min(2, w.length)} tragenden Wörtern (${w.slice(0, 4).join(" · ")})`, form }; // prettier-ignore
    });
}
// (rein) DIE ZEILEN DES UNGEZÄHLTEN — eine je K-Zeile, die `richtungZeile` nicht zählt, je Forderung und je Posten ohne K-Zeile; dieselbe
// Rechnung, die `landeUrteil` urteilt (es trägt sie als `ungezaehlt`) → [Zeile]
function kUngezaehlt(s, Z = [], sollZeile = [], mutante = null, autor = "") {
    if (mutante === "Grund blind") return [];
    const zeile = (art, name, grund, form) => `UNGEZÄHLT · ${art} „${name}“: ${grund} → zählt als „${form}“`;
    const Zs = (Z || []).filter(Array.isArray);
    return [
        ...Zs.map((z) => [z, kZeileGrund(z)]).filter(([, g]) => g).map(([z, g]) => zeile("K-Zeile", z[0], g.grund, g.form)),
        ...(s && s.blaetter && s.blaetter.I ? forderungUngezaehlt(s, Zs, mutante) : []).map((x) => zeile("Forderung", x.name, x.grund, x.form)),
        ...postenUngezaehlt(sollZeile, Zs, mutante, autor).map((x) => zeile("Soll der Zeile", x.name, x.grund, x.form)),
    ];
}
const ungezaehltText = (u) => (u && Array.isArray(u.ungezaehlt) && u.ungezaehlt.length ? `\n${u.ungezaehlt.join("\n")}` : "");
// (rein) die K-Zeilen aus der Zeile URTEIL eines Kopfs („K <Größe> <vorher> → <nachher> (Soll …, im Soll) · …“) → [[Größe, Soll, vorher,
// nachher]] — damit urteilt der Schluss einer Zeile (scripts/lib/brief.cjs `schlussAmSoll`) aus dem Kopf und dem Titel, nie aus dem Wort GRÜN
// — das Soll trägt Dezimal-Kommas („Soll ≤ 0,02, im Soll“), der Name Doppelpunkte („:4496“, „19:30“), die Art steht davor (K · M · W)
// (platz8, A24a vierter Lauf) DER WERT TRÄGT SEINE EINHEIT: „94 k → 104 k“ · „1,9 (n 7) → 2,4 (n 22)“ — bis hier las die Regex nur
// ein Wort vor „(Soll“, verlor jede K-Zeile mit Einheit oder Zusatz, und GRÜN-Köpfe (fc284e8a47 A24a: Ruf 40 · Ruf 80; e31cd7f88a B3d:
// Fuß p95) hielten ihre Zeile halb. Ein Wert mit Ziffer darf EINE Einheit (≤ 6 Zeichen, nicht mit Ziffer) oder EINE Klammer tragen.
// Band: NIST SP 811 (2008) §7.2 / SI-Broschüre (2019) §5.4.3 — Zahl, EIN Leerzeichen, Einheit. Mutante „Einheit blind“ (der Stand bis hier)
// (werkzeug2 B10c) EIN LESER DER K-STÜCKE — EINE Grammatik für den Schreiber (`landeUrteil`, die Tafel) und jeden Leser (`kAusUrteil` ·
// scripts/lib/brief.cjs `hindernisVon` · `laufAuftrag`): bis hier lasen zwei Regexe dasselbe Format verschieden — kAusUrteil verlor das
// Nachher als Reihe („– → 0 / 0“: GRÜN fdb0837da1 hielt B10c halb) und mit Datei („0 → 1 teilen-….jpg“), der Leser des Briefs jedes Soll
// mit Dezimal-Komma („Soll ≤ 0,02“). Das Nachher ist alles zwischen „→“ und „(Soll“ (die Grenze, die der Schreiber setzt), das Vorher eine
// Zahl-Reihe „a / b“ mit Einheit oder Klammer. Band: Sassaman, Patterson, Bratus 2013 · Ali & Smith 2023 (LangSec: zwei Leser eines
// Formats sind ein Parser-Differential, Soll 0 Differenz; Rundlauf lesen(schreiben(x)) = x). Mutante „Reihe blind“ (der Stand bis hier)
// (werkzeug2 A61) das Vorher trägt seine Rückfahrt „7945 rück 8017“ — bis hier las der Schluss „Griff ms 7945 rück | 8017“ und der Nerv
// URTEIL-RUNDLAUF hielt die Landung an; Mutante „Rück blind“ (der Stand bis hier)
const K_ZAHL_ALT = String.raw`\S*\d\S*(?: / \S*\d\S*)*`;
const K_ZAHL = String.raw`${K_ZAHL_ALT}(?: (?:zur(?:ü|ue)ck|r(?:ü|ue)ck) -?\d\S*)?`;
const kWert = (zahl) => String.raw`(?:${zahl}(?: \((?!Soll\b)[^()]*\)| [^\s\d()·→–—-][^\s()·→]{0,5})?|\S+)`; // „–“ ist das ungemessene Vorher, nie eine Einheit
const K_WERT = kWert(K_ZAHL);
const K_NACH = String.raw`[^·→()]*?[^\s·→()](?: \((?!Soll\b)[^()]*\))?`;
const kStueckRe = (wert) => new RegExp(String.raw`([^·]+?) (${wert}) → (${K_NACH}) \(Soll ([^)]+?)(?:, ([^,)]*))?\)(?: (\d+) % des Wegs)?`, "g");
const K_STUECK = kStueckRe(K_WERT);
const K_STUECK_RUECK_BLIND = kStueckRe(kWert(K_ZAHL_ALT));
const K_WERT_ALT = String.raw`(?:\S*\d\S*(?: \((?!Soll\b)[^()]*\)| [^\s\d()·→–—-][^\s()·→]{0,5})?|\S+)`;
const K_STUECK_ALT = new RegExp(String.raw`([^·]+?) (${K_WERT_ALT}) → (${K_WERT_ALT}) \(Soll ([^)]+?)(?:, ([^,)]*))?\)()`, "g");
const K_STUECK_BLIND = /([^·]+?) (\S+) → (\S+) \(Soll ([^)]+?)(?:, ([^,)]*))?\)()/g;
const kNameNorm = (n) => String(n || "").trim().replace(/^[KMW]\s+/, ""); // die Art (K · M · W) vor dem Namen; das erste Stück trägt dazu „K “ der Tafel
// (rein) jedes K-Stück eines Texts →[{ roh, name, vorher, nachher, soll, imSoll, richtung, weg, desWegs }] (`weg` und `desWegs` in %)
function kStuecke(text, mutante = null) {
    const re = mutante === "Einheit blind" ? K_STUECK_BLIND : mutante === "Reihe blind" ? K_STUECK_ALT : mutante === "Rück blind" ? K_STUECK_RUECK_BLIND : K_STUECK; // prettier-ignore
    return [...String(text || "").matchAll(re)].map((m) => {
        const rest = String(m[5] || "").trim();
        const r = /^(besser|gleich|schlechter|neu) (\d+) %$/.exec(rest);
        return { roh: m[1].trim(), name: kNameNorm(m[1].replace(/^\s*K\s+(?=[KMW]\s)/, "")), vorher: m[2], nachher: m[3], soll: m[4].trim(), imSoll: rest === "im Soll", richtung: r ? r[1] : null, weg: r ? Number(r[2]) : null, desWegs: m[6] ? Number(m[6]) : null }; // prettier-ignore
    });
}
// (platz3, A62) DIE KAPPE SCHNITT DAS K: `landeUrteil` kappte die ganze Zeile bei URTEIL.zeileMax — 2140132ff2 (A62) verlor so das letzte
// K-Stück mitten im Soll („Brief nennt Reihenfolge der Rueckfahrt 1 → 1 (Soll ≥ 1,“), der Schluss las acht von neun Stücken und hielt die
// Zeile halb. Der Schreiber kürzt jetzt nur die Prosa vor dem K (`urteilZeile`), der Leser liest den Stummel alter Köpfe am Ende der Zeile
// als Stück. Band: Sassaman et al. 2013 (LangSec: 0 Differenzen zwischen Schreiber und Leser). Mutante „Kappe blind“ (der Stand bis hier)
const K_KAPPE = /(?:^|·)\s*([^·()]+?) (\S+) → ([^·()]+?) \(Soll ([^),]+?)(?:,[^)]*)?$/;
function kAusUrteil(zeile, mutante = null) {
    const t = String(zeile || "");
    const ab = t.search(/ · K /);
    if (ab < 0) return [];
    const k = t.slice(ab + 3);
    const o = kStuecke(k, mutante).map((x) => [x.name, x.soll, x.vorher, x.nachher]);
    const st = mutante === "Kappe blind" ? null : K_KAPPE.exec(k);
    if (st) o.push([kNameNorm(st[1].replace(/^\s*K\s+(?=[KMW]\s)/, "")), st[4].trim(), st[2], st[3].trim()]);
    return o;
}
// (rein) die Zeile URTEIL: die Prosa vor dem K weicht der Kappe, das K bleibt ganz (die Serie dahinter kappt zuletzt)
function urteilZeile(vorK, tafel, serie = "", mutante = null) {
    const kT = ` · K ${tafel}`;
    if (mutante === "Kappe blind") return `${vorK}${kT}${serie}`.slice(0, URTEIL.zeileMax);
    return `${String(vorK).slice(0, Math.max(URTEIL.pfadMax, URTEIL.zeileMax - kT.length))}${kT}${serie}`.slice(0, URTEIL.zeileMax + kT.length);
}
// (rein, O(n) über die ≤ 9 Zeilen der Tafel) DER NERV URTEIL-RUNDLAUF: jedes K-Stück, das `landeUrteil` schreibt, liest `kAusUrteil` als
// genau dieses Stück zurück (Schwelle 0 Differenzen, Sassaman et al. 2013) — "" still, sonst der Bruch mit Stück, Soll und gelesen
function urteilRundlauf(Z, stuecke, mutante = null) {
    for (let i = 0; i < stuecke.length; i++) {
        const z = Z[i] || [];
        const soll = [kNameNorm(z[0]), String(z[1] || "").trim(), String(z[2]), String(z[3])].join(" | ");
        const k = kAusUrteil(`URTEIL ? · K ${stuecke[i]}`, mutante);
        const ist = k.length === 1 ? k[0].join(" | ") : `${k.length} Stücke`;
        if (ist !== soll) return `NERV URTEIL-RUNDLAUF: das K-Stück „${String(stuecke[i]).slice(0, 90)}“ liest der Schluss als ${ist.slice(0, 90)}, geschrieben ${soll.slice(0, 90)} (Schwelle 0 Differenzen, Sassaman et al. 2013) — der GRÜN-Kopf hielte seine Zeile halb · Täter scripts/lib/schritt.cjs kStuecke`; // prettier-ignore
    }
    return "";
}
let rundMutante = null; // „Reihe blind“: der Leser vor B10c — der Selbsttest muss den Nerv feuern sehen
// (rein, platz1 A62) DIE TAFEL DER K-STÜCKE aus den Zeilen — EIN Schreiber für `schritt K` und `lande`, der Rundlauf über denselben Leser
const kStueckText = (z, x) => `${z[0]} ${z[2]} → ${z[3]} (Soll ${z[1]}${x.imSoll ? ", im Soll" : `, ${x.richtung} ${Math.floor(x.weg * 100)} %`})`; // prettier-ignore
function kTafel(Z, mutante = rundMutante) {
    const r = richtungK(Z);
    const je = Z.map((z, i) => [z, r.je[i]]).filter(([, x]) => x);
    const stuecke = je.map(([z, x]) => kStueckText(z, x));
    return { r, je, stuecke, nerv: urteilRundlauf(je.map(([z]) => z), stuecke, mutante) };
}
// (rein, platz1 A62) DER LESER URTEILT BEIM SCHREIBEN: jede Zeile, die `lande` (kTafel → kStuecke) anders liest, als sie geschrieben steht,
// → der Satz mit Zeile, Zelle und der Schreibweise, die rund läuft (jede Kandidatin geprüft durch denselben Rundlauf), sonst "" — bis hier
// nahm `schritt K` „0,41 0,54 0,21“ an und `lande` verweigerte mit URTEIL-RUNDLAUF (Schwelle 0 Differenzen, Sassaman et al. 2013);
// Mutante „Schreiben blind“ (der Stand bis hier)
const K_SPALTE = ["Größe", "Soll", "vorher", "nachher"];
const K_SCHREIB = [
    (c, j) => (j === 1 ? c.replace(/\s*\([^)]*\)?/g, "").trim() : c), // das Soll ohne Klammer (der Leser schließt sie am ersten „)“)
    (c, j) => (j >= 2 ? c.replace(/(\d)\s+von\s+(?=-?\d)/g, "$1/") : c), // „1 von 1“ → „1/1“
    (c, j) => (j >= 2 ? c.replace(/(\d\S*)\s+(?=-?\d)/g, "$1 / ") : c), // „0,41 0,54 0,21“ → „0,41 / 0,54 / 0,21“
    (c, j) => (j === 0 ? c.replace(/[·→()]/g, "-") : c), // der Name ohne Trenner des Stücks
];
function kZellenRund(Z, mutante = null) {
    if (mutante === "Schreiben blind") return "";
    const t = kTafel(Z, null);
    if (!t.nerv) return "";
    const rund = (z) => !kTafel([z], null).nerv;
    for (const [z0] of t.je) {
        const z = z0.slice(0, 4).map((c) => String(c == null ? "" : c));
        if (rund(z)) continue;
        const k = kAusUrteil(`URTEIL ? · K ${kTafel([z], null).stuecke[0]}`)[0] || [];
        const ist = [kNameNorm(z[0]), z[1].trim(), z[2], z[3]];
        const falsch = ist.map((c, j) => (k[j] !== c ? j : -1)).filter((j) => j >= 0);
        const neu = [...K_SCHREIB.map((f) => z.map(f)), K_SCHREIB.reduce((a, f) => a.map(f), z)].find((n) => n.some((c) => c.length > 0) && rund(n)); // prettier-ignore
        const wo = (falsch.length ? falsch : [0]).map((j) => `${K_SPALTE[j]} „${z[j]}“ liest er als „${k[j] == null ? "—" : k[j]}“`).join(", ");
        const so = neu ? `schreib ${neu.map((c, j) => (c !== z[j] ? `${K_SPALTE[j]} „${c}“` : null)).filter(Boolean).join(", ")} — so liest \`lande\` die Zeile, wie sie steht` : "schreib die Zelle als Zahl mit Einheit, mehrere Werte mit „ / “"; // prettier-ignore
        return `schritt --blatt K: die Zeile „${z[0]}“ liest \`lande\` anders, als sie steht — ${wo}; ${so} (der Leser kStuecke urteilt beim Schreiben, Schwelle 0 Differenzen, Sassaman et al. 2013)`; // prettier-ignore
    }
    return `schritt --blatt K: ${t.nerv}`;
}
let schreibMutante = null;
// (platz3, Schlange A13 zweiter Lauf) DAS VIERTE URTEIL: HALT (Schöpfer 9.12. ≈ 20:0x zu den offenen A-Zeilen: „sind diese punkte endlich
// erledigt, viele sind essenziell das du nicht driftest“ — am 9.12. trugen 30 Köpfe der Schlange ein URTEIL, 13 davon landeten mit offener
// Mappe oder ungemessener Forderung, 2 davon GRÜN: die Zeile schloss, während ihr Blatt fehlte; das Kappen zur STUFE (A18) und die STUFE
// mit ungemessener Forderung (platz6) reichten den Rest weiter, und die Liste wuchs). Ein Lauf, der landen WÜRDE (ganz im Soll oder eine
// Zahl besser, keine schlechter), landet erst, wenn jede Forderung (M) aus I ihre gemessene K-Zeile trägt und kein Blatt der Mappe fehlt
// (`rot`, die roten Zeilen der Mappe, die vor dem Kopf entstehen können) — sonst HALT: `lande` verweigert mit EINER Zeile, was zum Schluss
// der Zeile fehlt; nichts geht ins Erbe (der Pfad ist nicht verworfen, er ist unbelegt). Band: Cooper 1990 (Stage-Gate, Business
// Horizons 33(3): je Tor genau eines von vier Urteilen — Go · Kill · Hold · Recycle; ein Must-meet-Kriterium ist ein Ja/Nein-Knockout vor
// dem Go, ein unbeantwortetes ist kein Go), Shingo 1986 (Poka-Yoke: die Prüfung VOR dem Schritt). Mutanten: „Forderung blind“ (die
// K-Zeile jeder Forderung fällt) · „Blatt blind“ (die Mappe urteilt nicht — der Stand bis hier, als A18 kappte)
// (rein) die EINE Zeile „ZUM SCHLUSS DER ZEILE FEHLT: …“ aus einem Urteil (`landeUrteil`) — "" bei GRÜN; HALT nennt die Lücken mit ihrem
// Griff, STUFE die Zahlen außer Soll (dein Nachher ist das Vorher des nächsten Laufs), VERWORFEN den Grund
function schlussZeile(u) {
    if (!u) return "ZUM SCHLUSS DER ZEILE FEHLT: das Soll-Ist (`schritt K --blatt \"<Größe> | <Soll> | <vorher> | <nachher>\"`)";
    if (u.urteil === "GRÜN") return "";
    const teile = u.urteil === "HALT" ? u.fehlt : u.urteil === "STUFE" ? u.offen || [] : [u.grund];
    return `ZUM SCHLUSS DER ZEILE FEHLT (${u.urteil}): ${teile.join(" · ")}`.slice(0, URTEIL.zeileMax);
}
// der Griff je Lücke einer Zeile der Mappe (`rot` aus scripts/lib/mappe.cjs `mappeSoll`, „fehlt: <Soll>“)
const LUECKE_GRIFF = Object.freeze([
    // (platz9 A45) das Vorher am Ort steht am Tor E, vor dem Bauen; steht der Ort nicht in Reichweite, endet der Lauf nach I mit einem Fund
    [/Vorher-Bild am Ort/, "`blick --serie --datei <mappe>/<name>-vorher.png` am Ort des Werks (Pose und Welt-Uhr legt die Abnahme daneben), dann `schritt E` erneut; das Nachher nimmt Pose und Uhr aus ihm: `blick --wie <vorher>` — steht der Ort nicht in Reichweite: `fund <datei> \"Ort nicht erreichbar: …\"` und Ende nach I"], // prettier-ignore
    [/Forderung ohne K-Zeile/, "miss sie: eine Zeile im K mit gleichem Soll wie in I oder einem Wort der Forderung im Namen (ein ungemessenes Vorher ist „–“)"],
    [/REF:/, "`referenz suche \"<wort>\"` oder `referenz neu …`, dann `schritt I --blatt \"… ; REF | <ordner>/<datei> ; PROFI | <wie> | <wer Jahr>\"`"],
    [/Paar/, "`bild <px py pz lx ly lz>` vor und nach dem `tausch` (die Werkbank nimmt das Paar gleicher Pose und Uhr selbst, kein Blatt)"],
    [/Studio-Bild/, "`studio <name> sieh` (das Bild neben der Referenz) — oder Zeile 2 des Briefs „ohne Studio: <Grund>“"],
    // (platz3, A18) die Serie der Achse des Gegenstands: der Griff je Achse steht EINMAL, in scripts/lib/mappe.cjs ACHSEN (`serieGriff`)
    [/Serie der Achse|Sprung der Uhr|NERV der Serie/, (x) => require("./mappe.cjs").serieGriff(x)],
    [/Werktisch/, "`schritt P --blatt \"Tausch-Ort | … | *<das Studio oder der Werktisch aus Zeile 2 des Briefs>\"`"],
    // (platz1, A99b) Ort, Zahl und Q trägt der Stempel E — der Griff nennt ihn, nie mehr I oder die fünf Zeilen des Briefs
    [/STÜTZE/, "der Stempel `schritt E --blatt \"… ; Q | <Autor Jahr> | <Zahl mit Einheit> ; …\"`"],
    [/^fehlt: (I|P|E) /, "`schritt <B> --blatt \"…\"` nachreichen"],
    [/Ort und Zahl/, `der Stempel \`schritt E "<Satz>" --blatt "${STEMPEL_FORM}"\``],
]);
const SERIE_ZEUGE = /Serie der Achse|Sprung der Uhr|NERV der Serie/;
// (platz3, A33) der Griff folgt dem SOLL der Lücke, nie ihrem IST: das IST (mappe.cjs LUECKE_IST) trägt fremden Text, der ein Wort
// eines anderen Griffs enthalten kann („REF:“, „Paar“) — dann nannte die Lücke den falschen Griff
const lueckeMitGriff = (x) => {
    const soll = String(x).split(require("./mappe.cjs").LUECKE_IST)[0];
    const g = LUECKE_GRIFF.find(([re]) => re.test(soll));
    return g ? `${x} → ${typeof g[1] === "function" ? g[1](x) : g[1]}` : String(x);
};
// (rein, platz7 A29) DIE LÜCKE HÄLT AN DER STATION, AN DER SIE ENTSTEHT (Shingo 1986, Poka-yoke: 112 Vorrichtungen, die Prüfung steht an der
// Station, nie am Ende der Linie; FUND: 3 von 6 Läufen endeten HALT an der Form eines Blatts erst bei `lande`, Ruf 77–100 — werkzeug2 A26 ohne
// Tausch-Ort in P, platz6 C3 „<= 0,1“ ↔ „≤ 0,1 °“, platz5 C56 ohne Studio-Bild nach dem letzten Tausch). Die Station jeder Lücke der Mappe
// (`mappeSoll`, „fehlt: <Soll>“) und des Urteils; was keine nennt, gehört zu A
const TOR_LUECKE = Object.freeze([
    ["I", /^(fehlt: )?(Ort und Zahl|I |STÜTZE|REF|GLIED)/],
    ["P", /^(fehlt: )?(P |Werktisch)/],
    ["E", /^(fehlt: )?E /],
    ["K", /^(fehlt: )?(K |R |Forderung ohne K-Zeile|Soll aus der Referenz|Studio-Bild)/],
]);
const TORE = "IPERKA";
const torDerLuecke = (x) => (TOR_LUECKE.find(([, re]) => re.test(String(x))) || ["A"])[0];
// (rein) die Lücken, die das Tor der Station `b` hält: ihre eigenen und jede einer früheren Station (eine Lücke geht nie über die Linie).
// Mutante „Tor blind“ (der Stand bis hier: die Lücke stand erst in `lande`)
function torLuecken(b, fehlt = [], mutante = null) {
    if (mutante === "Tor blind") return [];
    const n = TORE.indexOf(String(b || "").toUpperCase());
    return n < 0 ? [] : (fehlt || []).filter((x) => TORE.indexOf(torDerLuecke(x)) <= n);
}
// (platz1, A98) DIE FORMEN VON ZU — Bedingung, die Zeile zu schließen, nie Bedingung, besser zu landen (Cooper 1990: Go · Kill · Hold ·
// Recycle, das Tor sagt Go mit Bedingung; Cooper & Edgett 2012, 211 Geschäftseinheiten: die Besten trennen Must-meet am Tor von den
// Lieferungen der nächsten Stufe). FUND 13.12.: 11 von 17 Läufen trugen ein besseres Werk und landeten nicht, gehalten an Vorher-Bild,
// Studio-Bild, Paar oder Soll aus dem MASS. Eine solche Lücke hält nicht mehr: der Lauf landet STUFE, wenn K den Tausch an der stehenden
// Welt misst und A jede fehlende Form beim Namen mit Grund trägt (`OHNE | <Form> | <Grund>`); GRÜN schließt nie ohne sie, keine Sprosse bucht
const ZU_FORM = Object.freeze([
    ["Vorher-Bild", /^(fehlt: )?E Vorher-Bild am Ort/, /vorher/i],
    ["Studio-Bild", /^(fehlt: )?Studio-Bild/, /studio/i],
    ["Welt-Paar", /^(fehlt: )?Paar vorher/, /paar|welt/i],
    ["Soll aus dem MASS", /^(fehlt: )?Soll aus der Referenz/, /mass|referenz|ref\b/i],
]);
// (rein; platz1, A98b) DIE OHNE-ZEILEN ALS FORMEN: [[<Formen>, <Grund>]] → [[<Form von ZU>, <Grund>]], je Form EIN Eintrag mit ihrem
// kanonischen Namen — „Vorher-Bild, Studio-Bild, Referenz-Bild, Welt-Paar“ trägt vier Formen, nie eine Zelle, die bei 40 Zeichen abreißt
const ohneFormen = (zeilen) => {
    const aus = [];
    for (const z of zeilen || []) {
        const grund = String((z && z[1]) || "").trim();
        for (const teil of String((z && z[0]) || "").split(/\s*(?:[,·;/+]|\bund\b)\s*/)) {
            const f = teil.trim() ? ZU_FORM.find(([, , re]) => re.test(teil)) : null;
            const name = f ? f[0] : teil.trim();
            if (name && !aus.some((x) => x[0] === name)) aus.push([name, grund]);
        }
    }
    return aus;
};
let ohneMutante = null; // Selbsttest: „Zelle schneidet“ — das Urteil liest die OHNE-Zeile der Kachel, geschnitten bei zelleMax (der Stand bis A98b)
const zuFormDer = (x) => ZU_FORM.find(([, re]) => re.test(String(x).split(require("./mappe.cjs").LUECKE_IST)[0])) || null;
// (rein) die Formen von ZU, die ein Lauf noch nicht trägt → [{ name, luecke }] — der Text, den das Tor jeder Station vor dem Bau druckt
const zuOffenText = (zu) => (zu || []).map((x) => { const g = lueckeMitGriff(x); return `${(zuFormDer(x) || [x])[0]} → ${g.length > String(x).length ? g.slice(String(x).length + 3) : "Griff im Brief"}`; }).join(" · "); // prettier-ignore
const zuSatz = (u) => (u && (u.zu || []).length ? `FÜR ZU FEHLT NOCH (ohne sie landet der Lauf STUFE, nie GRÜN, keine Sprosse; ohne Bild-Paar hält ein Kopf mit Buch der Welt): ${zuOffenText(u.zu)}` : ""); // prettier-ignore
// (rein) DIE LÜCKEN DES LAUFS — EINE Funktion für das Tor jeder Station (scripts/werkbank.cjs `schritt`) und für `lande` (`landeUrteil`):
// die Forderungen ohne K-Zeile, die Zeugen der Serie (halten nie), die Lücken der Mappe — mit Griff; `leck` sind die, deren Station schon
// ein Blatt trägt (ihr Tor hat sie genannt, der Lauf ging darüber — der Nerv TOR-LECK)
function laufLuecken(s, rot = [], mutante = null, Z = null) {
    const ohneK = forderungOhneK(s, Z, mutante);
    const alle = mutante === "Blatt blind" ? [] : (rot || []).map(String);
    const zeuge = alle.filter((x) => SERIE_ZEUGE.test(x));
    const luecken = alle.filter((x) => !SERIE_ZEUGE.test(x));
    // (platz3, A66) die Forderung trägt ihren Grund und die Schreibweise, die zählt (`forderungUngezaehlt`), nie nur den allgemeinen Griff
    const grund = mutante === "Grund blind" ? [] : forderungUngezaehlt(s, Z, mutante);
    const mitGrund = ohneK.map((x) => { const g = grund.find((y) => y.name === x); return g ? `Forderung ohne K-Zeile: ${x} → ${g.grund}; zählt als „${g.form}“` : lueckeMitGriff(`Forderung ohne K-Zeile: ${x}`); }); // prettier-ignore
    // (platz1, A98) die Formen von ZU halten nie die Landung — sie stehen in `zu`; Mutante „ZU blind“ (der Stand bis hier: sie hielten als Lücke)
    const zu = mutante === "ZU blind" ? [] : luecken.filter((x) => zuFormDer(x));
    const fehlt = [...mitGrund, ...luecken.filter((x) => !zu.includes(x)).map(lueckeMitGriff)];
    const B = (s && s.blaetter) || {};
    const weit = [..."IPERK"].filter((b) => B[b]).pop();
    return { ohneK, zeuge, luecken, fehlt, zu, leck: weit ? torLuecken(weit, fehlt, mutante) : [] };
}
// (rein) DAS URTEIL AUS DER ANTWORT DER TÜR (platz3; `urteilVon` in scripts/werkbank.cjs holt `/akt` und die Mappe): bis hier hieß „die
// Tür antwortet nicht“ und „sie kennt deinen Stand nicht“ null — `lande` landete ohne Urteil (fail-soft). Jetzt HALT beim Namen; nur ein
// vererbter Macher (`vererbtAn`) geht ohne Urteil, seine Runde gehört dem Erben. Mutante „stumm geht“: der Stand bis hier
// `o.rotZuerst` (Koordinator 9.12., Tor 1 A13: „ein Kopf, der einen eigenen gelandeten Bruch vorwärts heilt, landet in Minuten ohne volle
// Mappe — heute dreimal nötig: OMEN-Tür, kriechende Wagen, Schwarzbild“): der Täter aus „Rot zuerst: <Täter>“ (scripts/werkbank.cjs
// `landeRotZuerst`) — der eigene Weg: das Urteil liest nur die K-Tafel (keine Mappe, keine Forderung), die stumme Tür hält ihn nie (er heilt
// vielleicht gerade sie). `o.briefUm` (dasselbe Wort: „das Urteil liest den LAUF, nicht den Namen“ — platz7 bekam 19:39 „K 6 von 7 im Soll“
// eines gestoppten Vorgängers, platz2 erbte K1–K3, FUND bcfaadd4a6): ist der Brief des Platzes jünger als die Aufgabe seines Stands, sind
// die Blätter die eines vorigen Lebens — HALT, `schritt I` beginnt den Lauf frisch (`laufStand` in `schrittFortRoh`). Mutanten „stumm
// geht“ (der Stand bis hier) · „Lauf blind“ (die Tafel des Vorgängers urteilt)
// (platz7, 11.12.; FUND fec75633e1, Koordinator: „lande urteilt mit der K-Tafel einer FREMDEN Zeile“ — dreimal an einem Morgen: S-C56 STUFE
// aus der Tafel des Vorgängers unter 5e759db489, C61 unter a3905ddb63, C3 STUFE unter 53e5142031, obwohl seine Zahl 0,502 → 0,503 schlechter
// wurde) DAS URTEIL LIEST NUR DIE BLÄTTER DIESES LAUFS: ein Blatt zählt, wenn sein `um` (blattZeit) nicht vor dem Beginn des Laufs liegt
// (max(Brief, Aufgabe), wie scripts/lib/mappe.cjs `laufSeit`) — auch für den Rot-Kopf, der bis hier vor der Prüfung des Laufs abbog. Ohne
// eigenes K verweigert `lande` beim Namen. Band: Gray & Cheriton 1989 (Leases: nach dem Ende des Halters trägt sein Stand kein Recht),
// Soll fremde Tafeln im Urteil 0. (rein) → Blätter des Laufs; Mutante „Lauf blind“ (der Stand bis hier: alle Blätter des Namens)
function blaetterDesLaufs(B, seit, mutante = null) {
    if (mutante === "Lauf blind") return B || {};
    return Object.fromEntries(Object.entries(B || {}).filter(([, b]) => b && (Number(b.um) || 0) >= seit));
}
// DER LAUF BEGINNT MIT SEINEM BRIEF AN DER TÜR (werkzeug1, A73; 12.12.: 3 von 3 Toren meldeten nach einem neuen Brief den Buchstaben des
// Laufs davor, die Mappe trug seine Tafeln, die Wache stieß „ohne Lebenszeichen“ in seinem K): ist der Brief jünger als die Aufgabe des
// Eintrags, steht der Macher in „?“ — Buchstabe, Zeile, Verlauf, Blätter, Vorversuch und K-Runden des Laufs davor liegen in `vorig` (EINE
// Ebene, nicht gelöscht). EIN Gesetz für jeden Leser: das Bild der Tür (`schrittBild` → Mappe, Tor, Wache, Urteil) und ihr
// Fortschreiben (`schrittFortRoh`). Gray & Cheriton 1989 (Leases: ein Recht gilt in seiner Frist, danach fragt der Halter neu — kein
// Leser bedient den Wert der abgelaufenen), Soll Stände aus dem Lauf davor 0. (rein) Eintrag, Brief-Zeit → Eintrag des Laufs
let laufMutante = null; // Selbsttest: „Lauf erbt“ — der Stand reist über den Brief (der Nerv `laufErbt` feuert)
function laufStand(e, briefUm) {
    const bu = Number(briefUm) || 0;
    if (!e || laufMutante === "Lauf erbt" || !(bu > (Number(e.aufgabe) || 0))) return e;
    const { versuch, kRunden, zugSeitK, ...rest } = e; // eslint-disable-line no-unused-vars
    const vorig = { buchstabe: e.buchstabe, zeile: e.zeile || "", aufgabe: e.aufgabe, verlauf: e.verlauf || "", blaetter: e.blaetter || {}, ...(versuch ? { versuch } : {}), ...(kRunden ? { kRunden } : {}), bis: bu }; // prettier-ignore
    return { ...rest, buchstabe: "?", zeile: "", seit: Math.max(bu, Number(e.seit) || 0), aufgabe: bu, versuche: 0, verlauf: "", blaetter: {}, stufen: {}, vorig }; // prettier-ignore
}
// DER NERV DES LAUFS (rein, O(Blätter ≤ 6), still bis zum Bruch): trägt das Bild eines Machers ein Blatt, einen Vorversuch oder eine
// K-Runde, die vor seinem Brief entstanden, erbt der Stand den Lauf davor — Ort, Wert, Schwelle (der Brief), Täter `laufStand`
function laufErbt(autor, s, briefUm) {
    const bu = Number(briefUm) || 0;
    if (!s || !bu) return "";
    const alt = Object.entries(s.blaetter || {}).filter(([, b]) => b && (Number(b.um) || 0) < bu).map(([b]) => b); // prettier-ignore
    if (s.versuch && (Number(s.versuch.um) || 0) < bu) alt.push("Vorversuch");
    if (!alt.length && !((Number(s.aufgabeUm != null ? s.aufgabeUm : s.aufgabe) || 0) < bu && s.buchstabe !== "?")) return ""; // prettier-ignore
    return `NERV laufErbt: ${autor} trägt nach seinem Brief (${new Date(bu).toISOString().slice(11, 16)}) ${alt.length ? alt.join(" · ") : `„${s.buchstabe}“`} des Laufs davor (Schwelle 0, Gray & Cheriton 1989) — Täter scripts/lib/schritt.cjs laufStand`; // prettier-ignore
}
// (rein, platz7, FUND fec75633e1) DER TEXT, AUS DEM `lande` „Rot zuerst“ LIEST, IST NUR DER DES EIGENEN KOPFS: mit `-m`/`-F` entsteht der Kopf
// neu, sein Text ist Betreff oder Datei; ohne sie trägt ihn der gebaute Kopf, nur solange er nicht schon auf der Linie steht. Bis hier las
// `lande` immer auch `git log -1` — der gelandete Rot-Kopf des vorigen Lebens im selben Baum (5e759db489) machte 53e5142031 (C3) zum
// Rot-Kopf und schickte ihn am Lauf vorbei. Mutante „Kopf erbt“ (der Stand bis hier)
function rotText({ m = "", f = "", kopf = "", kopfGelandet = true }, mutante = null) {
    if (mutante === "Kopf erbt") return `${m}\n${kopf}`;
    return m || f ? String(m || f) : kopfGelandet ? "" : String(kopf);
}
// (rein, platz3 A62) trägt der Kopf kein Buch der Welt? — ja nur bei mindestens einer Datei und jeder davon „nie Welt“ (kette.cjs)
// (platz5 A102) EINE DATEI UNTER worlds/ IST WELT NUR MIT LESER: die Welt lädt einen Bauer nur, wenn ein Buch des Baums ihn nennt
// (`weltLiest`, A120; HTML Standard, module map) — `buecher` = { pfad: text } der Bücher von Linie und Kopf (mappe.cjs `kopfDateien`
// hängt sie an), ohne sie zählt worlds/ als Welt wie bisher. Landeversuche am Tausch-Tor mit Studio-Datei ohne Leser 3 → 0.
// Mutante „worlds immer Welt“: der Stand bis hier
function kopfOhneWelt(dateien, buecher = dateien && dateien.buecher, mutante = null) {
    const nie = require("./kette.cjs").NIE_WELT;
    const leser = buecher && mutante !== "worlds immer Welt" ? (require("./werkbank-zug-glied-selbsttest.cjs"), require("./werkbank-namen.cjs").weltLiest) : null; // prettier-ignore
    return Array.isArray(dateien) && dateien.length > 0 && dateien.every((f) => nie.test(String(f)) || (leser != null && /^worlds\//.test(String(f)) && !leser(String(f), buecher))); // prettier-ignore
}
// (rein, platz3 A62) DER BRIEF AM KOPF: trägt der Kopf kein Buch der Welt, steht seine Zeile „ohne Welt“ (das Feld, aus dem die Tür die Karte
// der Werkbank rechnet, `karteBilder` 0) — ein Brief mit eigenem „ohne Welt“ bleibt, wie er ist
function briefAmKopf(br, dateien) {
    return br && !br.ohneWelt && kopfOhneWelt(dateien) ? { ...br, ohneWelt: "der Kopf trägt kein Buch der Welt (kette.cjs NIE_WELT)" } : br;
}
// (platz5 A134) DER LAUF BEGINNT MIT SEINEM BRIEF, NIE MIT `schritt I` (platz-kreis 14.12.: kein Blatt ist Pflicht): kennt die Tür, die
// antwortet, keinen Stand des Machers — er zog den Brief und baute ohne `schritt`, `tausch` oder `sieh` (der Werktisch einer Zeile der
// Werkbank ist node) —, ist sein Stand der frische Lauf seit dem Brief: Buchstabe „?“, keine Blätter; Bild und Zahl urteilen wie in jedem
// Lauf (`mappeUrteil` liest dann Paar, Motiv und Serie an ihm). Bis hier HALT „kennt keinen Stand — `schritt I --blatt …`“: ein Ruf
// Verfahren, den das Blatt nicht mehr kennt. Ohne Brief und an der stummen Tür bleibt HALT. Band: Shingo 1986 (Poka-Yoke: die Vorrichtung
// misst selbst, 0 Handgriffe am Prüfling). (rein) Antwort der Tür, Autor, Brief-Zeit → Antwort mit Stand; Mutante „Stand verlangt“
function standAusBrief(akt, autor, briefUm, mutante = null) {
    const bu = Number(briefUm) || 0;
    if (!akt || akt.fehlerTuer || !akt.schritte || akt.schritte[autor] || !bu || mutante === "Stand verlangt") return akt;
    return { ...akt, schritte: { ...akt.schritte, [autor]: { buchstabe: "?", zeile: "", aufgabe: bu, seit: bu, blaetter: {}, ausBrief: true } } }; // prettier-ignore
}
function urteilDerTuer(akt, autor, tuer, rot = [], mutante = null, o = {}) {
    const halt = (luecke, mehr = [], zu = []) => ({ urteil: "HALT", ohneK: [], ganz: false, fehlt: [luecke, ...mehr], zu, offen: [], grund: luecke, zeile: null }); // prettier-ignore
    const rz = o && o.rotZuerst ? String(o.rotZuerst).slice(0, 120) : "";
    if (!akt || akt.fehlerTuer || !akt.schritte) return mutante === "stumm geht" || rz ? null : halt(`die Tür :${tuer} antwortet nicht (${(akt && akt.fehlerTuer) || "ohne Stände"}) — ohne deinen Stand kein Urteil; erneut, sobald sie steht`); // prettier-ignore
    const s0 = akt.schritte[autor];
    if (!s0) return mutante === "stumm geht" || rz ? null : halt(`die Tür :${tuer} kennt keinen Stand von ${autor} — \`schritt I --blatt …\` aus diesem Baum (oder die Heim-Tür in \`git config werkbank.welt\`)`); // prettier-ignore
    if (s0.vererbtAn) return null;
    const bu = Number(o && o.briefUm) || 0;
    const auf = Number(s0.aufgabe != null ? s0.aufgabe : s0.aufgabeUm) || 0; // die Tür trägt `aufgabe`, ihr Bild (`/akt`, `schrittBild`) `aufgabeUm`
    const seit = Math.max(bu, auf);
    const s = { ...s0, blaetter: blaetterDesLaufs(s0.blaetter, seit, mutante), ...(o && Array.isArray(o.kopfDateien) ? { kopfDateien: o.kopfDateien } : {}) }; // prettier-ignore
    const hh = (ms) => new Date(ms).toTimeString().slice(0, 5);
    const kAlt = (s0.blaetter && s0.blaetter.K) || (s0.vorig && s0.vorig.K); // (A73) das Bild der Tür trägt das K des Laufs davor in `vorig`
    // (platz1 A134) ohne K dieses Laufs urteilt die Zahl des Betreffs (`betreffTafel`) — HALT nur, wenn auch er keine nennt; Mutante „Betreff
    // blind“ (der Stand bis hier: ohne Blatt K hielt jede Landung)
    if (!s.blaetter.K) {
        const bz = mutante === "Betreff blind" ? [] : betreffTafel(o && o.betreff, (o && o.sollZeile) || []);
        // (platz5 A134) kein Blatt ist Pflicht: der Grund nennt nur die EINE Zahl und die Größen der Zeile, nie ein fehlendes Blatt K
        const groessen = ((o && o.sollZeile) || []).filter((p) => p && p.name).map((p) => `„${p.name} <vorher> -> <nachher>“`).slice(0, 3).join(" oder "); // prettier-ignore
        if (!bz.length) return halt(`dein Betreff nennt keine Zahl ${groessen || "„<Größe> <vorher> -> <nachher>“"} — die EINE Zahl im Betreff ist das Urteil (kein Blatt K)${kAlt ? `; deine Tafel ist die des Laufs vor deinem Brief (K ${hh(Number(kAlt.um) || 0)}, Lauf seit ${hh(seit)}: Brief ${hh(bu)}, Aufgabe ${hh(auf)})` : ""} — nenne sie, dann lande`, laufLuecken(s, rot, mutante).fehlt, laufLuecken(s, rot, mutante).zu); // prettier-ignore
        s.blaetter = { ...s.blaetter, K: { art: "sollist", zeilen: bz, um: seit, ausBetreff: true } };
    }
    // (platz7 A134) was die Griffe selbst zählten, ist K: die Zeilen des Journals (`journalNach`) zu den Posten der Zeile, die keine K-Zeile trägt
    const jk = mutante === "Journal blind" ? [] : journalInK(s.blaetter.K.zeilen, o && o.journalK, (o && o.sollZeile) || [], autor, mutante);
    if (jk.length) s.blaetter = { ...s.blaetter, K: { ...s.blaetter.K, zeilen: [...s.blaetter.K.zeilen, ...jk], ausJournal: jk.length } };
    if (rz) {
        const u0 = landeUrteil(s, autor, pfadAus(s.blaetter), [], "Forderung blind", (o && o.sollZeile) || []);
        // (platz8, A24a) EIN ROT-ZUERST-KOPF SCHLIESST NIE DIE ZEILE, DIE ER TRÄGT: er heilt einen Bruch, das Soll der Zeile mass er nicht —
        // GRÜN wird STUFE (Mutante „Rot schließt“: der Stand bis hier)
        const u = u0 && u0.urteil === "GRÜN" && mutante !== "Rot schließt" ? { ...u0, urteil: "STUFE", zeile: String(u0.zeile).replace(/^(URTEIL \S+: )GRÜN/, "$1STUFE") } : u0; // prettier-ignore
        return u && u.zeile ? { ...u, zeile: `${u.zeile} · ROT ZUERST: ${rz} (das Urteil liest nur das Soll-Ist, die Zeile bleibt offen)`.slice(0, URTEIL.zeileMax) } : u; // prettier-ignore
    }
    // (platz5, A21a) eine Zeile ohne Gegenstand draußen (der Werktisch ist die Werkbank, das Pflichtenheft nennt kein Ding der Wirklichkeit)
    // trägt kein Motiv der Welt — ihr GRÜN hielt bis hier nur das fehlende Weltbild (platz9 f7bbd7807d: 8 von 8 im Soll, STUFE)
    const motiv = o && o.motiv && mutante !== "Werkbank ohne Welt" && !require("./mappe.cjs").gegenstandDraussen(s).ja ? "" : o && o.motiv;
    // (werkzeug2 A45b) das Welt-Paar einer Zeile mit Blindpaar gegen ein Foto trägt seinen Gegenstand als Zahl (mappe.cjs `weltPaarGegenstand`):
    // fehlt sie oder ist sie 0, schließt GRÜN nicht — der Grund nennt Ort und Pose (Mutante „Welt-Paar blind“: der Stand bis hier)
    const wp = o && o.weltPaar && mutante !== "Welt-Paar blind" ? String(o.weltPaar) : "";
    const u = motivStufe(landeUrteil(s, autor, pfadAus(s.blaetter), rot, mutante, (o && o.sollZeile) || []), [wp, motiv].filter(Boolean).join(" · "), mutante); // prettier-ignore
    return u && u.zeile && !wp && o && o.weltPaarZeile ? { ...u, zeile: `${u.zeile} · ${o.weltPaarZeile}`.slice(0, URTEIL.zeileMax) } : u; // prettier-ignore
}
// (platz6, A21a; Fund 5: die Mappe C8 schloss GRÜN aus Studio-Zahlen, ihr Weltbild zeigte Schnee auf der Lava) GRÜN SCHLIESST NUR, WAS DAS
// BILD DER WELT ZEIGT: `motiv` ist der Grund aus `motivDerWelt` (scripts/lib/mappe.cjs) — leer, wenn das Nachher der Karte A eine Abnahme
// der Welt ist (Serie STEHT, Paar mit dem Vorher); sonst wird GRÜN STUFE beim Namen. Quelle: Zhang 2018 (BAPPS) — Menschen urteilen am
// Bildpaar zu 73,9 % gleich, L2 und SSIM daneben nur zu 63,2 / 63,1 %: die Zahl neben dem Bild ersetzt das Bild nie. Mutante „Motiv
// schließt“ (der Stand bis hier: GRÜN trotz Grund — der Nerv URTEIL-LÜCKE feuert)
function motivStufe(u, motiv, mutante = null) {
    const m = String(motiv || "").slice(0, 200);
    if (!u || u.urteil !== "GRÜN" || !m) return u;
    if (mutante === "Motiv schließt") return { ...u, motiv: m };
    const zeile = `${String(u.zeile).replace(/^(URTEIL \S+: )GRÜN/, "$1STUFE")} · MOTIV ohne Bild der Welt (GRÜN schließt nur, was das Bild zeigt): ${m}`; // prettier-ignore
    return { ...u, urteil: "STUFE", motiv: m, offen: [...(u.offen || []), `Motiv: ${m}`], zeile: zeile.slice(0, URTEIL.zeileMax) };
}
// (rein, O(1)) DER NERV DER ZELLE — URTEIL-LÜCKE: ein Urteil, das landet (GRÜN · STUFE), trägt nie eine Lücke (Schwelle 0, Cooper 1990: ein
// Must-meet ist ein Knockout vor dem Go); `lande` fragt ihn auf dem Urteil, das es ohnehin rechnet → "" (still) oder der Bruch beim Namen
function urteilHaelt(u) {
    // (platz7 A29) TOR-LECK: `lande` hält nie an einer Lücke, deren Station schon ein Blatt trägt — ihr Tor hat sie genannt (Schwelle 0,
    // Shingo 1986: die Prüfung an der Station); feuert er, ging der Lauf über die Absage seines Tors oder das Tor ist blind
    const leck = (u && u.urteil === "HALT" && u.leck) || [];
    if (leck.length) return `NERV TOR-LECK: lande hält an ${leck.length} Lücke${leck.length === 1 ? "" : "n"}, die das Tor ihrer Station nennt (Schwelle 0, Shingo 1986) — ${leck.slice(0, 2).map((x) => `${torDerLuecke(x)}: ${String(x).slice(0, 80)}`).join(" · ")} · Täter scripts/werkbank.cjs schritt (Tor) oder der Lauf ging über seine Absage`; // prettier-ignore
    if (!u || (u.urteil !== "GRÜN" && u.urteil !== "STUFE")) return "";
    if (u.nervRund) return u.nervRund; // (werkzeug2 B10c) der Schluss liest die geschriebene Tafel nicht zurück
    // (platz8, A24a) ein GRÜN schließt die Zeile — es trägt nie einen ungemessenen Posten ihres Solls (Schwelle 0)
    // (platz6, A21a) ein GRÜN trägt nie einen Grund gegen das Motiv: das Nachher der Karte A ist ein Bild der Welt (Schwelle 0, Zhang 2018)
    if (u.urteil === "GRÜN" && u.motiv) return `NERV URTEIL-LÜCKE: GRÜN ohne Bild der Welt (Schwelle 0) — ${u.motiv} · Täter scripts/lib/schritt.cjs motivStufe`; // prettier-ignore
    // (platz1, A98) ein GRÜN trägt jede Form von ZU (Welt-Paar, Studio-Bild, Vorher-Bild, Soll aus dem MASS) — Schwelle 0, Cooper 1990
    if (u.urteil === "GRÜN" && (u.zuOffen || []).length) return `NERV URTEIL-LÜCKE: GRÜN ohne Form von ZU (Schwelle 0, Cooper 1990) — ${u.zuOffen.slice(0, 3).join(" · ")} · Täter scripts/lib/schritt.cjs landeUrteil`; // prettier-ignore
    if (u.urteil === "GRÜN" && (u.ohneSoll || []).length) return `NERV URTEIL-LÜCKE: GRÜN mit ${u.ohneSoll.length} ungemessenem Posten des Solls der Zeile (Schwelle 0) — ${u.ohneSoll.slice(0, 3).join(" · ")} · Täter scripts/lib/schritt.cjs landeUrteil`; // prettier-ignore
    // (platz5 A134, KOPF 5) eine STUFE trägt ihre Lücken offen im Rumpf — nur ein GRÜN trägt nie eine
    const n = u.urteil === "GRÜN" ? (u.fehlt || []).length + (u.ohneK || []).length : 0;
    return n ? `NERV URTEIL-LÜCKE: ${u.urteil} mit ${n} Lücke${n === 1 ? "" : "n"} (Schwelle 0) — ${[...(u.fehlt || []), ...(u.ohneK || [])].slice(0, 3).join(" · ")} · Täter scripts/lib/schritt.cjs landeUrteil` : ""; // prettier-ignore
}
// (rein, platz1 A98) EINE SPROSSE BUCHT NIE AUF EINER STUFE (Cooper 1990: Go mit Bedingung ist kein Launch) → "" (bucht) oder der Grund
// beim Namen — `lande` schreibt ihn statt der Zeile BUCHUNG in den Rumpf und schreibt keine Akte. Mutante „STUFE bucht“ (der Stand bis hier)
function stufeBuchtNicht(u, mutante = null) {
    if (!u || u.urteil !== "STUFE" || mutante === "STUFE bucht") return "";
    const zu = (u.zuOffen || []).map((x) => String(x).split(":")[0]);
    return `BUCHUNG keine — STUFE bucht nie (A98, Cooper 1990)${zu.length ? `: für ZU fehlt ${zu.join(", ")}` : ""}`;
}
// (platz5, A35 dritter Lauf) DAS SOLL DER K-ZEILE IST DAS SOLL IHRER FORDERUNG (ecd866a658 blieb STUFE „4 von 5“: das I trug „≤ 2 s“,
// die K-Zeile „2“ — ohne Vergleich heißt „= 2“, und 0,7 s stand außer Soll, eine Schranke als Ziel gelesen). Eine K-Zeile mit blankem Soll
// (kein ≤ ≥ < > =) erbt Vergleich und Soll der Forderung (M) ihres I mit denselben Worten und derselben Zahl; ein geschriebener Vergleich
// bleibt. Band: Pahl & Beitz 2007 (Anforderungsliste: Forderung mit Kennwert UND Vergleich, sie ist der Vertrag jeder Prüfung) · Cooper
// 1990 (Must-meet = Knockout am Tor). (rein) → die Zeilen; Mutante „K-Soll eigen“ (der Stand bis hier: die blanke Abschrift urteilt)
let kSollMutante = null;
let urteilMutante = null; // (werkzeug2 A45) „ohne Urteil landet“: eine Größe ohne Zahl zählt nicht gegen GRÜN — der Selbsttest muss sie sehen
// (platz1 A133) DAS SOLL DER ZEILE ERBT MIT: neben den Forderungen (M) des I stehen die Posten der Zeile der Schlange (`landeSoll`,
// {name, soll}) — am 13.12. machte „ohne Vergleich: gleich“ dreimal aus erfülltem Soll eine STUFE (A116 „620“ statt „≤ 620“, „10“ statt
// „≤ 10“), weil das I die Schranke nicht abschrieb; die Zeile trug sie. Mutante „Zeile blind“ (der Stand bis hier: nur das I)
const kForderungen = (I, posten = []) => [...(I && Array.isArray(I.zeilen) ? I.zeilen : []).filter((z) => Array.isArray(z) && z[0] === "M").map((z) => [z[1], z[2]]), ...(kSollMutante === "Zeile blind" ? [] : (posten || []).filter((p) => p && p.name && p.soll).map((p) => [p.name, p.soll]))].map(([n, s]) => ({ w: kWorte(n), soll: String(s || ""), t: sollTeile(s) })).filter((f) => /[≤≥<>]/.test(f.t.v) && Number.isFinite(f.t.a)); // prettier-ignore
function kSollQuelle(z, M) {
    if (!Array.isArray(z) || /[≤≥<>=]/.test(zeichenHeil(z[1]))) return null;
    const a = sollTeile(z[1]).a;
    const w = kWorte(z[0]);
    if (!Number.isFinite(a) || !w.length) return null;
    return M.find((f) => f.t.a === a && f.w.filter((y) => w.some((x) => x.startsWith(y) || y.startsWith(x))).length >= Math.min(2, f.w.length)) || null; // prettier-ignore
}
function kSollErben(zeilen, I, mutante = null, posten = []) {
    const M = mutante === "K-Soll eigen" ? [] : kForderungen(I, posten);
    return M.length ? zeilen.map((z) => { const f = kSollQuelle(z, M); return f ? [z[0], f.soll, z[2], z[3]] : z; }) : zeilen; // prettier-ignore
}
// (platz1 A134) DIE ZAHL DES BETREFFS IST DAS SOLL-IST: der Betreff jedes Kopfs trägt „<Größe> <vorher> -> <nachher>“ (der Haken des Schubs
// verlangt ihn) — bis hier urteilte `lande` nur aus dem Blatt K, und 3 von 4 Landungen fielen an einem fehlenden Blatt. Je Stück (getrennt an
// „, “ und „ · “; ein Dezimalkomma trägt kein Leerzeichen) die Größe (nach dem letzten „:“), vorher, nachher und Einheit; das Soll erbt die
// Zeile der Schlange (`landeSoll`, Wort-Deckung wie `kSollQuelle`), ein Stück ohne Posten trägt die Richtung, die es nennt (Pahl & Beitz
// 2007: Kennwert UND Vergleich). (rein) Betreff, Posten → K-Zeilen [Größe, Soll, vorher, nachher]
function betreffTafel(betreff, posten = []) {
    const P = (posten || []).filter((p) => p && p.name && p.soll).map((p) => ({ w: kWorte(p.name), soll: String(p.soll) }));
    const zahl = (x) => Number(String(x).replace(",", "."));
    const aus = [];
    for (const teil of String(betreff || "").split("\n")[0].split(/,\s+|\s+·\s+/)) {
        const m = /^(.*?)\s(-?\d+(?:[.,]\d+)?)\s*(?:->|→)\s*(-?\d+(?:[.,]\d+)?)\s*([a-zA-Zµ%°]{0,3})\b/.exec(teil.trim());
        const name = m ? m[1].split(":").pop().trim() : "";
        if (!name) continue;
        const w = kWorte(name);
        const p = P.find((f) => f.w.filter((y) => w.some((x) => x.startsWith(y) || y.startsWith(x))).length >= Math.min(2, f.w.length || 1)); // prettier-ignore
        const e = m[4] ? ` ${m[4]}` : "";
        const soll = p ? p.soll : `${zahl(m[3]) <= zahl(m[2]) ? "≤" : "≥"} ${m[3]}${e}`;
        aus.push([name.slice(0, 120), soll, `${m[2]}${e}`, `${m[3]}${e}`]);
    }
    return aus;
}
// (platz7 A134) WAS DIE GRIFFE SELBST ZÄHLTEN, IST DIE K-ZEILE: das Journal jedes Laufs zählt die Größen der Zeile (haushalt.cjs
// `journalNach`: „<Größe> <Läufe> | <Soll> | vorher | nachher“) — bis hier musste der Macher sie mit der Hand in ein Blatt K oder den
// Betreff schreiben, und 5 von 5 Posten von A134 standen in jeder Landung „ohne K-Zeile“ (3ab8e0326a). Je Posten ohne K-Zeile die
// Journal-Zeile mit seinen tragenden Wörtern (Wort-Deckung wie `betreffTafel`), Soll aus der Zeile; ein ungemessenes Nachher („–“)
// bleibt offen. Band: Shingo 1986 (Poka-yoke: die Vorrichtung misst selbst, 0 Handgriffe am Prüfling). (rein) K-Zeilen, Journal-Zeilen,
// Posten → neue K-Zeilen [Größe, Soll, vorher, nachher]
// (platz7 A134, Fund 4f6817dac9) EINHEIT UND LAUF: zwei gedeckte Wörter reichten — ein Sekunden-Posten von A16b („≤ 9,2 s“) bekam die
// Ruf-Zählung fremder Läufe („Rufe platz5 … platz2 139 → 329“) als Ist und fiel VERWORFEN. Eine Journal-Zeile wird K-Zeile nur, wenn die
// Einheit ihres Solls die des Postens ist UND sie den landenden Lauf nennt; trägt sie seinen eigenen Wert (`<autor>(…):<n>`), ist er das
// Nachher. Sonst bleibt der Posten ungemessen beim Namen. Band: Pahl & Beitz 2007 (eine Anforderung gilt nur mit Größe UND Einheit) ·
// Mutante „Sekunden-Soll nimmt Ruf-Zähler“ (der Stand bis hier)
const kEinheit = (soll, name = "") => (/\d\s*([A-Za-zµ%]+)\s*$/.exec(String(soll || "")) || /(?:^|\s)(%|ms|s|k|MB|KB)(?=\s|$)/.exec(String(name || "")) || [0, ""])[1]; // prettier-ignore
const kLaufWert = (name, autor) => {
    const a = String(autor || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (!a) return null;
    const m = new RegExp(`(?:^|\\s)${a}(?:\\([^)]*\\))?:(-?[\\d.,]+)`).exec(name);
    return m ? m[1] : new RegExp(`(?:^|\\s)${a}(?=[\\s(:]|$)`).test(name) ? "" : null;
};
function journalInK(zeilen, journal, posten = [], autor = "", mutante = null) {
    const J = (Array.isArray(journal) ? journal : []).map((z) => String(z).split(" | ").map((x) => x.trim())).filter((z) => z.length === 4 && z[3] !== "–"); // prettier-ignore
    if (!J.length) return [];
    const deckt = (a, b) => { const w = kWorte(a), v = kWorte(b); return w.length > 0 && w.filter((y) => v.some((x) => x.startsWith(y) || y.startsWith(x))).length >= Math.min(2, w.length); }; // prettier-ignore
    const blind = mutante === "Sekunden-Soll nimmt Ruf-Zähler";
    const aus = [];
    for (const p of (posten || []).filter((x) => x && x.name && x.soll)) {
        if ((zeilen || []).some((z) => Array.isArray(z) && deckt(p.name, z[0]))) continue;
        const j = J.find((z) => deckt(p.name, z[0]) && (blind || (kEinheit(p.soll) === kEinheit(z[1], z[0]) && kLaufWert(z[0], autor) != null)));
        if (!j) continue;
        const eigen = blind ? "" : kLaufWert(j[0], autor);
        aus.push([j[0].slice(0, 120), String(p.soll), j[2], eigen || j[3]]);
    }
    return aus;
}
// (rein, O(1) je Zeile) DER NERV K-SOLL: keine gespeicherte K-Zeile trägt ein blankes Soll, wo ihre Forderung eine Schranke nennt (Schwelle 0,
// Pahl & Beitz 2007) — "" still, sonst der Bruch mit Zeile, Soll vorher → Forderung und Täter
function kSollHaelt(Z, I, posten = []) {
    const M = kForderungen(I, posten);
    const z = M.length ? (Z || []).find((x) => kSollQuelle(x, M)) : null;
    return z ? `NERV K-SOLL: „${z[0]}“ urteilt am blanken Soll ${z[1]}, ihre Forderung sagt ${kSollQuelle(z, M).soll} (Schwelle 0, Pahl & Beitz 2007) · Täter scripts/lib/schritt.cjs blattNorm K (kSollErben)` : ""; // prettier-ignore
}
function landeUrteil(s, autor = "", pfad = "", rot = [], mutante = null, sollZeile = []) {
    const K = s && s.blaetter && s.blaetter.K;
    if (!K || !Array.isArray(K.zeilen)) return null;
    const nervK = kSollHaelt(K.zeilen, s.blaetter.I, sollZeile);
    const Z = kSollErben(K.zeilen.filter(Array.isArray), s.blaetter.I, kSollMutante, sollZeile);
    const { r, je, stuecke, nerv: nervRund } = kTafel(Z, rundMutante);
    const tafel = stuecke.join(" · ");
    const besser = je.filter(([, x]) => x.richtung === "besser").length;
    const P = String(pfad || "ohne Pfad").replace(/\s+/g, " ");
    // (platz7 A29) die Lücken rechnet EINE Funktion — dieselbe, mit der das Tor jeder Station hält; auch ein VERWORFEN trägt sie (das Tor
    // nennt sie, der nächste Lauf erbt sie nicht stumm)
    const L = laufLuecken(s, rot, mutante, Z);
    // (platz3, A66) das Ungezählte mit Grund und Schreibweise — in JEDEM Urteil, `schritt K` und `lande` drucken dieselbe Liste
    const ungezaehlt = kUngezaehlt(s, Z, sollZeile, mutante, autor);
    const nein = (grund) => ({ urteil: "VERWORFEN", grund, ungezaehlt, fehlt: L.fehlt, verworfen: `verworfen: ${P} weil ${grund}`.slice(0, URTEIL.zeileMax), zeile: null }); // prettier-ignore
    if (!r.gezaehlt) return nein("keine Zeile des Soll-Ist trägt Soll und nachher als Zahl (ein ungemessenes Vorher ist „–“, nie 0)");
    if (r.schlechter.length && mutante !== "schlechter landet") return nein(`${r.schlechter.length === 1 ? "eine Zeile ist" : `${r.schlechter.length} Zeilen sind`} schlechter als vorher: ${r.schlechter.join(" · ")}`); // prettier-ignore
    const { ohneK, zeuge, fehlt, leck, zu } = L;
    // (werkzeug2 A45) EINE GRÖSSE OHNE URTEIL IST NICHT IM SOLL (champion.md: GRÜN heißt jede Zeile im Soll): bis hier zählte das Urteil nur
    // Zeilen mit Zahl — „b | ≤ 1 | 2 | ?“ stand in `lande` GRÜN und in der Mappe ROT, zwei Rechner, zwei Urteile (Juergens et al. 2009: jede
    // zweite unbeabsichtigte Inkonsistenz zwischen Klonen ist ein Fehler). Mappe und `lande` lesen jetzt dieses `ganz` (`mappeUrteil`);
    // Mutante „ohne Urteil landet“ (der Stand bis hier)
    // (platz2 A88) DAS OFFENE WORT IST EIN HOLD (Cooper 1990): `<wort> | <Soll> | offen | <Grund>` steht nie im Soll — GRÜN wird STUFE, die
    // Zeile URTEIL trägt es mit Grund in den Rumpf und ins Erbe der Zeile; sein Grund ist kein Nachher (bis hier las `sollErfuellt` die Zahl
    // im Grund und ließ „≤ 85 % | offen | 3 Juroren“ als erfüllt GRÜN durch). Mutante „offen schließt zu“
    const offenW = urteilMutante === "offen schließt zu" ? [] : Z.filter((z) => kOffen(z)).map((z) => `${z[0]}: ${kOffen(z).grund || "ohne Grund"}`.slice(0, 220)); // prettier-ignore
    const ohneUrteil = urteilMutante === "ohne Urteil landet" ? [] : Z.filter((z, i) => !r.je[i] && !OHNE_SPROSSE.test(String(z[0] || "").trim()) && !kOffen(z) && sollErfuellt(z[1], z[3]) !== true).map((z) => `${z[0]} ohne Urteil (Soll ${z[1]}, nachher ${z[3] || "–"})`); // prettier-ignore
    r.offen.push(...ohneUrteil, ...offenW.map((x) => `OFFEN ${x}`));
    const ganz = r.imSoll === r.gezaehlt && !ohneUrteil.length && !offenW.length;
    if (!ganz && !besser && mutante !== "gleich landet") return nein(`keine Zahl besser: ${r.offen.join(" · ")}`);
    // (platz3) HALT: der Lauf würde landen, aber eine Forderung ist ungemessen oder ein Blatt der Mappe fehlt — die Lücken mit ihrem Griff
    // (platz3, A18; Koordinator an Tor 1: „baue kein weiteres Tor, das ein Blatt verlangt — Konsum heißt, die Referenz ÄNDERT das Werk“) die
    // Zeilen der Serie (scripts/lib/mappe.cjs `serieZeilen`) sind ZEUGEN, keine Richter: sie stehen rot in der Mappe und mit ihrem Griff im
    // Urteil, halten aber nie die Landung
    const grundK = `${r.imSoll} von ${r.gezaehlt} im Soll, ${besser} besser, keine schlechter`;
    // (platz5 A134, KOPF 5; Koordinator 14.12.: „lande nennt in EINEM Ruf ALLES, was fehlt … nie ein Rot je Ruf“ — platz8 hielt mit einem
    // echten Werk an einer zweiten K-Zeile, mein Weg vom letzten Edit bis zur Landung zählte 8 Rufe) EINE ZAHL BESSER LANDET: jede Lücke steht
    // als OFFEN im Rumpf und hält die Zeile offen (STUFE, bucht nie), keine hält die Landung. Band: Shingo 1986 (Poka-yoke: die Vorrichtung
    // meldet alles in einem Durchlauf), Soll Rufe vom letzten Edit bis zur Landung ≤ 3. Mutante „Lücke hält“ (der Stand bis hier: HALT je Lücke)
    if (fehlt.length && mutante === "Lücke hält") return { urteil: "HALT", ohneK, ungezaehlt, ganz, fehlt, zu, leck, offen: r.offen, grund: `${grundK} · ${fehlt.length} Lücke${fehlt.length === 1 ? "" : "n"}`, zeile: null }; // prettier-ignore
    const lueckeT = fehlt.length ? ` · LÜCKE OFFEN (hält nicht, bucht nicht): ${fehlt.join(" · ")}` : "";
    // (platz1, A98) DIE STUFE OHNE DIE FORMEN VON ZU: K misst den Tausch an der stehenden Welt (eine gezählte Zeile; ein Bruch oder eine Bildzeit
    // über der Streuung des Rücktauschs ist schlechter → VERWORFEN oben), A nennt jede fehlende Form mit Grund — sonst HALT an ihrer Station
    let zuOffen = [];
    if (zu.length) {
        const formen = [...new Set(zu.map(zuFormDer))];
        // (platz1, A98b) die Formen aus `A.ohne` (ungeschnitten); ein Blatt einer älteren Tür trägt nur Zeilen — sie zerfallen in dieselben Formen
        const bA = s.blaetter.A || {};
        const ohne = ohneMutante === "Zelle schneidet" ? (Array.isArray(bA.zeilen) ? bA.zeilen : []).filter((z) => Array.isArray(z) && z[0] === "OHNE").map((z) => [String(z[1] || "").slice(0, BLATT.zelleMax), String(z[3] || "")]) : Array.isArray(bA.ohne) ? bA.ohne.filter(Array.isArray) : ohneFormen((Array.isArray(bA.zeilen) ? bA.zeilen : []).filter((z) => Array.isArray(z) && z[0] === "OHNE").map((z) => [z[1], String(z[3] || z[2] || "").replace(/^–$/, "")])); // prettier-ignore
        const grundDer = (f) => { const z = ohne.find((o) => o[0] === f[0] || f[2].test(String(o[0] || ""))); return z ? String(z[1] || "").trim() : ""; }; // prettier-ignore
        // (platz3, A62; FUND f585098556) ein Kopf ohne Buch der Welt (`s.kopfDateien` alle „nie Welt“, kette.cjs `NIE_WELT`) trägt kein Welt-Paar
        const ohneWelt = kopfOhneWelt(s.kopfDateien);
        // (platz1 A134) DIE FORMEN VON ZU VERLANGEN KEIN BLATT: bis hier hielt die STUFE ohne K-Zeile zum Tausch und ohne „OHNE | <Form> |
        // <Grund>“ in A (HALT) — der Tausch nennt seine Strömung selbst, das Bild-Paar holen die Griffe. Eine fehlende Form bleibt offen (STUFE,
        // bucht nie); nur der Kopf mit Buch der Welt ohne Bild-Paar hält (Mutante „ohne Paar landet“: ein Kopf ohne Bild landet)
        // (platz5 A134, KOPF 5) auch das fehlende Paar hält nicht mehr: es steht als ZU OFFEN in der Zeile (die Strömung des Tauschs trägt die
        // Kachel, `bildInKachel`); Mutante „Paar hält“ (der Stand bis hier)
        const paarFehlt = mutante === "Paar hält" && !ohneWelt && formen.some((f) => f[0] === "Welt-Paar" && !grundDer(f));
        if (paarFehlt) {
            const halt = [`Paar vorher ↔ nachher: ein Kopf mit Buch der Welt landet nur mit dem Bild-Paar gleicher Pose und Uhr → \`bild <px py pz lx ly lz>\` vor und nach dem \`tausch\` (die Werkbank nimmt das Vorher selbst)`]; // prettier-ignore
            return { urteil: "HALT", ohneK, ungezaehlt, ganz, fehlt: halt, zu, leck: [], offen: r.offen, grund: `${grundK} · ohne Bild-Paar`, zeile: null }; // prettier-ignore
        }
        zuOffen = formen.map((f) => `${f[0]}: ${grundDer(f) || "ohne Bild der Griffe"}`.slice(0, 120));
    }
    // (platz8, A24a) das Soll der Zeile: ein ungemessener Posten hält die Zeile offen — GRÜN wird STUFE, beim Namen in der Zeile URTEIL
    const ohneSoll = sollOhneK(sollZeile, Z, mutante, autor);
    const urteil = ganz && !fehlt.length && !ohneSoll.length && (!zuOffen.length || mutante === "ZU schließt") ? "GRÜN" : "STUFE";
    const zuT = zuOffen.length ? ` · ZU OFFEN (bucht nicht): ${zuOffen.join(" · ")}` : "";
    const serie = zeuge.length ? ` · SERIE offen (Zeuge, hält nicht): ${zeuge.map(lueckeMitGriff).join(" · ")}` : "";
    const sollT = ohneSoll.length ? ` · SOLL DER ZEILE ohne K-Zeile (${ohneSoll.length} von ${sollZeile.length}, die Zeile bleibt offen): ${ohneSoll.join(" · ")}` : ""; // prettier-ignore
    const offenT = offenW.length ? ` · OFFEN (Hold, bucht nicht): ${offenW.join(" · ")}` : "";
    return { urteil, ohneK, ohneSoll, ungezaehlt, ganz, fehlt, zu, zuOffen, offenW, offen: [...r.offen, ...fehlt.map((x) => `Lücke ${x}`), ...ohneSoll.map((x) => `Soll der Zeile ${x}`), ...zuOffen.map((x) => `ZU fehlt: ${x}`)], grund: grundK, ...(zeuge.length ? { serie: zeuge } : {}), ...(nervK ? { nervK } : {}), ...(nervRund ? { nervRund } : {}), zeile: urteilZeile(`URTEIL ${autor || "?"}: ${urteil} · ${r.imSoll} von ${r.gezaehlt} im Soll, ${besser} besser${zuT}${offenT}${sollT}${lueckeT} · Pfad ${P}`, tafel, serie) }; // prettier-ignore
}
// DAS ENDE DES LAUFS (lauf1 9.12.; der Lauf: „Höchstens DREI Runden“ · „Nach A gehst du in Rente (du endest)“): die Weigerung der vierten
// Runde (`schrittFortRoh`) und der Satz nach A (`schritt A`, `lande`) — ein Macher, ein Leben, eine Zeile, ein Lauf
const RENTE = "LAUF ZU ENDE: drei Sätze an koordinator — `wort --an koordinator \"Geschnitten … · Gemessen … · Offen …\"` mit dem Pfad deiner Mappe —, dann endest du; der Platz startet einen frischen Macher"; // prettier-ignore
// (rein) IST DER PFAD SCHON VERWORFEN? (lauf1; der Lauf, Schritt 3: „ist die Zeile schon gelaufen, ist keiner davon ein verworfener Pfad
// aus dem Erbe“): `pfad` wie `pfadAus`, `verworfen` die Sätze „verworfen: <Pfad> weil …“ des Erbes der Zeile → der Satz, den er trifft, oder
// null. Verglichen werden die markierten Lösungen des Morphkastens („Teilfunktion: Lösung“), nie der Name der Variante des Nutzwerts
// („Sieger I“ heißt in jedem Lauf anders) — dieselbe Menge von Lösungen ist derselbe Pfad
const pfadTeile = (p) => String(p || "").replace(/^verworfen:\s*/, "").replace(/\s+weil\s[^]*$/, "").split(" · ").map((x) => x.trim()).filter((x) => x && !/^Sieger\s/.test(x) && !/^ohne (Pfad|Morphkasten)$/.test(x)).sort().join(" · "); // prettier-ignore
function pfadVerworfen(pfad, verworfen = []) {
    const t = pfadTeile(pfad);
    if (!t) return null;
    return (verworfen || []).find((v) => pfadTeile(v) === t) || null;
}
// (A18) das E kennt die Zahl der Forderungen (M) seines I: T1 zählt gegen sie („n/m“, `nutzwertRechnen`)
const mitM = (b, roh, B) => (b === "E" && roh && typeof roh === "object" && B && B.I && Array.isArray(B.I.zeilen) ? { ...roh, mZahl: B.I.zeilen.filter((z) => Array.isArray(z) && z[0] === "M").length } : roh);
function schrittFortRoh(e, ev, jetzt, dauern, innen = false) {
    e = laufStand(e, ev && ev.briefUm); // (A73) ein Brief jünger als die Aufgabe: der Stand beginnt in „?“, das Vorige in `vorig`
    // `frisch`: eine neue Aufgabe — Blätter und Verlauf der alten fallen; sonst reisen sie mit, der Verlauf nimmt den Buchstaben auf
    const neu = (buchstabe, zeile, aufgabe, frisch) => {
        const alt = !frisch && e ? e : {};
        const verlauf = (alt.verlauf || "") + (SCHRITT.buchstaben.includes(buchstabe) && !(alt.verlauf || "").includes(buchstabe) ? buchstabe : ""); // prettier-ignore
        return { buchstabe, zeile: String(zeile || "").slice(0, SCHRITT.zeileMax), seit: jetzt, aufgabe, versuche: 0, an: e ? e.an || [] : [], ...(e && e.letzt ? { letzt: e.letzt } : {}), ...(e && e.baum ? { baum: e.baum } : {}), ...(e && e.vorig ? { vorig: e.vorig } : {}), verlauf, blaetter: alt.blaetter || {}, ...(alt.versuch ? { versuch: alt.versuch } : {}), ...(alt.kRunden ? { kRunden: alt.kRunden, zugSeitK: !!alt.zugSeitK } : {}), stufen: stufenFort(alt, buchstabe, jetzt) }; // prettier-ignore
    };
    // ein Zug (Tausch, Studio) nach einem Soll-Ist öffnet die nächste Runde: das nächste K-Blatt ist K2, K3 (`kRundeSetzen`)
    const gezogen = (r) => (r && r.e && r.e.kRunden ? { ...r, e: { ...r.e, zugSeitK: true } } : r);
    if (!innen && (ev.zug !== undefined || ev.art === "tausch" || ev.art === "studio")) return gezogen(schrittFortRoh(e, ev, jetzt, dauern, true)); // prettier-ignore
    if (ev.buchstabe) {
        const b = String(ev.buchstabe).toUpperCase();
        if (b.length !== 1 || !SCHRITT.buchstaben.includes(b)) return { fehler: `schritt: „${ev.buchstabe}“ ist kein Buchstabe von IPERKA` };
        // eine neue Aufgabe beginnt mit I nach einem A (oder beim ersten Ruf); die Dauer der alten Aufgabe geht in den Tag
        // (platz3) auch, wenn der Brief jünger ist als die Aufgabe: ein Leben, das ohne A endete (der Koordinator stoppte platz7 9.12. nach
        // fünf Minuten), reichte P · E · K an das I des nächsten Lebens desselben Namens weiter — die Mappe trug „K 6 von 7 im Soll“ eines
        // fremden Laufs. Der Brief beginnt den Lauf (scripts/lib/mappe.cjs `laufSeit`), sein I beginnt die Aufgabe
        // (werkzeug1, A73) der Brief erneuert den Stand schon oben (`laufStand` → „?“), sein I ist darum frisch
        const frisch = !e || (b === "I" && /^(A|\?$)/.test(e.buchstabe)); // (tuer3) auch nach „?“: die Lese-Akte vor dem Brief sind keine Aufgabe (patina7 an der OMEN „ohne Brief gestartet“)
        // DAS BLATT NACHREICHEN (werk 15): ein Blatt OHNE Zeile für einen Buchstaben vor dem jetzigen hängt sich an, der Stand bleibt
        // (`schritt P --blatt "…"` aus R heraus ist kein Rückschritt nach P)
        const i = SCHRITT.buchstaben.indexOf(b);
        if (e && !frisch && ev.blatt !== undefined && !String(ev.zeile || "").trim() && i < SCHRITT.buchstaben.indexOf(String(e.buchstabe).charAt(0))) {
            const n = blattNorm(b, mitM(b, ev.blatt, e.blaetter), { karte: ev.karte, I: (e.blaetter || {}).I });
            if (!n.fehler) n.blatt = blattZeit(b, n.blatt, (e.blaetter || {})[b], jetzt);
            return n.fehler ? { fehler: n.fehler } : { e: { ...e, blaetter: { ...(e.blaetter || {}), [b]: n.blatt }, ...(b === "K" ? kRundeSetzen(e, n.blatt) : {}) } }; // prettier-ignore
        }
        // (platz1 A99) KEIN RUNDEN-DECKEL MEHR: die Weigerung der vierten Runde (lauf1 9.12.) fiel — der Lauf ist die Schleife Bau → Tausch →
        // Bild, je Runde ist die Strömung des Tauschs ihr K (3,5 Runden je Lauf → Soll ≥ 8); `kRundeSetzen` hält die letzten `kRundenMax`
        const x = neu(b, ev.zeile, frisch ? jetzt : e.aufgabe, frisch);
        if (e && b === e.buchstabe) Object.assign(x, { seit: e.seit, versuche: e.versuche }); // derselbe Buchstabe: nur die Zeile
        if (ev.blatt !== undefined) {
            const n = blattNorm(b, mitM(b, ev.blatt, x.blaetter), { karte: ev.karte, I: (x.blaetter || {}).I });
            if (n.fehler) return { fehler: n.fehler };
            n.blatt = blattZeit(b, n.blatt, (x.blaetter || {})[b], jetzt);
            x.blaetter = { ...x.blaetter, [b]: n.blatt };
            if (b === "K") Object.assign(x, kRundeSetzen(frisch ? null : e, n.blatt));
        }
        if (b === "R" && x.kRunden) x.zugSeitK = true; // das Wort R nach einem K ist die nächste Runde wie ein Zug
        // (platz1, A37) DAS ERGEBNIS DES VORVERSUCHS ist das erste Wort R mit Zeile nach E — es hält, bis eine neue Aufgabe beginnt (`neu`)
        const vv = (x.blaetter.P || {}).vorversuch;
        if (b === "R" && vv && !x.versuch && String(ev.zeile || "").trim()) x.versuch = { zeile: String(ev.zeile).replace(/\s+/g, " ").trim().slice(0, SCHRITT.zeileMax), um: jetzt }; // prettier-ignore
        const vorZeile = b === "E" && vv && !x.versuch ? `DEIN VORVERSUCH „${vv[0]}“ an ${vv[1]}: das erste \`schritt R "<Ergebnis mit Zahl>"\` ist sein Ergebnis — erst damit geht deine Zwischenpräsentation` : ""; // prettier-ignore
        // (A14) DAS K ERBT DAS E: die Kriterien, in denen der Sieger gewann, mit seiner Zahl als Soll — vorn in der nächsten Antwort (`kVorlage`)
        const kv = b === "E" && ev.blatt !== undefined ? kVorlage(x.blaetter.E) : [];
        if (kv.length) return { e: x, zeile: `${vorZeile ? `${vorZeile} · ` : ""}DEIN K ERBT DEIN E (Vorhersage ↔ Messung, ${x.blaetter.E.summe}): \`schritt K --blatt "${kv.join(" ; ")} ; <leiter>#<n> <wort der Liste> | <Soll> | <vorher> | <nachher>"\`` }; // prettier-ignore
        if (vorZeile) return { e: x, zeile: vorZeile };
        // (lauf1) DAS SOLL STEHT FRÜHER → A; K3 steht → A: die Zeile vorn in der nächsten Antwort des Machers (`schrittAn`)
        if (b === "K" && ev.blatt !== undefined) {
            const u = landeUrteil(x, "", "");
            if (u && u.urteil === "GRÜN") return { e: x, zeile: `SOLL STEHT in K${x.kRunden.length} (${u.grund}) — geh sofort zu A: \`schritt A "…"\`, dann \`lande\`` }; // prettier-ignore
            // (platz6 → platz3) eine Forderung aus I ohne Zeile: das Urteil wäre HALT — die Zeile nennt sie mit ihrem Griff, die nächste Runde misst sie
            if (u && u.urteil === "HALT") return { e: x, zeile: `K${x.kRunden.length}: ${schlussZeile(u)} — \`lande\` verweigert, bis sie stehen` }; // prettier-ignore
            // (platz5 A134, KOPF 5) die Lücke hält nicht mehr: dieselbe Zeile, `lande` landet STUFE und trägt sie OFFEN im Rumpf
            if (u && u.urteil === "STUFE" && (u.fehlt || []).length) return { e: x, zeile: `K${x.kRunden.length}: ${schlussZeile(u)} — \`lande\` landet STUFE, die Lücke steht OFFEN im Rumpf` }; // prettier-ignore
        }
        return { e: x };
    }
    // die Art eines Akts (fluss 31): ihre Zeit steht (`letzt`, PROZESS) und sie SETZT den Buchstaben (SCHRITT.abgeleitet) — I nur in „?“
    // oder nach „A“ (ein Lese-Akt mitten in der Arbeit ist Teil von R oder K), nie über „A?“ (das verlangt das Wort des Machers)
    if (ev.art) {
        const basis = e || { buchstabe: "?", zeile: "", seit: jetzt, aufgabe: jetzt, versuche: 0, an: [] };
        const letzt = { ...(basis.letzt || {}), [ev.art === "sieh" ? "studio" : ev.art]: jetzt };
        // (platz1 A134) DIE LANDUNG VERLANGT KEIN BLATT: bis hier begann `landet` nur mit allen Blättern vor „A“ (werk 7) — 3 von 4 Landungen
        // fielen an einem fehlenden Blatt oder einer älteren Tür; das Urteil liest jetzt das Bild-Paar der Griffe und die Zahl des Betreffs
        // (`urteilDerTuer`), die Tür nimmt die Landung an
        const b = SCHRITT.abgeleitet[ev.art];
        // NACH „A“ BEGINNT NUR DAS WORT DES MACHERS EINE NEUE AUFGABE (`schritt I`), nie ein Lese-Akt (werk10; werk9 7.12. 08:49: `lande`
        // setzte A mit allen vier Blättern, der Blick danach — `eval blick-spieler`, ein Lese-Akt — begann eine frische Aufgabe I und
        // warf die Blätter; `schritt A "<das Bild im Spiel>"` verweigerte „I ohne Pflichtenheft · P · E · K“, die Übergabe 08:44:54 hieß
        // der Täter). Der Blick NACH der Landung ist das A der Aufgabe (champion.md: A = das Bild im Spiel). Mutante „lesen-neu“ = wie bis hier
        const setzt = b && b !== basis.buchstabe && basis.buchstabe !== "A?" && (b !== "I" || basis.buchstabe === "?" || (sprungMutante === "lesen-neu" && basis.buchstabe === "A")); // prettier-ignore
        // (platz1 A134) DAS TOR ÖFFNET MIT DEM ERSTEN BILD: ein Bild (`bild`, `blick`, `schirm`, `studio … sieh`) ist das Ergebnis des
        // Vorversuchs, wenn noch keines steht — bis hier verlangte das Tor `schritt R "<Ergebnis>"` von Hand (praesentWort wartete im R)
        const ersterBlick = K_BILD.test(ev.art) && !basis.versuch && sprungMutante !== "tor-wort" ? { versuch: { zeile: `das erste Bild (${ev.art}) — die Kachel trägt es`, um: jetzt } } : {}; // prettier-ignore
        if (!setzt) return { e: { ...basis, ...(BAUEN.test(String(basis.buchstabe)) ? ersterBlick : {}), letzt } };
        // ein Bild oder Tausch nach der Landung ist noch dieselbe Aufgabe (werk 18, Fund bewohner 18 7.12. 00:5x: nach `lande` und dem
        // Bild danach nannte die Kachel „I ohne Pflichtenheft · P ohne Morphkasten · E ohne Nutzwert“ — das abgeleitete K hatte die
        // Blätter der Aufgabe fallen lassen)
        const frisch = !e || (basis.buchstabe === "A" && b === "I");
        // (platz1 A134; bis hier werk 7) der abgeleitete Sprung setzt den Buchstaben OHNE Blatt: ein Tausch ist R, ein Bild K — der Macher
        // baut und sieht, die Kachel trägt sein Bild, das Tor öffnet; die Weigerung „der Tausch setzt R nicht“ (`sprungBleibt`, `weig`,
        // Mutante „stoss“) fiel. Der Ruf beim Namen (`schritt R`) prüft weiter, was er trägt
        return { e: { ...neu(b, frisch ? "" : basis.zeile, frisch ? jetzt : basis.aufgabe, frisch), versuche: b === "I" ? 0 : basis.versuche || 0, ...(BAUEN.test(b) ? ersterBlick : {}), letzt } }; // prettier-ignore
    }
    if (ev.lande !== undefined) return { e: neu("A", `gelandet: ${ev.lande}`, e ? e.aufgabe : jetzt, !e) };
    if (ev.zug !== undefined) {
        const vor = e || { buchstabe: "?", zeile: "", seit: jetzt, aufgabe: jetzt, versuche: 0, an: [], blaetter: {} };
        if (!e) return { e: { buchstabe: "R", zeile: "", seit: jetzt, aufgabe: jetzt, versuche: ev.zug ? 0 : 1, an: [], verlauf: "R", blaetter: {} } }; // abgeleitet: ein Zug ist R
        if (e.buchstabe !== "R" && e.buchstabe !== "K" && e.buchstabe !== "A?") return { e: { ...neu("R", e.zeile, e.aufgabe, false), versuche: ev.zug ? 0 : 1 } }; // prettier-ignore — nach „A“ dieselbe Aufgabe (werk 18)
        if (e.buchstabe === "R" || e.buchstabe === "K") {
            const x = { ...e }; // ein Zug bleibt im Buchstaben (abgeleitet: der Tausch ist R, das Bild K — die Versuche zählen weiter)
            x.versuche = ev.zug ? 0 : (e.versuche || 0) + 1;
            if (x.versuche >= SCHRITT.versucheMax) {
                const y = { ...neu("A?", e.zeile, e.aufgabe), versuche: x.versuche };
                return { e: y, zeile: `drei Züge ohne Ziel — reich das Soll-Ist nach (\`schritt K --blatt "${BLATT_FORM.K}"\`), schreib \`schritt A "<der Grund>"\` und entscheide neu (der Koordinator sieht „A?“)` }; // prettier-ignore
            }
            return { e: x };
        }
        return { e }; // in I, P, ?, A: ein Zug ändert den Buchstaben nicht (nie geraten)
    }
    return { fehler: "schritt: weder Buchstabe noch Zug noch Landung" };
}
// DAS GEDÄCHTNIS DER TÜR — EIN Gefäß (werk10; Schöpfer 6.12. 19:08 „System statt Hand“: die Übergabe trägt den GANZEN Stand der
// Tür, kein Macher reicht etwas nach): Nummer, Autoren, IPERKA-Stände MIT ihren Blättern, Dauern, das Buch der Orte und die
// Wiederkehren — dieselben Felder für die Übergabe (`/uebergabe` → `start --uebergabe`) und den Schein (`tuer-<Port>-letzte.json`,
// die Wiederkehr nach dem Tod). Bis hier hielt jeder Weg seine eigene Liste: die Übergabe reichte 5 der 6 Felder (die Wiederkehren
// fielen, die Grenze 3 je 10 min begann nach jeder Übergabe bei 0), die Orte reisten daneben als `speicherOrte`. Das Abnahme-Buch
// lebt nie in der Tür: es ist die Datei des Macher-Baums (`artifacts/werkbank/abnahme-buch.jsonl`, werkbank.cjs `abnahmeBuchen`), die
// Übergabe berührt es nicht. Band: Erlang/OTP `code_change/3` (der Zustand des Prozesses reist GANZ in den neuen Code, ein Gefäß).
// Mutante „uebergabe-leer“: die Übergabe ohne Stand
const GEDAECHTNIS_FELDER = Object.freeze(["nr", "je", "schritte", "dauern", "orte", "wiederkehr"]);
function tuerGedaechtnis(tuer, orte, wiederkehr) {
    if (sprungMutante === "uebergabe-leer") return {};
    return { nr: tuer.nr, je: [...tuer.je], schritte: [...tuer.schritte], dauern: tuer.dauern, orte: orte || null, wiederkehr: wiederkehr || [] }; // prettier-ignore
}
// nimmt das Gedächtnis in die neue Tür (`tuer` mit Maps): die Übergabe (`ueber`) setzt jeden Eintrag, die Wiederkehr füllt nur, was
// fehlt → die Zahl der Felder, die kamen (Orte und Wiederkehren setzt der Rufer an seine Stelle)
function gedaechtnisNimm(tuer, G, ueber) {
    if (!G) return 0;
    tuer.nr = Math.max(tuer.nr, G.nr || 0);
    for (const [k, v] of G.je || []) if (ueber || !tuer.je.has(k)) tuer.je.set(k, v);
    for (const [k, v] of G.schritte || []) if (ueber || !tuer.schritte.has(k)) tuer.schritte.set(k, v);
    for (const [k, v] of Object.entries(G.dauern || {})) if (ueber || tuer.dauern[k] == null) tuer.dauern[k] = v;
    return GEDAECHTNIS_FELDER.filter((f) => G[f] != null).length;
}
// EIN BAUM, EIN MACHER — KEIN GEIST (studio3 6.12.; GTX-Koordinator 16:07: `studio` stand 3,0 h auf „K“ — der Studio-Halter war ohne
// Autor gestartet —, dazu derselbe Macher unter zwei alten Namen auf „P“ und „K“, von Hand mit `schritt A` geschlossen): jeder Ruf
// trägt den Baum seines Rufers (welt-boot.cjs `werkbankRuf`, Kopf `x-baum`); der Eintrag merkt ihn, und ein Macher (Name mit Ziffer),
// der aus einem Baum spricht, nimmt jedem anderen Namen dieses Baums den Eintrag — wer endet oder den Namen wechselt, hinterlässt keinen
// stehenden Buchstaben. Folge und Meister (ohne Ziffer) nehmen nie. Band: Toyota Georgetown ≈ 2 000 Andon-Rufe je Woche gegen 2 bei
// Ford Dearborn (Graban, Lean Blog 2007) — die Tafel taugt nur, wenn jede Leuchte eine LEBENDE Station beim Namen nennt; Soll: 0
// Einträge ohne lebenden Macher, EIN Name je Baum. → die Namen, die fielen
function schrittBaum(map, autor, baum) {
    const e = map.get(autor);
    // `@` (tuer1): der Baum eines Rufers über den Raum heißt <baum>@<gerät> — er ist ein eigener Baum, nie der gleichnamige hier
    if (!e || typeof baum !== "string" || !/^[\w.@-]{1,60}$/.test(baum)) return [];
    if (e.baum !== baum) map.set(autor, { ...e, baum });
    if (!/\d$/.test(autor)) return [];
    const fiel = [];
    for (const [a, x] of map) if (a !== autor && x.baum === baum) (map.delete(a), fiel.push(a));
    return fiel;
}
// eine Zeile des Koordinators an einen Macher: sie wartet am Eintrag, bis seine nächste Antwort sie trägt
function schrittAn(map, autor, zeile, von, jetzt) {
    const e = map.get(autor) || { buchstabe: "?", zeile: "", seit: jetzt, aufgabe: jetzt, versuche: 0, an: [] };
    e.an = [...(e.an || []), `${von}: ${String(zeile).slice(0, SCHRITT.zeileMax)}`].slice(-SCHRITT.anMax);
    map.set(autor, e);
}
// was vor der nächsten Antwort an `autor` steht (und damit abgeholt ist)
function schrittAbholen(map, autor) {
    const e = map.get(autor);
    if (!e || !e.an || !e.an.length) return [];
    const z = e.an;
    e.an = [];
    return z;
}
// DER PROZESS HAT NERVEN (fluss 31; Schöpfer 6.12. 10:13: „das system euch korrigieren, wen ihr von den bewährten arbeitsmethode
// abweicht, langsamer oder ineffizient werdet, passive nerven auch für das prozessvorgehen?“): die Abweichung vom Arbeitsweg ist eine
// Wunde wie ein rotes Glied — rein aus dem, was die Tür schon weiß (Buchstabe, Kontakt, die Zeit je Art des Akts) und dem Brief des
// Buchs (`briefe`: Buch → { studio, um }, geschrieben von `werkbank.cjs brief`). Ein Macher heißt mit Ziffer am Ende, er läuft,
// solange sein letzter Kontakt jünger als `laeuftMs` ist; nach „A“ trägt er keine. Die Schwellen: CLAUDE.md „Rückfall heißt: eine
// Stunde ohne Tausch in der stehenden Welt und ohne eigenes Bild“; der Werktisch 30 min (die Welt ist Abnahme, nie Werktisch); der
// Buchstabe 30 min (der Koordinator 6.12.: verkehr 2 stand 50 min auf „I“, während er baute). Band: Ericsson & Simon 1993 (das Wort am
// Übergang, nicht im Nachhinein); ISA-101 (nur das Abnormale spricht) — die Zeile steht, solange die Abweichung steht
// DIE TÜR JE MACHER (fluss 39; Schöpfer 6.12. ≈ 19:00: „misst immer wieder vorbei, baut darum herum“ — einheit 10 hielt die Tür der
// Meister-Welt mit 9 `probe` und > 20 `eval` ≈ 170 s in einem Zug, bewohner 13 mit vier Akten ≈ 180 s während des Ladens): jeder
// Akt eines Machers bucht am Ende seine Sekunden an der Tür (`tuerAkt`, Fenster `tuerFensterMs`); eine Frage (jeder Akt außer Tausch,
// Studio-Zug, Umzug) zählt in die REIHE, ein Tausch schließt sie. Ab `reiheN` Fragen ohne Tausch steht die Wunde vorn in SEINER
// nächsten Werkbank-Antwort — kein Verbot, die Tür nimmt jeden Akt. Band: Flutter Hot Reload (docs.flutter.dev; Kulinski 2018:
// 650 ms je Reload) — das Werkzeug nennt die Wirkung in der Antwort des EINEN Reloads, ungefragt; Nielsen 1993: über 10 s verlässt
// die Aufmerksamkeit den Dialog. Soll: ein Tausch, ein Bild — die dritte Frage ohne Tausch ist die Reihe
const PROZESS = Object.freeze({ studioMs: 30 * 60e3, rueckfallMs: 60 * 60e3, altMs: 30 * 60e3, laeuftMs: 10 * 60e3, reiheN: 3, tuerFensterMs: 3600e3, tuerMax: 240 }); // prettier-ignore
const TUER_KEINE_FRAGE = /^\/?(tausch|studio|reload|uebergabe|umstellen)\b/;
const buchVon = (autor) => String(autor).replace(/\d+$/, "");
// DER BRIEF DES MACHERS (werk 18, scripts/lib/brief.cjs): sein eigenes Blatt; das des Buchs nur, wenn es keinem anderen Macher gehört —
// sonst Studio und Zeit ohne Ort (`fremd`), nie der Ort eines anderen
function briefVon(briefe, autor) {
    if (!briefe) return undefined;
    if (briefe[autor]) return briefe[autor];
    const b = briefe[buchVon(autor)];
    return b && b.macher && b.macher !== autor ? { studio: b.studio, um: b.um, fremd: true } : b;
}
// ein Akt endet (die Tür, rein bis auf die Karte): `weg` der Weg des Akts (`/eval`, `/probe`, `/tausch`, `/studio` für den Zug am
// Werktisch), `ms` sein Halt der Tür. Nur Macher (Name mit Ziffer) — Folge und Meister tragen keine Reihe
function tuerAkt(map, autor, weg, ms, jetzt) {
    if (!/\d$/.test(autor) || !(ms >= 0)) return null;
    const e = map.get(autor) || { buchstabe: "?", zeile: "", seit: jetzt, aufgabe: jetzt, versuche: 0, an: [] };
    const art = String(weg || "?").replace(/^\//, "").split(/\s/)[0] || "?";
    const frage = !TUER_KEINE_FRAGE.test(art);
    const tuer = (e.tuer || []).filter((x) => jetzt - x[0] < PROZESS.tuerFensterMs).concat([[jetzt, Math.round(ms), frage ? art : ""]]).slice(-PROZESS.tuerMax); // prettier-ignore
    const R = e.reihe && jetzt - e.reihe.um < PROZESS.altMs ? e.reihe : null; // eine Reihe, die 30 min ruhte, ist vorbei
    const reihe = frage ? { n: (R ? R.n : 0) + 1, ms: Math.round((R ? R.ms : 0) + ms), seit: R ? R.seit : jetzt - ms, um: jetzt, arten: { ...(R ? R.arten : {}), [art]: ((R && R.arten[art]) || 0) + 1 } } : null; // prettier-ignore
    const x = { ...e, tuer, reihe };
    map.set(autor, x);
    return x;
}
// die Tür eines Eintrags im Fenster (rein): { s, frageS, n } — Sekunden aller Akte, davon Fragen, Zahl der Akte
function tuerSumme(e, jetzt) {
    const l = ((e && e.tuer) || []).filter((x) => jetzt - x[0] < PROZESS.tuerFensterMs);
    const s = (f) => Math.round(l.filter(f).reduce((a, x) => a + x[1], 0) / 1000);
    return { s: s(() => true), frageS: s((x) => !!x[2]), n: l.length };
}
const reiheZeile = (R) => `${R.n} Akte ohne Tausch (${Object.entries(R.arten).sort((a, b) => b[1] - a[1]).map(([a, n]) => `${a} ${n}`).join(" · ")}), ${Math.round(R.ms / 1000)} s Tür`; // prettier-ignore
function prozessWunden(autor, e, je, jetzt, briefe = {}) {
    if (!e || !/\d$/.test(autor) || /^A/.test(e.buchstabe) || jetzt - kontaktVon(e, je, autor) > PROZESS.laeuftMs) return [];
    const z = [];
    const L = e.letzt || {};
    const beginn = e.aufgabe || e.seit;
    const min = (ms) => Math.round(ms / 60e3);
    const br = briefVon(briefe, autor);
    if (br && br.studio) {
        const s = Math.max(L.studio || 0, beginn);
        if (jetzt - s > PROZESS.studioMs) z.push(`baut an der Welt statt am Werktisch — kein Studio-Zug (worlds/${br.studio}) seit ${min(jetzt - s)} min: \`werkbank.cjs studio ${br.studio} reihe --neben <referenz>\``); // prettier-ignore
    }
    const t = Math.max(L.tausch || 0, L.bild || 0, L.studio || 0, beginn);
    if (jetzt - t >= PROZESS.rueckfallMs) z.push(`Rückfall — ${min(jetzt - t)} min ohne Tausch und ohne eigenes Bild (CLAUDE.md „Rückfall heißt“)`);
    const R = e.reihe;
    if (R && R.n >= PROZESS.reiheN && jetzt - R.um < PROZESS.altMs) z.push(`Reihe an der Tür — ${reiheZeile(R)} seit ${min(jetzt - R.seit)} min: die Antwort deines Tauschs trägt Strom, Glieder, Maße der Sprossen, Speicher und Wurf — tausche, und ein Bild`); // prettier-ignore
    if (jetzt - e.seit > PROZESS.altMs) z.push(`IPERKA „${e.buchstabe}“ ALT seit ${min(jetzt - e.seit)} min — \`werkbank.cjs schritt <I|P|E|R|K|A> "<zeile>"\` bei jedem Wechsel`); // prettier-ignore
    // DER NERV (werkbank1, Wort des Koordinators 6.12. 19:08): ein Prozess neben der Tür, den ein `schritt`/`lande` beim Namen sah — bis zum
    // nächsten Ruf, der ihn nicht mehr sieht, höchstens PROZESS.altMs
    if (e.nerv && jetzt - e.nerv.um < PROZESS.altMs) for (const x of e.nerv.zeilen) z.push(`Prozess neben der Tür — ${x}`);
    if (!br || br.um > beginn) z.push(`ohne Brief gestartet — kein \`werkbank.cjs brief ${buchVon(autor)}\` vor seinem ersten Akt`);
    return z;
}
// das Feld `/akt` → `schritte`: { autor: { buchstabe, zeile, seitSchritt, seitAufgabe, versuche, lang } } (Sekunden) — ohne die
// beendeten (`schrittAus`; `je` die Akte der Tür je Autor)
// `nerv` = [{ autor|null, zeile }] vom Ruf des Machers `von`: jede Zeile an die Kachel ihres Machers (kennt die Tür ihn), sonst an keine;
// der Rufer und jeder Genannte tragen danach genau, was dieser Ruf sah (ein leerer Nerv löscht den des Rufers). EIN PROZESS HAT EINE
// PID (fluss 41): eine Zeile ohne `pid <n>` ist kein Prozess neben der Tür — die Werkbank vor fluss 41 schickte „die Prozesse des
// Rechners lesen sich nicht (wmic: ENOENT)“ als Nerv, und jede Kachel der Radeon stand rot, weil ein Werkzeug fehlte
function nervSetzen(map, von, nerv, jetzt) {
    const je = new Map([[von, []]]);
    for (const n of nerv.filter((x) => /^pid \d+ /.test(String((x && x.zeile) || ""))).slice(0, 12)) {
        // EIN PROZESS STEHT AN DER KACHEL SEINES MACHERS (tuer3; Koordinator 8.12.: schnee7 trug dreimal „Prozess neben der Tür“ — die
        // Halter von pose2 und tuer3, `karte --buche`, die Folge): einer ohne Macher dieser Tür färbt keine Kachel, der Rufer liest ihn
        // gedruckt (`nervDrucken`)
        const an = n && n.autor && map.has(n.autor) ? n.autor : null;
        if (!an) continue;
        if (!je.has(an)) je.set(an, []);
        je.get(an).push(String((n && n.zeile) || "").slice(0, 200));
    }
    for (const [a, zeilen] of je) if (map.has(a)) map.set(a, { ...map.get(a), nerv: zeilen.length ? { um: jetzt, zeilen } : null });
}
// (platz5 A134) DAS BILD UND DIE STRÖMUNG OHNE RUF IN DER KACHEL: der Akt, der ein Bild legt (`bild`, `studio … sieh`) oder die Welt
// tauscht, trägt seine Datei und seine Zeile an den Eintrag des Machers — bis hier stand das erste Bild als Platzhalter („die Kachel
// trägt es“) und der Macher reichte Pfad und Urteil mit zwei Rufen nach (`schritt K "…"`, `--blatt`). Band: Shingo 1986 (Poka-yoke:
// die Information entsteht am Ort der Handlung, 0 Nachträge). (rein) Antwort eines Akts → { art, datei, zeile } | null
function bildDesAkts(weg, o) {
    if (!o || typeof o !== "object") return null;
    const w = (x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim();
    if (weg === "/tausch") {
        const kern = w(o.kern || (Array.isArray(o.zug) ? o.zug.map((x) => x && x.kern).filter(Boolean).join(" + ") : "")).slice(0, 80);
        const b = o.bild && Number.isFinite(o.bild.nachMs) ? ` · Bild ${Math.round(o.bild.vorMs)} → ${Math.round(o.bild.nachMs)} ms` : ""; // prettier-ignore
        const zeile = o.fehler ? `Strömung ${kern}: ROT ${w(o.fehler).slice(0, 160)}` : `Strömung ${kern}${b}${o.neuGeladen ? " · lud neu" : ""}`; // prettier-ignore
        return { art: "tausch", datei: null, zeile };
    }
    const datei = typeof o.datei === "string" && /\.(jpe?g|png|webp)$/i.test(o.datei) ? o.datei : null;
    const zeile = w(o.abnahme || o.urteil || o.fehler || "").slice(0, 200);
    return datei || zeile ? { art: "bild", datei, zeile } : null;
}
const ERSTES_BILD_PLATZ = /^das erste Bild \(([a-z]+)\) — die Kachel trägt es$/;
function bildInKachel(map, autor, b, jetzt) {
    const e = map.get(autor);
    if (!e || !b || !(b.datei || b.zeile)) return false;
    const zeile = [b.datei ? `BILD ${String(b.datei).split("\\").join("/")}` : "", b.zeile || ""].filter(Boolean).join(" · ").slice(0, SCHRITT.zeileMax); // prettier-ignore
    const p = e.versuch && ERSTES_BILD_PLATZ.exec(String(e.versuch.zeile || ""));
    const versuch = p && b.art !== "tausch" ? { versuch: { zeile: `das erste Bild (${p[1]}) ${zeile}`.slice(0, SCHRITT.zeileMax), um: e.versuch.um } } : {}; // prettier-ignore
    map.set(autor, { ...e, bild: { art: b.art, zeile, um: jetzt }, ...versuch });
    return true;
}
// `warten`: autor → Ursache (sein Akt steht in der Reihe der Tür), „*“ → Ursache für alle (die Welt heilt) — `kachelStufe`
// DER VERERBTE MACHER (schloss1 8.12.; 14:55 patina2: `schritt A` verweigert „erst nach K3“, die Kachel rot, sein Baum zählte als Last —
// seine Klasse trug längst patina3): ein Brief mit „ERBE: … uebergabe-<vorgänger>.md“ oder „… Arbeit von <vorgänger>“ macht den Vorgänger
// zum Geerbten. Eine Funktion der Briefe, kein gehaltener Wert (rein) → Map(vorgänger → nachfolger), der jüngste Brief gewinnt
const ERBE_RE = /ERBE:\s[^"]{0,240}?(?:uebergabe-|Arbeit von )([a-z][a-z-]*\d+)\b/;
function vererbtVon(briefe) {
    const m = new Map();
    const je = Object.entries(briefe || {}).filter(([k, v]) => /\d$/.test(k) && v && v.fuenf).sort((x, y) => (x[1].um || 0) - (y[1].um || 0)); // prettier-ignore
    for (const [neu, v] of je) {
        const t = ERBE_RE.exec(Object.values(v.fuenf).join(" "));
        if (t && t[1] !== neu) m.set(t[1], neu);
    }
    return m;
}
// EIN PLATZ ENTSTEHT NUR AUS EINEM BRIEF (tuer3; Koordinator 17:35: `meister`, `folge`, `koordinator` standen als Kacheln der Radeon): eine
// Kachel trägt nur ein Macher (Name mit Ziffer, `prozessWunden`) oder ein Gebriefter. WO er steht, sagt die Tür, an der er spricht — sein
// Schritt reist mit seinem Brief an die Heim-Tür (wort.cjs RAUM_RUF), ein Heim im Brief filtert nie (Koordinator 18:12: das Heim des
// Briefs und das der Heim-Datei wichen ab, schnee8 und patina6 standen an keiner Tür)
// EIN LESER IST KEIN GAST (tuer3; Koordinator 18:25: die OMEN zeigte „tuer3 · ohne Brief gestartet“ — der Macher der Radeon las dort nur
// Bild und Schritte über den Raum): ein Eintrag ohne Schritt an dieser Tür („?“), dessen Rufer über den Raum kam (`x-baum` <baum>@<gerät>),
// trägt hier keine Kachel — er arbeitet an seiner Heim-Tür
function kachelHier(autor, briefe, e = null) {
    if (e && e.buchstabe === "?" && /@/.test(e.baum || "")) return false;
    return !!briefVon(briefe, autor) || /\d$/.test(autor);
}
// (`nurPlaetze` false: die reinen Fälle des Selbsttests und die Antwort an den Rufer selbst; `/akt` der Tür filtert)
function schrittBild(map, dauern, jetzt, je = {}, briefe = {}, warten = {}, nurPlaetze = false) {
    const o = {};
    const erbe = vererbtVon(briefe);
    for (const [autor, e0] of map) {
        // (A73) der Stand des Laufs, den der eigene Brief öffnete — derselbe für Mappe, Tor, Wache und Urteil (`laufStand`)
        const br0 = briefVon(briefe, autor);
        const bu = br0 && !br0.fremd ? Number(br0.um) || 0 : 0;
        const e = laufStand(e0, bu);
        if (schrittAus(e, je, autor, jetzt) || (nurPlaetze && !kachelHier(autor, briefe, e))) continue;
        const im = jetzt - e.seit;
        const lang = im > PROZESS.altMs; // ALT: der Leitstand (werkstatt-hud `.iperka.lang`) zeichnet ihn hell
        const prozess = [...prozessWunden(autor, e, je, jetzt, briefe), laufErbt(autor, e, bu)].filter(Boolean); // (A73) der Nerv des Laufs in der Kachel
        const zeile0 = prozess.length ? `${prozess.map((x) => x.split(" — ")[0]).join(" · ")} · ${e.zeile || ""}`.slice(0, SCHRITT.zeileMax) : e.zeile; // prettier-ignore
        // (platz5 A134, `bildInKachel`) das Bild oder die Strömung des jüngsten Akts dieser Aufgabe steht in der Kachel, solange kein Schritt danach kam
        const bild = e.bild && e.bild.um >= Math.max(e.aufgabe || 0, bu) ? e.bild : null;
        const zeile = bild && bild.um >= e.seit ? [String(zeile0 || "").slice(0, Math.max(0, SCHRITT.zeileMax - bild.zeile.length - 3)), bild.zeile].filter(Boolean).join(" · ") : zeile0; // prettier-ignore
        // `verlauf` die Buchstaben dieser Aufgabe (die sechs Marken der Kachel), `blaetter` die Blätter je Buchstabe, `kontakt` der letzte
        // Kontakt (der Wächter zählt ihn als Regung: wer liest oder plant, hat noch kein Buch offen und steht doch als Arbeiter)
        // `ort` Zeile 5 seines Briefs ("" = Brief ohne fünf Zeilen, fehlt = kein Brief) — (platz5 A134) kein fälliges Blatt mehr
        const br = briefVon(briefe, autor);
        // DIE TÜR DES MACHERS IN DER KACHEL (tuer1): seine Heim-Tür aus dem Brief („OMEN :4851“), oder — an der Tür, die ein Rufer eines
        // anderen Geräts erreicht (`x-baum` <baum>@<gerät>, wort.cjs `rufBedienen`) — „Raum ← <gerät>“
        const heim = br && !br.fremd && br.heim && br.heim.geraet ? `${br.heim.geraet} :${br.heim.port}` : /@/.test(e.baum || "") ? `Raum ← ${String(e.baum).split("@")[1]}` : null; // prettier-ignore
        if (heim) o[autor] = { heim };
        // vererbt (`vererbtVon`): er steht als A — keine Last, kein Schloss am Baum, keine rote Kachel, kein Stoß —, die Zeile nennt den Erben
        const an = erbe.get(autor);
        if (an) {
            o[autor] = { buchstabe: "A", zeile: `vererbt an ${an} · ${e.buchstabe} ${e.zeile || ""}`.slice(0, SCHRITT.zeileMax), vererbtAn: an, seitSchritt: Math.round(im / 1000), seitAufgabe: Math.round((jetzt - e.aufgabe) / 1000), versuche: e.versuche || 0, lang: false, alt: false, prozess: [], verlauf: e.verlauf || "", blaetter: e.blaetter || {}, stufen: stufenJetzt(e, jetzt), kontakt: kontaktVon(e, je, autor), tuer: tuerSumme(e, jetzt), schrittUm: e.seit, aufgabeUm: e.aufgabe, kachel: kachelStufe({ ...e, buchstabe: "A" }, jetzt) }; // prettier-ignore
            continue;
        }
        o[autor] = { ...(o[autor] || {}), buchstabe: e.buchstabe, zeile, seitSchritt: Math.round(im / 1000), seitAufgabe: Math.round((jetzt - e.aufgabe) / 1000), versuche: e.versuche || 0, lang, alt: lang, prozess, verlauf: e.verlauf || "", blaetter: e.blaetter || {}, stufen: stufenJetzt(e, jetzt), ...(briefSicht(br) || {}), ...(bildGeschuldet(briefSicht(br)) ? {} : { bildSchuld: false }), ...(e.kRunden ? { kRunden: e.kRunden } : {}), ...(e.versuch ? { versuch: e.versuch } : {}), ...(bild ? { bild } : {}), kontakt: kontaktVon(e, je, autor), tuer: tuerSumme(e, jetzt), ...(e.baum ? { baum: e.baum } : {}), ...(e.vorig ? { vorig: { buchstabe: e.vorig.buchstabe, aufgabeUm: e.vorig.aufgabe, bis: e.vorig.bis, blaetter: Object.keys(e.vorig.blaetter || {}).join(""), ...(e.vorig.blaetter && e.vorig.blaetter.K ? { K: { um: e.vorig.blaetter.K.um } } : {}) } } : {}), schrittUm: e.seit, aufgabeUm: e.aufgabe, kachel: kachelStufe(e, jetzt, (warten && (warten[autor] || warten["*"])) || null) }; // prettier-ignore
    }
    return o;
}
// die Tafel `werkbank.cjs schritte` (rein): eine Zeile je Macher, der längste Schritt zuerst
function schritteTafel(s) {
    const t = (x) => (x < 90 ? `${x} s` : x < 5400 ? `${Math.round(x / 60)} min` : `${(x / 3600).toFixed(1)} h`);
    const z = Object.entries(s || {}).filter(([, e]) => e && e.buchstabe).sort((a, b) => b[1].seitSchritt - a[1].seitSchritt); // ein Eintrag ohne Buchstaben fällt, nie die Tafel (Fund schnee8 18:1x)
    if (!z.length) return "SCHRITTE: kein Macher nannte der Tür einen Schritt (`werkbank.cjs schritt <I|P|E|R|K|A> \"…\"`)";
    return [`SCHRITTE ${z.length}`, ...z.map(([a, e]) => `  ${e.buchstabe.padEnd(2)} ${a.padEnd(14)} im Schritt ${t(e.seitSchritt).padEnd(7)} gesamt ${t(e.seitAufgabe).padEnd(7)} Versuche ${e.versuche}${e.lang ? " · LANG" : ""} ·${e.zeile || "—"}`)].join("\n"); // prettier-ignore
}
// (A14) EIN E AUF DER BASIS, wie es ein Macher ruft — das Beispiel des Briefs und die Probe der Selbsttests: zwei Entwürfe, die sieben
// Zahlen der Basis, drei eigene Kriterien mit Kurve und Siegen 2 · 1 · 0, keiner bricht ein MUSS → I 8.85 ↔ II 4.23, Sieger I
const NUTZWERT_BEISPIEL = "I | II ; T1 | 1/1 | 0/1 ; T5 | 5 | 20 ; T2 | 1 | 2 ; T3 | 0 | 0,5 ; W4 | 3 | 1 ; W1 | 3 | 1 ; T4 | 0 | 1 ; W2 | 1 | 0 ; W3 | 60 | 30 ; Kacheln je Gerät | zu 0/9 | P 2 | 9 | 6 ; Tür-ms | ab 0/100 | P 1 | 20 | 50 ; Zeilen | opt 0/7/14 | P 0 | 7 | 10 ; MUSS | - | -"; // prettier-ignore
function schrittSelbsttest() {
    const f = [...standUmschlagSelbsttest()];
    // (A33) der Griff folgt dem Soll: ein IST mit „REF:“ macht aus der Lücke „Studio-Bild“ keine REF-Lücke
    {
        const l = lueckeMitGriff(`fehlt: Studio-Bild${require("./mappe.cjs").LUECKE_IST}REF: wolke/x.jpg`);
        if (!l.includes("studio <name> sieh") || l.includes("referenz suche")) f.push(`der Griff der Lücke folgt dem IST statt dem Soll: ${l.slice(-90)}`); // prettier-ignore
    }
    // (A55) die Karte füllt die Werkbank: „B | auto“ nimmt alle vier, ein getippter Pfad gewinnt, ein Unbekanntes bleibt leer, die
    // Werkbank selbst ohne B bleibt ohne Bild
    {
        const q = ["r.jpg", "v.jpg", "n.jpg", null];
        const kf = (b, k) => karteFuellen(b, q, k).join(",");
        if (kf(["auto"]) !== "r.jpg,v.jpg,n.jpg," || kf(["x.jpg", "-", "auto", "s.jpg"]) !== "x.jpg,v.jpg,n.jpg,s.jpg" || kf([]) !== "r.jpg,v.jpg,n.jpg," || kf([], KARTE.werkbank) !== "" || kf(["a", "b", "c", "d"]) !== "a,b,c,d") f.push(`die Karte füllt falsch: ${kf(["auto"])} · ${kf(["x.jpg", "-", "auto", "s.jpg"])} · ${kf([], KARTE.werkbank)}`); // prettier-ignore
    }
    // (platz2 A55) das Soll-Ist füllt die Werkbank: „auto“ nimmt Soll aus der Forderung, Vorher aus dem Messer-Stand, Nachher aus dem
    // jetzt gelesenen Messer; ein getippter Wert gewinnt, eine Zelle ohne Quelle steht in `fehlt`; Mutante „K von Hand“ lässt „auto“ stehen
    {
        const st = { messer: [["Rufe bis zum ersten eigenen Bild", 'lies "x"'], ["Schale-Zeile", "a.txt"]], vorher: { "Rufe bis zum ersten eigenen Bild": { um: 1, wert: 91 }, "Schale-Zeile": { um: 1, wert: 0.5 } } }; // prettier-ignore
        const Ib = { zeilen: [["M", "Rufe bis zum ersten eigenen Bild", "≤ 25"], ["M", "Schale-Zeile", "= 0"]] };
        const Zk = [["Rufe bis zum ersten eigenen Bild", "auto", "auto", "auto"], ["Schale-Zeile", "auto", "-", "7"], ["Grund ohne Messer", "≤ 1", "auto", "0"], ["Fremdes Mass", "auto", "1", "0"]]; // prettier-ignore
        const r = kFuellen(Zk, st, { "Rufe bis zum ersten eigenen Bild": 21, "Schale-Zeile": 0 }, Ib);
        const s = r.zeilen.map((z) => z.join("|")).join(" ; ");
        if (s !== "Rufe bis zum ersten eigenen Bild|≤ 25|91|21 ; Schale-Zeile|= 0|0,5|0 ; Grund ohne Messer|≤ 1|offen|vorher ohne Messer im P (kein Vorher vor dem Tausch), nachher 0 ; Fremdes Mass|auto|1|0" || r.fehlt.length !== 1 || r.abweich.length !== 1 || r.gefuellt !== 5 || !kOffen(r.zeilen[2]) || !kOffen(r.zeilen[2]).grund) f.push(`das Soll-Ist füllt falsch: ${s} · fehlt ${r.fehlt.join(" / ")} · abweich ${r.abweich.join(" / ")} · ${r.gefuellt}`); // prettier-ignore
        if (kFuellen(Zk, st, {}, Ib, "K von Hand").zeilen[0][2] !== "auto") f.push("die Mutante „K von Hand“ füllt trotzdem");
    }
    // (werkzeug2 A91) der blinde Beobachter der Epoche: zwei Prototypen, drei Proben (eine nah am falschen) → 2 von 3; der Zufall
    // 1 von 2 je Probe; die Mutante „Epoche vertauscht“ (er liest die Antwort) trifft 3 von 3; der Nerv feuert auf dem vertauschten Jahr,
    // still auf dem eigenen; der Griff „blind epoche“ ist ein Messer
    {
        const pr = [{ jahr: 1700, m: [0, 0] }, { jahr: 2024, m: [1, 1] }];
        const pb = [{ name: "a", jahr: 1700, m: [0.1, 0] }, { name: "b", jahr: 2024, m: [0.9, 1] }, { name: "c", jahr: 2024, m: [0.2, 0.1] }];
        const r = epocheBlind(pr, pb);
        if (r.wert !== 66.7 || r.zufall !== 50 || r.fehlerA !== 108 || r.falsch.length !== 1 || r.falsch[0][2] !== 1700) f.push(`der blinde Beobachter zählt falsch: ${JSON.stringify(r)}`);
        if (epocheBlind(pr, pb.map((p) => Object.assign({}, p, { jahr: p.jahr === 1700 ? 2024 : 1700 }))).wert !== 33.3) f.push("die Mutante „Epoche vertauscht“ (die Probe trägt das andere Jahr) bleibt gleich");
        if (epocheBlind(pr, [{ name: "s", jahr: 2024, m: [[0.2, 0.1], [1, 0.9]] }]).wert !== 100) f.push("der Beobachter liest den gespiegelten Umriss nicht");
        if (epocheBlindHaelt(1700, 1700) !== null || !epocheBlindHaelt(2024, 1700) || !epocheBlindHaelt(1923, null)) f.push("der Nerv epocheBlindHaelt feuert falsch");
        const g = messerGriff("blind epoche");
        if (!g || g.art !== "blind" || messerGriff("blind") !== null) f.push(`der Griff „blind epoche“ ist kein Messer: ${JSON.stringify(g)}`);
    }
    const d = {};
    const m = new Map();
    let t = Date.parse("2026-12-05T10:00:00Z");
    // (platz8, A24a) die Zeit des Blatts: das Soll erbt seine erste Zeit, ein gelockertes Soll trägt die Zeit des Lockerns
    const z1 = blattZeit("I", { zeilen: [["M", "Pixel", "≥ 0,75 (Lin 2014)"]] }, null, 100);
    const z2 = blattZeit("I", { zeilen: [["M", "Pixel", "≥ 0,75 (Lin 2014)"]] }, z1, 200);
    const z3 = blattZeit("I", { zeilen: [["M", "Pixel", "≥ 0,5 (Lin 2014)"]] }, z2, 300);
    if (!(z2.um === 200 && z2.sollUm["≥0.75"] === 100 && z3.sollUm["≥0.5"] === 300 && blattZeit("K", {}, null, 7).um === 7)) f.push(`blattZeit: das Soll erbt seine erste Zeit nicht (${JSON.stringify([z2, z3])})`); // prettier-ignore
    const fort = (a, ev) => {
        const r = schrittFort(m.get(a), ev, t, d);
        if (r.e) m.set(a, r.e);
        return r;
    };
    fort("x", { buchstabe: "I", zeile: "Quelle" });
    t += 60e3;
    fort("x", { buchstabe: "E", zeile: "der Schnitt" });
    t += 1e3;
    if (fort("x", { zug: false }).e.buchstabe !== "R") f.push("der erste Zug nach E ist nicht R");
    t += 1e3;
    fort("x", { zug: false });
    t += 1e3;
    const drei = fort("x", { zug: false });
    if (drei.e.buchstabe !== "A?" || !drei.zeile) f.push(`drei Züge ohne Ziel: ${drei.e.buchstabe}, Zeile ${!!drei.zeile}`);
    if (fort("y", { zug: true }).e.buchstabe !== "R") f.push("ein Zug ohne Ruf ist nicht R (abgeleitet)");
    // DER ABGELEITETE SCHRITT: ein Lese-Akt beginnt mit I, ein Tausch ist R, ein Bild K, ein Lese-Akt mitten in K bleibt K, „A?“ bleibt
    const ab = ["lesen", "tausch", "bild", "lesen", "studio", "sieh"].map((art) => fort("o", { art }).e.buchstabe).join("");
    if (ab !== "IRKKRK") f.push(`die Arten lesen · tausch · bild · lesen · studio · sieh setzen ${ab} statt IRKKRK`);
    // (e) werk 18: nach der Landung trägt das Bild (K) und der Zug (R) die Blätter der Aufgabe weiter — die Kachel nennt kein Blatt „fehlt“
    const gelandet = { buchstabe: "A", zeile: "gelandet", seit: t, aufgabe: t - 60e3, versuche: 0, an: [], verlauf: "IPERKA", blaetter: { I: 1, P: 1, E: 1, K: 1 } }; // prettier-ignore
    m.set("e5", gelandet);
    const e5 = fort("e5", { art: "bild" }).e;
    m.set("e6", gelandet);
    const e6 = fort("e6", { zug: true }).e;
    if (e5.buchstabe !== "K" || Object.keys(e5.blaetter).join("") !== "IPEK" || e5.aufgabe !== t - 60e3 || e6.buchstabe !== "R" || Object.keys(e6.blaetter).join("") !== "IPEK") f.push(`nach der Landung fallen die Blätter: ${JSON.stringify([e5.buchstabe, e5.blaetter, e6.buchstabe, e6.blaetter])}`); // prettier-ignore
    fort("o", { lande: "Kopf" });
    if (fort("o", { art: "lesen" }).e.buchstabe !== "A" || fort("o", { buchstabe: "I", zeile: "neu" }).e.aufgabe !== t) f.push("nach A beginnt ein Lese-Akt eine neue Aufgabe (nur `schritt I` darf es, werk10)"); // prettier-ignore
    m.set("q", { ...m.get("o"), buchstabe: "A?" });
    if (fort("q", { art: "tausch" }).e.buchstabe !== "A?") f.push("ein Tausch überschreibt „A?“ (das Wort des Machers)");
    // (platz5 A35) HEIM STUMM: der Grund aus beiden Absagen, still sonst; der Spiegel ohne Tausch urteilt, mit Tausch HALT (Mutante „Tür egal“ landet)
    if (!heimStumm("WELT: --geraet X: kein Wächter dieses Geräts im Raum (…)") || !/seit 09:51/.test(heimStumm("--geraet X: HEIM STUMM seit 09:51 — …") || "") || heimStumm("die Tür :4471 antwortet nicht")) f.push("heimStumm liest die Absage des Raums falsch"); // prettier-ignore
    const sp0 = { e: { ...m.get("o"), aufgabe: t - 5e3 }, seit: t - 5e3 };
    const buch0 = [{ autor: "platz5", art: "tausch", um: t - 1e3 }, { autor: "platz6", art: "tausch", um: t }];
    if (!spiegelStand(sp0, "platz5", "stumm", buch0, t).spiegel.fremd) f.push("der Spiegel landet einen Lauf, dessen Tausch an der stummen Tür lebt");
    if (spiegelStand(sp0, "platz5", "stumm", buch0, t, "Tür egal").spiegel.fremd || spiegelStand(sp0, "platz5", "stumm", [{ autor: "platz5", art: "tausch", um: t - 9e3 }], t).spiegel.fremd) f.push("der Spiegel hält einen Lauf ohne Tausch an (fremder Platz oder früherer Lauf)"); // prettier-ignore
    if (!spiegelStand(sp0, "platz5", "stumm", [], t).schritte.platz5) f.push("der Spiegel trägt den Stand des Machers nicht");
    // (platz5 A35) K-SOLL: die blanke „2“ erbt „≤ 2 s“ der Forderung und 0,7 steht im Soll; „= 2“ und eine fremde Zahl bleiben; die Mutante urteilt blank, der Nerv feuert dort
    {
        const kI = { zeilen: [["M", "Sekunden bis zur Absage eines Griffs der Welt", "≤ 2 s"]] };
        const kz = (s) => blattNorm("K", { zeilen: [["Sekunden bis zur Absage eines Griffs", s, "15", "0,7"]] }, { I: kI }).blatt;
        const kE = kz("2"), kG = kz("= 2"), kF = kz("3"); // prettier-ignore
        if (!kE || kE.zeilen[0][1] !== "≤ 2 s" || !/^1 von 1/.test(kE.summe)) f.push(`K-Soll: die blanke 2 erbt die Forderung ≤ 2 s nicht (${kE && kE.zeilen[0][1]} · ${kE && kE.summe})`); // prettier-ignore
        if (!kG || kG.zeilen[0][1] !== "= 2" || !kF || kF.zeilen[0][1] !== "3") f.push("K-Soll: ein geschriebenes „= 2“ oder eine fremde Zahl erbt die Forderung");
        kSollMutante = "K-Soll eigen";
        const kM = kz("2");
        kSollMutante = null;
        if (!kM || kM.zeilen[0][1] !== "2") f.push("K-Soll: die Mutante „K-Soll eigen“ erbt doch");
        const kRoh = [["Sekunden bis zur Absage eines Griffs", "2", "15", "0,7"]];
        if (!/^NERV K-SOLL/.test(kSollHaelt(kRoh, kI)) || kSollHaelt([["Sekunden bis zur Absage eines Griffs", "≤ 2 s", "15", "0,7"]], kI) || kSollHaelt(kRoh, {})) f.push("der Nerv K-SOLL feuert nicht am blanken Soll oder ohne Bruch"); // prettier-ignore
        const kU = landeUrteil({ blaetter: { I: kI, K: { zeilen: kRoh } }, kRunden: [1] }, "p1", "Sieger II");
        if (!kU || !kU.nervK || !/1 von 1 im Soll/.test(kU.zeile || "")) f.push(`K-Soll: landeUrteil urteilt am blanken Soll (${kU && kU.zeile})`);
        // (A133) die Zeile trägt die Schranke, das I nicht: „Dreiecke Stufe 1 | 620 | 700 | 576“ ist im Soll ≤ 620 der Zeile
        const kZ = [["Dreiecke Stufe 1", "620", "700", "576"]], kP = [{ name: "Dreiecke der Stufe 1", soll: "≤ 620" }]; // prettier-ignore
        const kZU = landeUrteil({ blaetter: { I: { zeilen: [] }, K: { zeilen: kZ } }, kRunden: [1] }, "p1", "Sieger II", [], null, kP);
        kSollMutante = "Zeile blind";
        const kZB = landeUrteil({ blaetter: { I: { zeilen: [] }, K: { zeilen: kZ } }, kRunden: [1] }, "p1", "Sieger II", [], null, kP);
        kSollMutante = null;
        if (!kZU || !/1 von 1 im Soll/.test(kZU.zeile || "") || !kZU.nervK || !kZB || /1 von 1 im Soll/.test(kZB.zeile || "")) f.push(`K-Soll der Zeile: „620“ erbt „≤ 620“ der Zeile nicht oder die Mutante „Zeile blind“ erbt doch (${kZU && kZU.zeile} · ${kZB && kZB.zeile})`); // prettier-ignore
    }
    // (werkzeug2 A45) eine Größe ohne Zahl hält GRÜN (STUFE beim Namen), „ohne Sprosse“ nie; die Mutante „ohne Urteil landet“ schließt GRÜN
    {
        const oI = { zeilen: [["M", "Fehler im Lauf", "≤ 0"]] };
        const oS = (k) => ({ blaetter: { I: oI, K: { zeilen: k } }, kRunden: [1] });
        const oK = [["Fehler im Lauf", "≤ 0", "2", "0"], ["Zeit", "≤ 1", "2", "?"], ["ohne Sprosse", "ein Apparat-Kopf", "—", "—"]];
        const oU = landeUrteil(oS(oK), "p1", "Sieger I");
        const oG = landeUrteil(oS([oK[0], oK[2]]), "p1", "Sieger I");
        urteilMutante = "ohne Urteil landet";
        const oM = landeUrteil(oS(oK), "p1", "Sieger I");
        urteilMutante = null;
        if (!oU || oU.urteil !== "STUFE" || oU.ganz || !/Zeit ohne Urteil/.test(oU.offen.join(" "))) f.push(`A45: eine Größe ohne Zahl landet GRÜN (${oU && oU.urteil} · ${oU && oU.offen})`); // prettier-ignore
        if (!oG || oG.urteil !== "GRÜN") f.push(`A45: „ohne Sprosse“ hält GRÜN (${oG && oG.urteil} · ${oG && oG.grund})`);
        if (!oM || oM.urteil !== "GRÜN") f.push(`A45: die Mutante „ohne Urteil landet“ fällt nicht (${oM && oM.urteil})`);
    }
    if (!fort("x", { buchstabe: "Q" }).fehler) f.push("Q gilt als Buchstabe");
    schrittAn(m, "x", "nimm die Kehle mit", "radeon", t);
    if (schrittAbholen(m, "x").length !== 1 || schrittAbholen(m, "x").length !== 0) f.push("die Zeile des Koordinators kommt nicht genau einmal");
    fort("z", { buchstabe: "P", zeile: "Chokepoint" });
    t += 25e3;
    if (schrittBild(m, d, t).z.lang) f.push("P nach 25 s trägt schon ALT");
    if (!schrittBild(m, d, t + PROZESS.altMs, { z: { seit: t + PROZESS.altMs } }).z.lang) f.push("P nach 30 min trägt kein ALT");
    // der beendete Macher verlässt das Feld (brief1 „K“ 6 248 s ohne Kontakt), der gelandete nach aMs, ein Akt an der Tür hält ihn
    fort("k", { buchstabe: "K", zeile: "Abnahme" });
    fort("a", { lande: "Kopf" });
    t += 6248e3;
    if (schrittBild(m, d, t).k) f.push("ein Macher 6 248 s ohne Kontakt steht noch im Feld");
    if (!schrittBild(m, d, t, { k: { seit: t - 60e3 } }).k) f.push("ein Akt an der Tür vor 60 s hält den Macher nicht im Feld");
    fort("a2", { lande: "Kopf" });
    if (!schrittBild(m, d, t + 120e3).a2 || schrittBild(m, d, t + SCHRITT.aMs + 1e3).a2) f.push("„A“ steht nicht genau aMs nach der Landung");
    schrittAltern(m, {}, t);
    if (m.has("k") || !m.has("a2")) f.push("das Altern räumt den Beendeten nicht oder den Frischen");
    // EIN BAUM, EIN MACHER: der Geist des Halters („studio“ auf K) und der alte Name fallen, sobald der Macher aus seinem Baum spricht
    const g = new Map();
    const gf = (a, ev) => g.set(a, schrittFort(g.get(a), ev, t, {}).e);
    gf("studio", { art: "bild" });
    gf("reh-gestalt", { buchstabe: "P", zeile: "Kasten" });
    gf("folge", { art: "tausch" });
    for (const a of ["studio", "reh-gestalt", "folge"]) schrittBaum(g, a, a === "folge" ? "mp" : "gtx-reh");
    gf("reh-gestalt3", { art: "studio" });
    const fiel = schrittBaum(g, "reh-gestalt3", "gtx-reh").sort().join();
    if (fiel !== "reh-gestalt,studio" || [...g.keys()].sort().join() !== "folge,reh-gestalt3" || g.get("reh-gestalt3").buchstabe !== "R") f.push(`ein Baum, ein Macher: fiel ${fiel || "—"}, stehen ${[...g.keys()].join()} (${g.get("reh-gestalt3") && g.get("reh-gestalt3").buchstabe})`); // prettier-ignore
    gf("meister", { art: "bild" });
    if (schrittBaum(g, "meister", "mp").length || !g.has("folge")) f.push("ein Name ohne Ziffer nimmt dem Baum einen Eintrag");
    // DER PROZESS HAT NERVEN: der Werktisch, der Rückfall, der alte Buchstabe, der Brief — jede Wunde steht genau über ihrer Schwelle
    const p = new Map();
    const T0 = t;
    const pf = (a, ev, um) => p.set(a, schrittFort(p.get(a), ev, um, {}).e);
    const briefe = { holz: { studio: "fachwerk", um: T0 - 60e3 } };
    pf("holz3", { buchstabe: "R", zeile: "der Schnitt" }, T0);
    pf("holz3", { art: "tausch" }, T0 + 25 * 60e3);
    const W = (a, um, je = {}) => prozessWunden(a, p.get(a), je, um, briefe).join(" | ");
    const w29 = W("holz3", T0 + 29 * 60e3);
    const w31 = W("holz3", T0 + 31 * 60e3);
    if (/Werktisch|ALT/.test(w29) || !/Werktisch/.test(w31) || !/ALT/.test(w31)) f.push(`Werktisch und ALT an der Schwelle 30 min: 29 → ${w29 || "—"} · 31 → ${w31 || "—"}`);
    pf("holz3", { art: "studio" }, T0 + 40 * 60e3);
    pf("holz3", { buchstabe: "K", zeile: "Abnahme" }, T0 + 41 * 60e3);
    if (W("holz3", T0 + 50 * 60e3)) f.push(`nach Studio-Zug und neuem Buchstaben steht noch: ${W("holz3", T0 + 50 * 60e3)}`);
    const r84 = W("holz3", T0 + 84 * 60e3, { holz3: { seit: T0 + 83 * 60e3 } });
    const r101 = W("holz3", T0 + 101 * 60e3, { holz3: { seit: T0 + 100 * 60e3 } });
    if (/Rückfall/.test(r84) || !/Rückfall/.test(r101)) f.push(`Rückfall an der Schwelle 60 min ohne Tausch und Bild: 84 → ${r84 || "—"} · 101 → ${r101 || "—"}`);
    if (W("holz3", T0 + 120 * 60e3)) f.push("ein Macher ohne Kontakt seit 20 min trägt noch Wunden");
    pf("leib4", { buchstabe: "I", zeile: "Quelle" }, T0);
    if (!/ohne Brief/.test(W("leib4", T0 + 60e3)) || /ohne Brief/.test(W("holz3", T0 + 31 * 60e3))) f.push("ohne Brief: nicht beim Buch ohne Brief, oder beim Buch mit Brief");
    pf("folge", { buchstabe: "I", zeile: "" }, T0);
    if (W("folge", T0 + 90 * 60e3, { folge: { seit: T0 + 90 * 60e3 } })) f.push("ein Name ohne Ziffer (Folge, Meister) trägt Prozess-Wunden");
    // DIE REIHE AN DER TÜR: zwei Fragen nach dem Tausch schweigen, die dritte steht mit Zahl und Arten; ein Tausch schließt die Reihe,
    // 30 min Ruhe auch; die Folge trägt keine; die Tür je Macher summiert die Stunde (einheit 10: 9 probe + 20 eval ≈ 170 s)
    const tr = new Map();
    const ta = (a, weg, s, um) => tuerAkt(tr, a, weg, s * 1000, um);
    ta("einheit10", "/tausch", 8, T0);
    ta("einheit10", "/probe", 12, T0 + 60e3);
    ta("einheit10", "/eval", 2, T0 + 90e3);
    const wr = (um) => prozessWunden("einheit10", tr.get("einheit10"), { einheit10: { seit: um } }, um).join(" | ");
    if (/Reihe/.test(wr(T0 + 95e3))) f.push(`zwei Fragen nach dem Tausch stehen schon als Reihe: ${wr(T0 + 95e3)}`);
    ta("einheit10", "/probe", 14, T0 + 120e3);
    if (!/^Reihe an der Tür — 3 Akte ohne Tausch \(probe 2 · eval 1\), 28 s Tür/.test(wr(T0 + 125e3))) f.push(`die dritte Frage steht nicht als Reihe mit Zahl und Arten: ${wr(T0 + 125e3) || "—"}`); // prettier-ignore
    const su = tuerSumme(tr.get("einheit10"), T0 + 125e3);
    if (su.s !== 36 || su.frageS !== 28 || su.n !== 4) f.push(`die Tür je Macher summiert nicht 36 s, davon 28 s Fragen, 4 Akte: ${JSON.stringify(su)}`);
    if (tuerSumme(tr.get("einheit10"), T0 + 2 * 3600e3).n) f.push("die Tür je Macher trägt Akte älter als eine Stunde");
    if (!/Reihe an der Tür/.test(schrittBild(tr, {}, T0 + 125e3, { einheit10: { seit: T0 + 125e3 } }).einheit10.zeile)) f.push("die Zeile im Leitstand nennt die Reihe nicht");
    ta("einheit10", "/tausch", 8, T0 + 150e3);
    if (/Reihe/.test(wr(T0 + 155e3))) f.push("ein Tausch schließt die Reihe nicht");
    for (const w of ["/eval", "/bild", "/probe"]) ta("einheit10", w, 1, T0 + 160e3);
    if (!/Reihe/.test(wr(T0 + 161e3)) || /Reihe/.test(wr(T0 + 160e3 + PROZESS.altMs + 1e3))) f.push("eine Reihe nach dem Tausch steht nicht, oder sie steht nach 30 min Ruhe noch"); // prettier-ignore
    if (ta("folge", "/eval", 5, T0) || tr.has("folge")) f.push("die Folge trägt eine Reihe");
    // DAS BLATT DES SCHRITTS: der Nutzwert des Hauses (artifacts/meister-0612/konzept-takt6.md: G 5·4·3·2·1, I 122 ↔ II 97) rechnet die
    // Tür nach, der Pfad des Kastens steht markiert, Soll-Ist urteilt je Zahl; die Blätter reisen durch die Aufgabe, eine neue räumt sie
    const bl = new Map();
    const bf = (ev) => {
        const r = schrittFort(bl.get("m"), ev, t, {});
        if (r.e) bl.set("m", r.e);
        return r;
    };
    bf({ buchstabe: "I", zeile: "Quelle", blatt: { zeilen: [["M", "Kacheln mit Methode-Stand", "≥ 9"], ["W", "Verlauf", "6 Marken"]], quelle: ["Few 2006", "2–5 Bereiche"], referenz: "haus/a.jpg", profi: ["Bild neben Referenz", "ISO 3664 2009"] } });
    bf({ buchstabe: "P", blatt: { zeilen: [["Form", "Zeile", "Tabelle", "Bild"], ["Weg", "Eintrag", "eigener"]], pfad: [2, 1], vorversuch: ["Form", "node"] } });
    const nw = bf({ buchstabe: "E", blatt: blattText("E", NUTZWERT_BEISPIEL).roh });
    const E = nw.e && nw.e.blaetter.E;
    if (!E || E.zeilen[4].slice(2).join() !== "8.85,4.23" || JSON.stringify(E.mark) !== "[[4,2]]") f.push(`der Nutzwert auf der Basis rechnet nicht I 8.85 ↔ II 4.23 mit I markiert: ${JSON.stringify(E && E.zeilen[4])} · ${JSON.stringify(E && E.mark)}`); // prettier-ignore
    const P = bl.get("m").blaetter.P;
    if (JSON.stringify(P.mark) !== "[[0,2],[1,1]]" || !/aus 6 Kombinationen/.test(P.summe)) f.push(`der Pfad des Kastens: ${JSON.stringify(P.mark)} · ${P.summe}`);
    bf({ buchstabe: "R", zeile: "Schnitt" });
    const K = bf({ buchstabe: "K", blatt: { zeilen: [["Kacheln", "≥ 9", "0", "9"], ["p95", "≤ 33 ms", "48", "41,5"], ["Gefühl", "gut", "", "gut"]] } }).e.blaetter.K; // prettier-ignore
    if (JSON.stringify([K.mark, K.rot]) !== "[[[0,3]],[[1,3]]]") f.push(`Soll-Ist urteilt nicht ≥ 9 bei 9 grün, ≤ 33 bei 41,5 rot, ein Wort ohne Zahl ohne Urteil: ${JSON.stringify([K.mark, K.rot])}`); // prettier-ignore
    const bb = schrittBild(bl, {}, t).m;
    if (bb.verlauf !== "IPERK" || Object.keys(bb.blaetter).join("") !== "IPEK") f.push(`Verlauf ${bb.verlauf} · Blätter ${Object.keys(bb.blaetter).join("")} statt IPERK · IPEK`);
    for (const [ev, was] of [[{ buchstabe: "R", blatt: { zeilen: [] } }, "ein Blatt an R"], [{ buchstabe: "I", blatt: { zeilen: [["W", "x", "1"]] } }, "ein Pflichtenheft ohne M"], [{ buchstabe: "P", blatt: { zeilen: [["F", "a", "b"]], pfad: [3] } }, "ein Pfad außerhalb der Lösungen"], [{ buchstabe: "E", blatt: { kriterien: [["A", 1]], varianten: [["I", [5]], ["II", [4]]] } }, "eine Note aus dem Bauch"], [{ buchstabe: "K", blatt: { zeilen: Array(10).fill(["a", "1", "1", "1"]) } }, "zehn Größen in einem Soll-Ist für neun"]]) // prettier-ignore
        if (!bf(ev).fehler) f.push(`${was} gilt als Blatt`);
    bf({ lande: "Kopf" });
    bf({ buchstabe: "I", zeile: "neue Aufgabe" });
    const nb = schrittBild(bl, {}, t).m;
    if (nb.verlauf !== "I" || Object.keys(nb.blaetter).length) f.push(`die neue Aufgabe trägt Verlauf ${nb.verlauf} und Blätter ${Object.keys(nb.blaetter).join("")} der alten`); // prettier-ignore
    // DIE KACHEL: klein bis 5 min ohne Lebenszeichen, orange ab 5, rot ab 10 — ein Tausch löscht sie; ein Lese-Akt nicht (fluss40 stand
    // 405 s im selben Schritt, die Farbe wechselte nie); ein R seit 40 min mit Tausch vor 1 min ist klein; die Reihe der Tür und die
    // laufende Landung färben „wartet“, nie rot; nach „A“ klein; das Wort trägt Koordinator und Macher, dieselbe Kennung je Stillstand
    const kk = new Map();
    const T1 = t;
    const kf = (ev, um) => kk.set("k9", schrittFort(kk.get("k9"), ev, um, {}).e);
    const st = (um, w) => schrittBild(kk, {}, um, {}, {}, w || {}).k9.kachel.stufe;
    kf({ buchstabe: "R", zeile: "der Schnitt" }, T1);
    const stufen = [4, 5, 9, 10].map((m) => st(T1 + m * 60e3)).join();
    if (stufen !== "klein,orange,orange,rot") f.push(`die Stufen nach 4 · 5 · 9 · 10 min: ${stufen}`);
    kf({ art: "lesen" }, T1 + 11 * 60e3);
    if (st(T1 + 11 * 60e3 + 1) !== "rot") f.push("ein Lese-Akt löscht Rot (wer nur fragt, regt die Arbeit nicht)");
    kf({ art: "tausch" }, T1 + 39 * 60e3);
    if (st(T1 + 40 * 60e3) !== "klein") f.push("R seit 40 min mit Tausch vor 1 min steht nicht klein — Rot erlischt nicht beim Lebenszeichen");
    if (st(T1 + 52 * 60e3, { k9: "tür" }) !== "wartet" || st(T1 + 52 * 60e3, { "*": "welt heilt" }) !== "wartet") f.push("die Reihe der Tür oder die Heilung färbt nicht „wartet“"); // prettier-ignore
    kf({ art: "landet" }, T1 + 50 * 60e3);
    if (st(T1 + 53 * 60e3) !== "wartet" || st(T1 + 61 * 60e3) !== "rot") f.push(`die laufende Landung: 3 min ${st(T1 + 53 * 60e3)} (soll wartet), 11 min ${st(T1 + 61 * 60e3)} (soll rot)`); // prettier-ignore
    kf({ lande: "Kopf" }, T1 + 52 * 60e3);
    if (st(T1 + 55 * 60e3) !== "klein") f.push("nach „A“ steht die Kachel nicht klein");
    kf({ buchstabe: "K", zeile: "Abnahme" }, T1 + 100 * 60e3);
    const rotBild = schrittBild(kk, {}, T1 + 111 * 60e3).k9;
    const w1 = kachelWort("k9", rotBild, "RADEON");
    const w2 = kachelWort("k9", schrittBild(kk, {}, T1 + 115 * 60e3).k9, "RADEON");
    if (w1.an.join() !== "k9" || w1.um !== w2.um || !/^ROT k9 — 11 min ohne Lebenszeichen in „K“/.test(w1.text) || !w1.stoss) f.push(`das Wort der roten Kachel: ${JSON.stringify(w1)}`); // prettier-ignore
    // DAS BLATT IN EINER ZEILE: der Text ergibt dasselbe Blatt wie das JSON (der Nutzwert von takt 6: I 122 ↔ II 97, der Pfad 2·1)
    const tx = (b, s) => { const r = blattText(b, s); return r.fehler ? r : blattNorm(b, r.roh); }; // prettier-ignore
    const tI = tx("I", "M Kacheln mit Methode-Stand | ≥ 9 ; W Verlauf | 6 Marken ; Q Few 2006 | 2–5 Bereiche ; REF | haus/bullet.png ; PROFI | Bullet Graph | Few 2006").blatt;
    const tP = tx("P", "Form | Zeile | *Tabelle | Bild\nWeg | *Eintrag | eigener\nVorversuch | Form | node").blatt;
    const tE = tx("E", NUTZWERT_BEISPIEL).blatt;
    const tK = tx("K", "Kacheln | ≥ 9 | 0 | 9 ; p95 | ≤ 33 ms | 48 | 41,5").blatt;
    if (!tI || tI.summe !== "1 M · 1 W" || !tP || JSON.stringify(tP.mark) !== JSON.stringify(P.mark) || !tE || tE.zeilen[4].slice(2).join() !== "8.85,4.23" || !tK || JSON.stringify([tK.mark, tK.rot]) !== "[[[0,3]],[[1,3]]]") f.push(`das Blatt als Text: I ${tI && tI.summe} · P ${tP && JSON.stringify(tP.mark)} · E ${tE && tE.zeilen[4]} · K ${tK && JSON.stringify([tK.mark, tK.rot])}`); // prettier-ignore
    if (!tx("P", "Form | Zeile | Tabelle").fehler || !blattText("K", " ; ").fehler) f.push("ein Kasten ohne Stern oder ein leerer Text gilt als Blatt");
    // (platz7 A29) DIE KARTE AUS DEM BRIEF: die Werkbank selbst (Brief von platz7 A29) trägt kein Bild, ein Ort der Welt genau vier, ohne Brief vier
    {
        const wb = karteBilder({ ort: "scripts/lib/schritt.cjs blattNorm", werktisch: "ohne Studio: Apparat der Werkbank" });
        const welt = karteBilder({ ort: "eingefädelt am Markt", werktisch: "ohne Studio: Tür 4851" });
        const kA = (bilder, karte) => blattNorm("A", { bilder, noten: [["F", 8, "x"]], lehre: "l" }, { karte });
        const fall = [!kA([], wb).fehler, !kA(["a", "b", "c", "d"], wb).fehler, !!kA(["a", "b", "c"], welt).fehler, !!kA([], welt).fehler, !!kA([], undefined).fehler, wb === 0 && welt === 4 && karteBilder({ ort: "x", werktisch: "ohne Studio: die Werkbank selbst, Tür 4496" }) === 0 && karteBilder(null) === 4 && karteBilder({ ort: "x", werktisch: "Studio baum" }) === 4]; // prettier-ignore
        karteMutante = "vier immer";
        const mutant = !!kA([], wb).fehler;
        karteMutante = null;
        if (fall.some((x) => !x) || !mutant) f.push(`die Karte ist keine Funktion des Briefs: Fälle ${fall.map((x) => (x ? 1 : 0)).join("")} (Soll 111111) · Mutante „vier immer“ ${mutant ? "rot" : "still"} (Soll rot)`); // prettier-ignore
        // (platz6 A124) die Schuld des Bildes: die Werkbank selbst und eine Zeile ohne Welt schulden keins, Welt, Studio und ein
        // unbekannter Brief eines; die Mutante „nie geschuldet“ ließe die Welt-Zeile in R ohne Bild still — sie muss auffallen
        const sB = [[{ ort: "x", werktisch: "ohne Studio: Apparat der Werkbank" }, false], [{ ort: "", werktisch: "", ohneWelt: "Werkzeug der Landung" }, false], [{ ort: "eingefädelt am Markt", werktisch: "ohne Studio: Tür 4851" }, true], [{ ort: "", werktisch: "garage", ohneWelt: "nur der Einbau" }, true], [{ ort: "", werktisch: "" }, true], [null, true]]; // prettier-ignore
        const sF = sB.map(([s, soll]) => (bildGeschuldet(s) === soll ? 1 : 0)).join("");
        bildMutante = "nie geschuldet";
        const sM = !bildGeschuldet(sB[2][0]);
        bildMutante = null;
        if (sF !== "111111" || !sM) f.push(`die Schuld des Bildes ist keine Funktion des Briefs: Fälle ${sF} (Soll 111111) · Mutante „nie geschuldet“ ${sM ? "rot" : "still"} (Soll rot)`); // prettier-ignore
        // der Vergleich mit einem Wort davor (C3 b51ca5cdfd „Abw ≤ 0,1 Grad“, 0,117 → 0,055): im Soll und besser; Mutante „Wort davor blind“ schlechter
        const c3 = richtungZeile(["Kimm", "Abw ≤ 0,1 Grad", "0,117", "0,055"]) || {};
        const pfeil = sollTeile("4 -> 0");
        richtungMutante = "Wort davor blind";
        const c3m = richtungZeile(["Kimm", "Abw ≤ 0,1 Grad", "0,117", "0,055"]) || {};
        richtungMutante = null;
        if (!(c3.imSoll && c3.richtung === "besser") || c3m.richtung !== "schlechter" || pfeil.v !== "=") f.push(`das Soll mit Wort davor: ${c3.richtung}/${c3.imSoll} (Soll besser/true) · Mutante ${c3m.richtung} (Soll schlechter) · „4 -> 0“ ${pfeil.v} (Soll =)`); // prettier-ignore
    }
    // (kachel1) die Quelle steht am Pflichtenheft, das Referenzbild als Name — ohne Quelle, ohne Jahr oder ohne Zahl kein I-Blatt
    if (!tI || JSON.stringify([tI.quelle, tI.referenz, tI.zeilen.length]) !== '[["Few 2006","2–5 Bereiche"],"haus/bullet.png",2]') f.push(`die Quelle am Pflichtenheft: ${JSON.stringify(tI && [tI.quelle, tI.referenz, tI.zeilen.length])}`); // prettier-ignore
    for (const s of ["M a | ≥ 1", "M a | ≥ 1 ; Q Few | 3 Bereiche", "M a | ≥ 1 ; Q Few 2006 | viele"]) if (!tx("I", s).fehler) f.push(`„${s}“ gilt als Pflichtenheft (Quelle ohne Jahr oder Zahl)`); // prettier-ignore
    const kJ = blattNorm("A", { bilder: ["a", "b", "c", "d"], noten: [["F", 8, "x"]], lehre: "l", journal: [["I", 180.4, 5000], ["Brief", 60, 1], ["K", -3, 9]] }).blatt; // prettier-ignore
    if (!kJ || JSON.stringify(kJ.journal) !== '[["I",180,5000],["K",0,9]]') f.push(`das Journal der Karte nimmt nur IPERKA mit s und Tokens: ${JSON.stringify(kJ && kJ.journal)}`); // prettier-ignore
    // (mappe2) UMWEG · QUELLE · GRIFF im Blatt A weist der Ruf ab — sie stehen im Commit-Rumpf, EIN Fach
    const aR = blattText("A", "B | a | b | c | d ; N F | 8 | x ; LEHRE | l ; GRIFF | g");
    const aN = aR.roh && blattNorm("A", aR.roh);
    if (!aN || !aN.fehler || !/GRIFF stehen im Commit-Rumpf/.test(aN.fehler)) f.push(`das Blatt A nimmt GRIFF noch an: ${JSON.stringify(aN)}`);
    // (kachel1) das Journal der Stufen: I 3 min · P 1 min · E 2 min, die laufende R bis jetzt; eine neue Aufgabe beginnt leer
    const jm = new Map();
    const jf = (ev, um) => jm.set("j1", schrittFort(jm.get("j1"), ev, um, {}).e);
    jf({ buchstabe: "I", zeile: "q", blatt: blattText("I", "M a | ≥ 1 ; Q Few 2006 | 3 Bereiche ; REF | haus/a.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009").roh }, t);
    jf({ buchstabe: "I", zeile: "noch I" }, t + 60e3);
    jf({ buchstabe: "P", blatt: { zeilen: [["F", "a", "b"]], pfad: [1], vorversuch: ["F", "node"] } }, t + 3 * 60e3);
    jf({ buchstabe: "E", blatt: blattText("E", NUTZWERT_BEISPIEL).roh }, t + 4 * 60e3);
    jf({ art: "tausch" }, t + 6 * 60e3);
    const js = schrittBild(jm, {}, t + 10 * 60e3).j1.stufen;
    if (JSON.stringify(js) !== '{"I":180,"P":60,"E":120,"R":240}') f.push(`das Journal der Stufen (I 180 · P 60 · E 120 · R 240 s): ${JSON.stringify(js)}`);
    jf({ lande: "Kopf" }, t + 12 * 60e3);
    jf({ buchstabe: "I", zeile: "neu" }, t + 13 * 60e3);
    if (JSON.stringify(schrittBild(jm, {}, t + 14 * 60e3).j1.stufen) !== '{"I":60}') f.push(`die neue Aufgabe trägt das Journal der alten: ${JSON.stringify(schrittBild(jm, {}, t + 14 * 60e3).j1.stufen)}`); // prettier-ignore
    // (platz5 A134) KEIN BLATT IST FÄLLIG: I mit Blatt → R (Tausch) → K (Bild) → gelandet — die Kachel nennt an keiner Stelle ein Blatt
    const fb = new Map();
    const ff = (ev) => fb.set("m3", schrittFort(fb.get("m3"), ev, t, {}).e);
    const fehltBei = () => schrittBild(fb, {}, t, {}, { m: { studio: null, um: t - 1, fuenf: {}, ort: "Markt Daetert 1 von 5 → 5 von 5" } }).m3; // prettier-ignore
    ff({ buchstabe: "I", zeile: "Quelle", blatt: { zeilen: [["M", "a", "≥ 1"]], quelle: ["Few 2006", "2–5 Bereiche"], referenz: "haus/a.jpg", profi: ["Bild neben Referenz", "ISO 3664 2009"] } });
    const f0 = fehltBei().fehlt;
    ff({ art: "tausch" });
    const f1 = fehltBei().fehlt;
    ff({ art: "bild" });
    const f2 = fehltBei().fehlt;
    ff({ lande: "Kopf" });
    const sa = fehltBei();
    if ([f0, f1, f2, sa.fehlt].some((x) => x !== undefined) || sa.ort !== "Markt Daetert 1 von 5 → 5 von 5") f.push(`fällige Blätter: I ${f0} · R ${f1} · K ${f2} · A ${sa.fehlt} (Soll keines, platz5 A134), Ort ${sa.ort}`); // prettier-ignore
    if (!/Ort: „Markt Daetert 1 von 5 → 5 von 5“; EIN Tausch/.test((kachelWort("m3", { ...sa, buchstabe: "K", zeile: "k", kachel: { stillS: 660, um: t } }, "R") || {}).text)) f.push("das rote Wort trägt den Ort nicht"); // prettier-ignore
    // DER STOSS IN I FÄLLT (werk 16): rot in „I“ legt kein Wort, rot in „R“ eines
    if (kachelWort("m3", { ...sa, buchstabe: "I", zeile: "k", kachel: { stillS: 660, um: t } }, "R") || !kachelWort("m3", { ...sa, buchstabe: "R", zeile: "k", kachel: { stillS: 660, um: t } }, "R")) f.push("der Stoß spricht noch in „I“ oder nicht mehr in „R“"); // prettier-ignore
    // DIE ZWISCHENPRÄSENTATION: I P E mit Blatt → R (abgeleitet) legt EIN Wort an den Koordinator mit Ort, Forderung, Pfad, Sieger —
    // dieselbe Kennung bei jedem Abgleich der Aufgabe; in I, P, E spricht sie nie
    const pm = new Map();
    const zp = (a, ev) => pm.set(a, schrittFort(pm.get(a), ev, t, {}, a).e);
    const brief = { p: { um: t - 1, fuenf: {}, ort: "Markt Daetert p95 71,6 → ≤ 33 ms" } };
    zp("p1", { buchstabe: "I", zeile: "q", blatt: blattText("I", "M Bild je Buch | ≤ 33 ms ; W Rest | 0 ; Q Few 2006 | 2–5 Bereiche ; REF | haus/a.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009").roh });
    zp("p1", { buchstabe: "P", zeile: "k", blatt: blattText("P", "Takt | fest | *nach Budget ; Vorversuch | Takt | node").roh });
    const vorP = praesentWort("p1", schrittBild(pm, {}, t, {}, brief).p1, "RADEON");
    zp("p1", { buchstabe: "E", zeile: "e", blatt: blattText("E", NUTZWERT_BEISPIEL).roh });
    zp("p1", { art: "tausch" });
    const halt = praesentWort("p1", schrittBild(pm, {}, t + 5e3, {}, brief).p1, "RADEON"); // (A37) ohne Ergebnis des Vorversuchs wartet das Tor
    zp("p1", { buchstabe: "R", zeile: "Takt hält 30 ms" });
    const pw = praesentWort("p1", schrittBild(pm, {}, t + 5e3, {}, brief).p1, "RADEON");
    zp("p2", { buchstabe: "I", zeile: "q", blatt: blattText("I", "M a | ≥ 1 ; Q Few 2006 | 2–5 Bereiche ; REF | haus/a.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009").roh });
    zp("p2", { art: "bild" });
    const pw2 = praesentWort("p2", schrittBild(pm, {}, t, {}, brief).p2, "RADEON");
    zp("p3", { art: "tausch" });
    const pw3 = praesentWort("p3", schrittBild(pm, {}, t, {}, brief).p3, "RADEON");
    if (vorP || halt || !pw || pw.an.join() !== "koordinator@RADEON" || !/^ZWISCHENPRÄSENTATION p1 → R \(IPER\) · Ort „Markt Daetert p95 71,6 → ≤ 33 ms“ · VORVERSUCH „Takt“ an node → Takt hält 30 ms · I 1 M · 1 W: Bild je Buch → ≤ 33 ms · P Pfad 2 aus 2 Kombinationen · Vorversuch „Takt“ an node: Takt = nach Budget · E I 8.85 ↔ II 4.23, Sieger I/.test(pw.text) || pw.um !== praesentWort("p1", schrittBild(pm, {}, t + 60e3, {}, brief).p1, "RADEON").um) f.push(`die Zwischenpräsentation: ${JSON.stringify([vorP, halt, pw])}`); // prettier-ignore
    // (platz1, A37) der Nerv vorversuch: still mit Ergebnis; ein Sprung nach K ohne Wort R lässt das Tor „ohne Ergebnis“ gehen, er feuert;
    // die Mutante „ohne Halt“ (das Tor geht im R ohne Ergebnis, der Weg vor A37) — er feuert
    const sV = schrittBild(pm, {}, t + 5e3, {}, brief).p1;
    const kOhne = praesentWort("p1", { ...sV, buchstabe: "K", versuch: undefined }, "RADEON");
    let rOhne = null;
    try {
        vorversuchMutante = "ohne Halt";
        rOhne = praesentWort("p1", { ...sV, versuch: undefined }, "RADEON");
    } finally {
        vorversuchMutante = null;
    }
    if (vorversuchHaelt(sV) || !kOhne || !/VORVERSUCH „Takt“ an node → ohne Ergebnis · NERV vorversuch: das Tor ging in K ohne Ergebnis/.test(kOhne.text) || !rOhne || !/NERV vorversuch: das Tor ging in R/.test(rOhne.text) || praesentWort("p1", { ...sV, versuch: undefined }, "RADEON")) f.push(`A37: der Nerv vorversuch feuert nicht beim Bruch oder ohne Bruch: ${JSON.stringify([vorversuchHaelt(sV), kOhne && kOhne.text, rOhne && rOhne.text])}`); // prettier-ignore
    // (netz1) DIE RUNDEN ZÄHLEN: ein K ohne Zug ersetzt die Runde, nach einem Zug die nächste, höchstens drei; „<=“ und „->“ bleiben ihr Zeichen
    // (tuer7 → lauf1) DAS URTEIL: K gleich und außer Soll → VERWORFEN (der Fall bis hier: halb gelandet); besser außer Soll → STUFE; eine
    // Zeile weiter vom Soll → VERWORFEN mit dem Pfad; alles im Soll → GRÜN, auch neben roten Zeilen der Mappe; leistung2s echtes K1 (Mappe
    // 8.12. 22:54, 55d86f7c) → STUFE; die Mutanten „blind“ (die Richtung des Solls fällt) · „gleich landet“ · „schlechter landet“ werden rot
    {
        const kb = (n) => ({ zeilen: [["Leiber", "<= 1", "3", String(n)]] });
        let r = schrittFortRoh({ buchstabe: "R", zeile: "", seit: t, aufgabe: t, versuche: 0, an: [], verlauf: "IPER", blaetter: {} }, { buchstabe: "K", zeile: "k", blatt: kb(3) }, t, {}).e; // prettier-ignore
        const w1 = landeUrteil(r, "p1", "Sieger I");
        r = schrittFortRoh(r, { buchstabe: "K", zeile: "k", blatt: kb(2) }, t, {}).e; // ohne Zug: dieselbe Runde
        const n1 = r.kRunden.length;
        r = schrittFortRoh(r, { zug: false }, t, {}).e;
        r = schrittFortRoh(r, { buchstabe: "K", zeile: "k", blatt: kb(2) }, t, {}).e;
        const w2 = landeUrteil(r, "p1", "Sieger I");
        r = schrittFortRoh(schrittFortRoh(r, { art: "tausch" }, t, {}).e, { buchstabe: "K", zeile: "k", blatt: kb(4) }, t, {}).e;
        const w3 = landeUrteil(r, "p1", "Sieger I", ["fehlt: Studio-Bild neben Referenz"]);
        const gut = landeUrteil({ blaetter: { K: blattNorm("K", kb(1)).blatt }, kRunden: [1] }, "p1", "Sieger I", ["fehlt: Studio-Bild"], "ZU blind"); // prettier-ignore
        if (!w1 || w1.urteil !== "VERWORFEN" || w1.verworfen !== "verworfen: Sieger I weil keine Zahl besser: Leiber 3 → 3 (Soll ≤ 1) 0 % des Wegs") f.push(`gleich und außer Soll ist nicht VERWORFEN: ${JSON.stringify(w1)}`); // prettier-ignore
        if (!w2 || w2.urteil !== "STUFE" || w2.zeile !== "URTEIL p1: STUFE · 0 von 1 im Soll, 1 besser · Pfad Sieger I · K Leiber 3 → 2 (Soll ≤ 1, besser 50 %)" || n1 !== 1 || r.kRunden.length !== 3) f.push(`das Urteil (besser, außer Soll): ${JSON.stringify([w2, n1, r.kRunden.length])}`); // prettier-ignore
        if (!w3 || w3.urteil !== "VERWORFEN" || w3.zeile || !/^verworfen: Sieger I weil eine Zeile ist schlechter als vorher: Leiber 3 → 4 \(Soll ≤ 1, ohne Streuung\)$/.test(w3.verworfen)) f.push(`das Urteil (schlechter): ${JSON.stringify(w3)}`); // prettier-ignore
        // (werkzeug2 A61) DIE STREUUNG: die drei Fälle der Nacht 12.12. (Bildzeit :4851, Hin und Rück desselben Zugs) neben einer besseren
        // Zeile sind STUFE, nie VERWORFEN; „36,1 ±2,6“ → 37,7 ist gleich; ein Rückschritt über der Streuung bleibt VERWORFEN und nennt sie;
        // die Mutante „Streuung blind“ (der Stand bis hier) verwirft alle drei
        const streuK = (zeile) => ({ blaetter: { K: blattNorm("K", blattText("K", `Fehler im Werk | ≤ 0 | 3 | 1 ; ${zeile}`).roh).blatt } });
        const nacht = ["Bildzeit B20 werkzeug1 | ≤ 33 ms | 43,5 rück 40,8 | 48,4 rück 33,1", "Bildzeit B19 werkzeug1 | ≤ 33 ms | 36,1 | 37,7 rück 33,5", "Bildzeit B19 werkzeug2 | ≤ 33 ms | 32,8 rück 33,7 | 36,6 rück 34", "Bildzeit pm | ≤ 33 ms | 36,1 ±2,6 | 37,7"]; // prettier-ignore
        const falsch = () => nacht.filter((t) => (landeUrteil(streuK(t), "w2", "Sieger I") || {}).urteil !== "STUFE");
        const echt = landeUrteil(streuK("Bildzeit echt | ≤ 33 ms | 33 rück 34 | 45 rück 44"), "w2", "Sieger I") || {};
        const ohneStreu = landeUrteil(streuK("Bildzeit ohne | ≤ 33 ms | 32,8 | 36,6"), "w2", "Sieger I") || {};
        const falschHeil = falsch();
        richtungMutante = "Streuung blind";
        const falschBlind = falsch();
        richtungMutante = null;
        if (falschHeil.length) f.push(`die Streuung: ${falschHeil.length} Fälle der Nacht nicht STUFE: ${falschHeil.join(" · ")}`);
        if (falschBlind.length !== nacht.length) f.push(`die Mutante „Streuung blind“ verwirft ${falschBlind.length} von ${nacht.length} — der Selbsttest misst nichts`); // prettier-ignore
        if (echt.urteil !== "VERWORFEN" || !/Bildzeit echt 33 rück 34 → 45 rück 44 \(Soll ≤ 33 ms, über der gemessenen Streuung ±1\)/.test(echt.verworfen || "")) f.push(`ein Rückschritt über der Streuung ist nicht VERWORFEN mit ihr: ${JSON.stringify(echt)}`); // prettier-ignore
        // (A61, Koordinator 12.12.) GEMESSEN ODER BEHAUPTET: 33 → „45 ±15“ (ein freihändiges Band, 33 % des Werts) bleibt VERWORFEN und
        // nennt die Rückfahrt; „36,1 ±2,6“ (7 %) gilt als behauptet; die Mutante „Behauptung frei“ wäscht den Rückschritt durch
        const wasch = () => landeUrteil(streuK("Bildzeit frei | ≤ 33 ms | 33 | 45 ±15"), "w2", "Sieger I") || {};
        const waschJetzt = wasch();
        richtungMutante = "Behauptung frei";
        const waschFrei = wasch();
        richtungMutante = null;
        const behauptet = (landeUrteil(streuK("Bildzeit b | ≤ 33 ms | 33 ±1 | 45"), "w2", "Sieger I") || {}).verworfen || "";
        if (waschJetzt.urteil !== "VERWORFEN" || !/ohne Streuung: das behauptete ±15 liegt über 10 % des Werts, miss die Rückfahrt/.test(waschJetzt.verworfen || "") || waschFrei.urteil === "VERWORFEN") f.push(`ein behauptetes ±15 wäscht den Rückschritt: jetzt ${waschJetzt.urteil} ${waschJetzt.verworfen} · Mutante ${waschFrei.urteil} (Soll VERWORFEN · nicht VERWORFEN)`); // prettier-ignore
        if (!/über der behaupteten Streuung ±1\)/.test(behauptet)) f.push(`ein behauptetes ±1 heißt nicht behauptet: ${behauptet}`);
        // die Schreibweise am Ort: eine ms-Zeile ohne „rück“ hört den Satz, mit „rück“ und ohne ms-Zeile still; die Form des K nennt sie
        const hin = streuHinweis([["Bildzeit :4851", "≤ 33 ms", "32,8", "36,6"], ["Fehler", "≤ 0", "3", "1"]]) || "";
        if (!/^STREUUNG · Bildzeit :4851 ohne gemessene Streuung — .*`a rück b` → `c rück d`.*tausch --zurueck/.test(hin) || streuHinweis([["Bildzeit", "≤ 33 ms", "32,8 rück 33,7", "36,6 rück 34"]]) || streuHinweis([["Fehler", "≤ 0", "3", "1"]]) || !/Bildzeit ms \| ≤ 33 \| <a> rück <b> \| <c> rück <d>/.test(BLATT_FORM.K)) f.push(`die Schreibweise der Streuung steht nicht am Ort: „${hin}“ · Form ${BLATT_FORM.K}`); // prettier-ignore
        if (ohneStreu.urteil !== "VERWORFEN" || !/ohne Streuung\)/.test(ohneStreu.verworfen || "")) f.push(`eine Zeile ohne Streuung urteilt nicht wie bis hier: ${JSON.stringify(ohneStreu)}`); // prettier-ignore
        // (platz3) alles im Soll NEBEN einem fehlenden Blatt der Mappe ist HALT (bis hier GRÜN mit „Mappe offen“: f238953471, 2f6b60fff7);
        // ohne Lücke GRÜN, die Schluss-Zeile leer
        const gutGanz = landeUrteil({ blaetter: { K: blattNorm("K", kb(1)).blatt }, kRunden: [1] }, "p1", "Sieger I");
        // (platz5 A134, KOPF 5) die Lücke hält nicht mehr: STUFE, sie steht OFFEN in der Zeile und am Schluss; Mutante „Lücke hält“ = der Stand bis hier
        if (!gut || gut.urteil !== "STUFE" || !/LÜCKE OFFEN \(hält nicht, bucht nicht\): fehlt: Studio-Bild/.test(gut.zeile || "") || !/^ZUM SCHLUSS DER ZEILE FEHLT \(STUFE\): .*Lücke fehlt: Studio-Bild/.test(schlussZeile(gut))) f.push(`alles im Soll neben fehlendem Blatt ist nicht STUFE mit LÜCKE OFFEN: ${JSON.stringify(gut)} · ${schlussZeile(gut)}`); // prettier-ignore
        if (!gutGanz || gutGanz.urteil !== "GRÜN" || gutGanz.zeile !== "URTEIL p1: GRÜN · 1 von 1 im Soll, 1 besser · Pfad Sieger I · K Leiber 3 → 1 (Soll ≤ 1, im Soll)" || schlussZeile(gutGanz) !== "") f.push(`alles im Soll ohne Lücke ist nicht GRÜN: ${JSON.stringify(gutGanz)}`); // prettier-ignore
        // (platz3, A18) eine fehlende Serie der Achse ist ein ZEUGE: sie hält nie, steht aber mit dem Griff DIESER Achse im Urteil (die Uhr:
        // `reise … --uhr`, der Abstand: `fahrt abstand=…`); neben einem echten fehlenden Blatt bleibt HALT
        const sZ = landeUrteil({ blaetter: { K: blattNorm("K", kb(1)).blatt }, kRunden: [1] }, "p1", "Sieger I", ["fehlt: K Sprung der Uhr: ein Gedächtnis gilt erst …", "fehlt: R Serie der Achse ABSTAND (Bildkarte NAH · MITTEL · FERN): …"]); // prettier-ignore
        if (!sZ || sZ.urteil !== "GRÜN" || !/SERIE offen \(Zeuge, hält nicht\): fehlt: K Sprung der Uhr: ein Gedächtnis gilt erst … → `reise <x> <z> --uhr <h>`/.test(sZ.zeile) || !/ABSTAND \(Bildkarte NAH · MITTEL · FERN\): … → `fahrt abstand=300>2:6/.test(sZ.zeile)) f.push(`die fehlende Serie steht nicht als Zeuge mit dem Griff ihrer Achse im Urteil: ${JSON.stringify(sZ)}`); // prettier-ignore
        const sH = landeUrteil({ blaetter: { K: blattNorm("K", kb(1)).blatt }, kRunden: [1] }, "p1", "Sieger I", ["fehlt: R Serie der Achse ZEIT (…): …", "fehlt: Studio-Bild neben Referenz"], "ZU blind"); // prettier-ignore
        if (!sH || sH.urteil !== "STUFE" || sH.fehlt.length !== 1) f.push(`die Serie neben einem fehlenden Blatt: ${sH && sH.urteil} ${sH && sH.fehlt.length} (Soll STUFE mit 1 Lücke offen)`);
        // (platz1, A98) DIE STUFE OHNE DIE FORMEN VON ZU: ein besserer Lauf, dem Vorher-Bild, Studio-Bild, Welt-Paar oder Soll aus dem MASS
        // fehlt, landet STUFE, wenn K den Tausch misst und A jede Form mit Grund nennt; verweigert bleiben: ohne Zahl im K, ein Bruch im
        // Tausch, ein GRÜN ohne Welt-Paar. Mutante „ZU blind“ (der Stand bis hier: HALT), „ZU schließt“ (GRÜN — der Nerv feuert)
        const kZu = (k, a) => ({ blaetter: { K: blattNorm("K", blattText("K", k).roh).blatt, ...(a ? { A: blattNorm("A", blattText("A", a).roh, { karte: KARTE.werkbank }).blatt } : {}) }, kRunden: [1] }); // prettier-ignore
        const zuRot = ["fehlt: Paar vorher ↔ nachher: gleiche Pose und Welt-Uhr (x.abnahme.json)", "fehlt: Studio-Bild neben Referenz"];
        const kZ = "Leiber | ≤ 1 | 3 | 1 ; Bildzeit im Tausch | ≤ 33 ms | 30 rück 31 | 30 rück 30 ; Bruch im Tausch | = 0 | 0 | 0";
        const aZ = "B ; N Werk | 8 | besser ; OHNE | Welt-Paar, Studio-Bild | die Welt stand nicht ; LEHRE | l";
        const zS = landeUrteil(kZu(kZ, aZ), "p1", "Sieger I", zuRot) || {};
        if (zS.urteil !== "STUFE" || (zS.zuOffen || []).length !== 2 || !/ · ZU OFFEN \(bucht nicht\): Welt-Paar: die Welt stand nicht · Studio-Bild: die Welt stand nicht/.test(zS.zeile || "") || urteilHaelt(zS) || !/^BUCHUNG keine — STUFE bucht nie \(A98, Cooper 1990\): für ZU fehlt Welt-Paar, Studio-Bild$/.test(stufeBuchtNicht(zS)) || stufeBuchtNicht(zS, "STUFE bucht") || stufeBuchtNicht(gutGanz)) f.push(`A98: die STUFE ohne ZU: ${JSON.stringify(zS)} · ${stufeBuchtNicht(zS)}`); // prettier-ignore
        const zu3 = [landeUrteil(kZu("Leiber | ≤ 1 | – | – ; Bildzeit im Tausch | ≤ 33 ms | – | –", aZ), "p1", "x", zuRot), landeUrteil(kZu(kZ.replace("Bruch im Tausch | = 0 | 0 | 0", "Bruch im Tausch | = 0 | 0 | 1"), aZ), "p1", "x", zuRot), landeUrteil(kZu(kZ, aZ), "p1", "x", zuRot, "ZU schließt")].map((u) => (u || {}).urteil); // prettier-ignore
        const zuNerv = urteilHaelt(landeUrteil(kZu(kZ, aZ), "p1", "x", zuRot, "ZU schließt"));
        if (zu3.join() !== "VERWORFEN,VERWORFEN,GRÜN" || !/^NERV URTEIL-LÜCKE: GRÜN ohne Form von ZU/.test(zuNerv)) f.push(`A98: verweigert bleiben ohne Zahl · Bruch im Tausch, die Mutante „ZU schließt“ fängt der Nerv: ${zu3.join()} (Soll VERWORFEN,VERWORFEN,GRÜN) · ${zuNerv}`); // prettier-ignore
        // (platz1 A134) ohne Blatt A und ohne Bild-Paar hält der Kopf; ohne K-Zeile zum Tausch landet er STUFE; „ohne Paar landet“ (Mutante) STUFE
        // (platz5 A134, KOPF 5) ohne Paar landet STUFE mit der Lücke OFFEN; „Paar hält“ (Mutante, der Stand bis hier) HALT
        const zuH = [landeUrteil(kZu(kZ, null), "p1", "x", zuRot), landeUrteil(kZu("Leiber | ≤ 1 | 3 | 1", aZ), "p1", "x", zuRot), landeUrteil(kZu(kZ, null), "p1", "x", zuRot, "Paar hält"), landeUrteil(kZu(kZ, aZ), "p1", "x", zuRot, "ZU blind")].map((u) => u || {}); // prettier-ignore
        if (zuH.map((u) => u.urteil).join() !== "STUFE,STUFE,HALT,STUFE" || !(zuH[0].zuOffen || []).some((z) => /^Welt-Paar: ohne Bild der Griffe/.test(z)) || !/^Paar vorher ↔ nachher: ein Kopf mit Buch der Welt/.test(zuH[2].fehlt[0]) || !/ZU OFFEN \(bucht nicht\): Welt-Paar/.test(zuH[0].zeile || "") || urteilHaelt(zuH[0])) f.push(`A134: ohne Paar · ohne Tausch-Zeile · „Paar hält“ · „ZU blind“: ${zuH.map((u) => `${u.urteil} ${(u.fehlt || []).join(" | ")}`).join(" ;; ")} (Soll STUFE,STUFE,HALT,STUFE)`); // prettier-ignore
        // (platz3 A62) ein Kopf ohne Buch der Welt trägt kein Welt-Paar: STUFE; ein Buch der Welt, kein Wissen oder „Tausch immer“ hält ohne Paar
        const sW = (d) => ({ ...kZu("Leiber | ≤ 1 | 3 | 1", null), kopfDateien: d });
        const ohneT = [landeUrteil(sW(["scripts/lib/brief.cjs", "scripts/lib/schritt.cjs"]), "p1", "x", zuRot), landeUrteil(sW(["scripts/lib/brief.cjs", "stamm/siedlung-menge.js"]), "p1", "x", zuRot), landeUrteil(sW(null), "p1", "x", zuRot), landeUrteil(sW(["scripts/lib/brief.cjs"]), "p1", "x", zuRot)].map((u) => (u || {}).urteil); // prettier-ignore
        const kB = [karteBilder(briefSicht(briefAmKopf({ fuenf: { gesetz: "A62" }, ort: "" }, ["scripts/lib/brief.cjs"]))), karteBilder(briefSicht(briefAmKopf({ fuenf: { gesetz: "A62" }, ort: "" }, ["scripts/lib/brief.cjs", "worlds/aufzug/a.js"]))), karteBilder(briefSicht(briefAmKopf({ fuenf: { gesetz: "A62" }, ort: "" }, null)))].join(); // prettier-ignore
        if (kB !== `${KARTE.werkbank},${KARTE.welt},${KARTE.welt}`) f.push(`A62: die Karte am Kopf ohne Buch der Welt ${kB} (Soll ${KARTE.werkbank},${KARTE.welt},${KARTE.welt})`);
        // (platz5 A102) worlds/ ohne Leser ist keine Welt, mit Leser im Kopf wieder; Mutante „worlds immer Welt“ fällt am Fall (a)
        const WZ = ["scripts/lib/entwurf-saug.cjs", "worlds/tetrapoda/entwurf-zerfall.js"], KL = { "stamm/kreatur-leben.js": "export const a = 1;" };
        const KLmit = { "stamm/kreatur-leben.js": 'import("worlds/tetrapoda/entwurf-zerfall.js");' };
        const wL = [kopfOhneWelt(WZ, KL), kopfOhneWelt(WZ, KLmit), kopfOhneWelt(WZ, KL, "worlds immer Welt"), kopfOhneWelt(Object.assign([...WZ], { buecher: KL }))].join(); // prettier-ignore
        if (wL !== "true,false,false,true") f.push(`A102: worlds/ ist Welt nur mit Leser: ${wL} (Soll true,false,false,true — ohne Leser, mit Leser, Mutante, angehängt)`); // prettier-ignore
        const ohneTH = [["scripts/lib/brief.cjs", "scripts/lib/schritt.cjs"], ["scripts/lib/brief.cjs", "stamm/siedlung-menge.js"], null].map((d) => (landeUrteil(sW(d), "p1", "x", zuRot, "Paar hält") || {}).urteil).join(); // prettier-ignore
        if (ohneT.join() !== "STUFE,STUFE,STUFE,STUFE" || ohneTH !== "STUFE,HALT,HALT" || kopfOhneWelt([]) || !kopfOhneWelt(["docs/a.md", "scripts/x.cjs"])) f.push(`A62: das Paar hält nie (KOPF 5) ${ohneT.join()} (Soll STUFE×4), unter „Paar hält“ nur mit Buch der Welt ${ohneTH} (Soll STUFE,HALT,HALT)`); // prettier-ignore
        // (c) das Tor jeder Station nennt die Formen von ZU, bevor der Macher baut — mit ihrem Griff; „ZU blind“ schweigt
        const zuT = zuSatz({ zu: laufLuecken({ blaetter: {} }, zuRot).zu });
        if (!/^FÜR ZU FEHLT NOCH .*: Welt-Paar → .* · Studio-Bild → `studio <name> sieh`/.test(zuT) || zuSatz({ zu: laufLuecken({ blaetter: {} }, zuRot, "ZU blind").zu })) f.push(`A98 (c): das Tor nennt die Formen von ZU nicht: ${zuT}`); // prettier-ignore
        // die wartenden Köpfe (C479 · C294 · C225 · C222): je eine Form von ZU fehlt — „ZU blind“ HALT alle, jetzt STUFE alle
        const koepfe = ["fehlt: E Vorher-Bild am Ort des Werks: x", "fehlt: Studio-Bild neben Referenz", "fehlt: Paar vorher ↔ nachher: x", "fehlt: Soll aus der Referenz: x"]; // prettier-ignore
        const aV = "B ; N Werk | 8 | besser ; OHNE | Vorher, Studio, Paar, MASS | die Welt stand nicht ; LEHRE | l";
        const stufen = (m) => koepfe.filter((x) => (landeUrteil(kZu(kZ, aV), "p1", "x", [x], m) || {}).urteil === "STUFE").length;
        // (platz1, A98b) DIE ZEILE OHNE WELT: vier Formen fehlen, K im Soll, drei Forderungen — vier OHNE-Zeilen oder EINE mit vier Formen
        // (49 Zeichen über zelleMax) landen STUFE; die Mutante „Zelle schneidet“ (der Stand bis hier) hält HALT am fehlenden Bild-Paar (A134)
        const ohneW = ["Vorher-Bild", "Studio-Bild", "Welt-Paar", "MASS"].map((x) => `OHNE | ${x} | die Welt stand nicht`).join(" ; ");
        const aW4 = `B ; N Werk | 8 | a ; N Zwei | 8 | b ; N Drei | 8 | c ; ${ohneW} ; LEHRE | l`;
        const aW1 = "B ; N Werk | 8 | a ; N Zwei | 8 | b ; N Drei | 8 | c ; OHNE | Vorher-Bild, Studio-Bild, Referenz-Bild, Welt-Paar | die Welt stand nicht ; LEHRE | l"; // prettier-ignore
        const nW4 = blattNorm("A", blattText("A", aW4).roh, { karte: KARTE.werkbank });
        const wU = [aW4, aW1].map((a) => landeUrteil(kZu(kZ, a), "p1", "x", koepfe) || {});
        ohneMutante = "Zelle schneidet";
        const wM = landeUrteil(kZu(kZ, aW1), "p1", "x", koepfe) || {};
        ohneMutante = null;
        if (nW4.fehler || nW4.blatt.zeilen.length > BLATT.zeilenMax || (nW4.blatt.ohne || []).length !== 4 || wU.map((u) => u.urteil).join() !== "STUFE,STUFE" || wU.some((u) => (u.zuOffen || []).length !== 4) || wM.urteil !== "STUFE" || !(wM.zuOffen || []).some((z) => /^Welt-Paar: ohne Bild der Griffe/.test(z))) f.push(`A98b: die Zeile ohne Welt: Blatt ${nW4.fehler || `${nW4.blatt.zeilen.length} Zeilen, ${(nW4.blatt.ohne || []).length} Formen`} · ${wU.map((u) => `${u.urteil} ${(u.fehlt || []).join(" / ")}`).join(" ; ")} (Soll STUFE,STUFE) · Mutante ${wM.urteil} ${(wM.fehlt || []).join(" / ")} (Soll HALT an A OHNE Welt-Paar)`); // prettier-ignore
        // (platz5 A134, KOPF 5) „ZU blind“ hält nicht mehr: die Form steht als Lücke offen statt mit Grund
        const lueckenOffen = koepfe.filter((x) => ((landeUrteil(kZu(kZ, aV), "p1", "x", [x], "ZU blind") || {}).fehlt || []).length === 1).length;
        if (stufen(null) !== 4 || stufen("ZU blind") !== 4 || lueckenOffen !== 4) f.push(`A98: wartende Köpfe als STUFE ${stufen(null)} von 4 (Soll 4), „ZU blind“ ${stufen("ZU blind")} mit Lücke offen ${lueckenOffen} (Soll 4, 4) · ${koepfe.map((x) => { const u = landeUrteil(kZu(kZ, aV), "p1", "x", [x], null) || {}; return `${u.urteil}: ${(u.fehlt || []).join(" / ")}`; }).join(" · ")}`);
        if (!/^ZUM SCHLUSS DER ZEILE FEHLT \(STUFE\): Leiber 3 → 2 \(Soll ≤ 1\) 50 % des Wegs$/.test(schlussZeile(w2))) f.push(`die Schluss-Zeile der STUFE nennt die Zahl außer Soll nicht: ${schlussZeile(w2)}`); // prettier-ignore
        // (platz3) DIE STUMME TÜR: ohne Antwort, ohne Stände, ohne Stand des Machers HALT beim Namen; ein vererbter geht ohne Urteil; mit
        // Stand urteilt das Blatt; Mutante „stumm geht“ (der Stand bis hier) gibt null — `lande` landete ohne Urteil
        const sK = { blaetter: { K: { ...blattNorm("K", kb(1)).blatt, um: 1500 } } }; // `um` wie `blattZeit` an der Tür
        const ut = [urteilDerTuer({ fehlerTuer: "ECONNREFUSED" }, "p1", 1), urteilDerTuer({}, "p1", 1), urteilDerTuer({ schritte: {} }, "p1", 1), urteilDerTuer({ schritte: { p1: { ...sK, vererbtAn: "p2" } } }, "p1", 1), urteilDerTuer({ schritte: { p1: sK } }, "p1", 1)].map((u) => (u ? u.urteil : null)); // prettier-ignore
        const stumm = [urteilDerTuer({ fehlerTuer: "x" }, "p1", 1, [], "stumm geht"), urteilDerTuer({ schritte: {} }, "p1", 1, [], "stumm geht")];
        if (ut.join() !== "HALT,HALT,HALT,,GRÜN" || !/^ZUM SCHLUSS DER ZEILE FEHLT \(HALT\): die Tür :1 antwortet nicht \(ECONNREFUSED\)/.test(schlussZeile(urteilDerTuer({ fehlerTuer: "ECONNREFUSED" }, "p1", 1))) || stumm.some(Boolean)) f.push(`die stumme Tür: ${ut.join()} (Soll HALT,HALT,HALT,,GRÜN) · Mutante „stumm geht“ ${stumm.map((u) => u && u.urteil)} (Soll null,null)`); // prettier-ignore
        // (platz3, Tor 1) ROT ZUERST: ohne Mappe und Forderung urteilt die K-Tafel (GRÜN, die Zeile nennt den Täter), die stumme Tür hält ihn
        // nie; DER LAUF, NICHT DER NAME: ein Brief jünger als die Aufgabe ist HALT (die Tafel des Vorgängers), Mutante „Lauf blind“ GRÜN
        const sK1000 = (x) => ({ ...x, aufgabe: 1000 });
        const sI = { ...sK, aufgabe: 1000, blaetter: { ...sK.blaetter, I: blattNorm("I", blattText("I", "M Boot-Zeit | ≤ 46 s ; Q Few 2006 | 2–5 Bereiche ; REF | haus/a.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009").roh).blatt } }; // prettier-ignore
        const rz = urteilDerTuer({ schritte: { p1: sI } }, "p1", 1, ["fehlt: Studio-Bild"], null, { rotZuerst: "FOLGE ROT · ab12cd34 p1" });
        const rzStumm = urteilDerTuer({ fehlerTuer: "ECONNREFUSED" }, "p1", 1, [], null, { rotZuerst: "FOLGE ROT · ab12cd34 p1" });
        const rzSchliesst = urteilDerTuer({ schritte: { p1: sI } }, "p1", 1, [], "Rot schließt", { rotZuerst: "FOLGE ROT · ab12cd34 p1" });
        if (!rzSchliesst || rzSchliesst.urteil !== "GRÜN") f.push(`Mutante „Rot schließt“: ${rzSchliesst && rzSchliesst.urteil} (Soll GRÜN — der Stand bis hier)`);
        // (platz6, A21a) GRÜN SCHLIESST NUR, WAS DAS BILD DER WELT ZEIGT: ein Grund gegen das Motiv macht GRÜN zu STUFE, die Mutante
        // „Motiv schließt“ (der Stand bis hier) ist GRÜN mit Grund und der Nerv feuert; ohne Grund bleibt GRÜN und der Nerv still
        // (platz5) mit Gegenstand draußen (ein Studio) trägt das Motiv; die Zeile der Werkbank (sK) trägt keins, ihre Mutante „Werkbank ohne Welt“ schon
        const sKs = { ...sK, studio: "flora" };
        const mo = urteilDerTuer({ schritte: { p1: sKs } }, "p1", 1, [], null, { motiv: "Nachher ohne Serie (C8)" });
        const moBlind = urteilDerTuer({ schritte: { p1: sKs } }, "p1", 1, [], "Motiv schließt", { motiv: "Nachher ohne Serie (C8)" });
        const moLeer = urteilDerTuer({ schritte: { p1: sKs } }, "p1", 1, [], null, { motiv: "" });
        const moWb = urteilDerTuer({ schritte: { p1: sK } }, "p1", 1, [], null, { motiv: "Nachher ohne Serie (C8)" });
        const moWbM = urteilDerTuer({ schritte: { p1: sK } }, "p1", 1, [], "Werkbank ohne Welt", { motiv: "Nachher ohne Serie (C8)" });
        if (!moWb || moWb.urteil !== "GRÜN") f.push(`Werkbank-Zeile mit Motiv-Grund: ${moWb && moWb.urteil} (Soll GRÜN — kein Weltbild)`);
        if (!moWbM || moWbM.urteil === "GRÜN") f.push(`Mutante „Werkbank ohne Welt“: ${moWbM && moWbM.urteil} (Soll nicht GRÜN)`);
        if (!mo || mo.urteil !== "STUFE" || !/MOTIV ohne Bild der Welt/.test(mo.zeile) || urteilHaelt(mo)) f.push(`Motiv: ${mo && mo.urteil} (Soll STUFE mit MOTIV, Nerv still)`); // prettier-ignore
        if (!moBlind || moBlind.urteil !== "GRÜN" || !/ohne Bild der Welt/.test(urteilHaelt(moBlind) || "")) f.push(`Mutante „Motiv schließt“: ${moBlind && moBlind.urteil} (Soll GRÜN und Nerv feuert)`); // prettier-ignore
        if (!moLeer || moLeer.urteil !== "GRÜN" || urteilHaelt(moLeer)) f.push(`Motiv leer: ${moLeer && moLeer.urteil} (Soll GRÜN, Nerv still)`);
        // (werkzeug2 A45b) das Welt-Paar ohne Gegenstand (0 % mit Ort und Pose) hält GRÜN auf STUFE; mit Gegenstand trägt die Zeile die Zahl und bleibt GRÜN;
        // die Mutante „Welt-Paar blind“ (der Stand bis hier) schließt GRÜN trotz 0 % — der Nerv urteilHaelt feuert
        const wp0 = { weltPaar: "K Moos im Welt-Paar am Ort 0 %: … — am Ort 22.49_-139.20_0, Pose kamera 2.3/119/-0.5 blick 0/0/1", motiv: "" };
        const wpS = urteilDerTuer({ schritte: { p1: sKs } }, "p1", 1, [], null, wp0);
        const wpB = urteilDerTuer({ schritte: { p1: sKs } }, "p1", 1, [], "Welt-Paar blind", wp0);
        const wpG = urteilDerTuer({ schritte: { p1: sKs } }, "p1", 1, [], null, { weltPaar: "", weltPaarZeile: "K Moos im Welt-Paar am Ort 6.3 % (Soll > 0)", motiv: "" }); // prettier-ignore
        if (!wpS || wpS.urteil !== "STUFE" || !/am Ort 22\.49/.test(wpS.zeile) || urteilHaelt(wpS)) f.push(`Welt-Paar 0 %: ${wpS && wpS.urteil} (Soll STUFE mit Ort, Nerv still)`); // prettier-ignore
        if (!wpB || wpB.urteil !== "GRÜN") f.push(`Mutante „Welt-Paar blind“: ${wpB && wpB.urteil} (Soll GRÜN — der Stand bis hier)`);
        if (!wpG || wpG.urteil !== "GRÜN" || !/Welt-Paar am Ort 6\.3 %/.test(wpG.zeile) || urteilHaelt(wpG)) f.push(`Welt-Paar mit Gegenstand: ${wpG && wpG.urteil} „${wpG && wpG.zeile}“ (Soll GRÜN mit Zahl)`); // prettier-ignore
        const vorig = urteilDerTuer({ schritte: { p1: sK1000(sK) } }, "p1", 1, [], null, { briefUm: 2000 });
        const vorigBlind = urteilDerTuer({ schritte: { p1: sK1000(sK) } }, "p1", 1, [], "Lauf blind", { briefUm: 2000 });
        // das Bild der Tür (`/akt`) trägt `aufgabeUm`, nie `aufgabe` (platz3s eigener Lauf stand HALT: „Aufgabe 01:00“)
        const eigen = urteilDerTuer({ schritte: { p1: { ...sK, aufgabeUm: 1000 } } }, "p1", 1, [], null, { briefUm: 500 });
        if (!rz || rz.urteil !== "STUFE" || !/^URTEIL p1: STUFE/.test(rz.zeile) || !/ · ROT ZUERST: FOLGE ROT · ab12cd34 p1/.test(rz.zeile) || rzStumm !== null || !vorig || vorig.urteil !== "HALT" || !/Tafel ist die des Laufs vor deinem Brief/.test(schlussZeile(vorig)) || !vorigBlind || vorigBlind.urteil !== "GRÜN" || !eigen || eigen.urteil !== "GRÜN") f.push(`Rot zuerst und der Lauf: ${[rz, rzStumm, vorig, vorigBlind, eigen].map((u) => u && u.urteil)} (Soll STUFE,null,HALT,GRÜN,GRÜN)`); // prettier-ignore
        // (platz7, FUND fec75633e1) DIE FREMDE TAFEL URTEILT NIE, AUCH NICHT AM ROT-KOPF: K des vorigen Lebens (1500) vor dem Brief (2000) mit
        // „Rot zuerst“ ist HALT (bis hier STUFE — 5e759db489 buchte S-C56, 53e5142031 S-C3); das eigene K nach dem Brief ohne neues I urteilt
        // (bis hier HALT); ohne K HALT beim Namen; Mutante „Lauf blind“ ist der Stand bis hier (STUFE)
        const rzO = { rotZuerst: "FOLGE ROT · ab12cd34 p1", briefUm: 2000 };
        const rzFremd = urteilDerTuer({ schritte: { p1: sK1000(sK) } }, "p1", 1, [], null, rzO);
        const rzBlind = urteilDerTuer({ schritte: { p1: sK1000(sK) } }, "p1", 1, [], "Lauf blind", rzO);
        const kNeu = urteilDerTuer({ schritte: { p1: { aufgabe: 1000, blaetter: { K: { ...sK.blaetter.K, um: 2500 } } } } }, "p1", 1, [], null, { briefUm: 2000 }); // prettier-ignore
        const kLeer = urteilDerTuer({ schritte: { p1: { aufgabe: 1000, blaetter: {} } } }, "p1", 1, [], null, rzO);
        const fremdU = [rzFremd, rzBlind, kNeu, kLeer].map((u) => u && u.urteil).join();
        if (fremdU !== "HALT,STUFE,GRÜN,HALT" || !/Tafel ist die des Laufs vor deinem Brief/.test(rzFremd.grund) || !/Betreff nennt keine Zahl/.test(kLeer.grund) || /K-Tafel/.test(kLeer.grund)) f.push(`die fremde Tafel am Rot-Kopf: ${fremdU} (Soll HALT,STUFE,GRÜN,HALT)`); // prettier-ignore
        // (platz1 A134) die Zahl des Betreffs ist die K-Tafel, wo kein Blatt K steht: Soll erbt die Zeile, ein Stück ohne Posten seine Richtung
        const bT = betreffTafel("x y: Rufe Verfahren 11 -> 3, Suche ABSAGE -> 4,6 s · Kachel 2 -> 0 · SCHLANGE A1 stufe", [{ name: "Rufe Verfahren", soll: "≤ 3" }]); // prettier-ignore
        if (bT.map((z) => z.join("|")).join(";") !== "Rufe Verfahren|≤ 3|11|3;Kachel|≤ 0|2|0") f.push(`betreffTafel: ${JSON.stringify(bT)} (Soll Rufe Verfahren ≤ 3 11 3 ; Kachel ≤ 0 2 0)`); // prettier-ignore
        const sB = { schritte: { p1: { aufgabe: 1000, blaetter: {} } } };
        const bU = [urteilDerTuer(sB, "p1", 1, [], null, { briefUm: 500, betreff: "werk: Kachel 2 -> 0" }), urteilDerTuer(sB, "p1", 1, [], "Betreff blind", { briefUm: 500, betreff: "werk: Kachel 2 -> 0" })].map((u) => u && u.urteil).join(); // prettier-ignore
        if (!/^(GRÜN|STUFE),HALT$/.test(bU)) f.push(`das Urteil ohne Blatt K aus dem Betreff: ${bU} (Soll GRÜN|STUFE,HALT — Mutante „Betreff blind“)`); // prettier-ignore
        // (platz7 A134) das Journal trägt die Posten der Zeile ohne K-Zeile: ohne Journal stehen beide offen, mit Journal keiner; ein
        // ungemessenes Nachher bleibt offen; Mutante „Journal blind“ (der Stand bis hier)
        const pJ = [{ name: "Rufe Verfahren", soll: "≤ 3" }, { name: "Rufe vom Bild bis in die Kachel", soll: "≤ 0" }, { name: "erster Code-Edit Ruf", soll: "≤ 15" }]; // prettier-ignore
        const jJ = ["Rufe Verfahren p1(brief 1) | ≤ 3 | 15 | 2", "Rufe vom Bild bis in die Kachel p1 | ≤ 0 | – | 0", "erster Code-Edit Ruf p1 | ≤ 15 | 108 | –"];
        // (platz7 A134, Fund 4f6817dac9) Einheit UND Lauf: der Sekunden-Posten nimmt keinen Ruf-Zähler (fremder Lauf · eigener Lauf, andere
        // Einheit), der eigene Wert eines Laufs ist sein Nachher; Mutante „Sekunden-Soll nimmt Ruf-Zähler“ nimmt die Zeile der Fremden
        const pS = [{ name: "Wartezeit des Briefs", soll: "≤ 9,2 s" }], jS = ["Wartezeit des Briefs platz5:139 platz2:329 | ≤ 9 | 139 | 329"]; // prettier-ignore
        const kS = [journalInK([], jS, pS, "platz3").length, journalInK([], ["Wartezeit des Briefs platz3:12 | ≤ 9 | 1 | 12"], pS, "platz3").length, journalInK([], jS, pS, "platz3", "Sekunden-Soll nimmt Ruf-Zähler").length, (journalInK([], ["Rufe Verfahren platz5(brief 4):9 p1(brief 1):2 | ≤ 3 | 4 | 9"], pJ, "p1")[0] || [])[3]].join(); // prettier-ignore
        if (kS !== "0,0,1,2") f.push(`journalInK Einheit und Lauf: ${kS} (Soll 0,0,1,2 — fremder Lauf · fremde Einheit · Mutante · der eigene Wert)`);
        const oJ = (j, m = null) => urteilDerTuer(sB, "p1", 1, [], m, { briefUm: 500, betreff: "werk: Mutanten 2 -> 0", sollZeile: pJ, journalK: j }); // prettier-ignore
        const uJ = [oJ([]), oJ(jJ), oJ(jJ, "Journal blind")].map((u) => (u && u.ohneSoll ? u.ohneSoll.length : "?")).join();
        if (uJ !== "3,1,3" || journalInK([["Rufe Verfahren", "≤ 3", "1", "1"]], jJ, pJ, "p1").length !== 1) f.push(`journalInK: Posten ohne K-Zeile ${uJ} (Soll 3,1,3 — das Journal trägt zwei, das ungemessene bleibt) · eine K-Zeile der Hand verdrängt das Journal`); // prettier-ignore
        // (platz5 A134) die Tür antwortet ohne Stand des Machers: sein Brief beginnt den Lauf — Betreff urteilt; ohne Brief und Mutante HALT
        const sL = { schritte: {} };
        const bS = [standAusBrief(sL, "p1", 500), standAusBrief(sL, "p1", 0), standAusBrief(sL, "p1", 500, "Stand verlangt"), standAusBrief({ fehlerTuer: "x" }, "p1", 500)].map((a) => { const u = urteilDerTuer(a, "p1", 1, [], null, { briefUm: 500, betreff: "werk: Kachel 2 -> 0" }); return u && u.urteil; }).join(); // prettier-ignore
        if (!/^(GRÜN|STUFE),HALT,HALT,HALT$/.test(bS)) f.push(`standAusBrief: ${bS} (Soll GRÜN|STUFE,HALT,HALT,HALT — der Brief beginnt den Lauf, Mutante „Stand verlangt“)`); // prettier-ignore
        if (Object.keys(blaetterDesLaufs({ I: { um: 1 }, K: { um: 3 }, P: {} }, 2)).join() !== "K") f.push("blaetterDesLaufs: ein Blatt vor dem Lauf oder ohne Zeit bleibt"); // prettier-ignore
        const rotAlt = "werkbank: … · Rot zuerst: 704e7411dd liess mappeBilder";
        const rt = [rotText({ m: "bild-sicht: Kimm · SCHLANGE C3 stufe", kopf: rotAlt }), rotText({ kopf: rotAlt, kopfGelandet: true }), rotText({ kopf: rotAlt, kopfGelandet: false }), rotText({ m: "x", kopf: rotAlt }, "Kopf erbt")].map((t) => /Rot zuerst/.test(t)); // prettier-ignore
        if (rt.join() !== "false,false,true,true") f.push(`rotText: der Text des gelandeten Kopfs macht den neuen zum Rot-Kopf (${rt.join()}, Soll false,false,true,true)`); // prettier-ignore
        // der Nerv URTEIL-LÜCKE: provoziert (GRÜN mit einer Lücke) feuert er, an den echten Urteilen schweigt er
        if (!/^NERV URTEIL-LÜCKE: GRÜN mit 1 Lücke/.test(urteilHaelt({ ...gutGanz, fehlt: ["fehlt: Paar"] })) || [w1, w2, w3, gut, gutGanz].some((u) => /URTEIL-LÜCKE/.test(urteilHaelt(u)))) f.push("der Nerv URTEIL-LÜCKE feuert nicht am provozierten Bruch oder am Gesetz"); // prettier-ignore
        // (platz7 A29) DIE LÜCKE HÄLT AM TOR IHRER STATION — die vier Fälle des Funds (Shingo 1986) und die zwei Schreibweisen (eigener Block):
        {
        // (1) „<= 0,1“ in I ↔ „≤ 0,1 °“ in K ist EINE Zeile (platz6 C3), „3 → ≤ 0“ ist „≤ 0“, „≤ 0 ms“ nie „≤ 0 %“
        const sg = [sollGleich("<= 0,1", "≤ 0,1 °"), sollGleich("3 -> ≤ 0 von 6", "≤ 0"), sollGleich("≤ 0 ms", "≤ 0 %"), sollGleich("≤ 0,1", "≤ 0,2"), sollGleich("<= 0,1", "≤ 0,1 °", "Schreibweise blind")].join(); // prettier-ignore
        if (sg !== "true,true,false,false,false") f.push(`sollGleich: ${sg} (Soll true,true,false,false — Mutante „Schreibweise blind“ false)`);
        const sI = { blaetter: { I: { zeilen: [["M", "Neigung der Kimm", "<= 0,1"]] }, K: blattNorm("K", blattText("K", "Winkelfehler am Horizont | ≤ 0,1 ° | 0,5 | 0,05").roh).blatt } }; // prettier-ignore
        const fo = [forderungOhneK(sI).length, forderungOhneK(sI, null, "Schreibweise blind").length].join();
        if (fo !== "0,1") f.push(`die Forderung „<= 0,1“ fand ihre K-Zeile „≤ 0,1 °“ nicht: ${fo} (Soll 0 · Mutante 1)`);
        // (2) ohne Tausch-Ort im Morphkasten (werkzeug2 A26) hält das Tor P, nie I; (3) ohne Zahl der Referenz im K (A26) hält K; (4) ohne
        // Studio-Bild neben der Referenz (platz5 C56) hält K und A, und das Urteil ohne K trägt die Lücken schon (dieselbe Funktion)
        const rotT = ["fehlt: Werktisch aus dem Brief (studio x) ↔ Tausch-Ort im Morphkasten", "fehlt: Soll aus der Referenz: x", "fehlt: Studio-Bild neben Referenz", "fehlt: A Karte: Referenz · vorher · nachher · Sicht"]; // prettier-ignore
        const tl = [..."IPEKA"].map((b) => torLuecken(b, rotT).length).join();
        if (tl !== "0,1,1,3,4" || torLuecken("P", rotT, "Tor blind").length) f.push(`torLuecken I,P,E,K,A: ${tl} (Soll 0,1,1,3,4) oder die Mutante „Tor blind“ hält`); // prettier-ignore
        const ohneKU = urteilDerTuer({ schritte: { p1: { aufgabe: 1000, blaetter: { I: { um: 1500, zeilen: [["M", "Neigung der Kimm", "≤ 0,1"]] }, P: { um: 1600 } } } } }, "p1", 1, rotT); // prettier-ignore
        const tP = torLuecken("P", ohneKU && ohneKU.fehlt);
        if (!ohneKU || ohneKU.urteil !== "HALT" || tP.length !== 1 || !/Tausch-Ort/.test(tP[0]) || !/schritt P --blatt/.test(tP[0])) f.push(`das Urteil ohne K trägt die Lücke des Tors P nicht mit Griff: ${JSON.stringify(tP)}`); // prettier-ignore
        // der Nerv TOR-LECK: lande hält an einer Lücke von P, obwohl K steht → feuert; dieselbe Lücke vor K (nur I) → still; GRÜN → still
        const lk = (bl) => laufLuecken({ blaetter: bl }, rotT.slice(0, 1)).leck;
        const nL = [urteilHaelt({ urteil: "HALT", leck: lk({ I: {}, P: {}, K: {} }) }), urteilHaelt({ urteil: "HALT", leck: lk({ I: {} }) })];
        if (!/^NERV TOR-LECK: lande hält an 1 Lücke/.test(nL[0]) || nL[1] || urteilHaelt(gutGanz)) f.push(`der Nerv TOR-LECK: provoziert „${nL[0]}“, still „${nL[1]}“`); // prettier-ignore
        }
        const L2 = blattNorm("K", blattText("K", "ohne Sprosse | same.entfaltung.schirm#1 traegt kein Wort | — | — ; Neuaufnahmen je 100 Bilder | ≤ 5 | 88 | 0 ; p95 Markt Daetert | ≤ 33 ms | 63.3 | 41.4 ; bild-kosten je Bild | ≤ 16 ms | 16.76 | 11.76 ; geometrie-arena ruhend ms je Bild | ≤ 1 ms | 4.23 | 3.26 ; Zeilen Nerv v2 im Bruch-Buch | 0 | 2 | 0 ; Nerv provoziert feuert | ja | ja | ja").roh).blatt; // prettier-ignore
        const l2 = landeUrteil({ blaetter: { K: L2 } }, "leistung2", "Sieger I");
        if (!l2 || l2.urteil !== "STUFE" || !/^URTEIL leistung2: STUFE · 4 von 6 im Soll, 5 besser · Pfad Sieger I · K Neuaufnahmen je 100 Bilder 88 → 0 \(Soll ≤ 5, im Soll\) · p95 Markt Daetert 63\.3 → 41\.4 \(Soll ≤ 33 ms, besser 72 %\)/.test(l2.zeile)) f.push(`leistung2s K1 ist keine STUFE: ${JSON.stringify(l2)}`); // prettier-ignore
        const ohne = landeUrteil({ blaetter: { K: blattNorm("K", blattText("K", "ohne Sprosse | ein Apparat-Kopf misst keine | — | — ; Selbsttest Fehler | 0 | – | –").roh).blatt } }, "p1", ""); // prettier-ignore
        // (A18) EIN UNGEMESSENES VORHER IST „–“, NIE 0: der Fall B2 (platz8 9.12.) — „–“ → −0,4 bei Soll ≥ 0 ist neu und offen, nie schlechter;
        // „–“ → 0 bei Soll ≤ 0 ist neu und im Soll (GRÜN); die Mutante „ungezaehlt“ (der Stand bis hier) zählt die Zeile nicht
        const neuK = (t) => ({ blaetter: { K: blattNorm("K", blattText("K", t).roh).blatt } });
        const b2 = landeUrteil(neuK("Abstand der Kapsel m | ≥ 0 | – | -0,4 ; Brüche je min | ≤ 0,1 | 0,5 | 0,05"), "platz8", "");
        const neuGruen = landeUrteil(neuK("Fehler im Selbsttest | ≤ 0 | – | 0"), "p1", "");
        richtungMutante = "ungezaehlt";
        const neuAlt = landeUrteil(neuK("Fehler im Selbsttest | ≤ 0 | – | 0"), "p1", "");
        richtungMutante = null;
        // (platz8, A24a) DAS SOLL DER ZEILE: der Titel von A18 (PLAN.md b3403732dc) und die K-Tafel ihres Kopfs 857d58f7a7 — GRÜN 6 von 6,
        // aber zwei der drei Posten des Titels ungemessen → STUFE; Mutante „Zeilen-Soll blind“ (der Stand bis hier) GRÜN; A24a und C lesen sich
        const a18 = sollPosten("die Referenz wird im Lauf KONSUMIERT · Soll: I-Blatt ohne REF aus einem INDEX angenommen 1 → 0, Paare ungleicher Bedingung als GRÜN 1 → 0, Vorher ohne Zahl als 0 gerechnet 1 → 0"); // prettier-ignore
        const a24 = sollPosten("der Kontext · Soll an zwei echten Läufen, gelesen aus der Zeile „der Kontext je Macher“: Ruf 40 ≤ 110 k · Ruf 80 ≤ 150 k · Rufe ≤ 100. Bis diese Läufe stehen");
        const c3 = sollPosten("Horizont-Senkung im Bild = acos(R/(R+h)) ±0,1° · Wort horizont_senkung_bild_abw_grad ≤ 0.1 °");
        const k18 = "Briefe mit Achse ohne Forderung ihres St | ≤ 0 | 10 | 0 ; Landung ohne Streifen der Achse (R Fahrt | ≤ 0 | 2 | 0 ; Gedaechtnis ohne verlangten Sprung der U | ≤ 0 | 1 | 0 ; K-Streifen ungleicher Bedingung oder mit | ≤ 0 | 1 | 0"; // prettier-ignore
        const u18 = landeUrteil(neuK(k18), "platz3", "", [], null, a18.map((p) => ({ ...p, id: "A18" })));
        const u18b = landeUrteil(neuK(k18), "platz3", "", [], "Zeilen-Soll blind", a18);
        const a134 = sollPosten("x · Soll: Rufe Verfahren 11–30 -> <= 3 · Rufe vom Bild bis in die Kachel 2 -> 0 · Landungen, die an einem fehlenden Blatt fielen 1 -> 0").map((p) => p.soll).join(); // prettier-ignore
        if (a134 !== "≤ 3,≤ 0,≤ 0") f.push(`sollPosten „->“: ${a134} (Soll ≤ 3,≤ 0,≤ 0 — der ASCII-Pfeil ist ein Pfeil, nie „> 0“)`);
        const uC = landeUrteil(neuK("planet.geologie.platten#3 horizont_senkung_bild_abw_grad | ≤ 0.1 ° | 0,4 | 0,05"), "p1", "", [], null, c3);
        const uA = landeUrteil(neuK("Kontext Ruf 40 Median ankunft2 platz7 | ≤ 110 k | 190 | 105 ; Kontext Ruf 80 Median ankunft2 platz7 | ≤ 150 k | 270 | 140 ; Rufe je Lauf ankunft2 platz7 | ≤ 100 | 170 | 90"), "p1", "", [], null, a24); // prettier-ignore
        // (platz8, A24a dritter Lauf) DER PRÜFSTAND: der Kopf 1364f3189f (seine Zeile URTEIL wörtlich gekürzt, Titel A24a aus PLAN.md) maß
        // „Ruf 40 – → 82“ am eigenen Lauf vor dem Kopf und schloss GRÜN — am Prüfstand „zwei Läufe anderer Plätze nach dem Kopf“ STUFE
        const t24a = "der Kontext eines Laufs bleibt klein · Soll an zwei echten Läufen anderer Plätze nach dem Kopf, gelesen aus der Zeile „der Kontext je Macher“ im Brief des Koordinators: Ruf 40 ≤ 110 k · Ruf 80 ≤ 150 k · Rufe ≤ 100. Bis diese Läufe stehen, ist das Urteil STUFE"; // prettier-ignore
        const u1364 = "URTEIL platz8: GRÜN · 8 von 8 im Soll, 6 besser · Pfad Sieger I · K Buchungen auf einem Teil des Richter-Sat 1 → 0 (Soll ≤ 0, im Soll) · T5 % Abweichung vom Band der Quelle 50 → 0 (Soll ≤ 0, im Soll) · Ruf 40 – → 82 (Soll ≤ 110 k, im Soll) · Ruf 80 – → 88 (Soll ≤ 150 k, im Soll) · Rufe bis K 190 → 49 (Soll ≤ 100, im Soll)"; // prettier-ignore
        const p24a = sollPosten(t24a);
        const k1364 = kAusUrteil(u1364);
        const o1364 = sollOhneK(p24a, k1364, null, "platz8");
        const o1364b = sollOhneK(p24a, k1364, "Prüfstand blind", "platz8");
        const oFremd = sollOhneK(p24a, [["Ruf 40 ankunft2 platz7", "≤ 110 k", "174", "98"], ["Ruf 80 ankunft2 platz7", "≤ 150 k", "243", "140"], ["Rufe ankunft2 platz7", "≤ 100", "348", "90"]], null, "platz8"); // prettier-ignore
        if (p24a.map((p) => p.fremd).join() !== "2,2,2" || k1364.length !== 5 || k1364[2].join("|") !== "Ruf 40|≤ 110 k|–|82" || o1364.length !== 3 || o1364b.length || oFremd.length) f.push(`der Prüfstand des Solls am Kopf 1364f3189f: Posten ${JSON.stringify(p24a)} · K ${JSON.stringify(k1364)} · offen ${o1364.length} (Soll 3) · Mutante „Prüfstand blind“ ${o1364b.length} (Soll 0) · fremd gemessen ${oFremd.length} (Soll 0)`); // prettier-ignore
        // (werkzeug2 B10c) die Zeile URTEIL von fdb0837da1: das Nachher als Reihe („– → 0 / 0“) und mit Datei — EIN Leser deckt alle 4 Posten
        // des Solls der Zeile, die Mutante „Reihe blind“ (der Leser bis hier) verliert 2 Stücke und lässt den Fuß ungedeckt; der Nerv
        // URTEIL-RUNDLAUF feuert unter ihr an einer geschriebenen Tafel und steht ohne sie still
        const uB10c = "URTEIL werkzeug1: GRÜN · 7 von 7 im Soll, 4 besser · Pfad Sieger II · Ort des Gangs: Lese-Ruf grundOrtCode + Akt /schau am Gr · K Hub am Fuss cm (Betrag) 0 (A reiste nicht) → 188 (Soll ≥ 100, im Soll) · Fuss ueber Grund vor/gefallen/wieder cm - → 0 / 0 (Soll ≤ 3, im Soll) · Werke ausserhalb gezaehlt 0 → 2240 (Soll ≥ 100, im Soll) · bewegt ausserhalb - → 0 (Soll 0, im Soll) · Bild nach Wiederkehr 0 → 1 teilen-1797014654257-grund.jpg (Soll 1, im Soll) · Neu-Laden - → 0 (Soll 0, im Soll)"; // prettier-ignore
        const pB10c = sollPosten("B10c · Soll: Hub am Fuß ≥ 100 cm; Fuß über Grund vor ↔ gefallen ↔ wieder ≤ 3 cm; Werke außerhalb des Kastens n ≥ 100 gezählt, 0 bewegt; EIN Bild des Werks auf dem Grund nach der Wiederkehr; kein Neu-Laden · Ort scripts/lib/teilen.cjs"); // prettier-ignore
        const kB10 = kAusUrteil(uB10c);
        const kB10a = kAusUrteil(uB10c, "Reihe blind");
        const oB10 = sollOhneK(pB10c, kB10, null, "werkzeug1");
        const oB10a = sollOhneK(pB10c, kB10a, null, "werkzeug1");
        const zR = [["Fuss vor/gefallen/wieder cm", "≤ 3", "-", "0 / 0"], ["M Ruf 40", "≤ 110 k", "94 k", "104 k"], ["Soll ≤ 0,02", "≤ 0,02", "0,0235", "0,0082"]];
        const sR = zR.map((z) => `${z[0]} ${z[2]} → ${z[3]} (Soll ${z[1]}, im Soll)`);
        // (werkzeug2 A61) die Zeile aus dem eigenen K2: das Vorher mit Rückfahrt läuft rund, unter „Rück blind“ feuert der Nerv
        const zA61 = [["Griff schritt ms", "≤ 10000 ms", "7945 rück 8017", "9395 rück 7859"], ["Bildzeit", "≤ 33 ms", "36,1 ±2,6", "37,7"]];
        const sA61 = zA61.map((z) => `${z[0]} ${z[2]} → ${z[3]} (Soll ${z[1]}, im Soll)`);
        if (urteilRundlauf(zA61, sA61) || !urteilRundlauf(zA61, sA61, "Rück blind")) f.push(`der Rundlauf der Rückfahrt: ${urteilRundlauf(zA61, sA61)} · Mutante ${urteilRundlauf(zA61, sA61, "Rück blind")}`); // prettier-ignore
        // (platz1 A62) DIE VIER FÄLLE DER NACHT 11./12.12.: `schritt K` nimmt nur an, was `lande` genauso liest — die Kopie heißt Kopie, die
        // Weigerung nennt Zeile, Zelle und die Schreibweise, die rund läuft; unter „Schreiben blind“ nimmt er an und `lande` feuert
        const kA62 = (t) => blattNorm("K", blattText("K", t).roh);
        const b14 = "Boden unter der Kimm / Kimm-Himmel (y200/y185) x120 x320 x520 | >= 0,73 (Koschmieder V=3,912/beta, Kimm aus 10-12 km scharf) | 0,41 0,54 0,21 | 0,65 0,76 0,63 ; Bildzeit OMEN hin und rueck ms | ≤ 33 | 31 rueck 30,7 | 34,8 rueck 30,4 ; Deckung der Luft aus 10 km im Kern | < 1 | 1 | 0,218"; // prettier-ignore
        const vonT = "Bild nach Wiederkehr | ≥ 1 | 0 von 1 | 1 von 1";
        const [w14, wVon, wSlash] = [kA62(b14), kA62(vonT), kA62("Bild nach Wiederkehr | ≥ 1 | 0/1 | 1/1")];
        const so14 = /schreib (.*) — so liest/.exec(String(w14.fehler || ""));
        const fix14 = b14.split(" ; ").map((z) => K_SCHREIB.reduce((a, g) => a.map(g), z.split(" | ")).join(" | ")).join(" ; ");
        const gleichN = kA62("Boden unter der Kimm / Kimm-Himmel (y200) x120 | ≥ 1 | 0 | 7 ; Boden unter der Kimm / Kimm-Himmel (y200) x320 | ≥ 1 | 0 | 8");
        schreibMutante = "Schreiben blind";
        const blind14 = kA62(b14);
        schreibMutante = null;
        const nerv14 = blind14.blatt ? kTafel(kSollErben(blind14.blatt.zeilen, null), null).nerv : "";
        const kop = zelleMessung("31 rück 31", blattZahl);
        richtungMutante = "Kopie gilt";
        const kopA = zelleMessung("31 rück 31", blattZahl);
        richtungMutante = null;
        const kopH = streuHinweis([["Bildzeit ms", "≤ 33", "31 rück 31", "34,8 rück 34,8"]]);
        const kopS = richtungK([["Bildzeit ms", "≤ 33", "31 rück 31", "34,8 rück 34,8"]]).schlechter.join("");
        if (!/Zeile „Boden unter der Kimm[^“]*“.*vorher „0,41 0,54 0,21“/.test(w14.fehler || "") || !so14 || !/„0,41 \/ 0,54 \/ 0,21“/.test(so14[1]) || kA62(fix14).fehler || !/„1 von 1“|„0 von 1“/.test(wVon.fehler || "") || !/„0\/1“/.test(wVon.fehler || "") || wSlash.fehler || !/heißen in ihren ersten 40 Zeichen/.test(gleichN.fehler || "") || blind14.fehler || !/NERV URTEIL-RUNDLAUF/.test(nerv14) || kop.art !== "kopie" || kopA.art !== "gemessen" || !/Kopie der Hinfahrt/.test(kopH || "") || !/eine Kopie, keine zweite Lesung/.test(kopS) || !BLATT_FORM.K.includes(RUECKFAHRT) || !/a vorher · tausch · c nachher · d nachher · tausch --zurueck · b vorher/.test(BLATT_FORM.K)) f.push(`der Leser urteilt beim Schreiben (A62): B14e ${w14.fehler || "angenommen"} · Schreibweise ${so14 && so14[1]} · geheilt ${kA62(fix14).fehler || "rund"} · „1 von 1“ ${wVon.fehler || "angenommen"} · „1/1“ ${wSlash.fehler || "rund"} · gleiche Namen ${gleichN.fehler || "angenommen"} · Mutante „Schreiben blind“ ${blind14.fehler || "angenommen"}, Nerv ${nerv14 ? "feuert" : "still"} · Kopie ${kop.art}/${kopA.art} · ${kopH} · ${kopS}`); // prettier-ignore
        const nR = urteilRundlauf(zR, sR);
        const nRa = urteilRundlauf(zR, sR, "Reihe blind");
        const hB = kStuecke("VERWORFEN m5 A10: verworfen: Sieger II · Leib: Takt weil keine Zahl besser: Leiber im Schirm 90 → 90 (Soll ≤ 0,4) 0 % des Wegs · K Bildzeit 41 → 38 (Soll ≤ 33 ms, besser 37 %)"); // prettier-ignore
        if (kB10.length !== 6 || kB10[1].join("|") !== "Fuss ueber Grund vor/gefallen/wieder cm|≤ 3|-|0 / 0" || kB10a.length !== 4 || oB10.length || oB10a.length !== 1 || nR || !/NERV URTEIL-RUNDLAUF/.test(nRa) || hB.length !== 2 || hB[0].soll !== "≤ 0,4" || hB[0].desWegs !== 0 || hB[1].weg !== 37) f.push(`EIN Leser der K-Stücke am Kopf fdb0837da1: ${kB10.length} Stücke (Soll 6), ${JSON.stringify(kB10[1])} · Mutante „Reihe blind“ ${kB10a.length} (Soll 4) · Posten ohne K ${oB10.length} (Soll 0), unter der Mutante ${oB10a.length} (Soll 1) · Nerv still ${JSON.stringify(nR)}, unter der Mutante ${nRa ? "feuert" : "still"} (Soll feuert) · Brief-Leser ${JSON.stringify(hB)}`); // prettier-ignore
        // die Zeile URTEIL von 2f6b60ff (B6a): Dezimal-Komma im Soll, Doppelpunkt im Namen, die Art M davor; der Soll in Worten (A18a) ist keine Zahl
        const kB6a = kAusUrteil("URTEIL platz7: GRÜN · 7 von 7 im Soll · K planet#1 sprung_e 0,0235 → 0,0082 (Soll ≤ 0,1, im Soll) · M Sprung je Uhrschritt über die ganze Ba 0,0235 → 0,0082 (Soll ≤ 0,02, im Soll) · M Banner neue Brüche BLENDE an :4496 nac 2 → 0 (Soll = 0, im Soll)"); // prettier-ignore
        const oB6a = sollOhneK(sollPosten("das Jahr springt · Soll: Sprung je Uhrschritt über die ganze Bahn ≤ 0,02 EV, Banner-Brüche BLENDE 2 → 0"), kB6a); // prettier-ignore
        if (kB6a.map((k) => `${k[0]}=${k[1]}`).join("|") !== "planet#1 sprung_e=≤ 0,1|Sprung je Uhrschritt über die ganze Ba=≤ 0,02|Banner neue Brüche BLENDE an :4496 nac== 0" || oB6a.length || sollPosten("x · Soll: Läufe mit gelesener Zahl 0 von 58 → jeder neue Lauf").length) f.push(`kAusUrteil am Kopf 2f6b60ff: ${JSON.stringify(kB6a)} · offen ${JSON.stringify(oB6a)} (Soll 3 Zeilen, 0 offen, Soll in Worten 0 Posten)`); // prettier-ignore
        // (platz8, A24a vierter Lauf) DER WERT TRÄGT SEINE EINHEIT: die Zeilen URTEIL von fc284e8a47 (A24a) und e31cd7f88a (B3d), gekürzt —
        // „94 k → 104 k“ und „1,9 (n 7) → 2,4 (n 22)“ sind K-Zeilen; einheitenblind blieb A24a ohne Ruf 40 · Ruf 80 halb
        const uFc = "URTEIL platz8: GRÜN · 6 von 6 im Soll · K Fuss nennt ab Ruf 80 das Verbleibende -  20 → 0 (Soll ≤ 0, im Soll) · Rufe platz7 ankunft2 385 → 95 (Soll ≤ 100, im Soll) · Ruf 40 platz7 platz5 ankunft2 94 k → 104 k (Soll ≤ 110 k, im Soll) · Ruf 80 ankunft2 platz5 platz7 94 k → 93 k (Soll ≤ 150 k, im Soll)"; // prettier-ignore
        const uE3 = "URTEIL platz8: GRÜN · 7 von 7 im Soll · K erleben.spieler.praesenz#1 fuss_p95_cm F 1,9 (n 7) → 2,4 (n 22) (Soll ≤ 3, im Soll) · erleben.spieler.praesenz#1 Fuss-Fehler i 1,9 (n 2, Satz) → 0 (n 1, IK) (Soll ≤ 3, im Soll) · aufrufe 107 → 108 (Soll ≤ 111, im Soll)"; // prettier-ignore
        const kFc = kAusUrteil(uFc);
        const kE3 = kAusUrteil(uE3);
        const oFc = sollOhneK(p24a, kFc, null, "platz8");
        const oFcB = sollOhneK(p24a, kAusUrteil(uFc, "Einheit blind"), null, "platz8");
        if (kFc.length !== 4 || kFc[2].join("|") !== "Ruf 40 platz7 platz5 ankunft2|≤ 110 k|94 k|104 k" || kFc[1][0] !== "Rufe platz7 ankunft2" || oFc.length || oFcB.length !== 2 || kE3.length !== 3 || kE3[0].slice(2).join("|") !== "1,9 (n 7)|2,4 (n 22)" || kE3[1][0] !== "erleben.spieler.praesenz#1 Fuss-Fehler i") f.push(`kAusUrteil verliert den Wert mit Einheit: fc284e8a47 ${JSON.stringify(kFc)} offen ${oFc.length} (Soll 4 Zeilen, 0 offen, Mutante „Einheit blind“ ${oFcB.length}, Soll 2) · e31cd7f88a ${JSON.stringify(kE3)} (Soll 3)`); // prettier-ignore
        const b3c = sollPosten("Gang am Hang · Soll Hub-Fehler p95 ≤ 3 cm (fuss_p95_cm), 0 neue Puffer, Bildzeit nicht schlechter; im Bild eine Serie (nah · mittel · fern) · Ort stamm/stoff-gang.js"); // prettier-ignore
        if (b3c.map((p) => `${p.name}=${p.soll}`).join("|") !== "Hub-Fehler p95=≤ 3 cm|neue Puffer== 0") f.push(`sollPosten liest „Soll“ ohne Doppelpunkt und die bloße Zahl nicht: ${JSON.stringify(b3c)}`); // prettier-ignore
        // (platz1, A62) die Klammer ist ein Glied: der Titel A62 (PLAN.md 12.12.) und die K-Zeile des Laufs 8452192625, an 40 Zeichen gekappt
        const t62 = "Befund. Soll: die vier Fälle der Nacht als Selbsttest, von `schritt K` angenommen und von `lande` verweigert 4 → 0; Landeversuche, die an der Form des K scheitern, an einem echten Blatt (das K von B14e, artifacts/meister-1212) 2 → 0; Mappe-Zeilen mit falschem Wert 2 → 0; die Form im Brief nennt die Reihenfolge der Rückfahrt 0 → 1. Kein neuer Prüfer"; // prettier-ignore
        const z62 = [["die vier Faelle von schritt K angenommen", "≤ 0", "4", "0"], ["Landeversuche an der K-Form am B14e-Blat", "≤ 0", "2", "0"], ["Mappe-Zeilen mit falschem Wert", "≤ 0", "2", "0"], ["Form im Brief nennt Reihenfolge Rueckfahrt", "≥ 1", "0", "1"]]; // prettier-ignore
        const [p62, p62k] = [sollPosten(t62), sollPosten(t62, "Klammer blind")];
        const k62 = p62[1] ? postenK(p62[1]) : "";
        const o62 = [sollOhneK(p62, z62), sollOhneK(p62k, z62), sollOhneK(p62, z62, "Stummel blind"), sollOhneK(p62, z62.map((z, i) => (i === 1 ? [k62, ...z.slice(1)] : z)), "Stummel blind")]; // prettier-ignore
        if (p62.length !== 4 || !/^Landeversuche, die .*\(das K von B14e, artifacts\/meister-1212\)$/.test(p62[1].name) || o62.map((o) => o.length).join() !== "0,1,1,0" || !/^artifacts\/meister-1212\)/.test(o62[1][0] || "") || k62.length > BLATT.zelleMax || !/^Landeversuche /.test(k62)) f.push(`die Klammer ist ein Glied (A62): Posten ${JSON.stringify(p62.map((p) => p.name))} · offen ${o62.map((o) => o.length).join()} (Soll 0,1,1,0: Klammer · Mutante „Klammer blind“ · Mutante „Stummel blind“ · K-Schreibweise „${k62}“ ohne Stummel)`); // prettier-ignore
        // (A62, Fund 37e266e90b) (1) die Referenz gegen sich selbst zählt nicht mit, der Wächter „≤ 0 · 0 → 0“ bleibt; Mutante „Referenz zaehlt“
        const zR62 = [["Faltung", "27", "27", "27"], ["Fehler", "≤ 0", "0", "0"], ["Bildzeit", "≤ 10", "14", "9"]];
        const rR = richtungK(zR62);
        richtungMutante = "Referenz zaehlt";
        const rRm = richtungK(zR62);
        richtungMutante = null;
        if (`${rR.imSoll}/${rR.gezaehlt} ${rRm.imSoll}/${rRm.gezaehlt}` !== "2/2 3/3") f.push(`A62 Referenz gegen sich selbst: ${rR.imSoll}/${rR.gezaehlt} · Mutante ${rRm.imSoll}/${rRm.gezaehlt} (Soll 2/2 · 3/3)`); // prettier-ignore
        // (2) die Grenze der Größen steht beim Schreiben mit der Zahl, die gekappte Zelle beim Namen; (3) „REF | -“ geht durchs Blatt
        const kG = blattNorm("K", { zeilen: [["Landeversuche an der K-Form am B14e-Blatt", "≤ 0", "2", "0"]] }).blatt;
        const iG = blattNorm("I", blattText("I", "M Referenz ohne Gegenstand | ≤ 0 ; Q Cooper 1990 | 1 Tor ; REF | - ; PROFI | Stage-Gate | Cooper 1990").roh).blatt;
        if (!kG || !/^1 von 9 Größen, noch 8 · gekappt auf 40 Zeichen: „Landeversuch…“/.test(kG.grenze) || !iG || iG.referenz !== "-") f.push(`A62 Grenze beim Schreiben „${kG && kG.grenze}“ · REF ohne Gegenstand ${iG ? iG.referenz : "abgewiesen"}`); // prettier-ignore
        // (platz3, A62) DIE KAPPE: die Zeile URTEIL von 2140132ff2 endet gekappt im letzten K-Stück — der Stummel trägt den vierten Posten
        // (Rückfahrt); der Schreiber kappt das K nie mehr. Mutante „Kappe blind“ (der Stand bis hier: 1 Posten offen, das K gekappt)
        const u2140 = "URTEIL platz1: STUFE · 9 von 9 im Soll, 3 besser · Pfad Sieger I · K SOLL DER ZEILE ohne K-Zeile am A62-Titel 1 → 0 (Soll ≤ 0, im Soll) · Selbsttest angenommen lande verweigert 0 → 0 (Soll ≤ 0, im Soll) · Landeversuche scheitern echten Blatt 0 → 0 (Soll ≤ 0, im Soll) · Mappe-Zeilen mit falschem Wert 0 → 0 (Soll ≤ 0, im Soll) · Brief nennt Reihenfolge der Rueckfahrt 1 → 1 (Soll ≥ 1,"; // prettier-ignore
        const [oK, oKb] = [sollOhneK(p62, kAusUrteil(u2140), null, "platz1"), sollOhneK(p62, kAusUrteil(u2140, "Kappe blind"), null, "platz1")];
        const tafelK = Array.from({ length: 9 }, (_, i) => `Groesse ${i} mit langem Namen bis vierzig Zeichen 0 → 0 (Soll ≤ 0, im Soll)`).join(" · ");
        const [zK, zKb] = [urteilZeile(`URTEIL x: GRÜN · 9 von 9 im Soll · Pfad ${"p".repeat(900)}`, tafelK), urteilZeile(`URTEIL x: GRÜN · Pfad ${"p".repeat(900)}`, tafelK, "", "Kappe blind")]; // prettier-ignore
        if (oK.length || oKb.length !== 1 || !/R(ü|ue)ckfahrt/.test(oKb[0] || "") || kAusUrteil(zK).length !== 9 || kAusUrteil(zKb, "Kappe blind").length === 9 || !/^URTEIL x: GRÜN · 9 von 9/.test(zK)) f.push(`A62 die Kappe schnitt das K: 2140132ff2 offen ${JSON.stringify(oK)} · Mutante ${oKb.length} (Soll 0 · 1 Rückfahrt) · geschrieben ${kAusUrteil(zK).length} von 9 K-Stücken (Mutante ${kAusUrteil(zKb, "Kappe blind").length})`); // prettier-ignore
        const a16w = sollPosten("Tausch des Koerper-Buchs · Soll: kein Bild über 50 ms, Rufe höchstens 100, Treffer mindestens 3 · Ort stamm/x.js"); // prettier-ignore
        if (a16w.map((p) => `${p.name}=${p.soll}`).join("|") !== "Bild=≤ 50 ms|Rufe=≤ 100|Treffer=≥ 3") f.push(`sollPosten liest den Vergleich in Worten nicht („kein Bild über 50 ms“ = ≤ 50 ms): ${JSON.stringify(a16w)}`); // prettier-ignore
        if (a18.length !== 3 || a18[0].soll !== "≤ 0" || a24.map((p) => p.soll).join("|") !== "≤ 110 k|≤ 150 k|≤ 100" || c3.length !== 1 || c3[0].soll !== "≤ 0.1 °") f.push(`sollPosten liest die Titel nicht: A18 ${JSON.stringify(a18)} · A24a ${JSON.stringify(a24)} · C3 ${JSON.stringify(c3)}`); // prettier-ignore
        if (!u18 || u18.urteil !== "STUFE" || (u18.ohneSoll || []).length !== 2 || !/SOLL DER ZEILE ohne K-Zeile \(2 von 3/.test(u18.zeile) || !u18b || u18b.urteil !== "GRÜN" || !uC || uC.urteil !== "GRÜN" || !uA || uA.urteil !== "GRÜN") f.push(`das Soll der Zeile: A18 ${u18 && u18.urteil} ${JSON.stringify(u18 && u18.ohneSoll)} (Soll STUFE, 2 offen) · Mutante „Zeilen-Soll blind“ ${u18b && u18b.urteil} (Soll GRÜN) · C3 ${uC && uC.urteil} · A24a ${uA && uA.urteil} (Soll GRÜN)`); // prettier-ignore
        // (platz9, A44) DER WERT, NICHT DIE EXISTENZ: der Kopf a2841fcc66 (seine Zeile URTEIL gekürzt, Titel B1c aus PLAN.md) schloss „zu“ —
        // „Nachrichten an den Faden je Sprung“ deckte mit EINEM Wort und gleichem Soll zwei Posten „… nach dem Sprung → 0“; eine K-Zeile außer
        // Soll („2 → 1“ gegen ≤ 0) deckte ihren Posten. Mutanten „ein Wort deckt“ · „Wert blind“ (der Stand bis hier)
        const tB1c = "nach dem Sprung stehen Bauten und Wald im Blick · Soll (Sprung von 600 m an ein Dorf mit ≥ 20 Bauten im Blick, Mittag, dreimal dieselbe Reise): Bauten im Blick ohne Bild 3 s nach dem Sprung 31 → 0; Plan-Zellen im Blick ohne Plan 3 s nach dem Sprung 1047 → 0; umstellen 70,2 s → kleiner, die Zahl nennt das K · Ort stamm/siedlung-bauten.js"; // prettier-ignore
        const kB1c = kAusUrteil("URTEIL platz7: GRÜN · 4 von 4 im Soll, 0 besser · Pfad Sieger I · K Zeilen im Faden 0 → 0 (Soll ≤ 0, im Soll) · Nachrichten an den Faden je Sprung 0 → 0 (Soll ≤ 0, im Soll) · T2 Quellen der Domäne 1 → 1 (Soll ≤ 1, im Soll)"); // prettier-ignore
        const pB1c = sollPosten(tB1c);
        const oB1c = sollOhneK(pB1c, kB1c, null, "platz7");
        const oB1cW = sollOhneK(pB1c, kB1c, "ein Wort deckt", "platz7");
        const kNeben = [["Bauten im Blick ohne Bild nach dem Sprung", "≤ 0", "31", "1"]];
        const oNeben = sollOhneK(pB1c, kNeben, null, "platz7");
        const oNebenB = sollOhneK(pB1c, kNeben, "Wert blind", "platz7");
        if (oB1c.length !== 2 || oB1cW.length || oNeben.length !== 2 || !/^Bauten/.test(oNeben[0]) || oNebenB.length) f.push(`der Schluss am Wert (a2841fcc66 · B1c): Posten ${JSON.stringify(pB1c)} · offen ${oB1c.length} (Soll 2) · Mutante „ein Wort deckt“ ${oB1cW.length} (Soll 0) · K „31 → 1“ außer Soll ≤ 0 offen ${JSON.stringify(oNeben)} (Soll 2) · Mutante „Wert blind“ ${oNebenB.length} (Soll 0)`); // prettier-ignore
        if (!urteilHaelt({ urteil: "GRÜN", ohneSoll: ["A18: Vorher ohne Zahl ≤ 0"] }) || urteilHaelt(u18) || urteilHaelt(uC)) f.push("der Nerv URTEIL-LÜCKE: GRÜN mit ungemessenem Posten feuert nicht, oder STUFE/GRÜN gedeckt feuert");
        if (!b2 || b2.urteil !== "STUFE" || !neuGruen || neuGruen.urteil !== "GRÜN" || !neuAlt || neuAlt.urteil !== "VERWORFEN") f.push(`das ungemessene Vorher: B2 ${b2 && b2.urteil} (Soll STUFE) · – → 0 ${neuGruen && neuGruen.urteil} (Soll GRÜN) · Mutante „ungezaehlt“ ${neuAlt && neuAlt.urteil} (Soll VERWORFEN)`); // prettier-ignore
        // (A18 → platz3) DAS PAAR UND DIE REFERENZ HALTEN: ein ganzes Soll-Ist mit „fehlt: Paar …“ in der Mappe ist HALT (bis hier: zur STUFE
        // gekappt, die Zeile reichte das Paar weiter — 5 Köpfe am 9.12.), auch eine STUFE (eine Zahl besser, außer Soll); Mutante „Blatt blind“ GRÜN
        const kp = (m, k = "Fehler im Selbsttest | ≤ 0 | 3 | 0") => (landeUrteil(neuK(k), "p1", "", ["fehlt: Paar vorher ↔ nachher: gleiche Pose und Welt-Uhr"], m) || {}).urteil;
        // (platz5 A134, KOPF 5) nie GRÜN ohne Paar, aber STUFE mit der Lücke offen; „Lücke hält“ (der Stand bis hier) HALT
        if (kp() !== "STUFE" || kp(null, "Fehler im Selbsttest | ≤ 0 | 3 | 1") !== "STUFE" || kp("Paar hält") !== "HALT" || kp("Blatt blind") !== "GRÜN") f.push(`das ungleiche Paar: ${kp()} · STUFE ${kp(null, "Fehler im Selbsttest | ≤ 0 | 3 | 1")} (Soll STUFE · STUFE) · „Paar hält“ ${kp("Paar hält")} (Soll HALT) · Mutante „Blatt blind“ ${kp("Blatt blind")} (Soll GRÜN)`); // prettier-ignore
        // HALT nie vor dem Kill: keine Zahl besser neben einer Lücke bleibt VERWORFEN (der Pfad ist gemessen schlecht, nicht unbelegt)
        if (kp(null, "Fehler im Selbsttest | ≤ 0 | 3 | 3") !== "VERWORFEN") f.push(`keine Zahl besser neben einer Lücke: ${kp(null, "Fehler im Selbsttest | ≤ 0 | 3 | 3")} (Soll VERWORFEN)`);
        if (!ohne || ohne.urteil !== "VERWORFEN" || !/keine Zeile des Soll-Ist trägt Soll und nachher als Zahl/.test(ohne.grund)) f.push(`ein K ohne Zahl urteilt: ${JSON.stringify(ohne)}`); // prettier-ignore
        if (landeUrteil({ blaetter: {} }, "p1") !== null) f.push("ohne K-Blatt urteilt die Tafel (das Urteil liest dann den Betreff, `urteilDerTuer`)");
        const g = (soll, vor, nach) => (richtungZeile(["x", soll, vor, nach]) || {}).richtung;
        if (g("≥ 9", "5", "7") !== "besser" || g("≥ 9", "7", "5") !== "schlechter" || g("= 0", "2", "-3") !== "schlechter" || g("ja", "nein", "ja") !== "besser" || g("ja", "ja", "nein") !== "schlechter" || g("≤ 5", "1", "4") !== "gleich" || g("≤ 33 ms", "—", "41") !== "neu" || g("≤ 33 ms", "41", "—") !== undefined || sollErfuellt("ja", "ja") !== true || sollErfuellt("= nein", "ja") !== false || sollErfuellt("<= 33 ms", "33") !== true || sollErfuellt("< 33", "33") !== false) f.push("die Richtung je Vergleich (≥ · = · ja · im Soll · ohne Zahl) oder das Soll mit „ja“ stimmt nicht"); // prettier-ignore
        richtungMutante = "blind";
        try {
            const m = landeUrteil({ blaetter: { K: L2 } }, "leistung2", "Sieger I");
            if (!m || m.urteil !== "VERWORFEN") f.push("Mutante „blind“ (die Richtung des Solls fällt) blieb grün — der Nerv der Richtung sieht sie nicht");
        } finally {
            richtungMutante = null;
        }
        // (platz8) EIN BAND HAT KEINE RICHTUNG: B9 von ankunft2 (10.12., VERWORFEN) und die drei Band-Zeilen des Bestands (Zeilen URTEIL der
        // Köpfe c6f3912c03 · b58add4760 · 3577cebe1d, gekürzt) — 0,22 → 1,06 im Band 0,9–1,6 stand „besser 76 %“ statt im Soll
        const band = () => {
            const b9 = (landeUrteil(neuK("B/H der Eiche an den Raendern | im Band 0,32–0,63 | 0,506 | 0,527"), "ankunft2", "") || {}).urteil;
            const kB = kAusUrteil("URTEIL p: STUFE · K beide Umrisse im Band der Stieleiche (Vo – → 0,69 (Soll 0,32..0,63, neu 0 %) · Windbrett am Ortgang gegen REF 093 0,10 → 0,10 (Soll 0,15-0,25 m, gleich 0 %) · Clark-Evans R der Baum-Streu einer gedec 0,22 → 1,06 (Soll 0,9–1,6, besser 76 %)"); // prettier-ignore
            return [b9, ...kB.map((z) => { const r = richtungZeile(z) || {}; return `${r.richtung}${r.imSoll ? "+" : "-"}`; })].join("|"); // prettier-ignore
        };
        const bandJetzt = band();
        richtungMutante = "Band blind";
        let bandBlind;
        try {
            bandBlind = band();
        } finally {
            richtungMutante = null;
        }
        if (bandJetzt !== "GRÜN|neu-|gleich-|besser+" || bandBlind !== "VERWORFEN|neu-|gleich-|besser-") f.push(`das Band liest sich als Richtung: B9 und Bestand ${bandJetzt} (Soll GRÜN|neu-|gleich-|besser+) · Mutante „Band blind“ ${bandBlind} (Soll VERWORFEN|neu-|gleich-|besser-)`); // prettier-ignore
        if (g("im Band 2–5", "3", "4") !== "gleich" || g("zwischen 2 und 5", "7", "6") !== "besser" || g("2..5", "3", "6") !== "schlechter" || g("2 bis 5", "1", "6") !== "gleich" || g("2 … 5 m", "–", "4") !== "neu" || sollErfuellt("0,15-0,25 m", "0,2") !== true || sollErfuellt("im Band 0,32–0,63", "0,7") !== false || sollTeile("1 718").v !== "=" || sollTeile("3 von 3").v !== "≥" || sollTeile("≤ 3").v !== "≤") f.push("das Band je Form (im Band · zwischen · .. · bis · …) oder ein Nicht-Band (1 718 · 3 von 3 · ≤ 3) liest sich falsch"); // prettier-ignore
        // (platz5 A134) der Bruch ist eine Quote: 5/6 → 6/6 bei Soll 5/6 ist im Soll und nie schlechter; 4/6 → 3/6 ist schlechter
        {
            const bJetzt = [g("5/6", "5/6", "6/6"), sollErfuellt("5/6", "6/6"), g("5/6", "4/6", "3/6"), g("≥ 2/3", "1/3", "3/3")].join("|");
            richtungMutante = "Bruch blind";
            let bBlind;
            try {
                bBlind = g("5/6", "5/6", "6/6");
            } finally {
                richtungMutante = null;
            }
            if (bJetzt !== "gleich|true|schlechter|besser" || bBlind !== "schlechter") f.push(`der Bruch liest sich nicht als Quote: ${bJetzt} (Soll gleich|true|schlechter|besser) · Mutante „Bruch blind“ ${bBlind} (Soll schlechter)`); // prettier-ignore
        }
        if ((landeUrteil({ blaetter: { K: blattNorm("K", kb(3)).blatt } }, "p1", "", [], "gleich landet") || {}).urteil !== "STUFE") f.push("Mutante „gleich landet“ blieb ohne Wirkung — der Selbsttest sieht das Halb-Landen nicht"); // prettier-ignore
        const mix = { blaetter: { K: blattNorm("K", { zeilen: [["Leiber", "<= 1", "3", "2"], ["ms je Bild", "<= 5", "4", "9"]] }).blatt } };
        if ((landeUrteil(mix, "p1") || {}).urteil !== "VERWORFEN" || (landeUrteil(mix, "p1", "", [], "schlechter landet") || {}).urteil !== "STUFE") f.push("Mutante „schlechter landet“ blieb ohne Wirkung — der Selbsttest sieht die Ratsche nicht"); // prettier-ignore
        // (platz6) JEDE FORDERUNG TRÄGT IHRE K-ZEILE: B10 (platz6 9.12.) — zwei Forderungen, gemessen nur der Empfang: STUFE mit der Boot-Zeit
        // beim Namen; mit ihrer Zeile (gleiches Soll, anderer Name) GRÜN; die Antwort des K nennt sie; Mutante „Forderung blind“ schließt GRÜN
        {
            const I = blattNorm("I", blattText("I", "M Empfang an zweiter Seite | = 1 ; M Boot-Zeit | ≤ 46 s ; W Tönung | ΔE00 ≤ 2 ; Q Few 2006 | 2–5 Bereiche ; REF | haus/a.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009").roh).blatt; // prettier-ignore
            const K1 = blattNorm("K", { zeilen: [["Empfang an zweiter Seite", "= 1", "0", "1"]] }).blatt;
            const K2 = blattNorm("K", { zeilen: [["Empfang an zweiter Seite", "= 1", "0", "1"], ["Ankunft s", "<= 46 s", "60", "40"]] }).blatt;
            const u1 = landeUrteil({ blaetter: { I, K: K1 } }, "p1", "Sieger I") || {};
            const u2 = landeUrteil({ blaetter: { I, K: K2 } }, "p1", "Sieger I") || {};
            // (platz5 A134, KOPF 5) die ungemessene Forderung hält keine Stufe mehr: STUFE, sie steht OFFEN am Schluss; GRÜN nie ohne sie
            const u1H = landeUrteil({ blaetter: { I, K: K1 } }, "p1", "Sieger I", [], "Lücke hält") || {};
            if (u1.urteil !== "STUFE" || u1H.urteil !== "HALT" || (u1.ohneK || []).join() !== "Boot-Zeit" || !/^ZUM SCHLUSS DER ZEILE FEHLT \(STUFE\): .*Forderung ohne K-Zeile: Boot-Zeit → kein tragendes Wort .*keine gezählte K-Zeile mit dem Soll/.test(schlussZeile(u1)) || u2.urteil !== "GRÜN") f.push(`Forderung ohne K-Zeile: ${u1.urteil} ${JSON.stringify(u1.ohneK)} · „Lücke hält“ ${u1H.urteil} · mit Zeile ${u2.urteil} (Soll STUFE [Boot-Zeit] · HALT · GRÜN) · ${schlussZeile(u1).slice(0, 200)}`); // prettier-ignore
            // (platz3) DAS VORIGE LEBEN REICHT NICHTS WEITER: ein Stand an K ohne A, ein I mit jüngerem Brief beginnt die Aufgabe frisch (keine
            // Blätter P · E · K, keine Runden); ohne Brief oder mit älterem reisen sie wie bis hier mit
            const alt = { buchstabe: "K", zeile: "k", seit: 1e6, aufgabe: 1e6, versuche: 0, an: [], verlauf: "IPEK", blaetter: { I, K: K2 }, kRunden: [K2] };
            const nI = schrittFortRoh(alt, { buchstabe: "I", zeile: "neu", blatt: blattText("I", "M Boot-Zeit | ≤ 46 s ; Q Few 2006 | 2–5 Bereiche ; REF | haus/a.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009").roh, briefUm: 2e6 }, 3e6, {}).e || {}; // prettier-ignore
            const aI = schrittFortRoh(alt, { buchstabe: "I", zeile: "alt", briefUm: 5e5 }, 3e6, {}).e || {};
            if (Object.keys(nI.blaetter || {}).join() !== "I" || nI.kRunden || nI.aufgabe !== 3e6 || !(aI.blaetter && aI.blaetter.K) || aI.aufgabe !== 1e6) f.push(`das vorige Leben: mit jüngerem Brief ${Object.keys(nI.blaetter || {})} (Soll I) · mit älterem ${Object.keys(aI.blaetter || {})} (Soll I,K)`); // prettier-ignore
            // (A73) DER LAUF BEGINNT MIT DEM BRIEF — für jeden Leser: /akt (Mappe, Tor, Wache) liest denselben Stand wie das Urteil. Vier
            // Fälle: neuer Brief über altem K (Tore 0) · alte Referenz und Blätter (archiviert, nicht gelöscht) · alter Vorversuch · die
            // Wache nach dem Neustart; die Mutante „Lauf erbt“ stellt den Vorher-Stand her (3 von 3 Toren feuern), der Nerv meldet ihn
            {
                const J = Date.parse("2026-12-12T10:00:00Z");
                const T0 = J - 40 * 60e3;
                const V = { um: T0, zeile: "vorversuch alt" };
                const aK = { buchstabe: "K", zeile: "k alt", seit: T0, aufgabe: T0, regung: T0, versuche: 0, an: [], verlauf: "IPERK", blaetter: { I: { ...I, um: T0 }, K: { ...K2, um: T0 } }, versuch: V, kRunden: [K2] }; // prettier-ignore
                const aA = { ...aK, buchstabe: "A", zeile: "gelandet: abc · alt", seit: J - 60e3, regung: J - 60e3, verlauf: "IPERKA" };
                const B = { neu1: { um: J - 20 * 60e3, fuenf: { ort: "neu" } }, neu2: { um: J - 20 * 60e3, fuenf: { ort: "neu" } } };
                const tore = (sb) => [praesentWort("neu1", sb.neu1, "Radeon"), kachelWort("neu1", sb.neu1, "Radeon"), abschlussWort("neu2", sb.neu2, "Radeon")].filter(Boolean).length; // prettier-ignore
                const sb = schrittBild(new Map([["neu1", aK], ["neu2", aA]]), {}, J, {}, B);
                const n = tore(sb);
                if (sb.neu1.buchstabe !== "?" || sb.neu2.buchstabe !== "?" || n) f.push(`Lauf: neuer Brief über altem K/A steht ${sb.neu1.buchstabe}/${sb.neu2.buchstabe} mit ${n} Toren (Soll ?/? · 0)`); // prettier-ignore
                if (Object.keys(sb.neu1.blaetter || {}).length || !/I/.test((sb.neu1.vorig || {}).blaetter || "") || !(sb.neu1.vorig.K && sb.neu1.vorig.K.um === T0)) f.push(`Lauf: Blätter/Referenz des Laufs davor ${Object.keys(sb.neu1.blaetter || {})} · archiviert ${JSON.stringify(sb.neu1.vorig)}`); // prettier-ignore
                if (sb.neu1.versuch || sb.neu1.kRunden) f.push(`Lauf: der Vorversuch des Laufs davor steht noch (${JSON.stringify(sb.neu1.versuch)})`);
                if (sb.neu1.prozess.some((p) => /^NERV laufErbt/.test(p))) f.push(`Nerv laufErbt feuert ohne Bruch: ${sb.neu1.prozess.join(" | ")}`);
                // die Wache nach dem Neustart: die Tür schreibt beim ersten Ruf (schrittFort mit der Brief-Tafel) den frischen Stand, I beginnt leer
                const w = schrittFort(aK, { buchstabe: "?" }, J, {}, "neu1", B);
                const wi = schrittFort(aK, { buchstabe: "I", zeile: "neu" }, J, {}, "neu1", B);
                const we = (w && w.e) || {};
                const wie = (wi && wi.e) || {};
                if (we.versuch || Object.keys(we.blaetter || {}).length || wie.kRunden || Object.keys(wie.blaetter || {}).some((b) => b !== "I") || wie.aufgabe !== J) f.push(`Lauf: die Tür schreibt nach dem Neustart ${we.buchstabe} ${Object.keys(we.blaetter || {})} · I ${Object.keys(wie.blaetter || {})} aufgabe ${wie.aufgabe}`); // prettier-ignore
                laufMutante = "Lauf erbt";
                const sm = schrittBild(new Map([["neu1", aK], ["neu2", aA]]), {}, J, {}, B);
                const nm = tore(sm);
                laufMutante = null;
                if (nm !== 3 || !sm.neu1.prozess.some((p) => /^NERV laufErbt: neu1 .*Vorversuch .*Täter scripts\/lib\/schritt\.cjs laufStand/.test(p))) f.push(`Mutante „Lauf erbt“: ${nm} Tore (Soll 3) · Nerv ${sm.neu1.prozess.join(" | ").slice(0, 200)}`); // prettier-ignore
            }
            if ((landeUrteil({ blaetter: { I, K: K1 } }, "p1", "", [], "Forderung blind") || {}).urteil !== "GRÜN") f.push("Mutante „Forderung blind“ blieb ohne Wirkung");
            const rI = schrittFortRoh({ buchstabe: "R", zeile: "", seit: 1e6, aufgabe: 1e6, versuche: 0, an: [], verlauf: "IPER", blaetter: { I } }, { buchstabe: "K", zeile: "k", blatt: { zeilen: K1.zeilen } }, 1e6, {}) || {}; // prettier-ignore
            if (/SOLL STEHT/.test(rI.zeile || "") || !/Forderung ohne K-Zeile: Boot-Zeit/.test(rI.zeile || "")) f.push(`die Antwort des K nennt die Forderung ohne Zeile nicht: ${rI.zeile || rI.fehler}`);
        }
        // (platz1 A99) KEIN DECKEL: zehn Runden R → K nach je einem Zug stehen ohne Weigerung, die Tafel hält die letzten `kRundenMax`, ein K
        // ohne Zug ersetzt die laufende; GRÜN nennt A. DER STEMPEL: ein E-Blatt mit ORT · ZAHL · BILD · GLIED · Q · GRIFF öffnet R ohne I und P,
        // ihm fehlt ein Feld → die Absage nennt es; `rumpfVier` liest GLIED · QUELLE · GRIFF aus ihm, `forderungOhneK` seine ZAHL.
        // DIE ZWEI TORE: die Abschlusspräsentation geht bei A an den Koordinator, nie davor, nie ohne E
        {
            const kz = (n) => ({ zeilen: [["Leiber", "<= 1", "3", String(n)]] });
            let q = schrittFortRoh({ buchstabe: "R", zeile: "", seit: t, aufgabe: t, versuche: 0, an: [], verlauf: "IPER", blaetter: {} }, { buchstabe: "K", zeile: "k", blatt: kz(3) }, t, {}).e; // prettier-ignore
            const weig = [];
            for (let n = 0; n < 9; n++) {
                const r = schrittFortRoh(q, { buchstabe: "R", zeile: `r${n + 2}` }, t, {});
                const k = r.e && schrittFortRoh(schrittFortRoh(r.e, { art: "tausch" }, t, {}).e, { buchstabe: "K", zeile: "k", blatt: kz(2) }, t, {});
                if (r.fehler || !k || k.fehler) weig.push(r.fehler || (k && k.fehler));
                else q = k.e;
            }
            const k10neu = schrittFortRoh(q, { buchstabe: "K", zeile: "k neu", blatt: kz(2) }, t, {});
            if (weig.length || q.kRunden.length !== 10 || !k10neu.e || k10neu.e.kRunden.length !== 10) f.push(`zehn Runden ohne Deckel: ${JSON.stringify([q.kRunden.length, weig[0], k10neu.fehler])}`); // prettier-ignore
            let lang = q;
            for (let n = 0; n < 4; n++) lang = schrittFortRoh(schrittFortRoh(lang, { art: "tausch" }, t, {}).e, { buchstabe: "K", zeile: "k", blatt: kz(2) }, t, {}).e; // prettier-ignore
            if (lang.kRunden.length !== SCHRITT.kRundenMax) f.push(`die Tafel der Runden hält ${lang.kRunden.length} (Soll ${SCHRITT.kRundenMax})`);
            const gr = schrittFortRoh(q, { buchstabe: "K", zeile: "k", blatt: kz(1) }, t, {});
            if (!/^SOLL STEHT in K10 .* geh sofort zu A/.test(String(gr.zeile || ""))) f.push(`GRÜN führt nicht zu A: ${gr.zeile}`);
            const ST = "ORT | scripts/lib/schritt.cjs stempelAus ; ZAHL | Pflicht-Stempel vor dem Bau | 3 -> <= 1 ; BILD | Kachel E mit Stempel ; GLIED | D9/Schlange ; Q | Reinertsen 2009 | 4 x Wartezeit bei 80 % ; GRIFF | schritt E Stempel"; // prettier-ignore
            const st = blattText("E", ST);
            const sn = st.roh && blattNorm("E", st.roh);
            const leer = { buchstabe: "?", zeile: "", seit: t, aufgabe: t, versuche: 0, an: [], verlauf: "", blaetter: {} };
            const sE = sn && sn.blatt && schrittFortRoh(leer, { buchstabe: "E", zeile: "stempel", blatt: st.roh }, t, {});
            const sR = sE && sE.e && schrittFortRoh(sE.e, { buchstabe: "R", zeile: "bau" }, t, {});
            const rv = sn && sn.blatt ? rumpfVier("p1", { E: sn.blatt, A: { lehre: "x" } }, {}, "") : { fehlt: ["?"] };
            const fo = sn && sn.blatt ? forderungOhneK({ blaetter: { E: sn.blatt, K: blattNorm("K", { zeilen: [["Leiber", "= 0", "3", "2"]] }).blatt } }) : [];
            if (!sn || !sn.blatt || sn.blatt.art !== "stempel" || !sE || sE.fehler || !sR || sR.fehler || rv.fehlt.length || !rv.zeilen.some((z) => /^GLIED p1: Ankunft\/Schlange|^GLIED p1: \S+\/Schlange/.test(z)) || fo.join() !== "Pflicht-Stempel vor dem Bau") f.push(`der Stempel: ${JSON.stringify([st.fehler, sn && sn.fehler, sE && sE.fehler, sR && sR.fehler, rv.fehlt, rv.zeilen, fo])}`); // prettier-ignore
            const halb = blattText("E", ST.replace(/ ; GLIED \| D9\/Schlange/, "").replace(/ ; ZAHL \| [^;]+/, ""));
            if (!halb.fehler || !/2 fehlt — ZAHL .* GLIED/.test(halb.fehler)) f.push(`dem Stempel fehlen ZAHL und GLIED, die Absage: ${halb.fehler || "keine"}`); // prettier-ignore
            const ohneE = schrittFortRoh(leer, { buchstabe: "R", zeile: "bau" }, t, {}); // (platz5 A134) R ohne E gilt, kein Blatt ist Pflicht
            if (ohneE.fehler || !ohneE.e || ohneE.e.buchstabe !== "R") f.push(`R ohne E: ${ohneE.fehler || "nicht gesetzt"} (Soll angenommen)`);
            const sA = { buchstabe: "A", zeile: "gelandet: c453c55338", verlauf: "IPERKA", aufgabeUm: t, schrittUm: t + 9, blaetter: { K: blattNorm("K", kz(1)).blatt } };
            const aw = abschlussWort("p1", sA, "RADEON", "C:\\m\\p1-mappe.html");
            if (!aw || aw.an.join() !== "koordinator@RADEON" || !/^ABSCHLUSSPRÄSENTATION p1 \(IPERKA\) · gelandet: c453c55338 · K 1 von 1 im Soll · Mappe C:\/m\/p1-mappe\.html — frag nach/.test(aw.text) || abschlussWort("p1", { ...sA, buchstabe: "K" }, "R") || abschlussWort("p1", { ...sA, verlauf: "A" }, "R")) f.push(`die Abschlusspräsentation: ${JSON.stringify(aw)}`); // prettier-ignore
            // (A39e) der Pfad öffnet sich beim Leser: sitzt er an einem anderen Gerät, trägt das Wort den Griff, nie den Pfad; Mutante „der Pfad reist“
            const awF = abschlussWort("p1", sA, "OMEN", "C:\\m\\p1-mappe.html", false);
            if (!awF || /C:\//.test(awF.text) || !awF.text.includes("Mappe `werkbank.cjs mappe p1`")) f.push(`pfad-reist: die Abschlusspräsentation an einen fernen Leser nannte den Pfad: ${awF && awF.text}`); // prettier-ignore
            if (pfadReist(awF.text, false, "OMEN") !== null || pfadReist(aw.text, true, "RADEON") !== null) f.push("der Nerv pfad-reist feuerte ohne fremden Pfad");
            const reist = `ABSCHLUSSPRÄSENTATION p1 · Mappe ${"C:\\m\\p1-mappe.html".split("\\").join("/")}`; // die Mutante: der Pfad reist zum fernen Leser
            if (!pfadReist(reist, false, "OMEN") || !pfadReist("· Mappe /home/x/p1-mappe.html", false, "GTX")) f.push("der Nerv pfad-reist schwieg am fremden Pfad");
            if (mappeFuerLeser(null, "p1", false) !== null || mappeFuerLeser("C:\\m\\a.html", "p1", true) !== "Mappe C:/m/a.html") f.push("mappeFuerLeser: Pfad am eigenen Gerät oder ohne Mappe");
            // der verworfene Pfad: dieselben Lösungen in anderer Reihenfolge und unter anderem Sieger-Namen treffen, eine andere Lösung nie
            const V = ["verworfen: Sieger II · Urteil: Halb-Wand · Erbe: Datei weil keine Zahl besser: x 3 → 3 (Soll ≤ 1) 0 % des Wegs"];
            if (!pfadVerworfen("Sieger I · Erbe: Datei · Urteil: Halb-Wand", V) || pfadVerworfen("Sieger I · Urteil: reine Funktion · Erbe: Datei", V) || pfadVerworfen("ohne Pfad", V)) f.push("pfadVerworfen trifft den verworfenen Pfad nicht oder einen anderen"); // prettier-ignore
        }
        // der Pfad: die markierten Lösungen des Morphkastens und der Sieger des Nutzwerts
        const pB = { P: blattNorm("P", blattText("P", "Urteil | Halb-Wand | *reine Funktion ; Erbe | *Wort | Datei ; Vorversuch | Urteil | node").roh).blatt, E: blattNorm("E", blattText("E", NUTZWERT_BEISPIEL).roh).blatt }; // prettier-ignore
        if (pfadAus(pB) !== "Sieger I · Urteil: reine Funktion · Erbe: Wort" || pfadAus({}) !== "ohne Pfad") f.push(`der Pfad: ${pfadAus(pB)} · ${pfadAus({})}`); // prettier-ignore
        const rumpf = rumpfMit("a · 1 → 2\n\nb\n\nCo-Authored-By: X <x@y>", w2.zeile, URTEIL_ZEILE);
        if (!/\nURTEIL p1: STUFE · 0 von 1 .*\n\nCo-Authored-By: X/.test(rumpf) || rumpfMit(rumpf, "URTEIL p1: neu", URTEIL_ZEILE) !== rumpf) f.push(`die Zeile URTEIL im Rumpf: ${rumpf}`); // prettier-ignore
        if (blattNorm("I", blattText("I", "M Kitz | 0 -> <= 1 ; Q Clutton-Brock 1982 | 8 Wochen ; REF | haus/a.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009").roh).blatt.zeilen[0][2] !== "0 → ≤ 1") f.push("„<=“ und „->“ verlieren ihr Zeichen im Blatt"); // prettier-ignore
        // (platz6, A21a) ein einzelner Winkel bleibt: „> 0“ stand als „ 0“ (= 0) im Blatt, und 1 hielt das Soll nicht
        const kW = blattNorm("K", { zeilen: [["Referenzen", "> 0", "0", "1"]] }).blatt;
        if (!kW || kW.zeilen[0][1] !== "> 0" || sollErfuellt(kW.zeilen[0][1], "1") !== true) f.push(`ein einzelner Winkel fällt aus dem Blatt: ${kW && kW.zeilen[0][1]}`); // prettier-ignore
        // (platz8, A20) alle Mängel in einer Absage: ohne Quelle, REF und PROFI, mit einer Zeile ohne M/W — EIN Ruf nennt alle vier
        const vier = blattNorm("I", blattText("I", "M a | ≥ 1 ; Rest des Satzes | x").roh).fehler || "";
        if (!/4 Mängel in einer Absage — \(1\) jede Zeile beginnt mit M .*„Rest des Satzes \| x“.* · \(2\) die Quelle fehlt .* · \(3\) REF ist .* · \(4\) PROFI fehlt/.test(vier)) f.push(`A20: das I-Blatt nennt nicht alle Mängel in einer Absage: ${vier.slice(0, 200)}`); // prettier-ignore
        // (platz5, A24a3) die echten Absagen der 38 Läufe gehen beim ersten Ruf durch: zwei Quellen (I), die Zeile Chokepoint mit nur
        // DEINEM (P), 9 Größen (K); mehrdeutig bleibt Absage — zwei Lösungen ohne Stern, 10 Größen
        const zweiQ = blattNorm("I", blattText("I", "M a | ≥ 1 ; Q Bettner & Terrano 2001 | Abweichung 0 in 100 % ; Q Nielsen 1993 | 10 s ; REF | haus/a.jpg ; PROFI | x | ISO 3664 2009").roh); // prettier-ignore
        const chokeP = (t) => blattNorm("P", blattText("P", t).roh || {});
        const kN = (n) => blattNorm("K", blattText("K", Array.from({ length: n }, (_, i) => `g${i} | ≤ 1 | 2 | 1`).join(" ; ")).roh);
        if (zweiQ.fehler || zweiQ.blatt.zeilen.length !== 1 || (zweiQ.blatt.quellen || []).length !== 1) f.push(`A24a: zwei Quellen im I ${zweiQ.fehler || JSON.stringify(zweiQ.blatt.quellen)}`); // prettier-ignore
        // (platz1, A37) der Vorversuch steht neben dem Kasten (nie in den Kombinationen, Stern egal); ohne ihn und mit der Zeile Chokepoint: Absage beim Namen
        const vvP = chokeP("Ort | a | *b ; Vorversuch | *Ort | node, 1 Bild");
        if (vvP.fehler || vvP.blatt.zeilen.length !== 1 || vvP.blatt.vorversuch.join("|") !== "Ort|node, 1 Bild" || !/aus 2 Kombinationen · Vorversuch „Ort“ an node, 1 Bild$/.test(vvP.blatt.summe)) f.push(`A37: der Vorversuch im P ${vvP.fehler || JSON.stringify(vvP.blatt)}`); // prettier-ignore
        if (!/der Vorversuch fehlt/.test(chokeP("Ort | a | *b").fehler || "") || !/der Vorversuch fehlt .*genannt nur „Ort“/.test(chokeP("Ort | a | *b ; Vorversuch | Ort").fehler || "") || !/die Zeile „Chokepoint“ fiel \(A37\)/.test(blattText("P", "Ort | a | *b ; Chokepoint | c ; Vorversuch | Ort | node").fehler || "")) f.push("A37: ein P ohne Vorversuch oder mit der Zeile Chokepoint gilt"); // prettier-ignore
        // (werkzeug2 A37) DIE DREI LÄUFE OHNE LANDUNG, nachgespielt: B19 Ruf 108 (drei Zahlen der Sprosse, das P ohne Messer — Absage mit allen
        // drei Namen), B3d Ruf 106 (Messer genannt, getauscht ohne Vorher) und Ruf 105 (das Vorher NACH dem Tausch genommen) — der Nerv feuert;
        // mit Messer und Vorher davor still; die Mutanten (der Stand bis hier) schweigen
        const b19 = [{ name: "blindpaar_2afc_pct", soll: "≤ 75" }, { name: "kollisionszonen_pct", soll: "≥ 60" }, { name: "alten_kraton_pct", soll: "≥ 40" }]; // prettier-ignore
        const msP = chokeP('Ort | a | *b ; Vorversuch | Ort | node ; Messer | blindpaar_2afc_pct | origin/punkte-maschine:vision/richter/planet.geologie.gebirge.1.4226e621-mappe.json ; Messer | Kollisionszonen | lies "Anazh.gebirge.zonen()"'); // prettier-ignore
        const g19 = messerGriff("origin/punkte-maschine:vision/richter/planet.geologie.gebirge.1.4226e621-mappe.json");
        if (msP.fehler || (msP.blatt.messer || []).length !== 2 || msP.blatt.zeilen.length !== 1 || !/ · 2 Messer$/.test(msP.blatt.summe)) f.push(`A37: der Messer im P ${msP.fehler || JSON.stringify(msP.blatt)}`); // prettier-ignore
        if (!g19 || g19.art !== "beleg" || g19.rev !== "origin/punkte-maschine" || !/4226e621-mappe\.json$/.test(g19.datei) || (messerGriff('lies "1+1"') || {}).code !== "1+1" || messerGriff("im Kopf")) f.push(`A37: der Griff eines Messers ${JSON.stringify(g19)}`); // prettier-ignore
        if (!/der Messer „x“ trägt keinen Griff/.test(chokeP("Ort | a | *b ; Vorversuch | Ort | node ; Messer | x").fehler || "") || !/weder Griff noch Beleg/.test(chokeP("Ort | a | *b ; Vorversuch | Ort | node ; Messer | x | schaue ich nach").fehler || "")) f.push("A37: ein Messer ohne Griff oder Beleg gilt"); // prettier-ignore
        const l19 = messerLuecken(b19, []);
        if (l19.join(",") !== "blindpaar_2afc_pct,kollisionszonen_pct,alten_kraton_pct" || messerLuecken(b19, msP.blatt.messer).join(",") !== "alten_kraton_pct" || messerLuecken(b19, [...msP.blatt.messer, ["Alten Kraton", "a.json"]]).length || messerLuecken(b19, [], "Messer blind").length) f.push(`A37: der Abgleich Posten ↔ Messer ${l19.join(",")}`); // prettier-ignore
        const st = (v) => ({ messer: [["Haare Saum px", 'lies "1"'], ["Rock Falte dE", "a.json"]], vorher: v });
        const n106 = messerHaelt(st({}), 100), n105 = messerHaelt(st({ "Haare Saum px": { um: 90, wert: 1 }, "Rock Falte dE": { um: 120, wert: 2 } }), 100); // prettier-ignore
        if (!/2 von 2 Messern ohne Vorher/.test(n106 || "") || !/1 von 2 .*Rock Falte dE/.test(n105 || "") || messerHaelt(st({ "Haare Saum px": { um: 90 }, "Rock Falte dE": { um: 95 } }), 100) || messerHaelt(st({}), 100, "Vorher blind")) f.push(`A37: der Nerv messerHaelt ${n106} · ${n105}`); // prettier-ignore
        // (platz8, A24a) die echten Absagen der 46 Läufe 9./10.12.: PROFI fehlt als Zeile (gilt die Quelle), PROFI durch „;“ geteilt (der Rest
        // gehört zu ihr), „Q | Autor Jahr | Zahl“, „II *Raster“ im P, T1 in % gegen m; mehrdeutig bleibt Absage — „M a | 1 ; b | 2“, 60 % bei m 4
        const ohnePr = blattNorm("I", blattText("I", "M a | ≥ 1 ; Q Shingo 1986 | 112 Vorrichtungen ; Q | Postel 1981 | 1 Regel ; REF | haus/a.jpg").roh); // prettier-ignore
        if (ohnePr.fehler || ohnePr.blatt.profi[1] !== "Postel 1981" || (ohnePr.blatt.quellen || []).length !== 1) f.push(`A24a: PROFI aus der Quelle ${ohnePr.fehler || JSON.stringify(ohnePr.blatt.profi)}`); // prettier-ignore
        const geteilt = blattNorm("I", blattText("I", "M a | ≥ 1 ; Q Ericson 2005 | 1 Prüfung ; REF | haus/a.jpg ; PROFI | Raster-Anfrage ; ein Stempel je Objekt | Ericson 2005").roh); // prettier-ignore
        if (geteilt.fehler || geteilt.blatt.profi[0] !== "Raster-Anfrage; ein Stempel je Objekt") f.push(`A24a: PROFI durch „;“ geteilt ${geteilt.fehler || JSON.stringify(geteilt.blatt.profi)}`); // prettier-ignore
        if (!blattNorm("I", blattText("I", "M a | 1 ; b | 2 ; Q Shingo 1986 | 112 ; REF | haus/a.jpg").roh).fehler) f.push("A24a: eine Zeile ohne M nach einer ganzen Forderung wird geraten statt abgewiesen"); // prettier-ignore
        const sternP = chokeP("Ort | I a | II *b ; Vorversuch | Ort | c");
        if (sternP.fehler || sternP.blatt.mark[0][1] !== 2 || sternP.blatt.zeilen[0][2] !== "II b") f.push(`A24a: der Stern hinter der Nummer ${sternP.fehler || JSON.stringify(sternP.blatt.zeilen)}`); // prettier-ignore
        const eT1 = (t1, m) => blattNorm("E", { ...blattText("E", NUTZWERT_BEISPIEL.replace("T1 | 1/1 | 0/1", `T1 | ${t1}`)).roh, mZahl: m }); // prettier-ignore
        if (eT1("100 | 75", 4).fehler || eT1("100 % (4/4) | 3/4", 4).fehler || !eT1("100 | 60", 4).fehler || !eT1("100 | 75", undefined).fehler) f.push(`A24a: T1 in % gegen m ${eT1("100 | 75", 4).fehler || eT1("100 % (4/4) | 3/4", 4).fehler || "mehrdeutig angenommen"}`); // prettier-ignore
        if (!blattText("P", "Ort | a | b ; Vorversuch | Ort | c").fehler) f.push("A24a: zwei Lösungen ohne Stern im P gelten"); // prettier-ignore
        if (kN(9).fehler || !/10 Größen/.test(kN(10).fehler || "")) f.push(`A24a: das Soll-Ist trägt 9 Größen (${kN(9).fehler} · ${kN(10).fehler})`); // prettier-ignore
        // (platz6, A21) DAS WIEDERSPIEL der echten Absagen 9./10.12.: Siege als Rangfolge mit Gleichstand (platz5 C3: „2 · 1 · 1“), die
        // Kopfzeile des Morphkastens — angenommen; ein gültiger Siege-Vektor bleibt byte-gleich; mehrdeutig (Wörter statt Zahlen) bleibt Absage
        const eP = (p) => blattNorm("E", blattText("E", NUTZWERT_BEISPIEL.replace("P 2 | 9", `P ${p[0]} | 9`).replace("P 1 | 20", `P ${p[1]} | 20`).replace("P 0 | 7", `P ${p[2]} | 7`)).roh); // prettier-ignore
        const alt = blattNorm("E", blattText("E", NUTZWERT_BEISPIEL).roh);
        const rang = eP(["2", "1", "1"]);
        if (rang.fehler || !/Siege aus der Ordnung 2 · 1 · 1 → 2 · 0,5 · 0,5/.test(rang.blatt.summe)) f.push(`A21: Siege als Rangfolge mit Gleichstand ${rang.fehler || rang.blatt.summe}`); // prettier-ignore
        if (alt.fehler || /Ordnung/.test(alt.blatt.summe) || JSON.stringify(eP(["2", "1", "0"])) !== JSON.stringify(alt)) f.push("A21: der gültige Siege-Vektor bleibt nicht byte-gleich"); // prettier-ignore
        if (!eP(["a", "b", "c"]).fehler || !eP(["2", "", "1"]).fehler) f.push("A21: Siege ohne Zahl werden geraten statt abgewiesen");
        try {
            paarMutante = "ohne-halb";
            if (!/^schritt --blatt E: NERV paar-summe: .* 2 statt 3/.test(eP(["2", "1", "1"]).fehler || "") || eP(["3", "2", "1"]).fehler) f.push("A21: der Nerv paar-summe feuert nicht beim Bruch oder ohne Bruch"); // prettier-ignore
        } finally {
            paarMutante = null;
        }
        const kopfP = chokeP("Teilfunktion | Lösung 1 | Lösung 2 ; Ort | a | *b ; Weg | *c | d ; Vorversuch | Ort | e");
        if (kopfP.fehler || kopfP.blatt.zeilen.length !== 2) f.push(`A21: die Kopfzeile des Morphkastens ${kopfP.fehler || JSON.stringify(kopfP.blatt.zeilen)}`); // prettier-ignore
        if (!/z\. B\. „Entwurf I \| a \| \*b“/.test(blattText("P", "Entwurf I | a | b ; Vorversuch | Ort | c").fehler || "")) f.push("A21: die Absage des P zeigt nicht die Form aus den eigenen Zellen"); // prettier-ignore
        // (platz8, A20) fünf Zeilen ohne Nummer, wie PLATZ-KREIS sie nennt, lesen sich in ihrer Reihenfolge
        const ohneNr = fuenfLesen(["GESETZ — GLIED: D9/Schlange. A20 der Schlange", "WERKTISCH — ohne Studio: node im Baum", "REFERENZ: Shingo 1985, Rüstzeit < 10 min", "WERKZEUG: der Brief", "DER EINE ORT: scripts/lib/brief.cjs"].join("\n")); // prettier-ignore
        if (!ohneNr.fuenf || ohneNr.ort !== "scripts/lib/brief.cjs" || !/^GLIED: D9\/Schlange/.test(ohneNr.fuenf.gesetz) || !/^ohne Studio/.test(ohneNr.fuenf.werktisch)) f.push(`A20: fünf Zeilen ohne Nummer: ${JSON.stringify(ohneNr).slice(0, 200)}`); // prettier-ignore
    }
    // (netz1) mit der Mappe trägt das Wort ihren Pfad und die Summen — die gekürzten Zeilen der Blätter fallen
    const pwm = praesentWort("p1", schrittBild(pm, {}, t + 5e3, {}, brief).p1, "RADEON", "C:\\m\\p1-mappe.html");
    if (!pwm || !/ · VORVERSUCH „Takt“ an node → Takt hält 30 ms · I 1 M · 1 W · P Pfad 2 aus 2 Kombinationen · Vorversuch „Takt“ an node · E I 8.85 ↔ II 4.23, Sieger I · Mappe C:\/m\/p1-mappe\.html — frag nach/.test(pwm.text) || /Bild je Buch/.test(pwm.text)) f.push(`die Präsentation mit Mappe: ${pwm && pwm.text}`); // prettier-ignore
    const pwF = praesentWort("p1", schrittBild(pm, {}, t + 5e3, {}, brief).p1, "OMEN", "C:\\m\\p1-mappe.html", false); // (A39e) der Leser sitzt am Meister
    if (!pwF || /C:\//.test(pwF.text) || !/ · Mappe `werkbank\.cjs mappe p1` — frag nach/.test(pwF.text) || pfadReist(pwF.text, false, "OMEN")) f.push(`pfad-reist: die Präsentation an einen fernen Leser: ${pwF && pwF.text}`); // prettier-ignore
    // (platz1 A134; bis hier werk 7: ohne Blatt blieb I → Bild in I, der Tausch ohne Eintrag „?“, die Präsentation schwieg) der Griff
    // setzt den Buchstaben ohne Blatt, das Tor öffnet mit dem ersten Bild bzw. dem Tausch ohne Vorversuch
    if (!pw2 || !pw3 || pm.get("p2").buchstabe !== "K" || pm.get("p3").buchstabe !== "R") f.push(`die Präsentation ohne Blatt schweigt: ${JSON.stringify([pw2, pw3, pm.get("p2").buchstabe, pm.get("p3").buchstabe])}`); // prettier-ignore
    const lang = praesentWort("p4", { buchstabe: "K", verlauf: "IPEK", aufgabeUm: t, ort: "x".repeat(300), blaetter: { I: { summe: "9 M", zeilen: Array.from({ length: 30 }, (_, i) => ["M", `Forderung ${i} `.repeat(6), "≥ 1"]) } } }, "RADEON"); // prettier-ignore
    if (lang.text.length > PRAESENT.textMax || !lang.text.endsWith('`wort --an p4 "…"` (vorn in seiner nächsten Antwort)') || !lang.text.includes("x".repeat(160) + "“")) f.push(`die lange Präsentation verliert ihren Fuß oder ihren Ort: ${lang.text.slice(-160)}`); // prettier-ignore
    // DAS GERÄT ALS KACHEL: offline nach 10 min rot, unter Deckel ab dem ersten Sehen (orange 5, rot 10), still ab der jüngsten Regung;
    // EIN Wort je rotem Anlass an den Koordinator des Meisters
    const G0 = (jetzt, x = {}) => { const g = { name: "OMEN", gehoert: jetzt, haushalt: { deckel: 3 }, welt: { folge: "GRÜN", p95: 41 }, arbeiter: [{ name: "a1", stufe: "klein", um: jetzt }, { name: "a2", stufe: "rot", um: t - 11 * 60e3 }], landung: { name: "werk15", um: t - 12 * 60e3 }, ...x }; return { plaetze: g.arbeiter.length, ...g }; }; // prettier-ignore
    // (platz7, A20a (3)) die Macher der Kachel sind die lebenden Plätze der Schlange (`plaetze` aus geraetAusStand ← schlange.zahl.hier):
    // fünf Bäume bei vier Plätzen zeigen 4/3, ohne Schlange „–/3“ ohne Deckel-Urteil; Mutante „Bäume zählen“ → 5/3
    const fuenfB = Array.from({ length: 5 }, (_, i) => ({ name: `b${i}`, stufe: "klein", um: t }));
    const gp = (m) => geraetKachel({ ...geraetAusStand({ schlange: { zahl: { hier: 4 } } }), name: "OMEN", gehoert: t, haushalt: { deckel: 3 }, arbeiter: fuenfB }, {}, t, m); // prettier-ignore
    const gl = geraetKachel({ name: "OMEN", gehoert: t, haushalt: { deckel: 3 }, arbeiter: [] }, {}, t);
    if (gp().zeilen[0][1] !== "4/3" || gl.zeilen[0][1] !== "–/3" || gl.anlass.some((a) => a.art === "deckel") || gp("Bäume zählen").zeilen[0][1] === "4/3") f.push(`(A20a) die Macher der Kachel: ${gp().zeilen[0][1]} · ohne Schlange ${gl.zeilen[0][1]} ${JSON.stringify(gl.anlass)} (Soll 4/3 · –/3 ohne Deckel)`); // prettier-ignore
    const g1 = geraetKachel(G0(t + 4 * 60e3), { deckel: t }, t + 4 * 60e3);
    const g2 = geraetKachel(G0(t + 11 * 60e3), { deckel: t }, t + 11 * 60e3);
    const g3 = geraetKachel(G0(t, { arbeiter: [{ name: "a1", stufe: "klein", um: t }], haushalt: { deckel: 1 } }), {}, t + 11 * 60e3);
    const g4 = geraetKachel(G0(t + 11 * 60e3, { haushalt: { deckel: 2 } }), {}, t + 11 * 60e3);
    // (werk 6) das Wort des Deckels spricht nur am eigenen Gerät (`meister` = sein Name); fremd erreicht nur offline und taub
    const gw = geraetWort(g2, "OMEN");
    const gw3 = geraetWort(g3, "RADEON");
    if (g1.stufe !== "klein" || g2.stufe !== "rot" || g2.zeilen.map((z) => z[1]).slice(0, 5).join("|") !== "2/3|GRÜN|41 ms|werk15 vor 23 min|a2" || JSON.stringify(g2.rot) !== "[0,2,4]") f.push(`die Geräte-Kachel unter Deckel: ${g1.stufe} · ${JSON.stringify(g2)}`); // prettier-ignore
    // (platz3, A101) die Last der OMEN aus ihrem Stand: 84 ms bei 0,63 M Dreiecken → die Zelle nennt GPU und Täter, rot; bei 20 ms still
    const sO = { welt: { folge: "GRÜN", p95: 90, ms: 84, tris: 630000, ungenannt: 28.9 }, last: { um: t, frei: 3277, gesamt: 16000, gpu: 61, top: [["chrome gpu-process anazh-4851-omen-Ab3dEf", 58, "3D"], ["dwm", 3, "3D"]], boese: "x".repeat(900) } }; // prettier-ignore
    const gO = geraetKachel({ name: "OMEN", gehoert: t, ...geraetAusStand(sO) }, {}, t);
    const gS = geraetKachel({ name: "OMEN", gehoert: t, ...geraetAusStand({ ...sO, welt: { ...sO.welt, ms: 20, p95: 20 } }) }, {}, t);
    if (!/^frei 3,2 GB · GPU 61 % 4851-omen$/.test((gO.zeilen.find((z) => z[0] === "Last") || [])[1]) || !gO.rot.includes(5) || gS.rot.includes(5) || "boese" in geraetAusStand(sO).last) f.push(`die Last der Kachel: ${JSON.stringify([gO.zeilen, gO.rot, gS.rot])}`); // prettier-ignore
    if (g3.anlass.map((a) => `${a.art} ${a.stufe}`).join() !== "offline rot,still rot" || g4.stufe !== "klein") f.push(`offline und still: ${JSON.stringify(g3.anlass)} · ${g4.stufe}`); // prettier-ignore
    if (gw.length !== 1 || geraetWort(g2, "RADEON").length || gw[0].an.join() !== "koordinator@OMEN" || !/^GERÄT OMEN ROT — unter Deckel seit 11 min · Macher 2\/3 · Folge GRÜN/.test(gw[0].text) || gw[0].um !== t + KACHEL.rotMs || gw3.length !== 1 || !/^GERÄT OMEN ROT — offline/.test(gw3[0].text) || geraetWort(geraetKachel(G0(t + 12 * 60e3), { deckel: t }, t + 12 * 60e3), "OMEN")[0].um !== gw[0].um) f.push(`das Wort des roten Geräts: ${JSON.stringify([gw, gw3])}`); // prettier-ignore
    const g5 = geraetKachel(G0(t + 11 * 60e3, { drossel: "Haushalt 91 % · Reset 22:40" }), { deckel: t }, t + 11 * 60e3);
    const g6 = geraetKachel(G0(t + 11 * 60e3, { haushalt: { deckel: 2 }, taub: { n: 2, um: t } }), {}, t + 11 * 60e3);
    // (A38) der Tod des Wächters: rot im ersten Stand des Nachfolgers, das Wort an den Meister sofort (um = Minute des Todes) mit Grund und
    // letzter Zeile; nach todMs still (die Mutante „tod-stumm“ steht in geraetWeckSelbsttest)
    const g7 = geraetKachel(G0(t + 60e3, { tod: { um: t, grund: "sein Prozess lebt, er fehlt im Raum seit 09:50", zeile: "Error: Sockel zu" } }), {}, t + 60e3); // prettier-ignore
    const w7 = geraetWort(g7, "RADEON");
    const st7 = geraetAusStand({ tod: { um: t, grund: "g", zeile: "z" } });
    if (g7.stufe !== "rot" || (g7.anlass[0] || {}).art !== "tod" || w7.length !== 1 || w7[0].um !== t || !/^GERÄT OMEN ROT — Wächter starb \d\d:\d\d — sein Prozess lebt, er fehlt im Raum seit 09:50: „Error: Sockel zu“/.test(w7[0].text) || geraetKachel(G0(t + 31 * 60e3, { tod: { um: t } }), {}, t + 31 * 60e3).anlass.some((a) => a.art === "tod") || !st7.tod || st7.tod.zeile !== "z") f.push(`der Tod des Wächters: ${JSON.stringify([g7.anlass, w7])}`); // prettier-ignore
    if (g5.stufe !== "wartet" || geraetWort(g5, "OMEN").length || !/unter Deckel seit 11 min — Haushalt 91 %/.test(g5.anlass[0].text) || g6.stufe !== "rot" || !/^GERÄT OMEN ROT — taub — 2 Stöße an seinen Koordinator ungehört/.test((geraetWort(g6, "RADEON")[0] || {}).text || "")) f.push(`gedrosselt und taub: ${JSON.stringify([g5.anlass, g6.anlass])}`); // prettier-ignore
    // DIE TAFEL SAGT, WAS IST (werk 18) — (b) die GTX mit ihrem einen Macher ist voll (Deckel aus der Tafel im Baum), ohne Macher steht sie
    // unter Deckel; (c) zwei Macher im selben Buch tragen je ihren Ort, ein Macher ohne eigenes Blatt nie den eines anderen; (d) die
    // Präsentation trägt die Zeit des Eintritts ins Bauen, nicht den Beginn der Aufgabe
    const dkG = require("./haushalt.cjs").deckelVon("DESKTOP-23QVBVH");
    const gG = (arb) => geraetKachel({ name: "DESKTOP-23QVBVH", gehoert: t, haushalt: { deckel: dkG }, arbeiter: arb, plaetze: arb.length, welt: { folge: "GRÜN", p95: 30 } }, { deckel: t - 11 * 60e3 }, t); // prettier-ignore
    const voll = gG([{ name: "himmel2", stufe: "klein", um: t }]);
    const leer = gG([]);
    const wartet = gG([{ name: "himmel2", stufe: "wartet", um: t - 22 * 60e3 }]);
    const steht = gG([{ name: "himmel2", stufe: "klein", um: t - 22 * 60e3 }]);
    if (wartet.anlass.length || !steht.anlass.some((a) => a.art === "still" && a.stufe === "rot")) f.push(`still trifft den Wartenden: ${JSON.stringify([wartet.anlass, steht.anlass])}`); // prettier-ignore
    if (dkG !== 1 || voll.zeilen[0][1] !== "1/1" || voll.anlass.length || !leer.anlass.some((a) => a.art === "deckel" && a.stufe === "rot")) f.push(`der Deckel der GTX: ${dkG} · ${JSON.stringify([voll.zeilen[0], voll.anlass, leer.anlass])}`); // prettier-ignore
    const bf2 = { fluss: { studio: "x", um: t, macher: "fluss45" }, fluss44: { studio: "x", um: t - 1, fuenf: {}, ort: "Ort 44" }, fluss45: { studio: "x", um: t, fuenf: {}, ort: "Ort 45" }, takt: { studio: "y", um: t, fuenf: {}, ort: "alt" } }; // prettier-ignore
    if (briefVon(bf2, "fluss44").ort !== "Ort 44" || briefVon(bf2, "fluss45").ort !== "Ort 45" || !briefVon(bf2, "fluss43").fremd || briefVon(bf2, "fluss43").ort || briefVon(bf2, "takt19").ort !== "alt") f.push("der Ort je Macher: ein Macher trägt den Ort eines anderen"); // prettier-ignore
    const spaet = praesentWort("p5", { buchstabe: "R", verlauf: "IPER", aufgabeUm: t, schrittUm: t + 15 * 60e3, ort: "o", blaetter: {} }, "RADEON"); // prettier-ignore
    if (spaet.um !== t + 15 * 60e3 || spaet.aufgabeUm !== t || !/ — frag nach: `wort --an p5/.test(spaet.text) || /er baut schon|ohne Morphkasten/.test(spaet.text)) f.push(`die Zeit der Präsentation: ${spaet.um - t} ms nach dem Beginn der Aufgabe statt 15 min`); // prettier-ignore
    // das Gerät aus seinem Stand: Deckel, Folge, p95, Stufe je Macher, die jüngste Landung
    const ga = geraetAusStand({ haushalt: { usd: 1, laufend: 2, deckel: 3 }, welt: { folge: "ROT", p95: 52 }, arbeiter: [{ name: "x1", aktivUm: 5, schritt: { kachel: { stufe: "rot", um: 7 } } }], beendet: [{ name: "y1", grund: "beendet", kopf: "abc1234", um: 9 }, { name: "y2", grund: "still", um: 99 }] }); // prettier-ignore
    if (JSON.stringify(ga) !== '{"haushalt":{"laufend":2,"deckel":3},"welt":{"folge":"ROT","p95":52},"arbeiter":[{"name":"x1","stufe":"rot","um":7}],"landung":{"name":"y1","kopf":"abc1234","um":9}}') f.push(`das Gerät aus seinem Stand: ${JSON.stringify(ga)}`); // prettier-ignore
    ff({ buchstabe: "P", zeile: "", blatt: blattText("P", "Form | *Zeile | Tabelle ; Vorversuch | Form | node").roh });
    if (fb.get("m3").buchstabe !== "A" || fehltBei().fehlt !== undefined) f.push(`das nachgereichte Blatt: Stand ${fb.get("m3").buchstabe}, fehlt ${fehltBei().fehlt} (soll A, kein fälliges Blatt — platz5 A134)`); // prettier-ignore
    if (schrittBild(fb, {}, t, {}, { m: { um: t } }).m3.ort !== "" || "ort" in schrittBild(fb, {}, t).m3) f.push("ein Brief ohne fünf Zeilen heißt nicht „“, oder ein fehlender Brief trägt einen Ort");
    // DIE FÜNF ZEILEN: nummeriert mit Namen, der Ort ist der erste Absatz von 5; eine fehlende Zeile beim Namen
    const fz = fuenfLesen("Die fünf Zeilen (Koordinator):\n\n1. GESETZ: „wort“\n2. WERKTISCH: worlds/x\n3. REFERENZ MIT ZAHL: Nygard 2011, 5 Felder\n4. WERKZEUG, DAS BLEIBT: der Griff\n5. DER EINE ORT: Markt Daetert, Kacheln mit Blatt 1 von 5 → 5 von 5\n\nDie Tür gehört allen vier.");
    if (!fz.fuenf || fz.ort !== "Markt Daetert, Kacheln mit Blatt 1 von 5 → 5 von 5" || fz.fuenf.referenz !== "Nygard 2011, 5 Felder" || !/^brief --fuenf: es fehlt werkzeug · ort/.test(fuenfLesen("1. GESETZ: a\n2. WERKTISCH: b\n3. REFERENZ: c").fehler || "")) f.push(`die fünf Zeilen: ${JSON.stringify(fz)}`); // prettier-ignore
    // DIE ABNAHME STEHT NIE NEBEN DER WELT (werk 2): die drei Fälle vom 6./7.12. fallen beim Namen; die Zeile, die sie als Fälle nennt
    // (der Brief von werk 2), und die Linse als Werkzeug, das bleibt, gehen durch
    const fb5 = { gesetz: "Konsum, nie Existenz", werktisch: "die Tür 4490", referenz: "a 1 → 2", werkzeug: "Linse in bestehender Familie, vorher ROT am Täter (Mutante „x“)", ort: "stamm/x.js" }; // prettier-ignore
    for (const [fach, satz, wort] of [["werktisch", "die Welt an der Tür 4490 — der Koordinator lädt neu, dann zeigt `blick` das Bild", "ein Neu-Laden"], ["werktisch", "Ort: Node, der Wächter als reine Funktion", "Node"], ["werkzeug", "Linse 61/61 grün, dann lande vor dem Bild", "eine Linse"], ["ort", "Abnahme: gate:wetter-wache grün an der Tür 4490", "eine Linse oder Node"], ["werktisch", "node scripts/diag-ofen.cjs im Baum als Beweis", "eine Linse oder Node"], ["werkzeug", "die Linse diag-schwund ist die Abnahme", "eine Linse oder Node"]]) { // prettier-ignore
        const r = fuenfLesen(JSON.stringify({ ...fb5, [fach]: satz }));
        if (!new RegExp(`^brief --fuenf: Zeile ${FUENF.namen.indexOf(fach) + 1} \\(${fach}\\) macht ${wort} zur Abnahme`).test(r.fehler || "")) f.push(`die Abnahme neben der Welt (${wort}) ging durch: ${JSON.stringify(r).slice(0, 200)}`); // prettier-ignore
    }
    const fall5 = fuenfLesen(JSON.stringify({ ...fb5, werktisch: "ohne Studio: die Werkbank selbst — die Tür 4490 (Baum himmel2) — dein Kopf selbst wird mit `tausch` → Bild → `lande` gelandet; Fälle, die vorher fallen müssen: himmel2 6./7.12. (Linse 61/61 + Landung vor dem Bild), Koordinator-Brief himmel1/himmel2 („der Koordinator lädt neu“), Radeon-Brief fluss 46 („Ort: Node, der Wächter als reine Funktion“)." })); // prettier-ignore
    if (fall5.fehler) f.push(`die Zeile, die die Fälle nennt, fiel: ${fall5.fehler.slice(0, 200)}`);
    // die Zeile, die Linse und Node als Abnahme VERNEINT (Brief werk 3, 7.12.), geht durch
    const nein = fuenfLesen(JSON.stringify({ ...fb5, werktisch: "ohne Studio: die Werkbank selbst — `scripts/werkbank.cjs` im Baum C:\\mess\\himmel7 (Selbsttests in node in Millisekunden); die stehende Welt 4490 nimmt ab über `blick` aus dem Baum, nie über Reload, Linse oder Node." })); // prettier-ignore
    if (nein.fehler) f.push(`die Zeile, die Linse und Node als Abnahme verneint, fiel: ${nein.fehler.slice(0, 200)}`);
    // EIN ROT WECKT NUR, WER ES HEILEN KANN (werk 6): die drei Fälle grün, jede ihrer Mutanten rot
    f.push(...geraetWeckSelbsttest());
    for (const m of GERAET_MUTANTEN) if (!geraetWeckSelbsttest(m).length) f.push(`Mutante „${m}“ blieb grün — der Selbsttest des Weckens sieht sie nicht`);
    // DER SPRUNG FÄLLT AN DER QUELLE (werk 7): die drei Fälle grün, jede ihrer Mutanten rot
    f.push(...sprungSelbsttest());
    for (const m of SPRUNG_MUTANTEN) if (!sprungSelbsttest(m).length) f.push(`Mutante „${m}“ blieb grün — der Selbsttest des Sprungs sieht sie nicht`);
    // DER STAND LIEST, WO ER GESCHRIEBEN WURDE (A39c): vier Heime grün, die Mutante „stand-reist“ rot
    f.push(...standWegSelbsttest());
    for (const m of STAND_MUTANTEN) if (!standWegSelbsttest(m).length) f.push(`Mutante „${m}“ blieb grün — der Selbsttest des Stand-Wegs sieht sie nicht`);
    // DER VERERBTE MACHER (schloss1, der Fall 14:55): patina3 erbt patina2 („ERBE: lies zuerst …/uebergabe-patina2.md“), schnee3 erbt schnee2
    // („… Arbeit von schnee2“) — patina2 steht als A mit „vererbt an patina3“, klein, ohne Prozess; patina3 und ein Brief ohne ERBE stehen wie bisher
    {
        const J = Date.parse("2026-12-08T14:55:00Z");
        const bf = { patina2: { um: J - 9e6, fuenf: { ort: "x" } }, patina3: { um: J - 6e6, fuenf: { gesetz: "ERBE: lies zuerst `C:/a/meister-0812/uebergabe-patina2.md`; dein Anfang ist sein Kopf" } }, schnee3: { um: J - 7e6, fuenf: { gesetz: "ERBE: dein Baum trägt die UNGELANDETE, ungetauschte Arbeit von schnee2 (10 Dateien)" } }, schloss1: { um: J, fuenf: { gesetz: "ERBE … <vorgänger>“ steht vererbt" } } }; // prettier-ignore
        const v = vererbtVon(bf);
        if (v.get("patina2") !== "patina3" || v.get("schnee2") !== "schnee3" || v.size !== 2) f.push(`vererbtVon: ${JSON.stringify([...v])}`);
        const k = (b) => ({ buchstabe: b, zeile: "Garage", seit: J - 30 * 60e3, aufgabe: J - 60 * 60e3, regung: J - 30 * 60e3, verlauf: "IPERK" });
        const sb = schrittBild(new Map([["patina2", k("K")], ["patina3", k("R")]]), {}, J, {}, bf);
        if (sb.patina2.buchstabe !== "A" || sb.patina2.vererbtAn !== "patina3" || !/^vererbt an patina3/.test(sb.patina2.zeile) || sb.patina2.kachel.stufe !== "klein" || sb.patina2.prozess.length) f.push(`der Vererbte: ${JSON.stringify(sb.patina2).slice(0, 200)}`); // prettier-ignore
        if (sb.patina3.buchstabe !== "R" || sb.patina3.vererbtAn || sb.patina3.kachel.stufe !== "rot") f.push(`der Erbe steht nicht wie bisher: ${sb.patina3.buchstabe} ${sb.patina3.kachel.stufe}`); // prettier-ignore
    }
    // (tuer3) ein Platz nur aus einem Brief oder einem Macher-Namen; die Tafel trägt einen leeren Eintrag
    {
        const J = Date.parse("2026-12-08T17:00:00Z");
        const e = (b, z = "") => ({ buchstabe: b, zeile: z, seit: J - 60e3, aufgabe: J - 600e3, verlauf: b });
        const M = new Map([["meister", e("K")], ["folge", e("R")], ["schnee7", e("R")], ["patina5", e("A", "gelandet: b9226aa5 · x")], ["tuer3", e("K")], ["rufer", e("I")]]); // prettier-ignore
        const B = { schnee7: { um: J - 900e3, heim: { geraet: "OMEN", port: 4851 } }, tuer3: { um: J - 900e3, heim: { geraet: "Radeon", port: 4496 } }, rufer: { um: J - 900e3 } }; // prettier-ignore
        const k = Object.keys(schrittBild(M, {}, J, {}, B, {}, true)).sort().join(",");
        if (/meister|folge/.test(k) || !/schnee7/.test(k) || !/rufer/.test(k) || !/tuer3/.test(k)) f.push(`Kacheln: ${k} (Soll ohne meister und folge, mit rufer, schnee7, tuer3)`);
        // der Leser über den Raum (OMEN 18:25: tuer3 „?“ mit Baum …@MiguellD) trägt keine Kachel; derselbe Macher mit Schritt dort schon
        const L = new Map([["tuer3", { ...e("?"), baum: "AnazhRealm-teile@MiguellD" }], ["schnee8", { ...e("R"), baum: "kopf@MiguellD" }]]); // prettier-ignore
        const kl = Object.keys(schrittBild(L, {}, J, {}, B, {}, true)).sort().join(",");
        // das I nach Lese-Akten („?“) beginnt die Aufgabe — der Brief davor ist kein „ohne Brief gestartet“ (patina7 an der OMEN 19:16)
        const ri = schrittFort({ ...e("?"), aufgabe: J - 3600e3 }, { buchstabe: "I", zeile: "x" }, J, {}, "patina7");
        if (!ri.e || ri.e.aufgabe !== J) f.push(`das I nach „?“ beginnt keine Aufgabe: ${JSON.stringify(ri.fehler || (ri.e && ri.e.aufgabe))}`);
        if (kl !== "schnee8") f.push(`Kacheln der Leser: ${kl} (Soll nur schnee8 — der Leser tuer3 ohne Schritt dort fällt)`);
        if (!/SCHRITTE 1/.test(schritteTafel({ x1: undefined, y2: { buchstabe: "R", seitSchritt: 1, seitAufgabe: 2, versuche: 0 } }))) f.push("die Tafel fällt an einem Eintrag ohne Buchstaben");
    }
    f.push(...ortSelbsttest());
    f.push(...ungezaehltSelbsttest());
    // (platz7, A28) die Edits des Platzes: was er in seinen Akten grub, fällt beim Ende zurück; fremde, schon zurückgenommene und die des
    // Spielers (kein Akt) bleiben; die Mutante „nur der Edit-Autor“ ließe den Edit ohne Autor im eigenen Akt stehen
    {
        const B = [{ nr: 9, autor: "platz5", neu: [{ kennung: "f3ffdb1c", autor: "platz5" }, { kennung: "f2ef9763", autor: null }, { kennung: "8995c18d", autor: "platz5", zurueck: 1 }] }, { nr: 8, autor: "stoff2", neu: [{ kennung: "0a0b0c0d", autor: "stoff2" }] }, { nr: 7, autor: null, neu: [{ kennung: "11112222", autor: null }] }]; // prettier-ignore
        if (erdbauDesPlatzes(B, "platz5").join() !== "f3ffdb1c,f2ef9763") f.push(`die Edits des Platzes: ${erdbauDesPlatzes(B, "platz5").join() || "keiner"} (Soll f3ffdb1c,f2ef9763)`); // prettier-ignore
        if (erdbauDesPlatzes(B, "platz9").length || erdbauDesPlatzes(B, null).length) f.push("die Edits des Platzes: ein fremder Platz oder der Spieler nimmt zurück");
    }
    return f;
}
// (platz7, A28) DIE EDITS DES PLATZES (rein): die Kennungen der Erdbau-Edits, die `wer` in seinen Akten an der Tür grub und die noch stehen —
// ein Platz, der endet, nimmt sie zurück wie seine Tausche (bis hier standen platz5s drei Löcher an der OMEN nach seiner Rente, 10.12.);
// der Spieler gräbt nie in einem Akt, also gehört jeder Edit eines Akts seinem Autor
function erdbauDesPlatzes(buch, wer) {
    if (!wer) return [];
    const aus = [];
    for (const e of buch || []) for (const x of (e && e.neu) || []) if (x && x.kennung && !x.zurueck && (x.autor === wer || (e.autor === wer && !x.autor)) && !aus.includes(x.kennung)) aus.push(x.kennung); // prettier-ignore
    return aus;
}
// (platz3, A66) DAS UNGEZÄHLTE MIT GRUND — die drei Fälle des 12.12. halten an `schritt K` mit Grund und der Schreibweise, die zählt; die
// Schreibweise, abgeschrieben, zählt (das Urteil verlässt HALT, der Posten ist gedeckt); Mutante „Grund blind“ nennt keine Zeile
function ungezaehltSelbsttest() {
    const f = [];
    const Q = " ; Q Shingo 1986 | 0 Fehler über die Station ; REF | haus/a.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009";
    const I = blattNorm("I", blattText("I", `M Wagen byte-gleich | 9 ; M Leiber im Bild | ≤ 3${Q}`).roh).blatt;
    const posten = [{ name: "Unveränderliche benannte Brief Wächter", soll: "≤ 0" }];
    const u = (zeilen, m = null) => landeUrteil({ blaetter: { I, K: blattNorm("K", { zeilen }).blatt } }, "p1", "", [], m, posten) || {};
    const leib = ["Leiber im Bild", "≤ 3", "5", "2"];
    const u1 = u([["Wagen byte-gleich", "9", "9", "9"], ["Bild ruhig", "ruhig", "3", "1"], leib]);
    const hat = (x, re) => (x.ungezaehlt || []).some((z) => re.test(z));
    const fall1 = hat(u1, /^UNGEZÄHLT · K-Zeile „Wagen byte-gleich“: Referenz gegen sich selbst.*zählt als „Wagen Abweichungen \| ≤ 0 \| 0 \| 0“$/);
    const fall1F = (u1.fehlt || []).some((z) => /Forderung ohne K-Zeile: Wagen byte-gleich → die K-Zeile „Wagen byte-gleich“ zählt nicht: Referenz gegen sich selbst/.test(z)); // prettier-ignore
    const fall2 = hat(u1, /^UNGEZÄHLT · K-Zeile „Bild ruhig“: Soll ohne Zahl.*zählt als „Bild ruhig \| ≤ <Zahl> \| 3 \| 1“$/);
    const fall3 = u1.urteil === "STUFE" && hat(u1, /^UNGEZÄHLT · Soll der Zeile „Unveränderliche benannte Brief Wächter“: keine K-Zeile nennt.*zählt als „Unveränderliche benannte Brief Wächter \| ≤ 0 \| – \| <nachher>“$/); // prettier-ignore
    if (!fall1 || !fall1F || !fall2 || !fall3) f.push(`das Tor K nennt das Ungezählte nicht mit Grund: Referenz ${fall1}/${fall1F} · Soll ohne Zahl ${fall2} · Posten unter STUFE ${fall3} (${u1.urteil}; ${(u1.ungezaehlt || []).join(" | ").slice(0, 300)})`); // prettier-ignore
    // die Schreibweise, abgeschrieben, zählt: kein HALT, keine Zeile ungezählt
    const u2 = u([["Wagen Abweichungen", "≤ 0", "0", "0"], ["Bild ruhig", "≤ 2", "3", "1"], leib, ["Unveränderliche benannte Brief Wächter", "≤ 0", "–", "0"]]); // prettier-ignore
    if (u2.urteil === "HALT" || (u2.ungezaehlt || []).length) f.push(`die Schreibweise, die das Tor nennt, zählt nicht: ${u2.urteil} · ${(u2.ungezaehlt || []).join(" | ").slice(0, 300)}`); // prettier-ignore
    const u3 = u([["Wagen byte-gleich", "9", "9", "9"], leib], "Grund blind");
    if ((u3.ungezaehlt || []).length || !(u3.fehlt || []).some((z) => /Forderung ohne K-Zeile: Wagen byte-gleich → miss sie/.test(z))) f.push("Mutante „Grund blind“ blieb ohne Wirkung — der Selbsttest sieht den Grund nicht"); // prettier-ignore
    if (!String(BLATT_FORM.K).includes(UNVERAENDERLICH_FORM)) f.push(`die Form des K nennt die Unveränderliche nicht („${UNVERAENDERLICH_FORM}“)`);
    return f;
}
// DAS WISSEN AM ORT (tuer5) — die Fälle des 8.12.: patina7 (schmiede-core.js, Rost) maß im K und nannte keine Sprosse; ein Werkzeug-Kopf
// (scripts/) berührt keine; das E-Blatt überlebt die Landung als Zeile und kehrt als Startzeile mit Median-Gewicht zurück
function ortSelbsttest() {
    const f = [];
    const sp = [
        { leiter: "same.physik.reaktion", n: 2, heute: 2, gebucht: true, woerter: [{ wort: "rost_alt", richtung: "≤", soll: 1 }] },
        { leiter: "same.physik.reaktion", n: 3, heute: 2, naechste: true, richter: "Rost ±30 %", woerter: [{ wort: "rost_verhaeltnis_abw_pct", richtung: "≤", soll: 30, einheit: "%" }] }, // prettier-ignore
        { leiter: "mensch.geist.tag", n: 2, heute: 1, naechste: true, richter: "ATUS", woerter: [{ wort: "akte_stunde_atus_profil_pct", richtung: "≤", soll: 20 }] }, // prettier-ignore
        { leiter: "erleben.bild.himmel", n: 3, heute: 2, naechste: true, richter: "Himmel", woerter: [] },
    ];
    const texte = new Map([["stamm/siedlung-bewohner.js", 'x._sprosse("mensch.geist.tag", 2, 0.1)']]);
    const am = (dateien, rumpfe = []) => sprossenAmOrt({ dateien, texte, rumpfe, sprossen: sp });
    const a1 = am(["schmiede-core.js"], ["stoff: Rost · Offen: same.physik.reaktion#3 (leiter#3)"]);
    if (a1.length !== 1 || a1[0].leiter !== "same.physik.reaktion" || a1[0].n !== 3) f.push(`Ort schmiede-core.js: ${JSON.stringify(a1)} (Soll same.physik.reaktion#3, die nächste ungebuchte)`); // prettier-ignore
    const a2 = am(["stamm/siedlung-bewohner.js", "stamm/bild-himmel.js"]);
    if (a2.map((x) => `${x.leiter}:${x.warum.st}`).join() !== "mensch.geist.tag:1,erleben.bild.himmel:3") f.push(`_sprosse vor dem Namen: ${a2.map((x) => `${x.leiter}:${x.warum.st}`).join()}`); // prettier-ignore
    if (am(["scripts/werkbank.cjs", ".claude/agents/champion.md"], ["same.physik.reaktion#3"]).length) f.push("ein Werkzeug-Ort (scripts/, .claude/) berührt eine Sprosse");
    // K: provoziert rot (patina7 ohne Sprosse) → Weigerung mit Angebot; mit Zelle, mit „ohne Sprosse | Grund“ und an einem Ort ohne Angebot → gilt
    const K0 = [["Rostfläche Abtrag", "≤ 30 %", "", "22"]];
    const nein = kOhneSprosse(K0, a1);
    if (!/^schritt K verweigert: .*same\.physik\.reaktion#3 rost_verhaeltnis_abw_pct ≤ 30 %.*`ohne Sprosse \| <Grund>`/.test(nein || "")) f.push(`K ohne Sprosse am Rost-Ort gilt still: ${nein}`); // prettier-ignore
    if (kOhneSprosse([["same.physik.reaktion#3 rost_verhaeltnis_abw_pct", "≤ 30 %", "", "22"]], a1)) f.push("K mit der Sprosse weigert sich");
    if (kOhneSprosse([...K0, ["ohne Sprosse", "der Kopf heilt den Lack, er misst kein Rost-Verhältnis"]], a1)) f.push("K mit „ohne Sprosse | Grund“ weigert sich");
    if (!kOhneSprosse([...K0, ["ohne Sprosse", "nö"]], a1)) f.push("„ohne Sprosse“ ohne Grund gilt");
    if (kOhneSprosse(K0, []) || kOhneSprosse(K0, am(["stamm/bild-himmel.js"]))) f.push("K an einem Ort ohne Sprosse (oder nur ohne Maß-Wort) weigert sich");
    // (werkzeug2 A1) DIE SPROSSE DEINER ZEILE: provoziert (K ohne sie, „ohne Sprosse“, die Sprosse ohne ihr blindes Maß) → Weigerung;
    // jedes Wort mit Zahl → gilt; die Mutante „nur der Ort“ (das Angebot ohne die Zeile, der Stand vor A1) lässt das K still durch
    const spB = sp.map((x) => (x.n === 3 && x.leiter === "same.physik.reaktion" ? { ...x, blind: ["Blindpaar Rostbild gegen Foto (2AFC ≤ 85 %)"] } : x)); // prettier-ignore
    const zs = sprosseDerZeile("same.physik.reaktion#3", spB);
    if (!zs || zs.warum.st !== 0 || zs.woerter.length !== 1 || sprosseDerZeile("same.physik.reaktion S3", spB)) f.push(`sprosseDerZeile: ${JSON.stringify(zs)}`); // prettier-ignore
    const KR = ["same.physik.reaktion#3 rost_verhaeltnis_abw_pct", "≤ 30 %", "40", "22"];
    const KB = ["blindpaar_2afc_pct", "≤ 85 %", "97,5", "80"];
    if (!/^schritt K verweigert: deine Zeile der Schlange trägt die Sprosse same\.physik\.reaktion#3 .*nennt sie nicht/.test(kOhneSprosse(K0, [zs]) || "")) f.push(`K ohne die Sprosse der Zeile gilt: ${kOhneSprosse(K0, [zs])}`); // prettier-ignore
    if (!kOhneSprosse([...K0, ["ohne Sprosse", "der Kopf heilt den Lack, er misst kein Rost-Verhältnis"]], [zs])) f.push("„ohne Sprosse“ gilt für die Sprosse der Zeile");
    if (!/misst blindpaar_2afc_pct nicht mit Zahl/.test(kOhneSprosse([KR], [zs]) || "")) f.push(`die Sprosse ohne ihr blindes Maß gilt: ${kOhneSprosse([KR], [zs])}`); // prettier-ignore
    if (kOhneSprosse([KR, KB], [zs, ...a1])) f.push(`die Sprosse mit jedem Wort weigert sich: ${kOhneSprosse([KR, KB], [zs, ...a1])}`);
    if (kOhneSprosse([...K0, ["ohne Sprosse", "der Kopf heilt den Lack, er misst kein Rost-Verhältnis"]], a1)) f.push("die Mutante „nur der Ort“ weigert sich (der Selbsttest sieht die alte Regel nicht)");
    // (platz2 A88) DAS OFFENE WORT: die drei Läufe der Nacht (B20 Jury · B15d Blindpaar · B23a Platzhalter) — das K misst das Rost-Wort und
    // lässt das blinde Maß beim Namen offen → gilt; still fehlen, offen ohne Grund → Weigerung mit der offenen Form; Mutante „offen blind“
    // (der Stand bis hier) weigert alle drei; der Grund mit Zahl bucht nie (Mutante „offen bucht“), lande urteilt STUFE (Mutante „offen
    // schließt zu“ GRÜN); die Platzhalter-Zahl (vorher = nachher) nennt der Nerv
    const KO = (g) => ["blindpaar_2afc_pct", "≤ 85 %", "offen", g];
    const nacht = [[KR, KO("die Jury aus 3 Augen steht erst mit dem Werk der Zeile B20")], [KR, KO("misst der naechste Kopf am Blindpaar der Buehne")], [KR, KO("0,67 war ein Platzhalter, gemessen wird am Foto")]]; // prettier-ignore
    const nachtNein = (m) => nacht.filter((k) => kOhneSprosse(k, [zs], m)).length;
    if (nachtNein() !== 0 || nachtNein("offen blind") !== 3) f.push(`A88: Läufe ohne Landung am offenen Wort ${nachtNein()} (Soll 0), Mutante „offen blind“ ${nachtNein("offen blind")} (Soll 3)`); // prettier-ignore
    if (!/misst blindpaar_2afc_pct nicht mit Zahl \(blindpaar_2afc_pct steht offen ohne Grund.*\| offen \| <Grund ≥ 8 Zeichen/.test(kOhneSprosse([KR, KO("nö")], [zs]) || "")) f.push(`A88: offen ohne Grund gilt: ${kOhneSprosse([KR, KO("nö")], [zs])}`); // prettier-ignore
    if (!/\| offen \| <Grund/.test(kOhneSprosse([KR], [zs]) || "")) f.push("A88: die Weigerung (still fehlt) nennt die offene Form nicht");
    if (!kOhneSprosse([KR, ["same.physik.reaktion#3 rost_verhaeltnis_abw_pct", "≤ 30 %", "offen", "der Kopf misst den Lack"]], [zs])) f.push("A88: offen gilt auch ohne das blinde Maß (still fehlt)"); // prettier-ignore
    const PH = ["blindpaar_2afc_pct", "≤ 85 %", "0,67", "0,67"];
    if (!/^NERV platzhalterZahl · same\.physik\.reaktion#3 blindpaar_2afc_pct vorher 0\.67 → jetzt 0\.67 .*\| offen \|/.test(platzhalterZahl([KR, PH], [zs]) || "") || platzhalterZahl([KR, KB], [zs]) || platzhalterZahl([KR, PH], [zs], "Platzhalter blind") || platzhalterZahl([KR, PH], a1)) f.push(`A88: der Nerv platzhalterZahl: ${platzhalterZahl([KR, PH], [zs])}`); // prettier-ignore
    // (platz2 A55) der Zeuge fragt den Messer: ein Wort, das ein Messer des Laufs nennt, ist gemessen und bleibt still; ohne Messer feuert es
    const MS = [["blindpaar_2afc_pct", 'lies "x"']];
    if (platzhalterZahl([KR, PH], [zs], null, MS) || !platzhalterZahl([KR, PH], [zs], null, [["Schale-Zeile", "a.txt"]]) || !platzhalterZahl([KR, PH], [zs], "Messer ungefragt", MS)) f.push("A55: platzhalterZahl fragt den Messer nicht"); // prettier-ignore
    if (kOffen(["x", "≤ 1", "offen", "nö"]).grund !== "" || kOffen(["x", "≤ 1", "2", "offen"]) || kOffen(["ohne Sprosse", "x", "offen", "ein langer Grund"]) || kOffen(KO("misst der naechste Kopf")).grund !== "misst der naechste Kopf") f.push("A88: kOffen liest die Zelle falsch"); // prettier-ignore
    {
        const MP = require("./mappe.cjs");
        const liste = new Map([["same.physik.reaktion 3", { leiter: "same.physik.reaktion", n: 3, heute: 2, woerter: [{ wort: "rost_verhaeltnis_abw_pct", richtung: "≤", soll: 30, einheit: "%" }, { wort: "blindpaar_2afc_pct", richtung: "≤", soll: 85, einheit: "%" }] }]]); // prettier-ignore
        const bu = (m) => MP.buchtAus({ zeilen: [KR, KO("misst der naechste Kopf mit 3 Juroren")] }, liste, { bild: true, mutante: m }).sprossen[0];
        if (!bu() || bu().urteil || !/lässt blindpaar_2afc_pct offen \(misst der naechste Kopf/.test(bu().grund)) f.push(`A88: das offene Wort bucht (${JSON.stringify(bu() && [bu().urteil, bu().grund])})`); // prettier-ignore
        if (!bu("offen bucht") || !bu("offen bucht").urteil) f.push("A88: die Mutante „offen bucht“ bucht nicht (der Selbsttest sieht den Grund mit Zahl nicht)");
        const lS = { blaetter: { K: { zeilen: [KR, KO("misst der naechste Kopf mit 3 Juroren")] } }, kRunden: [1] };
        const lu = landeUrteil(lS, "p2", "Sieger I");
        urteilMutante = "offen schließt zu";
        const lm = landeUrteil(lS, "p2", "Sieger I");
        urteilMutante = null;
        const betreff = require("./brief.cjs").betreffAmUrteil;
        if (!lu || lu.urteil !== "STUFE" || !/OFFEN \(Hold, bucht nicht\): blindpaar_2afc_pct: misst der naechste Kopf mit 3 Juroren/.test(lu.zeile || "") || !/ stufe$/.test(betreff("x · SCHLANGE A88 zu", lu.urteil, ["A88"]) || "")) f.push(`A88: lande am offenen Wort: ${lu && lu.urteil} · ${lu && lu.zeile} · ${lu && betreff("x · SCHLANGE A88 zu", lu.urteil, ["A88"])}`); // prettier-ignore
        if (!lm || lm.urteil !== "GRÜN") f.push(`A88: die Mutante „offen schließt zu“ fällt nicht (${lm && lm.urteil})`);
    }
    // NUTZWERT: das genormte E-Blatt → die Zeile mit dem Anteil je Kriterium (A14); der Rumpf trägt sie vor der Fußzeile, einmal
    const E = blattNorm("E", blattText("E", NUTZWERT_BEISPIEL).roh).blatt;
    const z = nutzwertZeile("tuer5", E);
    if (z !== "NUTZWERT tuer5: T1 G 12 · T5 G 10,7 · T2 G 9,3 · T3 G 8 · W4 G 6,7 · W1 G 5,3 · T4 G 4 · W2 G 2,7 · W3 G 1,3 · Kacheln je Gerät G 20 · Tür-ms G 13,3 · Zeilen G 6,7 → I 8.85 ↔ II 4.23, Sieger I") f.push(`die Zeile NUTZWERT: ${z}`); // prettier-ignore
    const r = rumpfMitNutzwert("werkbank: x · 0 → 1\n\nRumpf.\n\nCo-Authored-By: C <n@a>", z);
    if (!/Rumpf\.\nNUTZWERT tuer5: .*\n\nCo-Authored-By/.test(r) || rumpfMitNutzwert(r, z) !== r) f.push(`der Rumpf mit NUTZWERT: ${JSON.stringify(r)}`);
    if (rumpfMitNutzwert("werkbank: x", z) !== `werkbank: x\n\n${z}`) f.push("ein Kopf ohne Rumpf trägt die Zeile nicht nach einer Leerzeile");
    if (nutzwertZeile("x", null) || nutzwertZeile("x", { art: "sollist", zeilen: [] })) f.push("ein fehlendes oder fremdes Blatt trägt eine Zeile NUTZWERT");
    f.push(...nutzwertSelbsttest());
    // A42: vier Blätter in den Schritten, -m ohne Rumpf → der Rumpf trägt 4 von 4; die Mutante „Blatt nur im Schritt“ (die alte Regel)
    // trägt 0 und ist rot; ein fehlendes Blatt nennt sich mit seinem Griff; was -m schon trägt, steht nicht doppelt
    const RF = require("./mappe.cjs").rumpfFelder;
    const bl4 = { A: { lehre: "der Rumpf erbt die Blätter" }, I: { quelle: ["Shingo 1986", "0 Fehler nach dem Tor"], quellen: [["Cooper 1990", "must-meet 100 %"]] } }; // prettier-ignore
    const f4 = { gesetz: "GLIED: D9/Schlange. A42 der Schlange", werkzeug: "WERKZEUG: rumpfVier" };
    const kopf4 = "werkbank: x · 0 → 1\n\nCo-Authored-By: C <n@a>";
    const v4 = (mut, bl = bl4, f5 = f4, k = kopf4) => {
        const r4 = rumpfVier("platz5", bl, f5, k, mut);
        return { r4, t: rumpfMitVier(k, r4.zeilen) };
    };
    const n4 = (t) => Object.keys(RF(t)).length;
    const a4 = v4();
    if (n4(a4.t) !== 4 || a4.r4.fehlt.length || !/^werkbank: x · 0 → 1\n\nLEHRE platz5: /.test(a4.t) || !/GLIED platz5: \S+\/Schlange · A42/.test(a4.t) || !/QUELLE platz5: Shingo 1986 — 0 Fehler nach dem Tor ; Cooper 1990/.test(a4.t) || !/\n\nCo-Authored-By/.test(a4.t)) f.push(`A42: vier Blätter, leeres -m → ${n4(a4.t)} von 4: ${JSON.stringify(a4.t)}`); // prettier-ignore
    if (n4(v4("Blatt nur im Schritt").t) === 4) f.push("A42: die Mutante „Blatt nur im Schritt“ trägt 4 von 4 — der Selbsttest sieht die alte Regel nicht");
    const oh = v4(undefined, { I: bl4.I }, { gesetz: "GLIED: D9/Schlange" });
    if (JSON.stringify(oh.r4.fehlt.map((x) => x.feld)) !== '["LEHRE","GRIFF"]' || !/schritt A --blatt/.test(oh.r4.fehlt[0].griff)) f.push(`A42: fehlende Blätter beim Namen ${JSON.stringify(oh.r4.fehlt)}`); // prettier-ignore
    const mitL = v4(undefined, bl4, f4, "werkbank: x\n\nLEHRE: eigene Lehre\n\nCo-Authored-By: C <n@a>");
    if ((mitL.t.match(/^LEHRE/gm) || []).length !== 1 || !/eigene Lehre/.test(mitL.t) || n4(mitL.t) !== 4) f.push(`A42: was -m trägt, steht doppelt oder fällt: ${JSON.stringify(mitL.t)}`); // prettier-ignore
    if (rumpfMitVier(a4.t, a4.r4.zeilen) !== a4.t) f.push("A42: ein zweiter Lauf trägt die Zeilen doppelt");
    return f;
}
// DAS NUTZWERT-BLATT AUF DER BASIS (A14): die Gewichte aus dem paarweisen Vergleich (10 · 8,6 · 7,1 · 5,7 · 4,3 · 2,9 · 1,4), die Kurven
// (zunehmend · abnehmend · optimal), der MUSS-Filter, der Vorsprung unter 10 % beim Namen, das K aus dem E — und DER NERV: ein Paar der
// Basis, das nicht genau einmal entschieden ist, bricht beim Laden (`paarSiege`; provoziert → feuert)
function nutzwertSelbsttest() {
    const f = [];
    const B = NUTZWERT_BASIS;
    const g1 = BASIS_G.map((g) => Math.round(g * 10) / 10).join();
    if (g1 !== "10,8.9,7.8,6.7,5.6,4.4,3.3,2.2,1.1" || B.kriterien.map((k) => k.k).join(" ") !== "T1 T5 T2 T3 W4 W1 T4 W2 W3") f.push(`die Basis wiegt ${g1} (${B.kriterien.map((k) => k.k).join(" ")}) statt 10 · 8,9 · 7,8 · 6,7 · 5,6 · 4,4 · 3,3 · 2,2 · 1,1`); // prettier-ignore
    // der Nerv: T1 und T2 schlagen einander nicht — die Quelle bricht beim Namen; unberührt still
    const nerv = paarSiege(B.kriterien.map((k) => (k.k === "T1" ? { ...k, schlaegt: k.schlaegt.filter((x) => x !== "T2") } : k)));
    if (!nerv.fehler || !/T1–T2 ist nicht entschieden/.test(nerv.fehler) || paarSiege(B.kriterien).fehler) f.push(`der Nerv der Basis: provoziert ${nerv.fehler || "still"} · unberührt ${paarSiege(B.kriterien).fehler || "still"}`); // prettier-ignore
    const pg = paarGewichte([2, 1, 0]);
    if ((pg.g || []).map((g) => Math.round(g * 100) / 100).join() !== "10,6.67,3.33" || (paarGewichte([2, 2, 0]).g || []).join() !== [2.5, 2.5, 1].map((p) => (NUTZWERT_BASIS.gMax * p) / 3).join() || paarGewichte([1, 1, 1]).fehler || !paarGewichte(["x", 1, 0]).fehler || !paarGewichte([2]).fehler) f.push(`die Gewichte aus Siegen: ${JSON.stringify(pg)} (eine Rangfolge gilt als Ordnung mit Gleichstand ½, ein Kreis gilt, ohne Zahl bricht)`); // prettier-ignore
    const ek = [[["zu", 0, 100], 50, 5], [["ab", 1, 3], 2, 5], [["ab", 1, 3], 0, 10], [["opt", 0, 7, 14], 7, 10], [["opt", 0, 7, 14], 10.5, 5], [["opt", 0, 7, 14], 14, 0], [["opt", 0, 7, 14], -1, 0], [["zu", 0, 9], 99, 10]]; // prettier-ignore
    for (const [k, x, soll] of ek) if (erfuellung(k, x) !== soll) f.push(`die Kurve ${kurveText(k)} bei ${x}: ${erfuellung(k, x)} statt ${soll}`);
    if (!Number.isNaN(erfuellung(["zu", 0, 1], NaN)) || kurveAus("opt 0/7/3") || kurveAus("zu 5/5") || JSON.stringify(kurveAus("ab 0,5/1,5")) !== '["ab",0.5,1.5]') f.push("eine Kurve ohne Zahl oder mit fallenden Stützen gilt, oder das Komma fällt"); // prettier-ignore
    const nb = (s) => { const t = blattText("E", s); return t.fehler ? t : blattNorm("E", t.roh); }; // prettier-ignore
    const basis = (w2a, w2b) => `T1 | 4/5 | 4/5 ; T5 | 5 | 5 ; T2 | 1 | 1 ; T3 | 0 | 0 ; W4 | 3 | 3 ; W1 | 3 | 3 ; T4 | 0 | 0 ; W2 | ${w2a} | ${w2b} ; W3 | 60 | 60`;
    // die Weigerungen beim Namen: ohne Basis (die Form bis hier), die Note aus dem Bauch, zwei eigene, ohne MUSS, ein fremdes MUSS, ohne Kurve
    const nein = [["I | II ; A | 5 | 9 | 6", /die Basis trägt je Entwurf eine Zahl: T1/], [{ kriterien: [["A", 5]], varianten: [["I", [9]], ["II", [6]]] }, /Note aus dem Bauch fiel/], [`I | II ; ${basis(0, 0)} ; a | zu 0/1 | P 1 | 1 | 0 ; b | zu 0/1 | P 0 | 1 | 0 ; MUSS | - | -`, /3 bis 5 eigene Kriterien \(genannt 2\)/], [`I | II ; ${basis(0, 0)} ; a | zu 0/1 | P 2 | 1 | 0 ; b | zu 0/1 | P 1 | 1 | 0 ; c | zu 0/1 | P 0 | 1 | 0`, /die Zeile MUSS trägt je Entwurf eine Zelle .*„MUSS \| - \| -“/], [`I | II ; ${basis(0, 0)} ; a | zu 0/1 | P 2 | 1 | 0 ; b | zu 0/1 | P 1 | 1 | 0 ; c | zu 0/1 | P 0 | 1 | 0 ; MUSS | - | hübsch`, /MUSS kennt .*genannt hübsch/], [`I | II ; ${basis(0, 0)} ; a | gut | P 2 | 1 | 0 ; b | zu 0/1 | P 1 | 1 | 0 ; c | zu 0/1 | P 0 | 1 | 0 ; MUSS | - | -`, /„a“ trägt keine Kurve/], [`I | II ; ${basis(0, 0)} ; a | zu 0/1 | P 2 | 1 | 0 ; b | zu 0/1 | P viel | 1 | 0 ; c | zu 0/1 | P 0 | 1 | 0 ; MUSS | - | -`, /die Siege P je Kriterium/], [`I Pool | II Ref ; ${basis(0, 0)} ; Zweige s | ab 0,2/0,8 | P 2 | 0,2 | 0,4 ; Brief s | ab 2–3,2 | P 1 | 2,3 | 2,7 ; git | ab 0/10 | P 0 | 2 | 1 ; MUSS | - | -`, /„Brief s“ trägt keine Kurve \(„ab 2–3,2“/]]; // prettier-ignore
    for (const [s, re] of nein) {
        const x = typeof s === "string" ? nb(s) : blattNorm("E", s);
        // (platz7, A21) der Grund steht in den ersten 200 Zeichen, die Form dahinter — das abgewiesene Blatt von platz7 (10.12., die Kurve als
        // Band „ab 2–3,2“) stand mit seinem Grund hinter 900 Zeichen Form; die Mutante ist die alte Reihenfolge „<Form> — <Grund>“
        if (x.fehler && re.test(x.fehler) && re.exec(x.fehler).index > 200) f.push(`E „${String(typeof s === "string" ? s : JSON.stringify(s)).slice(0, 60)}“: der Grund steht erst ab Zeichen ${re.exec(x.fehler).index}, hinter der Form (Soll ≤ 200)`); // prettier-ignore
        if (!x.fehler || !re.test(x.fehler)) f.push(`E „${String(typeof s === "string" ? s : JSON.stringify(s)).slice(0, 60)}“: ${x.fehler ? x.fehler.slice(-160) : "gilt als Blatt"} (soll ${re})`); // prettier-ignore
    }
    // der MUSS-Filter: III bricht „zwilling“ und läge vorn — nicht benotet, rot, nie Sieger
    const m = nb(`I | II | III ; T1 | 4/5 | 2/5 | 5/5 ; T5 | 5 | 20 | 0 ; T2 | 1 | 2 | 1 ; T3 | 0 | 0,5 | 0 ; W4 | 3 | 1 | 5 ; W1 | 3 | 1 | 5 ; T4 | 0 | 1 | 0 ; W2 | 1 | 0 | 0 ; W3 | 60 | 30 | 10 ; a | zu 0/9 | P 2 | 9 | 6 | 9 ; b | ab 0/100 | P 1 | 20 | 50 | 0 ; c | opt 0/7/14 | P 0 | 7 | 10 | 7 ; MUSS | - | - | zwilling`).blatt; // prettier-ignore
    if (!m || m.zeilen[4][4] !== "✕ zwilling" || JSON.stringify(m.rot) !== "[[4,4]]" || JSON.stringify(m.mark) !== "[[4,2]]" || !(m.voll[0][4][2] > m.voll[0][4][0])) f.push(`der MUSS-Filter: ${JSON.stringify(m && [m.zeilen[4], m.mark, m.rot])}`); // prettier-ignore
    // der Vorsprung: I liegt < 10 % vor II, II ist umkehrbarer (W2: 0 statt 2 fremde Dateien) — Sieger II, beim Namen
    const v = nb(`I | II ; ${basis(2, 0)} ; a | zu 0/10 | P 2 | 10 | 9 ; b | zu 0/10 | P 1 | 10 | 9 ; c | zu 0/10 | P 0 | 10 | 9 ; MUSS | - | -`).blatt; // prettier-ignore
    const su = v ? v.zeilen[v.zeilen.length - 1].slice(2).map(Number) : [];
    if (!v || !(su[0] > su[1]) || JSON.stringify(v.mark) !== "[[4,3]]" || !/Sieger II · Gewichte entscheiden, nicht Fakten \(\d+ %\)/.test(v.summe)) f.push(`der Vorsprung < 10 %: ${v ? `${su.join(" ↔ ")} · ${v.summe}` : "kein Blatt"}`); // prettier-ignore
    const klar = nb(NUTZWERT_BEISPIEL).blatt;
    if (!klar || klar.eng != null || /Gewichte entscheiden/.test(klar.summe)) f.push(`ein klarer Sieger trägt den Satz der Gewichte: ${klar && klar.summe}`);
    // die Anteile: 60 % Basis, 40 % eigen; ein Blatt mit vier Entwürfen und fünf eigenen reist unter bytesMax, die Kachel trägt ≤ 7 Zeilen
    const an = klar ? [klar.voll.slice(0, B.kriterien.length), klar.voll.slice(B.kriterien.length)].map((t) => Math.round(t.reduce((s, c) => s + c[1], 0))) : [];
    if (an.join() !== "60,40") f.push(`die Anteile Basis ↔ eigen: ${an.join(" ↔ ")} statt 60 ↔ 40`);
    const gross = nb(`I | II | III | IV ; T1 | 1/4 | 2/4 | 3/4 | 4/4 ; T5 | 1 | 2 | 3 | 4 ; T2 | 1 | 2 | 3 | 1 ; T3 | 0 | 1 | 2 | 0 ; W4 | 1 | 2 | 3 | 4 ; W1 | 1 | 2 | 3 | 4 ; T4 | 0 | 1 | 2 | 3 ; W2 | 0 | 1 | 2 | 3 ; W3 | 10 | 20 | 30 | 40 ; ein langes eigenes Kriterium eins | zu 0/10 | P 4 | 1 | 2 | 3 | 4 ; ein langes eigenes Kriterium zwei | ab 0/10 | P 3 | 1 | 2 | 3 | 4 ; ein langes eigenes Kriterium drei | opt 0/5/10 | P 2 | 1 | 2 | 3 | 4 ; ein langes eigenes Kriterium vier | zu 0/10 | P 1 | 1 | 2 | 3 | 4 ; ein langes eigenes Kriterium fünf | zu 0/10 | P 0 | 1 | 2 | 3 | 4 ; MUSS | - | - | - | -`); // prettier-ignore
    if (!gross.blatt || gross.blatt.zeilen.length > BLATT.zeilenMax || Buffer.byteLength(JSON.stringify(gross.blatt)) > BLATT.bytesMax) f.push(`das größte E: ${gross.fehler || `${gross.blatt.zeilen.length} Zeilen · ${Buffer.byteLength(JSON.stringify(gross.blatt))} Byte`}`); // prettier-ignore
    // das K erbt das E: die Kriterien, in denen der Sieger gewann, mit seiner Zahl als Soll — vorn in der Antwort des E
    const kv = kVorlage(klar);
    if (kv.length !== 5 || !kv.includes("Kacheln je Gerät | ≥ 9 | <vorher> | <nachher>") || !kv.includes("T3 Δ ms je Bild | ≤ 0 | <vorher> | <nachher>")) f.push(`die Vorlage des K: ${JSON.stringify(kv)}`); // prettier-ignore
    const fe = schrittFort({ buchstabe: "P", zeile: "p", seit: 0, aufgabe: 0, versuche: 0, an: [], verlauf: "IP", blaetter: {} }, { buchstabe: "E", zeile: "e", blatt: blattText("E", NUTZWERT_BEISPIEL).roh }, 1, {}); // prettier-ignore
    if (!/^DEIN K ERBT DEIN E \(Vorhersage ↔ Messung, I 8\.85 ↔ II 4\.23, Sieger I\): `schritt K --blatt "T1 % der Forderungen im Bild \(n\/m\) \| ≥ 100 \| <vorher> \| <nachher> ; Kacheln je Gerät \| ≥ 9 \|/.test(fe.zeile || "")) f.push(`die Antwort des E nennt das K nicht: ${fe.zeile || fe.fehler || "still"}`); // prettier-ignore
    return f;
}
// DIE FÄLLE DES SPRUNGS (werk 7; die fünf Macher der Radeon 7.12. als Namen) — `m` die Mutante: „sprung-frei“ (keine Weigerung, wie bis
// 7.12.), „k-blind“ (A verlangt kein Soll-Ist), „blatt-blind“ (die Weigerung liest nicht die Blätter der Tür), „stoss“ (der abgeleitete
// Sprung gelingt trotz Weigerung — die Präsentation stößt den Koordinator an)
function sprungSelbsttest(m = null) {
    const f = [];
    const t = Date.parse("2026-12-07T06:20:00Z");
    const tuer = new Map();
    const fort = (a, ev, um = t) => {
        const r = schrittFort(tuer.get(a), ev, um, {}, a);
        if (r.e) tuer.set(a, r.e);
        return r;
    };
    // (platz1 A134) DIE LANDUNG GEHT OHNE BLATT: mit und ohne K nimmt die Tür `landet` an — das Urteil liest Bild und Betreff (`urteilDerTuer`)
    {
        const r1 = schrittFort({ buchstabe: "K", seit: t, aufgabe: t, versuche: 0, an: [], blaetter: { K: { art: "sollist", zeilen: [["Leinwand eingefroren", "0", "1", "0"]] } } }, { art: "landet", rot: "FOLGE ROT · 1ed903c4 ferne1" }, t, {}, "ferne1"); // prettier-ignore
        const r2 = schrittFort({ buchstabe: "R", seit: t, aufgabe: t, versuche: 0, an: [], blaetter: {} }, { art: "landet" }, t, {}, "ferne1"); // prettier-ignore
        if (r1.fehler || r2.fehler) f.push(`die Landung ohne Blatt: mit K ${r1.fehler || "geht"}, ohne Blatt ${r2.fehler || "geht"} (Soll geht, geht)`); // prettier-ignore
    }
    const ipe = (a) => {
        fort(a, { buchstabe: "I", zeile: "Quelle", blatt: blattText("I", "M Sprünge ohne Blatt | 5 → 0 ; Q Shingo 1986 | 112 Vorrichtungen ; REF | haus/a.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009").roh });
        fort(a, { buchstabe: "P", zeile: "Kasten", blatt: blattText("P", "Ort | Rufer | *Tür ; Vorversuch | Ort | Rufer").roh });
        fort(a, { buchstabe: "E", zeile: "Nutzwert", blatt: blattText("E", NUTZWERT_BEISPIEL).roh });
    };
    sprungMutante = m;
    try {
        // (1) I → R ohne P/E (platz5 A134: kein Blatt ist Pflicht): der Ruf beim Namen gilt, der Tausch danach schweigt, das Tor öffnet;
        // die Folge (ohne Ziffer) geht frei
        fort("takt30", { buchstabe: "I", zeile: "Quelle", blatt: blattText("I", "M Sprünge ohne Blatt | 5 → 0 ; Q Shingo 1986 | 112 Vorrichtungen ; REF | haus/a.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009").roh });
        const r1 = fort("takt30", { buchstabe: "R", zeile: "Schnitt" });
        const z1 = fort("takt30", { art: "tausch" });
        const z2 = fort("takt30", { zug: true });
        const s1 = schrittBild(tuer, {}, t + 11 * 60e3).takt30;
        const stoss = [praesentWort("takt30", s1, "RADEON"), kachelWort("takt30", s1, "RADEON")].filter(Boolean);
        const frei = schrittFort(undefined, { buchstabe: "R", zeile: "x" }, t, {}, "folge");
        // (platz1 A134) der Ruf beim Namen weigert sich weiter; der Tausch setzt R OHNE Blatt und schweigt, das Tor öffnet (bis hier: I, eine
        // Weigerung, 0 Stöße) — (platz5 A134) seither gilt auch der Ruf
        if (r1.fehler || s1.buchstabe !== "R" || z1.zeile || z2.zeile || !stoss.length || !/^ZWISCHENPRÄSENTATION takt30 → R/.test(stoss[0].text) || frei.fehler) f.push(`(1) I → Tausch ohne P/E: Ruf ${JSON.stringify(r1.fehler || "gilt")} · Stand ${s1.buchstabe} · Tausch ${JSON.stringify(z1.zeile || null)} · Zug ${JSON.stringify(z2.zeile || null)} · Tor ${stoss.length ? stoss[0].text.slice(0, 60) : "zu"} · Folge ${frei.fehler || "frei"} (soll Weigerung, R, keine, keine, offen, frei)`); // prettier-ignore
        // (platz1 A134) DAS TOR ÖFFNET MIT DEM ERSTEN BILD: P trägt einen Vorversuch, der Tausch setzt R (das Tor wartet), das Bild setzt K
        // und ist das Ergebnis — kein `schritt R "<Ergebnis>"`; die Mutante „tor-wort“ (wie bis hier) lässt das Tor ohne Ergebnis gehen
        ipe("blick1");
        fort("blick1", { art: "tausch" });
        const zu = praesentWort("blick1", schrittBild(tuer, {}, t).blick1, "RADEON");
        fort("blick1", { art: "bild" });
        // (platz5 A134) die Antwort des Akts legt Datei und Urteil ohne Ruf in die Kachel und in das Ergebnis des Tors; die Strömung des Tauschs ebenso
        const kb = bildInKachel(tuer, "blick1", bildDesAkts("/bild", { datei: "artifacts/werkbank/b1.jpg", abnahme: "GRÜN σ 9,1" }), t + 1);
        const kz = schrittBild(tuer, {}, t + 1).blick1;
        if (!kb || !/BILD artifacts\/werkbank\/b1\.jpg · GRÜN σ 9,1$/.test(kz.zeile || "") || !/^das erste Bild \(bild\) BILD artifacts\/werkbank\/b1\.jpg/.test((kz.versuch && kz.versuch.zeile) || "")) f.push(`das Bild in der Kachel ohne Ruf: ${JSON.stringify([kb, kz.zeile, kz.versuch])} (Soll BILD <datei> · <Urteil> in Zeile und Ergebnis)`); // prettier-ignore
        const st = bildDesAkts("/tausch", { kern: "gelaende-core.js", bild: { vorMs: 8.2, nachMs: 7.9 } }), sf = bildDesAkts("/tausch", { kern: "k.js", fehler: "der erste Takt warf" }); // prettier-ignore
        if (!st || st.zeile !== "Strömung gelaende-core.js · Bild 8 → 8 ms" || !/^Strömung k\.js: ROT der erste Takt warf$/.test((sf && sf.zeile) || "") || bildDesAkts("/bild", {}) !== null) f.push(`die Strömung des Tauschs: ${JSON.stringify([st, sf])}`); // prettier-ignore
        const sb = schrittBild(tuer, {}, t).blick1, auf = praesentWort("blick1", sb, "RADEON");
        if (zu || sb.buchstabe !== "K" || !auf || !/VORVERSUCH „Ort“ an Rufer → das erste Bild \(bild\)/.test(auf.text) || /NERV vorversuch/.test(auf.text)) f.push(`das Tor öffnet mit dem ersten Bild: im R ${zu ? "offen" : "zu"} · ${sb.buchstabe} · ${auf ? auf.text.slice(0, 200) : "zu"} (Soll zu · K · VORVERSUCH → das erste Bild)`); // prettier-ignore
        // (2) I → P → E → R mit Blättern gilt (beim Namen und abgeleitet aus dem Tausch); die Präsentation trägt den Nutzwert als Zahl und
        // nie ein fehlendes Blatt
        ipe("takt31");
        const r2 = fort("takt31", { buchstabe: "R", zeile: "Schnitt" });
        const z3 = fort("takt31", { zug: true });
        ipe("bewohner26");
        fort("bewohner26", { art: "tausch" });
        const pw = praesentWort("takt31", schrittBild(tuer, {}, t).takt31, "RADEON");
        if (r2.fehler || tuer.get("takt31").buchstabe !== "R" || z3.zeile || tuer.get("bewohner26").buchstabe !== "R" || !pw || pw.an.join() !== "koordinator@RADEON" || !/ · E I 8.85 ↔ II 4.23, Sieger I/.test(pw.text) || /ohne (Pflichtenheft|Morphkasten|Nutzwert)|er baut schon/.test(pw.text)) f.push(`(2) I → P → E → R mit Blättern: Ruf ${r2.fehler || "gilt"} · Stand ${tuer.get("takt31").buchstabe}/${tuer.get("bewohner26").buchstabe} · ${pw ? pw.text.slice(0, 160) : "keine Präsentation"}`); // prettier-ignore
        // (3) A ohne K (platz5 A134): Ruf und Landung gelten ohne Soll-Ist-Blatt (das Urteil liest den Betreff), mit ihm ebenso
        ipe("ankunft1");
        fort("ankunft1", { buchstabe: "R", zeile: "Schnitt" });
        const r3 = fort("ankunft1", { buchstabe: "A", zeile: "ausgewertet" });
        const l3 = fort("ankunft1", { art: "landet" });
        fort("ankunft1", { buchstabe: "K", zeile: "Soll-Ist", blatt: blattText("K", "Sprünge ohne Blatt | ≤ 0 | 5 | 0").roh });
        const l4 = fort("ankunft1", { art: "landet" });
        const r4 = fort("ankunft1", { buchstabe: "A", zeile: "ausgewertet" });
        if (r3.fehler || l3.fehler || l4.fehler || r4.fehler || tuer.get("ankunft1").buchstabe !== "A") f.push(`(3) A ohne K: Ruf ${JSON.stringify(r3.fehler || "gilt")} · Landung ${JSON.stringify(l3.fehler || "gilt")} · mit K ${l4.fehler || r4.fehler || tuer.get("ankunft1").buchstabe}`); // prettier-ignore
        // (4) werk9 7.12.: lande setzt A mit allen Blättern, der Blick danach (ein Lese-Akt) lässt sie stehen, `schritt A` gilt ohne Nachreichen
        ipe("werk9");
        fort("werk9", { buchstabe: "K", zeile: "Soll-Ist", blatt: blattText("K", "Lade-Wege | ≥ 7 | 1 | 7").roh });
        const l5 = fort("werk9", { art: "landet" });
        fort("werk9", { lande: "394936bf1f" });
        fort("werk9", { art: "lesen" });
        const a5 = fort("werk9", { buchstabe: "A", zeile: "das Bild im Spiel" });
        if (l5.fehler || a5.fehler || tuer.get("werk9").buchstabe !== "A" || !(tuer.get("werk9").blaetter || {}).K) f.push(`(4) lande → Blick → schritt A: ${a5.fehler || l5.fehler || tuer.get("werk9").buchstabe}`); // prettier-ignore
        // (5) die Übergabe: ein Macher mit I · P · E, sein Gedächtnis reist als JSON in eine leere Tür — `schritt R` gilt ohne Nachreichen,
        // alle 6 Felder kommen, die Wiederkehren mit
        ipe("werk10");
        const alt = { nr: 7, je: new Map([["werk10", { nr: 7 }]]), schritte: tuer, dauern: { R: 5 } };
        const G = JSON.parse(JSON.stringify(tuerGedaechtnis(alt, [{ ort: "markt" }], [t - 60e3])));
        const neu = { nr: 0, je: new Map(), schritte: new Map(), dauern: {} };
        const kamen = gedaechtnisNimm(neu, G, true);
        const r6 = schrittFort(neu.schritte.get("werk10"), { buchstabe: "R", zeile: "Schnitt" }, t, {}, "werk10");
        if (r6.fehler || kamen !== GEDAECHTNIS_FELDER.length || neu.nr !== 7 || (G.wiederkehr || []).length !== 1) f.push(`(5) Übergabe → schritt R: ${r6.fehler || `${kamen} von ${GEDAECHTNIS_FELDER.length} Feldern`}`); // prettier-ignore
    } finally {
        sprungMutante = null;
    }
    return f;
}
// DIE FÄLLE DES WECKENS (werk 6; Fund Radeon 7.12.: 4 Weckungen durch das „still“ der GTX in 1,5 h, werk5 zweimal falsch rot) — `m` die
// Mutante: „fremd-still“ (fremd erreicht jeder Anlass, wie bis 7.12.), „taub-stumm“ (fremd erreicht nur offline), „baum-blind“ (der Wächter
// reicht die Regung im Baum nicht in die Kachel, wie bis 7.12.)
// (A39c) DER STAND LIEST, WO ER GESCHRIEBEN WURDE (welt-boot.cjs `wegDesRufs`, Terry et al. 1994 Read Your Writes): vier Heime, je der
// Leser des Stands (`/akt` mit `wahl.stand`) am selben Ziel wie sein Schreiber `/schritt`; die Mutante „stand-reist“ (der Leser fragt wie
// ein Welt-Weg die Tausch-Tür) bricht den Fall Meister und weckt den Nerv `stand-reist`
const STAND_MUTANTEN = ["stand-reist"];
function standWegSelbsttest(m = null) {
    const WB = require("./welt-boot.cjs");
    const f = [];
    const weg = m === "stand-reist" ? (w) => w : (w, wahl) => WB.wegDesRufs(w, wahl);
    const ziel = (z, w, wahl) => { const x = WB.zielDesWegs(z, weg(w, wahl)); return { host: x.host || null, port: x.port ?? null }; }; // prettier-ignore
    const faelle = [
        ["Heim Meister", WB.heimZiel([], {}, { geraet: "Radeon", port: 4496 }, "MiguellD"), { host: null, port: 4496 }],
        ["Heim OMEN", WB.heimZiel([], {}, { geraet: "OMEN", port: 4851 }, "MiguellD"), { host: "LAPTOP-4BN3RL0L", port: 4851 }],
        ["ohne Heim", WB.heimZiel([], {}, null, "MiguellD"), { host: null, port: null }],
        ["--geraet omen", WB.heimZiel(["node", "werkbank.cjs", "schritt", "--geraet", "omen"], {}, { geraet: "Radeon", port: 4496 }, "MiguellD"), { host: "LAPTOP-4BN3RL0L", port: null }], // prettier-ignore
    ];
    for (const [name, z, soll] of faelle) {
        const s = ziel(z, "/schritt", null), l = ziel(z, "/akt", { stand: true }); // prettier-ignore
        if (s.host !== soll.host || s.port !== soll.port || l.host !== s.host || l.port !== s.port) f.push(`${name}: Stand geschrieben an ${s.host} :${s.port}, gelesen an ${l.host} :${l.port} (Soll ${soll.host} :${soll.port})`); // prettier-ignore
        const nerv = WB.standReist(z, l);
        if (!m && nerv) f.push(`${name}: der Nerv stand-reist feuert ohne Bruch (${nerv.slice(0, 120)})`);
        if (m && nerv) f.push(`${name}: ${nerv.slice(0, 120)}`);
    }
    // der Welt-Weg bleibt an der Tausch-Tür: `/akt` ohne Stand am Meister-Heim geht an die OMEN :4851
    const w = ziel(faelle[0][1], "/akt", null);
    if (w.host !== "LAPTOP-4BN3RL0L" || w.port !== 4851) f.push(`Heim Meister: der Welt-Weg /akt ging an ${w.host} :${w.port} (Soll LAPTOP-4BN3RL0L :4851)`);
    return f;
}
const GERAET_MUTANTEN = ["fremd-still", "taub-stumm", "baum-blind", "tod-stumm", "gehört nur aus Stand"];
function geraetWeckSelbsttest(m = null) {
    const f = [];
    const t = Date.parse("2026-12-07T05:46:00Z");
    const fern = m === "fremd-still" ? GERAET.arten : m === "taub-stumm" ? ["offline"] : m === "tod-stumm" ? ["offline", "taub"] : GERAET.fern; // prettier-ignore
    const gtx = (x = {}) => geraetKachel({ name: "DESKTOP-23QVBVH", gehoert: t, haushalt: { deckel: 1 }, welt: { folge: "GRÜN", p95: 30 }, arbeiter: [{ name: "werk5", stufe: "klein", um: t - 25 * 60e3 }], ...x }, {}, t); // prettier-ignore
    // (1) fremdes still weckt nicht: die GTX steht am Meister still rot (die Kachel zeigt es), der Koordinator der Radeon hört kein Wort
    const still = gtx();
    const wStill = geraetWort(still, "RADEON", fern);
    if (!still.anlass.some((a) => a.art === "still" && a.stufe === "rot") || wStill.length) f.push(`(1) fremdes still: Kachel ${JSON.stringify(still.anlass.map((a) => `${a.art} ${a.stufe}`))}, Worte an die Radeon ${wStill.length} (soll still rot, 0)`); // prettier-ignore
    // (2) taub weckt fremd: ein Stoß an den Koordinator der GTX, 11 min ungehört — EIN Wort an den Koordinator der Radeon
    const taub = gtx({ taub: { n: 1, um: t - 11 * 60e3 }, arbeiter: [{ name: "werk5", stufe: "klein", um: t }] });
    const wTaub = geraetWort(taub, "RADEON", fern);
    if (wTaub.length !== 1 || wTaub[0].art !== "taub" || wTaub[0].an.join() !== "koordinator@RADEON") f.push(`(2) taub weckt fremd nicht: ${JSON.stringify(wTaub)}`);
    // (3) der Macher committet ohne Tausch: die Tür sah 25 min kein Lebenszeichen (ihre Kachel rot), der Baum himmel7 regte sich vor 1 min
    const tuer = new Map();
    tuer.set("werk5", { ...schrittFort(undefined, { buchstabe: "R", zeile: "Schnitt in werkbank.cjs" }, t - 25 * 60e3, {}).e, baum: "himmel7" });
    const roh = schrittBild(tuer, {}, t);
    const baumUm = m === "baum-blind" ? {} : { himmel7: t - 60e3 };
    const imBaum = kachelImBaum(roh, baumUm, t);
    const stand = geraetAusStand({ haushalt: { deckel: 1 }, arbeiter: [{ name: "werk5", aktivUm: t - 60e3, schritt: imBaum.werk5 }] });
    const k3 = geraetKachel({ name: "DESKTOP-23QVBVH", gehoert: t, ...stand }, {}, t);
    if (roh.werk5.kachel.stufe !== "rot" || imBaum.werk5.kachel.stufe !== "klein" || k3.anlass.some((a) => a.art === "still") || kachelWort("werk5", imBaum.werk5, "DESKTOP-23QVBVH") && imBaum.werk5.kachel.stufe === "rot") f.push(`(3) der Macher, der committet, steht still: Tür ${roh.werk5.kachel.stufe}, im Baum ${imBaum.werk5.kachel.stufe}, Gerät ${JSON.stringify(k3.anlass.map((a) => `${a.art} ${a.stufe}`))}`); // prettier-ignore
    // (4) das Maß des Geräts: Lücken 6 · 7 · 8 · 9 · 12 min → p90 12 min; still 20 min ist dort orange, ohne Maß rot; die Lücke zählt nur
    // innerhalb derselben Aufgabe (nie über „A“)
    const mm = geraetMass({ a: { luecken: [6, 7, 8, 9].map((x) => x * 60e3) }, b: { luecken: [12 * 60e3] } });
    const mit = gtx({ mass: mm, arbeiter: [{ name: "werk5", stufe: "klein", um: t - 20 * 60e3 }] });
    const ohne = gtx({ arbeiter: [{ name: "werk5", stufe: "klein", um: t - 20 * 60e3 }] });
    let e = schrittFort(undefined, { buchstabe: "R", zeile: "x" }, t, {}).e;
    e = schrittFort(e, { art: "tausch" }, t + 7 * 60e3, {}).e;
    e = schrittFort(e, { lande: "Kopf" }, t + 9 * 60e3, {}).e;
    e = schrittFort(e, { buchstabe: "I", zeile: "neu" }, t + 70 * 60e3, {}).e;
    if (mm !== 12 * 60e3 || mit.anlass.find((a) => a.art === "still").stufe !== "orange" || ohne.anlass.find((a) => a.art === "still").stufe !== "rot" || geraetMass({ a: { luecken: [6e5] } }) !== null || JSON.stringify(e.luecken) !== JSON.stringify([7 * 60e3, 2 * 60e3])) f.push(`(4) das Maß des Geräts: ${mm} ms · mit ${JSON.stringify(mit.anlass)} · ohne ${JSON.stringify(ohne.anlass)} · Lücken ${JSON.stringify(e.luecken)}`); // prettier-ignore
    // (5) das jüngere Lebenszeichen zählt (tuer8, der OMEN-Block 8.12.): die Tür sah recherche1 zuletzt vor 7 min, der Wächter vor 1 min im
    // Baum — das Gerät steht nicht still; ohne jede Regung seit 7 min steht es still
    const omen = (aktiv) => geraetKachel({ name: "LAPTOP-4BN3RL0L", gehoert: t, ...geraetAusStand({ haushalt: { deckel: 3 }, arbeiter: [{ name: "recherche1", aktivUm: aktiv, schritt: { kachel: { stufe: "orange", um: t - 7 * 60e3 } } }] }) }, {}, t); // prettier-ignore
    if (omen(t - 60e3).anlass.some((a) => a.art === "still") || !omen(0).anlass.some((a) => a.art === "still")) f.push(`(5) das jüngere Lebenszeichen: mit Regung vor 1 min ${JSON.stringify(omen(t - 60e3).anlass.map((a) => a.art))}, ohne ${JSON.stringify(omen(0).anlass.map((a) => a.art))} (soll ohne still · mit still)`); // prettier-ignore
    // (6) (A38) der Tod des Wächters der GTX weckt den Koordinator der Radeon sofort — Mutante „tod-stumm“: er hörte es nach 65 min
    const wTod = geraetWort(gtx({ tod: { um: t - 60e3, grund: "sein Prozess lebt, er fehlt im Raum seit 06:40", zeile: "Error: Sockel zu" }, arbeiter: [] }), "RADEON", fern); // prettier-ignore
    if (wTod.length !== 1 || wTod[0].art !== "tod" || wTod[0].um !== t - 60e3) f.push(`(6) der Tod des Wächters weckt den Meister nicht sofort: ${JSON.stringify(wTod)}`); // prettier-ignore
    // (7) (A47, die OMEN 11.12. 17:10) die Stimme vor 10 s, der Stand vor 25 min mit Grund: nie offline, die Art „stand“ orange mit Grund,
    // der Nerv still; Stimme und Stand vor 46 s: offline ROT (das echte Schweigen binnen 45 s ≤ 60); ohne Grund feuert der Nerv
    const om = (x) => geraetKachel({ name: "LAPTOP-4BN3RL0L", gehoert: t - 10e3, standUm: t - 25 * 60e3, standGrund: "Stand 131072 Zeichen verworfen (Umschlag 120000)", arbeiter: [], ...x }, {}, t, m === "gehört nur aus Stand" ? m : null); // prettier-ignore
    const oSp = om({}), oSt = om({ gehoert: t - 46e3, standUm: t - 46e3 }), oOg = om({ standGrund: null }); // prettier-ignore
    const arten = (k) => k.anlass.map((a) => a.art).join(",");
    if (arten(oSp) !== "stand" || oSp.stufe !== "orange" || !/verworfen/.test(oSp.anlass[0].text) || oSp.nerv) f.push(`(7) Stimme frisch, Stand alt: ${arten(oSp)} ${oSp.stufe} Nerv „${oSp.nerv || ""}“ (Soll stand · orange · Grund · Nerv still)`); // prettier-ignore
    if (arten(oSt) !== "offline" || oSt.stufe !== "rot" || oSt.nerv) f.push(`(7) Stimme und Stand still 46 s: ${arten(oSt)} ${oSt.stufe} (Soll offline · rot binnen 45 s)`);
    if (!/^NERV STAND-SCHWEIGT: der Stand/.test(oOg.nerv || "")) f.push(`(7) der Nerv feuert nicht am Stand ohne Grund: „${oOg.nerv || ""}“`);
    return f;
}

// (platz5, A32) DIE RATSCHE: jedes Tor legt den berührten Stand des Baums als Kopf in den Zweig des Platzes am Ursprung — eigener Index,
// `commit-tree` über HEAD, HEAD und Index des Machers bleiben unberührt, nie welt, nie main, ohne Wand und ohne Urteil; der Brief legt den
// jüngsten ungelandeten Kopf der Zeile dem Nachfolger gestaged auf, gleich in welchem Baum, an welchem Gerät (bis hier lag der Stand eines
// endenden Laufs nur im Baum: 4 von 12 Läufen ohne Kopf im Zweig, 10.12.). Quelle: Gray & Reuter 1993 (Write-Ahead: ein Stand gilt erst,
// wenn er außerhalb des Prozesses liegt) · Chacon & Straub 2014 §10.2 (commit-tree über GIT_INDEX_FILE ohne HEAD) — Soll ≤ 3 000 ms je Tor
const RATSCHE = Object.freeze({ zweig: /^([a-z][a-z-]{0,38}\d+)-([A-Za-z]\d+[a-z]?)$/, nie: /^(artifacts|node_modules|vendor)\//, bytesMax: 5 << 20, summeMax: 20 << 20, spitze: "origin/welt", koepfe: 6, blattMax: 240, packsMax: 64 }); // prettier-ignore
const ratscheGit = (cwd, args, env = null) => new Promise((res) => require("child_process").execFile("git", ["-C", cwd, ...args], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 26, ...(env ? { env: { ...process.env, ...env } } : {}) }, (err, out, serr) => res({ ok: !err, out: String(out || "").trim(), err: String(serr || (err && err.message) || "").trim().split("\n").pop() }))); // prettier-ignore
// die Ahnen-Frage holt nie (Commits liegen im Teil-Klon immer da; fehlt einer, ist die Antwort „nein“, nie die ganze Geschichte aus dem Netz)
const ratscheAhn = async (cwd, x, y) => (await ratscheGit(cwd, ["merge-base", "--is-" + "ancestor", x, y], { GIT_NO_LAZY_FETCH: "1" })).ok; // prettier-ignore
// (rein) die ungeführten Dateien, die mit dem Stand reisen: nur unter einem Ordner (die Ablage der Wurzel bleibt), nie artifacts · node_modules · vendor
const ratscheNeue = (liste) => String(liste || "").split("\0").filter((d) => d && d.includes("/") && !RATSCHE.nie.test(d));
// (rein) gelandet heißt: der Stand vereint mit der Linie IST die Linie (merge-tree ergibt ihren Baum) — der Betreff entscheidet nie
const ratscheGelandet = (vereint, linie) => !!vereint && vereint === linie;
// der Baum, den Linie und Kopf vereint ergeben (merge-tree --write-tree, git ≥ 2.38); bei Konflikt null
async function ratscheVereint(baum, kopf, spitze) {
    const m = await ratscheGit(baum, ["merge-tree", "--write-tree", spitze, kopf]);
    return m.ok ? m.out.split("\n")[0].trim() : null;
}
// das Tor: Zweig = der Ast des Baums `<platz>-<zeile>` → { art: werk|ohne|rot, kopf, zweig, ms, text } — sperrt nie, schweigt nie. Der Schub
// zum Ursprung (≈ 3 s Netz + Haken, 11.12.) läuft neben dem Griff (`warte` = false, E R K): sein Bescheid steht im nächsten Tor desselben
// Baums, ein roter beim Namen; A wartet auf ihn (danach kommt kein Tor mehr)
// DIE PFLEGE DES SPEICHERS (platz5, A32 Lauf 2): jedes Holen legt ein Pack ab (11.12.: 3 575 Packs, 1 863 jünger als der multi-pack-index
// vom 9.12.) — jeder git-Ruf öffnete sie einzeln, ≈ 800 ms je Ruf, die Ratsche fährt ≈ 8. Stolee 2018 (git technical/multi-pack-index:
// ein Index über alle Packs, O(log N) je Suche): `multi-pack-index write` 2,8 s neben dem Griff → merge-base 840 → 108 ms, commit-tree 795 → 121 ms.
// (rein) fällig, wenn mehr als `packsMax` Pack-Indizes jünger sind als der Index (oder er fehlt) und kein Schreiber den Riegel hält
const ratscheFaellig = (idxZeiten, midxZeit, riegel, packsMax = RATSCHE.packsMax) => !riegel && idxZeiten.filter((t) => !(midxZeit > 0) || t > midxZeit).length > packsMax; // prettier-ignore
// das Tor und der Brief fragen ohne git-Ruf (readdir + stat); fällig → `multi-pack-index write` abgelöst, nie wartend → { faellig, juenger }
function ratschePflege(root) {
    const fs = require("fs"), path = require("path"); // prettier-ignore
    try {
        const pd = path.join(require("./git-frage.cjs").gemeinVon(root), "objects", "pack");
        const zeit = (n) => { try { return fs.statSync(path.join(pd, n)).mtimeMs; } catch { return 0; } }; // prettier-ignore
        const idx = fs.readdirSync(pd).filter((n) => n.endsWith(".idx")).map(zeit);
        const m = zeit("multi-pack-index"), riegel = fs.existsSync(path.join(pd, "multi-pack-index.lock")); // prettier-ignore
        const faellig = ratscheFaellig(idx, m, riegel);
        if (faellig) require("child_process").spawn("git", ["-C", root, "multi-pack-index", "write", "--no-progress"], { detached: true, stdio: "ignore", windowsHide: true }).unref(); // prettier-ignore
        return { faellig, juenger: idx.filter((t) => !(m > 0) || t > m).length };
    } catch {
        return { faellig: false, juenger: -1 };
    }
}
// HEIM STUMM (platz5, A35; 11.12. 09:51–09:58: der Wächter der OMEN ging, vier Läufe endeten an 15–37 s Warten): ein Griff des STANDS
// fragt die Tür des Heims nur, wenn er sie braucht — schweigt sie, schreibt der Rufer sein Blatt mit DERSELBEN reinen Funktion der Tür
// (`schrittFort`) in den Spiegel seines Baums und sagt es laut; ein Griff der WELT bleibt verweigert. Nygard 2007 (Release It!: Bulkhead
// — ein gefallenes Abteil reißt das Schiff nicht mit; Circuit Breaker — Absage statt Warten). (rein) der Grund aus der Absage der Hand
const heimStumm = (text) => { const m = /(kein Wächter dieses Geräts im Raum|HEIM STUMM[^\n]*)/.exec(String(text || "")); return m ? m[1].slice(0, 160) : null; }; // prettier-ignore
const spiegelDatei = (root, autor) => require("path").join(require("./git-frage.cjs").gemeinVon(root), `anazh-spiegel-${String(autor).replace(/[^\w-]/g, "_")}.json`); // prettier-ignore
const spiegelLies = (root, autor) => { try { return JSON.parse(require("fs").readFileSync(spiegelDatei(root, autor), "utf8")); } catch { return null; } }; // prettier-ignore
// das Ereignis wie die Tür es rechnet → { schritt, spiegel } (dieselbe Form wie die Antwort auf /schritt) oder { fehler }
function spiegelSchritt(root, autor, ev, grund, jetzt = Date.now()) {
    const alt = spiegelLies(root, autor);
    const r = schrittFort(alt && alt.e, ev, jetzt, {}, autor);
    if (r.fehler) return { fehler: r.fehler };
    const neu = { e: r.e, grund, seit: (alt && alt.seit) || jetzt, um: jetzt };
    require("fs").writeFileSync(spiegelDatei(root, autor), JSON.stringify(neu));
    return { schritt: schrittBild(new Map([[autor, r.e]]), {}, jetzt)[autor], spiegel: { datei: spiegelDatei(root, autor), grund, seit: neu.seit } }; // prettier-ignore
}
// (rein) der Stand für `urteilVon`, wenn das Heim schweigt: der Spiegel — und ein Tausch des Laufs (`buch` die Zeilen des Abnahme-Buchs)
// lebt dort, wo niemand ihn zurücknimmt: dann HALT mit Grund (Mutante „Tür egal“ landet ihn trotzdem)
function spiegelStand(sp, autor, grund, buch = [], jetzt = Date.now(), mutante = null) {
    if (!sp || !sp.e) return null;
    const ab = sp.e.aufgabe || sp.e.seit || sp.seit || 0;
    const t = buch.filter((x) => x && x.autor === autor && x.art === "tausch" && !((x.um || x.t || jetzt) < ab));
    const fremd = t.length && mutante !== "Tür egal" ? `dein Lauf trägt ${t.length} Tausch${t.length === 1 ? "" : "e"} an der stummen Tür — er lebt dort, ohne Heim nimmt ihn niemand zurück` : null; // prettier-ignore
    return { schritte: { [autor]: schrittBild(new Map([[autor, sp.e]]), {}, jetzt)[autor] }, spiegel: { grund, seit: sp.seit, fremd } };
}
const RATSCHE_SCHUB = new Map();
async function ratscheLegen(root, autor, buchstabe, notiz = "", spitze = RATSCHE.spitze, warte = true) {
    const t0 = Date.now();
    ratschePflege(root);
    const vorig = RATSCHE_SCHUB.has(root) ? await RATSCHE_SCHUB.get(root) : null;
    RATSCHE_SCHUB.delete(root);
    const vorText = vorig && vorig.art === "rot" ? ` · ROT der vorige Schub: ${vorig.text}` : "";
    const aus = (art, text, x = {}) => ({ art, ms: Date.now() - t0, ...x, text: `RATSCHE ${buchstabe} · ${text} (${Date.now() - t0} ms)${vorText}` });
    const [ast, rp] = await Promise.all([ratscheGit(root, ["symbolic-ref", "--short", "-q", "HEAD"]), ratscheGit(root, ["rev-parse", "HEAD", "HEAD^{tree}", `${spitze}^{tree}`, "--git-path", "index"])]); // prettier-ignore
    const t = RATSCHE.zweig.exec(ast.out);
    if (!t || t[1] !== autor) return aus("ohne", `der Baum steht auf „${ast.out || "ohne Ast"}“, nicht auf ${autor}-<zeile> — kein Zweig, kein Kopf (\`git switch -C ${autor}-<zeile>\`)`); // prettier-ignore
    const [head, headBaum, linie, idx] = rp.out.split("\n").map((s) => s.trim());
    if (!rp.ok || !idx) return aus("rot", `ROT — rev-parse: ${rp.err} — der Stand liegt nur im Baum`);
    const fs = require("fs"), os = require("os"), path = require("path"); // prettier-ignore
    const tmp = path.join(os.tmpdir(), `anazh-ratsche-${process.pid}-${t0}.idx`);
    try {
        fs.copyFileSync(path.resolve(root, idx), tmp);
        const env = { GIT_INDEX_FILE: tmp };
        const [u, neu, vorR] = await Promise.all([ratscheGit(root, ["add", "-u"], env), ratscheGit(root, ["ls-files", "-z", "--others", "--exclude-standard"]), ratscheGit(root, ["rev-parse", "-q", "--verify", `refs/remotes/origin/${t[0]}`])]); // prettier-ignore
        if (!u.ok) return aus("rot", `ROT — add -u: ${u.err} — der Stand liegt nur im Baum`);
        // ungeführte Dateien reisen bis 5 MB je Datei und 20 MB in Summe; was darüber liegt, bleibt im Baum und steht beim Namen im Tor
        const D = [], bleibt = []; // prettier-ignore
        let summe = 0;
        for (const d of ratscheNeue(neu.out)) {
            let n = -1;
            try { n = fs.statSync(path.join(root, d)).size; } catch {} // prettier-ignore
            if (n >= 0 && n <= RATSCHE.bytesMax && summe + n <= RATSCHE.summeMax) D.push(d), (summe += n);
            else if (n >= 0) bleibt.push(`${d} ${(n / 1048576).toFixed(1)} MB`);
        }
        for (let i = 0; i < D.length; i += 200) {
            const a = await ratscheGit(root, ["add", "--", ...D.slice(i, i + 200)], env);
            if (!a.ok) return aus("rot", `ROT — add: ${a.err} — der Stand liegt nur im Baum`);
        }
        const w = await ratscheGit(root, ["write-tree"], env);
        if (!w.ok) return aus("rot", `ROT — write-tree: ${w.err} — der Stand liegt nur im Baum`);
        const msg = `RATSCHE ${autor} ${t[2]} · Tor ${buchstabe}\n\n${String(notiz || "").slice(0, 1500)}`;
        // die Blätter reisen als Kette: liegt der vorige Kopf des Zweigs über HEAD, ist er der Vater (jedes Tor eine Zeile im Log des Zweigs)
        // ohne Werk: der Stand ist HEAD, und HEAD steht auf der Linie (ein Ruf, 0,05 s — merge-tree kostete 1,1 s je Tor)
        if (w.out === headBaum && (await ratscheAhn(root, head, spitze))) return aus("ohne", `ohne Werk — der Stand steht auf ${spitze}, kein Kopf`, { zweig: t[0] }); // prettier-ignore
        // nie rückwärts: liegt der vorige Kopf nicht unter HEAD, wird er ZWEITER Vater — der Schub bleibt vorwärts, nie erzwungen (Koordinator 11.12.)
        const vor = /^[0-9a-f]{40}$/.test(vorR.out) && vorR.out !== head ? vorR.out : null;
        const anc = (x, y) => ratscheAhn(root, x, y);
        const [headUnterVor, vorUnterHead] = vor ? await Promise.all([anc(head, vor), anc(vor, head)]) : [false, true];
        const eltern = headUnterVor ? [vor] : vorUnterHead ? [head] : [head, vor];
        const kopfBauen = async (el) => (await ratscheGit(root, ["commit-tree", w.out, ...el.flatMap((p) => ["-p", p]), "-m", msg])).out;
        const kopf = await kopfBauen(eltern);
        if (!/^[0-9a-f]{40}$/.test(kopf)) return aus("rot", "ROT — commit-tree ohne Kopf — der Stand liegt nur im Baum");
        const was = `Kopf ${kopf.slice(0, 10)} → origin/${t[0]} (${D.length} neue Datei${D.length === 1 ? "" : "en"} mit${bleibt.length ? `; ${bleibt.length} bleiben im Baum: ${bleibt.slice(0, 3).join(", ")}` : ""})`; // prettier-ignore
        const schieben = (k) => ratscheGit(root, ["push", "-q", "origin", `${k}:refs/heads/${t[0]}`]);
        const schub = (async () => {
            let k = kopf, p = await schieben(k); // prettier-ignore
            if (!p.ok) {
                // der Zweig ging am Ursprung weiter (ein anderer Baum desselben Platzes, ein alter Spiegel): sein Kopf wird Vater, nie überschrieben
                const fe = await ratscheGit(root, ["fetch", "-q", "origin", `+refs/heads/${t[0]}:refs/remotes/origin/${t[0]}`]);
                const fern = fe.ok ? (await ratscheGit(root, ["rev-parse", "-q", "--verify", `refs/remotes/origin/${t[0]}`])).out : "";
                if (/^[0-9a-f]{40}$/.test(fern) && !eltern.includes(fern)) (k = await kopfBauen([...eltern, fern])), (p = await schieben(k));
            }
            if (p.ok) await ratscheGit(root, ["update-ref", `refs/remotes/origin/${t[0]}`, k]);
            return p.ok ? { art: "werk", kopf: k, text: was + (k !== kopf ? ` · der ferne Kopf ist zweiter Vater, Kopf ${k.slice(0, 10)}` : "") } : { art: "rot", kopf, text: `push origin ${t[0]}: ${p.err} — der Stand liegt nur im Baum` }; // prettier-ignore
        })();
        if (!warte) return RATSCHE_SCHUB.set(root, schub), aus("werk", `${was}, der Schub läuft neben dem Griff — sein Bescheid steht im nächsten Tor`, { kopf, zweig: t[0] }); // prettier-ignore
        const p = await schub;
        return aus(p.art, p.art === "rot" ? `ROT — ${p.text}` : p.text, { kopf: p.kopf, zweig: t[0] });
    } catch (e) {
        return aus("rot", `ROT — ${String((e && e.message) || e).split("\n")[0]} — der Stand liegt nur im Baum`);
    } finally {
        try { fs.unlinkSync(tmp); } catch {} // prettier-ignore
    }
}
// der Brief: holt die Zweige der Zeile vom Ursprung (EIN fetch), nimmt den jüngsten ungelandeten Kopf und legt ihn dem Nachfolger auf —
// ein sauberer Baum steht danach auf `<neu>-<zeile>` = Linie, der Stand gestaged ohne Commit; ein Baum mit eigenen Änderungen bleibt
// unberührt und bekommt den Befehl → { art: auf|gelandet|keiner|steht|rot, zweig, kopf, blaetter, zeilen }
let ratscheMutante = null;
// (platz7 A134) FRAGEN STATT HOLEN: `git fetch` kostete im geteilten Speicher (3 611 Packs, 2 810 Zweige am Ursprung) 5,3–5,8 s, auch wenn
// nichts Neues kam — die Ratsche war 6,8 s von 18,8 s des Briefs. `ls-remote` mit Muster fragt in 0,6 s; ein Zeiger, dessen Commit schon im
// Speicher liegt (jeder Baum des Geräts holt in denselben), wird `update-ref` (≈ 0,1 s), nur ein fehlender Commit holt — genau seinen Zweig.
// Quelle: Chacon & Straub 2014 §10.6 (Transfer-Protokoll: die Ref-Anzeige ist ein Rundlauf, das Pack erst nach der Verhandlung). Mutante
// „holt immer“: der Stand bis hier. (rein) aus der Anzeige („<sha>\trefs/heads/<n>“) und den eigenen Zeigern die, die sich bewegten
const ratscheBewegt = (anzeige, lokal) =>
    String(anzeige || "").split("\n").map((z) => z.trim().split(/\s+/)).filter(([s, r]) => /^[0-9a-f]{40}$/.test(s || "") && /^refs\/heads\/./.test(r || "")) // prettier-ignore
        .map(([sha, r]) => ({ sha, quelle: r, ziel: `refs/remotes/origin/${r.slice(11)}` })).filter((x) => lokal.get(x.ziel) !== x.sha); // prettier-ignore
async function ratscheHolen(baum, id, spitze) {
    const sp = spitze.replace(/^origin\//, ""), muster = `refs/remotes/origin/*-${id}`; // prettier-ignore
    if (ratscheMutante === "holt immer") return (await ratscheGit(baum, ["fetch", "-q", "origin", `+refs/heads/*-${id}:${muster}`, `+refs/heads/${sp}:refs/remotes/${spitze}`]), { holte: 2 }); // prettier-ignore
    const ls = await ratscheGit(baum, ["ls-remote", "origin", `refs/heads/*-${id}`, `refs/heads/${sp}`]);
    if (!ls.ok) return { holte: 0, rot: ls.err };
    const lokal = new Map((await ratscheGit(baum, ["for-each-ref", "--format=%(refname) %(objectname)", muster, `refs/remotes/${spitze}`])).out.split("\n").filter(Boolean).map((z) => z.split(" "))); // prettier-ignore
    const fehlt = [];
    for (const b of ratscheBewegt(ls.out, lokal)) {
        if ((await ratscheGit(baum, ["cat-file", "-e", `${b.sha}^{commit}`], { GIT_NO_LAZY_FETCH: "1" })).ok) await ratscheGit(baum, ["update-ref", b.ziel, b.sha]); // prettier-ignore
        else fehlt.push(`+${b.quelle}:${b.ziel}`);
    }
    if (fehlt.length) await ratscheGit(baum, ["fetch", "-q", "origin", ...fehlt]);
    return { holte: fehlt.length };
}
async function ratscheAuflegen(baum, id, neu, spitze = RATSCHE.spitze) {
    if (!/^[A-Za-z]\d+[a-z]?$/.test(String(id || ""))) return { art: "keiner", zeilen: [] };
    ratschePflege(baum);
    const muster = `refs/remotes/origin/*-${id}`;
    await ratscheHolen(baum, id, spitze);
    const refs = (await ratscheGit(baum, ["for-each-ref", "--sort=-committerdate", "--format=%(refname:short)%09%(objectname)%09%(committerdate:unix)", muster])).out.split("\n").filter(Boolean); // prettier-ignore
    const linie = (await ratscheGit(baum, ["rev-parse", `${spitze}^{tree}`])).out;
    // (platz7 A134) ÜBERHOLT: die jüngste Landung der Zeile auf der Linie (Betreff „… SCHLANGE <id> zu|stufe“) nach dem ältesten Zweig —
    // ein ungelandeter Kopf, der älter ist, lag dem Lauf dieser Landung im Brief vor, und er ging weiter; ihn wieder aufzulegen ist
    // Vergangenheit statt Erbe (14.12.: jeder Brief von A134 endete mit Exit 1 an platz5-A134 66f280e0fd 14:53, zwei Landungen von platz7
    // später). Ein Lauf, der nach seiner Stufe weiter Tore legt, ist jünger und bleibt Erbe. Mutante „überholt legt auf“ (der Stand bis hier)
    const aeltester = Math.min(...refs.map((r) => Number(r.split("\t")[2]) || Infinity));
    const landung = refs.length && ratscheMutante !== "überholt legt auf" ? Number((await ratscheGit(baum, ["log", "-1", "--format=%ct", "--fixed-strings", `--grep=SCHLANGE ${id} `, `--since=@${Number.isFinite(aeltester) ? aeltester : 0}`, spitze])).out) || 0 : 0; // prettier-ignore
    for (const r of refs) {
        const [zweig, kopf, um] = r.split("\t");
        const name = zweig.replace(/^origin\//, "");
        if (!RATSCHE.zweig.test(name)) continue;
        if (landung && Number(um) < landung) return { art: "gelandet", zweig: name, kopf, zeilen: [] };
        const vereint = await ratscheVereint(baum, kopf, spitze);
        if (ratscheGelandet(vereint, linie)) continue;
        const log = (await ratscheGit(baum, ["log", "-n", String(RATSCHE.koepfe), "--format=%s%x1f%b%x1e", kopf, `^${spitze}`])).out;
        const blaetter = log.split("\x1e").map((s) => s.trim()).filter((s) => /^RATSCHE /.test(s)).map((s) => { const [b, rumpf] = s.split("\x1f"); return `${b.replace(/^RATSCHE \S+ \S+ · /, "")}: ${String(rumpf || "").replace(/\s+/g, " ").trim().slice(0, RATSCHE.blattMax)}`; }); // prettier-ignore
        const kopfZ = `- RATSCHE ${name} · Kopf ${kopf.slice(0, 10)} (${blaetter.length} Tor${blaetter.length === 1 ? "" : "e"} über ${spitze})`;
        const hand = `git switch -C ${neu}-${id} ${spitze}; git read-tree -m -u HEAD ${vereint || kopf}`;
        const B = blaetter.map((b) => `  · ${b}`);
        if (!vereint) return { art: "rot", zweig: name, kopf, blaetter, zeilen: [kopfZ, `  ROT: der Kopf streitet mit ${spitze} (merge-tree: Konflikt) — von Hand: \`git switch -C ${neu}-${id} ${spitze}; git merge --squash --no-commit ${zweig}\``, ...B] }; // prettier-ignore
        const st = await ratscheGit(baum, ["status", "--porcelain", "--untracked-files=no"]);
        if (st.out) {
            const schon = (await ratscheAhn(baum, kopf, "HEAD")) || (await ratscheGit(baum, ["rev-parse", "--abbrev-ref", "HEAD"])).out === name; // prettier-ignore
            return { art: schon ? "steht" : "rot", zweig: name, kopf, blaetter, zeilen: [kopfZ, schon ? "  steht in deinem Baum (dein Ast trägt ihn)" : `  ROT: dein Baum trägt eigene Änderungen — nicht aufgelegt; von Hand: \`${hand}\``, ...B] }; // prettier-ignore
        }
        const sw = await ratscheGit(baum, ["switch", "-q", "-C", `${neu}-${id}`, spitze]);
        const rt = sw.ok ? await ratscheGit(baum, ["read-tree", "-m", "-u", "HEAD", vereint]) : sw;
        if (!rt.ok) return { art: "rot", zweig: name, kopf, blaetter, zeilen: [kopfZ, `  ROT: ${rt.err} — von Hand: \`${hand}\``, ...B] };
        return { art: "auf", zweig: name, kopf, blaetter, zeilen: [kopfZ, `  AUFGELEGT: dein Baum steht auf ${neu}-${id} = ${spitze}, der Stand des Vorgängers liegt gestaged (\`git diff --cached --stat\`) — bau weiter, nicht neu`, ...B] }; // prettier-ignore
    }
    return { art: refs.length ? "gelandet" : "keiner", zeilen: [] };
}
// der Werktisch: ein Ursprung (bare) und Klone im tmpdir — (1) Tor mit Werk · (2) Tor ohne Werk · (3) Nachfolger im fremden Baum ·
// (4) Zweig schon gelandet · (5) Nachfolger mit eigenen Änderungen bleibt unberührt
async function ratscheSelbsttest() {
    const f = [];
    const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process"); // prettier-ignore
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "anazh-ratsche-test-"));
    const g = (cwd, ...a) => cp.execFileSync("git", ["-C", cwd, ...a], { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }).trim(); // prettier-ignore
    const klon = (n) => { g(d, "clone", "-q", "-b", "welt", "ursprung.git", n); const k = path.join(d, n); g(k, "config", "user.name", "t"); g(k, "config", "user.email", "t@t"); return k; }; // prettier-ignore
    const schreib = (k, datei, text) => (fs.mkdirSync(path.dirname(path.join(k, datei)), { recursive: true }), fs.writeFileSync(path.join(k, datei), text));
    try {
        g(d, "init", "-q", "--bare", "-b", "welt", "ursprung.git");
        const s = path.join(d, "saat");
        g(d, "init", "-q", "-b", "welt", "saat");
        g(s, "config", "user.name", "t"), g(s, "config", "user.email", "t@t"), schreib(s, "scripts/x.js", "1\n"), g(s, "add", "-A"), g(s, "commit", "-qm", "saat"), g(s, "push", "-q", path.join(d, "ursprung.git"), "welt"); // prettier-ignore
        const a = klon("a");
        g(a, "switch", "-q", "-c", "platz5-A32");
        schreib(a, "scripts/x.js", "2\n"), schreib(a, "scripts/neu.js", "neu\n"), schreib(a, "ablage-msg.txt", "ablage\n"), schreib(a, "artifacts/bild.txt", "b\n"); // prettier-ignore
        const vorIdx = g(a, "diff", "--cached", "--name-only"), vorHead = g(a, "rev-parse", "HEAD"); // prettier-ignore
        // (1) Tor mit Werk: Kopf am Ursprung, neue Datei mit, Ablage und artifacts nie, HEAD und Index unberührt
        const r1 = await ratscheLegen(a, "platz5", "R", "Messung | 4 | 0");
        const amUrsprung = r1.kopf && g(path.join(d, "ursprung.git"), "ls-tree", "-r", "--name-only", "refs/heads/platz5-A32");
        if (r1.art !== "werk" || !/scripts\/neu\.js/.test(amUrsprung || "") || /ablage|artifacts/.test(amUrsprung || "") || g(a, "rev-parse", "HEAD") !== vorHead || g(a, "diff", "--cached", "--name-only") !== vorIdx) f.push(`(1) Tor mit Werk: ${r1.text} · am Ursprung ${JSON.stringify(amUrsprung)}`); // prettier-ignore
        // (2) Tor ohne Werk: ein sauberer Baum auf der Linie legt keinen Kopf
        const b = klon("b");
        g(b, "switch", "-q", "-c", "platz6-A33");
        const r2 = await ratscheLegen(b, "platz6", "E", "");
        if (r2.art !== "ohne" || g(path.join(d, "ursprung.git"), "for-each-ref", "refs/heads/platz6-A33")) f.push(`(2) Tor ohne Werk: ${r2.text}`);
        // (3) Nachfolger im fremden Baum (eigener Klon = anderes Gerät): der Stand liegt gestaged auf platz7-A32 = Linie, die Blätter reisen mit
        const c = klon("c");
        const r3 = await ratscheAuflegen(c, "A32", "platz7");
        const c3 = r3.art === "auf" ? g(c, "diff", "--cached", "--name-only") : "";
        if (r3.art !== "auf" || g(c, "rev-parse", "--abbrev-ref", "HEAD") !== "platz7-A32" || g(c, "rev-parse", "HEAD") !== g(c, "rev-parse", "origin/welt") || !/scripts\/neu\.js/.test(c3) || !/scripts\/x\.js/.test(c3) || !r3.zeilen.some((z) => /Tor R: Messung \| 4 \| 0/.test(z))) f.push(`(3) Nachfolger im fremden Baum: ${r3.art} · ${JSON.stringify(r3.zeilen)} · gestaged ${JSON.stringify(c3)}`); // prettier-ignore
        // (5) Nachfolger mit eigenen Änderungen: unberührt, ROT mit dem Befehl
        const e = klon("e");
        schreib(e, "scripts/x.js", "eigen\n");
        const r5 = await ratscheAuflegen(e, "A32", "platz8");
        if (r5.art !== "rot" || !r5.zeilen.some((z) => /git switch -C platz8-A32/.test(z)) || g(e, "hash-object", "scripts/x.js") !== require("crypto").createHash("sha1").update("blob 6\0eigen\n").digest("hex") || g(e, "rev-parse", "--abbrev-ref", "HEAD") !== "welt") f.push(`(5) Nachfolger mit eigenen Änderungen: ${r5.art} · ${JSON.stringify(r5.zeilen)}`); // prettier-ignore
        // (6) nie rückwärts + (7) der Haken: ein zweiter Baum desselben Platzes steht auf der Linie, der Kopf am Ursprung liegt nicht unter
        // seinem HEAD — er wird zweiter Vater; der echte pre-push-Haken läuft und lässt einen Stand mit Lint-Fehler auf den Platz-Zweig
        const fb = klon("f"), hk = path.join(d, "haken"), ws = (p) => p.replace(/\\/g, "/"); // prettier-ignore
        fs.mkdirSync(hk), fs.writeFileSync(path.join(hk, "pre-push"), `#!/bin/sh\necho lief > "${ws(path.join(d, "haken-lief"))}"\nexec node "${ws(path.join(__dirname, "..", "hooks", "pre-push.cjs"))}" "$@"\n`); // prettier-ignore
        g(fb, "config", "core.hooksPath", ws(hk)), g(fb, "switch", "-q", "-c", "platz5-A32"), schreib(fb, "scripts/kaputt.js", "const = ;\n"); // prettier-ignore
        const r6 = await ratscheLegen(fb, "platz5", "K", "Messung | 0 | 0");
        const o = path.join(d, "ursprung.git"), k6 = g(o, "rev-parse", "refs/heads/platz5-A32"); // prettier-ignore
        const unter = (x, y) => { try { return cp.execFileSync("git", ["-C", o, "merge-base", "--is-" + "ancestor", x, y], { windowsHide: true, stdio: "ignore", env: { ...process.env, GIT_NO_LAZY_FETCH: "1" } }), true; } catch { return false; } }; // prettier-ignore
        if (r6.art !== "werk" || k6 !== r6.kopf || !unter(r1.kopf, k6) || !/scripts\/kaputt\.js/.test(g(o, "ls-tree", "-r", "--name-only", k6))) f.push(`(6) nie rückwärts: ${r6.text} · der alte Kopf ${unter(r1.kopf, k6) ? "liegt" : "liegt NICHT"} unter dem neuen`); // prettier-ignore
        if (!fs.existsSync(path.join(d, "haken-lief"))) f.push("(7) der Haken im Schub lief nicht — der Fall beweist nichts");
        // (8) ein alter Spiegel: Baum a kennt den Kopf von (6) nicht, sein Schub wird abgewiesen → holen, der ferne Kopf wird Vater, vorwärts
        schreib(a, "scripts/a2.js", "a2\n");
        const r8 = await ratscheLegen(a, "platz5", "R", "");
        const k8 = g(o, "rev-parse", "refs/heads/platz5-A32");
        if (r8.art !== "werk" || !/zweiter Vater/.test(r8.text) || !unter(k6, k8) || !unter(r1.kopf, k8)) f.push(`(8) alter Spiegel: ${r8.text}`);
        // (4) Zweig schon gelandet: der Stand steht (umgeschrieben, anderer Betreff) auf der Linie — der Brief legt nichts auf, das Tor legt keinen Kopf
        g(a, "add", "-A", "scripts"), g(a, "commit", "-qm", "gelandet unter anderem Betreff"), g(a, "push", "-q", "origin", "HEAD:welt"), g(a, "fetch", "-q", "origin"); // prettier-ignore
        const h = klon("h");
        const r4 = await ratscheAuflegen(h, "A32", "platz9");
        const r4b = await ratscheLegen(a, "platz5", "A", "");
        if (r4.art !== "gelandet" || g(h, "status", "--porcelain", "--untracked-files=no") || r4b.art !== "ohne") f.push(`(4) Zweig schon gelandet: Brief ${r4.art} · Tor ${r4b.text}`); // prettier-ignore
        // (11) überholt: platz3-A40 legte ein Tor und landete nie, danach landete ein Lauf der Zeile direkt auf der Linie („SCHLANGE A40
        // stufe“, ohne eigenen Zweig) — der Brief legt nichts auf; die Mutante „überholt legt auf“ legt den alten Stand wieder auf
        const i11 = klon("i11");
        g(i11, "switch", "-q", "-c", "platz3-A40"), schreib(i11, "scripts/alt.js", "alt\n");
        await ratscheLegen(i11, "platz3", "R", "");
        const j11 = klon("j11");
        schreib(j11, "scripts/neu4.js", "neu4\n"), g(j11, "add", "-A"); // prettier-ignore
        cp.execFileSync("git", ["-C", j11, "commit", "-qm", "werkbank neu4 · Wert 2 -> 1 · SCHLANGE A40 stufe"], { windowsHide: true, stdio: "ignore", env: { ...process.env, GIT_COMMITTER_DATE: "2099-01-01T00:00:00" } }); // prettier-ignore
        g(j11, "push", "-q", "origin", "HEAD:welt");
        const r11 = await ratscheAuflegen(klon("k11"), "A40", "platz9");
        ratscheMutante = "überholt legt auf";
        const r11m = await ratscheAuflegen(klon("l11"), "A40", "platz9").finally(() => (ratscheMutante = null));
        if (r11.art !== "gelandet" || r11m.art !== "auf") f.push(`(11) überholt: Brief ${r11.art} (Soll gelandet) · Mutante ${r11m.art} (Soll auf)`);
        // (9) die Pflege rein: 65 Packs jünger als der Index → fällig · 64 → still · ohne Index → fällig · Riegel → still
        if (!ratscheFaellig(Array(65).fill(2), 1, false) || ratscheFaellig(Array(64).fill(2), 1, false) || !ratscheFaellig([1, 2], 0, false, 1) || ratscheFaellig(Array(99).fill(2), 1, true)) f.push("(9) ratscheFaellig: Schwelle, fehlender Index oder Riegel falsch"); // prettier-ignore
        // (10) die Pflege echt: der Ursprung ohne Index mit Schwelle 0 → `multi-pack-index write` schreibt ihn neben dem Griff
        const oPack = path.join(o, "objects", "pack");
        g(o, "repack", "-q"), g(o, "repack", "-q"); // prettier-ignore
        const p10 = ratscheFaellig(fs.readdirSync(oPack).filter((n) => n.endsWith(".idx")).map(() => 1), 0, false, 0);
        if (p10) g(o, "multi-pack-index", "write", "--no-progress");
        if (!p10 || !fs.existsSync(path.join(oPack, "multi-pack-index")) || ratscheFaellig([1], fs.statSync(path.join(oPack, "multi-pack-index")).mtimeMs, false, 0)) f.push("(10) die Pflege schrieb keinen Index oder hält ihn danach für veraltet"); // prettier-ignore
        // (12) fragen statt holen: von drei angezeigten Zeigern bewegte sich einer, ein fremder Ref-Name zählt nie
        const sA = "a".repeat(40), sB = "b".repeat(40); // prettier-ignore
        const bw = ratscheBewegt(`${sA}\trefs/heads/platz1-A40\n${sB}\trefs/heads/welt\n${sA}\trefs/tags/x\nkaputt`, new Map([["refs/remotes/origin/platz1-A40", sA], ["refs/remotes/origin/welt", sA]])); // prettier-ignore
        if (bw.length !== 1 || bw[0].ziel !== "refs/remotes/origin/welt" || bw[0].sha !== sB) f.push(`(12) ratscheBewegt: ${JSON.stringify(bw)} (Soll: nur welt → ${sB.slice(0, 4)})`);
        if (ratscheGelandet("a", "b") || ratscheGelandet(null, null) || ratscheNeue("ablage.txt\0scripts/n.js\0artifacts/b.jpg\0vendor/v.js").join() !== "scripts/n.js") f.push("(rein) ratscheGelandet / ratscheNeue: zwei Bäume gelten als einer oder die Ablage reist mit"); // prettier-ignore
    } catch (x) {
        f.push(`Werktisch der Ratsche: ${String((x && x.message) || x).split("\n")[0]}`);
    } finally {
        try { fs.rmSync(d, { recursive: true, force: true }); } catch {} // prettier-ignore
    }
    return f;
}

module.exports = { betreffTafel, journalInK, kopfOhneWelt, briefAmKopf, ZU_FORM,zuFormDer,zuSatz, stufeBuchtNicht, messerGriff, epocheUmrissMerkmale, epocheProben, epocheBlind, epocheBlindHaelt, epocheBlindMessen, epocheBlindSelbsttest, EPOCHE_FENSTER, messerLuecken, messerHaelt, MESSER_FORM, karteFuellen, KARTE_AUTO, kFuellen, messerVon, RATSCHE,ratscheFaellig, ratschePflege, ratscheNeue, ratscheGelandet, ratscheLegen, ratscheAuflegen, heimStumm, spiegelSchritt, spiegelLies, spiegelStand, ratscheSelbsttest, karteBilder, bildGeschuldet, briefSicht, briefAnWelt, briefOhneWelt, ohneWeltHinweis, KARTE, erdbauDesPlatzes,sollPosten, postenK, postenAus,sollOhneK, kAusUrteil, kStuecke, urteilRundlauf, pruefstandAus, landeLaeuft, LANDE_LAEUFT_MS, ORT,sprossenAmOrt, sprosseDerZeile, sprosseText, kOhneSprosse, OHNE_SPROSSE, kOffen, platzhalterZahl, nutzwertZeile, rumpfMitNutzwert, rumpfVier, rumpfMitVier, RUMPF_VIER, NUTZWERT_BASIS, BASIS_G, paarGewichte, erfuellung, kurveAus, kVorlage, nutzwertRechnen, NUTZWERT_BEISPIEL, vererbtVon, REFLEXION, tuerGedaechtnis, gedaechtnisNimm, GEDAECHTNIS_FELDER, briefVon, BAUEN, BLATT_FORM, sprungSelbsttest, SPRUNG_MUTANTEN, GERAET, praesentWort, vorversuchHaelt, mappeFuerLeser, pfadReist, geraetKachel, standUmschlag, standUmschlagHaelt, standUmschlagSelbsttest, geraetAusStand, geraetWort, geraetMass, kachelImBaum, geraetWeckSelbsttest, SCHRITT, BLATT, BLATT_NAME, FUENF, PROZESS, KACHEL, kachelStufe, kachelWort, blattNorm, blattText, stempelAus, STEMPEL_FORM, fuenfLesen, sollErfuellt, richtungZeile, richtungK, streuHinweis, RUECKFAHRT, kZellenRund, landeUrteil, schlussZeile, urteilHaelt, UNVERAENDERLICH_FORM, kZeileGrund, kUngezaehlt, forderungUngezaehlt, postenUngezaehlt, ungezaehltText, urteilDerTuer, standAusBrief, sollGleich, laufLuecken, torDerLuecke, torLuecken, TOR_LUECKE, pfadAus, pfadVerworfen, URTEIL, URTEIL_ZEILE, RENTE, abschlussWort, rumpfMit, kRundeSetzen, zeichenHeil, schrittFort, schrittAltern, schrittBaum, schrittAn, schrittAbholen, schrittBild, schritteTafel, schrittSelbsttest, prozessWunden, nervSetzen, bildDesAkts, bildInKachel, tuerAkt, tuerSumme, blaetterDesLaufs, laufStand, laufErbt, rotText }; // prettier-ignore
