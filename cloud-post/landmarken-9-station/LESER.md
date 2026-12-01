# landmarken-9 — Welle LESER (Auftrag 30.11. 12:46/12:47) — Zwischenstand

Basis pm fa140960 (≥ 80a30215). Wand `punkte.cjs liste` an der Basis: „1976 Stationen · 420 Kriterien · fehlt 15 · Fehler 0“.

**Neu im Rahmen (k2-same):** `nichtGebautUrteil`. Wie `geraeteUrteil` ist es eine eigene Funktion, und der Abdruck ändert sich nur an Leitern mit `nichtGebaut`.
Eine Sprosse mit Spec `nichtGebaut` urteilt die Antwort `L.leser(nr, "nicht gebaut: …")` als „S<n> · ROT nicht gebaut: … (Datei:Zeile Funktion)“.
Die Front-Tafel ordnet das als „nicht gebaut“ und nicht mehr als „Leser fehlt“. An der Software-GPU bleibt es R2.
Jede andere Sprosse urteilt weiter durch die EINE `sprosseUrteil`. Die Selbsttests decken den Befund und die Software-GPU ab.

## Familie erleben.spieler (4) — `pm-station-landmarken-2` = b9db393ca7378b6a5542f00e6a951f4fec3e89f9 (Wand: 1976 · 420 · fehlt 15 · Fehler 0)

- spieler.rolle#2 → **nicht gebaut** (S2 S3 S5 S6): die Übernahme. Ein Bewohner trägt seinen Beruf (stamm/siedlung-bewohner.js:773 `_bewohnerListe`, der Beruf :1309), der Spieler wechselt nur die Seele (stamm/koerper-fahrt.js:2840 `applyPlayerSoul`).
- spieler.forscher#1 → **nicht gebaut**: die Krater des Mondes (stamm/dirigent-ankunft.js:343 in `init`, die Kugel mit Karte; das Fernrohr ist stamm/koerper-fahrt.js:2342 `setZoomActive`).
- spieler.wegfindung#1 → **Umfang nicht erzeugbar**, mit der gezählten Zahl: „gemessen n von 51 Adressen“. Der Wurf der Landmarke ist keine Funktion der Saat (stamm/vegetation-baum.js:1482 `_vegetationSampleSpawn`).
- spieler.hand#1 → **Leser offen, die Haken neu am main 92425427**. Die Latenz-Linse ist scripts/werkbank.cjs:2306 `/latenz` → scripts/lib/haenger-linse.cjs:1176 `latenzAn`, die Wirkung am Stoff liegt in stamm/kampf.js:2242 `tryMouseBreak` und :2598 `tryMousePlace`. Die Welt trägt die Wirkung, der Leser ist ein Stations-Kandidat.

## Familie erleben.sinne (4) — c93392fd06d03cb7fdcebd1f6064c76038abf047 auf demselben Zweig (Wand gleich der Basis)

- sinne.feld#1 → **nicht gebaut**: das Dipolfeld (planet-core.js:324 `planetPlan`). Die Klasse in der Leiter: S1 S2 S3 S5. S4 ist eine Auge-Sprosse und bleibt Leser.
- sinne.geruch#2 → **nicht gebaut**: die Nase des Spielers. `_scentAt` (stamm/koerper-seele.js:1628) lesen nur die Tiere: die Jagd (stamm/kreatur-verhalten.js:192), das Aas (:276) und die Beute (stamm/kreatur-furcht.js:44).
  ~~Offen: S3 ist ein Kandidat für einen echten Leser.~~ **Berichtigt (pm-station-landmarken-4 a8c09f1bff6c292fa8d7013001174540950ba023):** nach dem Lesen der Quelle ist die Fahne ein MITTLERES Feld.
  Sie ist Turbulenz-Kegel × e^(−d/ℓ·σ/v) mit der Laufzeit der Front (`_scentSpur` :1683), ohne Filamente und ohne Böe. Die Intermittenz ist also 1 in der Fahne und 0 außerhalb.
  Darum gilt S3 **nicht gebaut** (der alte Satz „ohne Spur-Gedächtnis, :1614“ war veraltet). Ebenso S4: die Spur trägt 128 s statt 1 h (:1944), die Quellen sind nur Leib und Fleisch.
  Proben erleben 2 197, davon 60 nicht gebaut, ROT 0. Wand gleich der Basis. Mit S5 sind es 30 Sprossen, die „nicht gebaut“ tragen.
- sinne.hoeren#1 → **nicht gebaut**: der Echo-Sinn. Das Echo der Welt ist nur der Hall des Lofi-Busses (stamm/klang.js:1427 `klang:RAUM.echo`). Die Klasse in der Leiter: S1–S5.
- sinne.signale#2 → **nicht gebaut**: Bienentanz und Reviermarke. Die Klasse in der Leiter: S2 S4 (klang.js:537 `_tierRuf`) und S6. S5 bleibt, weil sein Haken nicht nachgelesen ist.

## Familie erleben.sinn (3) — 3b41d5e5a766a53df81dd7601207ec644b8106a7 (Wand gleich der Basis)

- sinn.entdeckung#3 → **nicht gebaut**: Funde mit Ursache. Es gibt keinen Ereignis-Graph (stamm/feld-leben.js:1835 `worldFieldAt`).
- sinn.tod#3 → **nicht gebaut**: das Erzählen und der Ruf des Täters. Der Zeuge hört die Tat, und sein Ort erinnert sie (siedlung-bewohner.js:2955 `_bewohnerZeuge` → settlementCells.akten).
  Keiner erzählt sie weiter. Der alte Satz „kein Gedächtnis“ war veraltet und fällt auch in sinn.legenden.
- sinn.ziele#2 → **nicht gebaut**: die Not im Blick. Der Bewohner spricht nur von seinem Akt (`_bewohnerLauf` „rede“ :438 → fachwerk-core.js:5644 `sprachSatz`). Der alte Satz „kein Bewohner spricht“ war veraltet.

Die Proben (Selbsttest je Sprosse, alle Leitern der drei Familien): 1 204, davon 42 nicht gebaut, ROT 0.

## Familie erleben.klang (2) — 6b93d6eac0aded564c19f321abbf8b33ade3f8dd (Wand gleich der Basis)

- klang.ereignis#3 → **nicht gebaut**: die Kontaktarten außer dem Stoß (klang-core.js:2271 TREFFER_PAAR · :2346 SCHRITT · :2478 FAHRT.abrollen).
  Die Klasse in der Leiter: S3, S4 (keine Eigenfrequenz, :2114 SUBSTANZ) und S6 (keine Geologie). Der alte Satz von S6, „das weiteste Ohr hört 160 m“, war veraltet: der Donner trägt 16 km (:1976).
  Offen beim Namen: ereignis S5 wirft am main den eigenen Wächter „Leser erschienen (DONNER)“. Der Donner klingt (klang-core.js:1974 DONNER, stamm/klang.js:963 `_donnerTakt`), sein Leser (Spektrum und Dauer ±25 %) ist ein Stations-Kandidat.
- klang.musik#2 → **nicht gebaut**: kein Instrument im Raum (klang-core.js:95 PRESETS · :74 INSTRUMENTS). Die Klasse in der Leiter: S2 S4 S6.

- **Nachtrag klang.ereignis S5 — `pm-station-landmarken-4` = 148e7e7a57bef5b5a5b4387c7387a853c8235bd1 (auf 6175830d):** die Wache warf „Leser erschienen (DONNER)“. Jetzt urteilt S5 **nicht gebaut: die Brandung aus der Wellenhöhe**.
  Das Ufer schlägt aus dem Wind (klang-core.js:913 `ufer`: wellenDb × windFeld), und die Sprosse verlangt beide Teile. Der Donner steht gemessen im Text (`donnerPuffer` :2046 in 1 km: f0 122 Hz, 12,7 s, 14 820 Strahler, 26 ms).
  Die Wache sieht weiter Brandung, Lawine und Hagel. Proben erleben 2 193, davon 56 nicht gebaut, ROT 0. Wand gleich der Basis.
  Offen beim Namen (Spiel, kein Kopf in der Mess-Welle): `donnerPuffer` fällt ohne `temperatur` auf `UMWELT.luft.T` (klang-core.js:2047). UMWELT trägt kein `luft`, die Bezugs-Luft ist `SCHALLWEG.luft` (:997).
  Der Ruf wirft also, sobald die Temperatur fehlt. Der Wirt reicht sie heute immer (stamm/klang.js:1003 `_temperaturAt`).

## Familie erleben.bild (2) — 01bd38df (Wand gleich der Basis)

- bild.himmel#1 → **Leser offen**. Die Welt trägt den Wert in physikalischem Maß: `himmelTexel` (GPU-Tafel rtSV, welt-licht.js:751) × E0 × EINHEIT_LX 16 090 cd/m² je Einheit (welt-licht.js:77).
  Es fehlen ein Rück-Leser an Zenit und Sonnen-Abstand und ein Band des Klarhimmels (CIE S 011) in spec/farbe. Ohne GPU in dieser Wolke ist nichts gemessen.
- bild.flaeche#3 → **Leser offen**. `_raumBlendeTakt` steht jetzt bei stamm/bild-himmel.js:2398. E innen ÷ E außen misst ein Leser im Maß EINHEIT_LX.

## Familie erleben.schoepfen (1) — `pm-station-landmarken-2` = 6175830d406b9e73a2c5747ec97275224648101d (Kopf aller sechs Familien)

- schoepfen.gesetz#1 → **Leser offen**. Der Empfang des Akts steht bei stamm/netz-p2p.js:1888 `_p2pMsgDsl`, der alte Haken :1895 ist gefallen.
  Die Station fährt EINE Seite. Den Mitspieler B stellt das Paar von scripts/diag-mp-sync.cjs.

**Summe der Welle:** 16 von 16 Fronten haben ein Urteil.

| Ergebnis | Fronten |
| --- | --- |
| nicht gebaut | 11 |
| Umfang nicht erzeugbar | 1 (wegfindung) |
| Leser offen mit Quelle | 4 (hand, himmel, flaeche, gesetz) |

- Mit den Fronten fielen in ihren Leitern 16 weitere Sprossen derselben Klasse (27 Sprossen tragen „nicht gebaut“). Fünf veraltete Sätze sind genannt oder fallen mit.
- Proben: 2 191, davon 54 nicht gebaut, ROT 0.
- Wand liste nach jeder Familie: 1976 · 420 · fehlt 15 · Fehler 0, gleich der Basis.

## Kopf 14 (arten#2 · Soll-Tafel Probe-Rot 15 → 0)

- Basis main 92425427. Hinweis: main steht seit heute auf c14ec95b (V18.546.480, mp-folge 2 gelandet), Kopf 14 bleibt aber auf 92425427 wie angesagt.
- `check:statik` EXIT 0 in 633 s · lint EXIT 0 in 9 s · fachwerk-contract EXIT 0 in 128 s · daten-contract EXIT 0 in 1 s · sprache EXIT 0 in 21 s.
- `gate:asset-contract` war ROT: „Selbsttest der Budget-Wand feuert nicht — jede Gitter-Zeile gemessen ❌ climber[0..1], succulent[0..1], moss[0..1]“.
  Die drei Arten zieht die Welt nur aus der Saat, darum fehlte der Wand ein gebauter Fall. Der Schnitt: `artVon` der Wand liest „saat:<n>“ wie foundry-core
  `__artVon` (phyto-core `artAusSaat`). Jede Art mit Budget-Zeile ohne Rezept im Buch baut die Wand an der ersten Saat des Bands, die sie zieht.
  Das läuft über denselben `miss` und dieselben Gestalten- und Welt-Wände.
  Der Neulauf ergab: jede Zeile ist gemessen. Rot blieb „jede Zeile halbiert wird rot ❌ succulent[0..1].tris, moss[0].tris“, weil die Wand nur die ERSTE Art maß (saat:8: 1 364 gegen die Zeile 13 800).
  Die Zeilen stehen auf dem Maximum über die Saaten 0–399 (≈ 100 Arten je Form) × Samen 7/12345. Ein Messen über das Band der Linse (100 Saaten) ergab nur 3 440 gegen die Zeile 13 800.
  Der Schnitt: das Band der Zeilen ist eine Zahl, arten-linse `BAND.kostenSaaten` 400, und die Wand misst genau dieses Band (6 s Bau).
  Nachher 115 / 119 / 111 Fälle je Zeile (climber 7 076/7 200 · succulent 13 662/13 800 · moss 1 924/2 000), Selbsttest ✅. `gate:asset-contract` EXIT 0 in 324 s.
  Danach fachwerk-contract EXIT 0 in 137 s · daten-contract EXIT 0 in 1 s · lint 0 · format:check 0.
  Wachstum --grund: Prüf +12621 / Spiel +15024 Atome · erlaubt 39024 (gate:betriebsgesetz GRÜN). check:statik EXIT 0 in 630 s am selben Stand.
- **Kopf 14 = `landmarken-9-14` f4ccad812c1bc2cbd17677a62e89e7417098ffd6** (EIN Commit auf 92425427, 42 Dateien +1 486/−42, `[skip ci]`), für heil-18.
  Ruf im Betreff: gate:kamera-laub · bild:wiese@0.5 · gate:pruefbuehne-licht. Offen beim Namen: die drei Bilder im Spiel (die Werkbank verliert hier beim Boot ihr WebGPU-Gerät).

## Station-Kandidat arten#2 S2 — `pm-station-landmarken-3` = 9ae51261d7294864ac6f9415a5dd6323d9b043d3 (auf pm-station-landmarken-1 e4fea236)

- **Vorher:** S2 urteilt „Umfang nicht erzeugbar: Arten aus einer Tafel“. Der Leser nennt FOREST_SPECIES und SPECIES_TREE_PARAMS, es gibt keinen Zug Saat → Art.
- **Nachher:** S2 liest den EINEN Leser scripts/lib/arten-linse.cjs (derselbe wie gate:asset-contract A). Gemessen am Kopf 14: 100 Saaten, 7 Wuchsformen, Silhouetten 98,0 %, Blindtest 95,0 %, leer 0.
- **Die Zeit je Maß:** 200 Bauten über die echte Brücke kosten in einem Faden 23,7 s. Der Baum trägt 13,0 s davon (eiche L0 825 ms, saat:55 mit H 33 m 2,0 s), der Strauch 5,5 s, die Silhouetten 1,4 s.
  Der Deckel der Arbeit ist 25 s. Der Schnitt: `artenRoh` (Kopf 14, arten-linse, `artenMessen` = `artenAuswerten(artenRoh())`, kein zweiter Bau) baut in 4 worker_threads neben der Seite. Das sind 10,8 s mit demselben Urteil.
  Die Sprossen der Seite stehen in M.teil, ehe S2 wartet. Reißt der Deckel, fehlt nur S2 und nicht arten#1.
- Ohne Kopf 14 wirft S2 laut: „der Leser der Arten warf: Cannot find module …arten-linse.cjs“.
- S2 ist eine Panel-Sprosse (R11). Sie bleibt ohne Prüfer nie GRÜN; der Kandidat liefert die Zahlen und das Bild.
- Proben der Leiter 67, ROT 0. Wand liste 1976 · 420 · fehlt 15 · Fehler 0, gleich der Basis.
- Kopf 14 trägt dafür `artenRoh`: asset-contract EXIT 0 in 313 s (Arten-Wand 98,0 % · 95,0 %, wie vorher) · lint 0 · check:statik EXIT 0 in 631 s.
- **Kopf 14 gilt jetzt als `landmarken-9-14-2` = bbca45557bcd3346955a9e9662dfcaa6062827e7** (EIN Commit auf 92425427, 42 Dateien +1 493/−42). Er ersetzt f4ccad81 auf `landmarken-9-14`; der Zweig wurde nicht überschrieben, weil nie forciert wird.
  Wachstum --grund: Prüf +12639 / Spiel +15024 Atome · erlaubt 39024 (gate:betriebsgesetz GRÜN).

Karte 2 gebucht 173 von 1 718 — ZWISCHENSTAND.
