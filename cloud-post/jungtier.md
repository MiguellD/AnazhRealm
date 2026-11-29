# Stand-Blatt der Bahn jungtier (leben.tiere.lebenszyklus#2) — ZWISCHENSTAND

## 29.11. 09:18 — Start, Täter am Namen (main ff45017c)

- Auftrag: Start-Brief 09:12 + Nachbar 09:14 (tier-herde-3: `_bestandHaelt` und die Zeile `bleibt` in stamm/kreatur-leben.js NICHT anfassen).
- Täter 1 (Gründung): `leben-core.js:564` `gruenderTier` — jedes Tier des Anfangs ist erwachsen, „das Alter gleichverteilt zwischen
  Reife und Lebensdauer“ (`t.alterS = t.reif + rng() * (t.tod - t.reif)`). Der Hirsch (Gau-Rolle beute) lebt im Gau-Faden; der
  Gau beginnt mit `anfang` → 0 Tiere jünger als die Reife (461 s am 93-kg-Hirsch). Station am Gerät: Jungtier 0 · Alttier 12.
- Täter 2 (Geburt): `leben-core.js:1008` — die Geburt der Beute fällt in jedem Takt gleich (Rate je Jahr ÷ TJ), keine Setzzeit.
- Täter 3 (Leib): `stamm/kreatur-erbe.js:77` `_bestandBs` — der Leib wächst nur isometrisch (bs = (m/M̄)^⅓); Kopf und Lauf lesen das Alter nicht.
- Nächster Schritt: die Gründung aus der stehenden Alters-Verteilung der Lebenstafel (Überleben Kitz 0,59 · ab Jahr 0,76 — schon im
  Gesetz ZEIT_JAGD), die Geburt in die Setzzeit, der Leib allometrisch an der EINEN Wachstums-Kurve.

## 29.11. 09:35 UTC — die Täter-Zahl headless (Null-Renderer, Mess-Wiese −280,4/−1045,6, Sommer, 87 s Spiel-Zeit, main ff45017c)

- Gau-Hirsch (Faden): Jungtier 2 · dazwischen 0 · Alttier 23 (8 %) — die 2 sind Geburten der Laufzeit (Alter 30 s, 70 s), der Anfang trägt 0.
- Region (das liest die Station, `_bestandNah` → `F[k].tiere`): Bär 0 · 1 · 3, Fuchs 0 · 0 · 4 → **0 von 8 Jungtiere**.
  Täter 4: `stamm/kreatur-leben.js:2057` — die Gründer-Gruppe der Region steht mit `alterS = reif`, nie jünger.
- Leiber: Jungtier 1 · Alttier 18. Die Stationäre Rechnung der Lebenstafel (Kitz 0,59 · ab Jahr 0,76, Tod mit 8,6 a) trägt
  unter 0,86 a (Jungtier-Klasse) 26 % — der Anfang ist der Täter, die Setzzeit die Tiefe.
- main hereingeholt: db711ae0 (V18.546.470).

## 29.11. 09:44 UTC — der Schnitt steht im Arbeitsbaum (headless gemessen, 60 s Spiel-Zeit, Mess-Wiese)

- leben-core: `alterImBestand` (Gründung aus Setzzeit + Lebenstafel), `setzAnteil`/`setzTag` (Geburt in der Setzzeit), Gau-Beute und
  Wolf-Wurf-Tag lesen sie; tetrapoda `herde.setzzeit` je Gattung (Rotwild 20.5.–30.6. Clutton-Brock et al. 1982 …);
  Region-Gründer und Region-Geburt im Stamm lesen dasselbe Gesetz.
- tetrapoda `WUCHS_GESETZ` (Läufe m^0,26, Hirnschädel m^0,20 gegen die Isometrie m^⅓), Dial `reife` im Guss, drei Stufen je Gattung
  (`_wuchsStufe`), gegossen im Werk, die Gruppe wartet auf ihren Guss (`_wuchsBereit`).
- Zahl: Region Jungtier 0 → 2 von 9 · Gau-Hirsch 2 → 10 von 26 · Proportion klein/groß (Station) 0 % → 6,9 %.
- Offen: Linse (Familie diag-kreatur-leben), Station am eigenen Kopf, Goldens des Gaus.

## 29.11. 09:53 UTC — die Linse steht (Familie diag-kreatur-leben, Probe `jungtier`)

- Probe `jungtier` in `scripts/diag-kreatur-leben.cjs`, 21 s mit Selbsttest: Täter 4 von 4 rot beim Namen (Region-Gründer an der
  Reife · Geburt ohne Setzzeit in Stamm und Faden · Gau-Gründer erwachsen · Guss isometrisch).
- Grund: Region Jungtier 5 von 25 (20 %, Phase 0,28 = Mitte Juni, 4 Saaten) · Gründer und Kinder 1,0 im Fenster · Gau 10 von 38
  am Anfang, 9 von 40 nach zwei Jahren · Hüft-Höhe der Gestalt Kitz ÷ Alt 1,188 · Höhe ÷ Länge 10,1 %.
- Fund der Linse am eigenen Schnitt: der Wurf-Tag des abwandernden Rudels zog `rng()` außerhalb seines Stroms (ReferenceError im Faden,
  sobald ein Wolf abwandert) — jetzt eigener Strom Art 3 je Herkunft-Rudel.
- Offen: die Gau-Linsen (gau · erbe · muster), Station am eigenen Kopf, Goldens des Gaus, die Statik.

## 29.11. 11:20 UTC — main 0cff336f hereingeholt, Statik grün, Fund der Kaskade

- Lauf-4/B4 und Daten v7 wissentlich gemünzt (die Geburt liest die Dichte am Tief des Jahrs: Beute 17 000 → 20 400).
- Fund der Linse kreatur-takt Teil 2 (kaskade, Täter `bestand-deckel` nicht mehr beim Namen): die Setzzeit der Region rechnete
  `1 − (1 − p)^n` — „höchstens ein Wurf je Takt“, bei großem p fiel die Zahl je Jahr (Deckel: 26 → 3,7 Würfe). Jetzt n Takte × p.
- Für den Koordinator (Bildpaar): Mess-Wiese −280,4/−1045,6, Blick Third auf die Rotwild-Herde aus ≈ 15 m, Mittag, Jahr-Phase
  0,28–0,40 (Mitte Juni bis Juli — vor Mitte Mai trägt die Herde nach Gesetz noch kein Kitz).

## 29.11. 13:40 UTC — Vorprüf-Kopf gebaut (auf main 0cff336f)

- Linse kreatur-takt mit Selbsttest, alle fünf Teile am Kopf: 959 · 953 · 1 058 · 928 · 692 s; rot nur `begegnung` (das benannte
  Rennen 0,287 gegen 0,3, 13:46). Gefunden und geschnitten: die Bühne `zerfall` nimmt je Ursache ein Tier in eigener Zelle; die
  Stufen des Wuchses stehen fest im Memo (Bühne lebensraum 17 → 283 → 28 s); die Kaskade urteilt den Bestand aus dem Nichts an der
  Rausch-Grenze 4 (Fuchs-Ensemble main 19,4 → 24,1, Kopf 20,5 → 24,9).
- Station (headless, derselbe Leser): Region 1 von 10 = 10,0 % an der Wiese — die Herde (Rotwild im Gau) liest sie nicht: 10 von 26
  Kälber. Kandidat mit Begründung unter `cloud-post/jungtier-station/` (zusammen 11 von 36 = 30,6 %).

## 29.11. 16:20 UTC — Wartezimmer: Abgabe da95915d im Bündel heil-4

- GPU-Probe da95915d GRÜN (gtx1050-desktop, 785 s). Berichtigung des Koordinators 17:11 gelesen: `begegnung` (dMin [2, 1.447,
  1.447, 1.743]) ist kein Rennen, sondern am main 0cff336f je Quelltext-Stand fest geerbt — die Zeile 13:40 unten nennt es noch
  Rennen. Mein Kopf (Teil 3): dasselbe Glied, dMin [2, 1.447, 1.447, 1.734] — die letzte Stelle liest 1.734 gegen 1.743 der
  Berichtigung; der Zeuge kind #16036 und die Täter-Sichten wie am main. Kein nächster Kopf dieser Sprosse bereit.

## 29.11. 17:58 UTC — Kopf 2: beide Rote an der Wurzel (auf main da8e1e70)

- V1-Pfad: der Wurf, der scheitert, ist `stamm/kreatur-leben.js` `spawnCreatureAt` an der Kappe (`return nein("obergrenze")`).
  Bei 20 von 20 Leibern und Leibern des Bestands im Blick (Kälber, Würfe, Waisen) weichen nur 4, der fünfte Akt fällt. Das
  Programm meldet `obergrenze 1`. Schnitt: ein Akt (`opts.akt`, `_dslWesenSetzen`) fällt nie, solange Leiber des Bestands die
  Kappe tragen; die Zeichnung gibt sie zurück, sobald der Blick einen gehen lässt. Unter CPU-Drossel 4 (Takt der CI): 4 → 5 von 5.
  Linse E0 in werk-im-wasser: der Akt an der vollen Kappe mit 4 Trägern, altes Gesetz 0 von 3 (rot beim Namen), neu 3 von 3.
- Stand-Takt: die Fraß-Schicht des Gaus begann leer und tiefte sich in jeder neuen Welt über Minuten. E3 (`_gauAntwort`) sprang
  die Stufe, die Nah-Streu würfelte neu. Schnitt: `gauAnfang` (leben-core) beginnt im Stand des Gründer-Fraßes. FIXPUNKT
  nahStreu 3 227 Einheiten / 21 Wirkungen → 0; gate:stand-takt grün. Golden B4 neu gemünzt (Wolf 20 … 89 · Beute 10 338 … 16 987).
- G2 (Haupt-Faden ≤ 1 ms) ist auch am main rot im Container (0,96 / 2,1 ms): Zeit des Containers, kein Schnitt.
- Band von Grok zu lebenszyklus#2 gelesen (im Zweig koordination).
- Fund am neuen Kopf (Kreatur-Linse, kaskade): das Hungeropfer gegen die Erwartung −0,080 (Soll ±5 %), am main −0,020, an Kopf 1
  −0,048. Der Zug ist exakt (derselbe Leser, der Strom unabhängig); die Probe zählte die Züge der zwei Szenarien mit denselben
  Tieren doppelt, und das feste Band stand seit den Kälbern bei 2σ (σ 2,6 %). Jetzt je Zug einmal und |z| ≤ 3 wie beim Riss:
  830 Züge, z −2,02 · +2,02; neuer Täter `hunger-leichtest` rot beim Namen (10 von 10).

Karte 2 gebucht 167 von 1 718 · Status ZWISCHENSTAND.
