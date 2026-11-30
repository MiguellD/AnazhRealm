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
  Offen beim Namen: der Text von geruch S3 ist veraltet. Die Fahne trägt jetzt einen Turbulenz-Kegel und eine Laufzeit-Spur (koerper-seele.js:1662 `_scentSpur`), also ist S3 ein Kandidat für einen echten Leser.
- sinne.hoeren#1 → **nicht gebaut**: der Echo-Sinn. Das Echo der Welt ist nur der Hall des Lofi-Busses (stamm/klang.js:1427 `klang:RAUM.echo`). Die Klasse in der Leiter: S1–S5.
- sinne.signale#2 → **nicht gebaut**: Bienentanz und Reviermarke. Die Klasse in der Leiter: S2 S4 (klang.js:537 `_tierRuf`) und S6. S5 bleibt, weil sein Haken nicht nachgelesen ist.

## Familie erleben.sinn (3) — 3b41d5e5a766a53df81dd7601207ec644b8106a7 (Wand gleich der Basis)

- sinn.entdeckung#3 → **nicht gebaut**: Funde mit Ursache. Es gibt keinen Ereignis-Graph (stamm/feld-leben.js:1835 `worldFieldAt`).
- sinn.tod#3 → **nicht gebaut**: das Erzählen und der Ruf des Täters. Der Zeuge hört die Tat, und sein Ort erinnert sie (siedlung-bewohner.js:2955 `_bewohnerZeuge` → settlementCells.akten).
  Keiner erzählt sie weiter. Der alte Satz „kein Gedächtnis“ war veraltet und fällt auch in sinn.legenden.
- sinn.ziele#2 → **nicht gebaut**: die Not im Blick. Der Bewohner spricht nur von seinem Akt (`_bewohnerLauf` „rede“ :438 → fachwerk-core.js:5644 `sprachSatz`). Der alte Satz „kein Bewohner spricht“ war veraltet.

Die Proben (Selbsttest je Sprosse, alle Leitern der drei Familien): 1 204, davon 42 nicht gebaut, ROT 0.

## Die Familien klang · bild · schoepfen (6) — offen, in dieser Reihenfolge

- klang.ereignis#3 → nicht gebaut (klang-core TREFFER_PAAR, SCHRITT, FAHRT.abrollen: kein Kratzen, kein Gleiten)
- klang.musik#2 → nicht gebaut (klang-core.js:95 PRESETS, :74 INSTRUMENTS: keine Quelle im Raum)
- bild.flaeche#3 → Leser offen, Haken neu (stamm/bild-himmel.js `_raumBlendeTakt`)
- bild.himmel#1 → Leser offen, Haken neu (scripts/lib/licht-linsen.cjs `tagKurve`)
- schoepfen.gesetz#1 → Leser offen, Haken neu (stamm/netz-p2p.js:1889, Empfang der DSL)

## Kopf 14 (arten#2 · Soll-Tafel Probe-Rot 15 → 0)

- Basis main 92425427. Hinweis: main steht seit heute auf c14ec95b (V18.546.480, mp-folge 2 gelandet), Kopf 14 bleibt aber auf 92425427 wie angesagt.
- `check:statik` EXIT 0 in 633 s · lint EXIT 0 in 9 s · fachwerk-contract EXIT 0 in 128 s · daten-contract EXIT 0 in 1 s · sprache EXIT 0 in 21 s.
- `gate:asset-contract` war ROT: „Selbsttest der Budget-Wand feuert nicht — jede Gitter-Zeile gemessen ❌ climber[0..1], succulent[0..1], moss[0..1]“.
  Die drei Arten zieht die Welt nur aus der Saat, darum fehlte der Wand ein gebauter Fall. Der Schnitt: `artVon` der Wand liest „saat:<n>“ wie foundry-core
  `__artVon` (phyto-core `artAusSaat`). Jede Art mit Budget-Zeile ohne Rezept im Buch baut die Wand an der ersten Saat des Bands, die sie zieht.
  Das läuft über denselben `miss` und dieselben Gestalten- und Welt-Wände. Der Neulauf läuft.

Karte 2 gebucht 173 von 1 718 — ZWISCHENSTAND.
