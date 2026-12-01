# landmarken-9 — Kopf 14: leben.pflanzen.arten#2 (Auftrag 10:57) — Zwischenstand

## Die Station gelesen (pm, stationen/k2-leben.js, A_ID S2)

- Soll: `saaten` ≥ 100 · `silhouettenProzent` ≥ 95. Das Auge: der Wuchsform-Blindtest, je Saat eine Pflanze freigestellt.
- Der Leser heute: `artenUeberSaaten` zählt die Arten des Wald-Fadens über 100 WELT-Saaten (die Tafel FOREST_SPECIES).
  `silhouettenProzent` misst er nicht: es fehlt ein Leser. Der Kandidat kommt mit dem Kopf (`scripts/lib/`).

## Das Band (Díaz et al. 2022, Sci Data 9: 755, Tabelle 2: das geometrische Mittel und die Spanne je Art)

| Merkmal | Arten | Mittel | Spanne |
|---|---|---|---|
| H (m) | 24 704 | 1,62 | 0,001–90 |
| SSD (mg mm⁻³) | 11 350 | 0,47 | 0,06–1,39 |
| LA (mm²) | 12 164 | 1 336 | 0,8–2,79·10⁶ |
| LMA (g m⁻²) | 10 486 | 72,4 | 4,9–1 507 |
| N_mass (mg g⁻¹) | 8 689 | 19,2 | 2,48–68,98 |
| SM (mg) | 24 766 | 2,65 | 5,15·10⁻⁶–2,05·10⁷ |

- Die Merkmale sind log-normal verteilt. Datensätze mit |z| > 4 fielen, also umfasst die Spanne ±4 σ (log).
- Die Wuchsformen nach dem Datensatz: Holzigkeit (holzig, krautig, halbholzig), die Richtung und Weite des Wuchses und die Verzweigung
  der Hauptachse. Die Klassen: Baum, Strauch, Kletterer, Farn, Gras (graminoid), Kraut, Sukkulente.
  Die Blattart: breit, Nadel, Schuppe, photosynthetischer Stamm.

## Der Bau (in Arbeit, Worktree auf main e6ac79b7)

1. phyto-core `artAusSaat(saat)`: die Saat zieht die Merkmale auf den zwei Achsen (Größe; Blatt-Ökonomie). Die Wuchsform ist der
   Schlüssel über die Merkmale (Gefäße → Stütze → Sukkulenz → Holz × Höhe × Stammzahl → Blattform). Die Regler der Studio-Art folgen
   aus den Merkmalen. Es gibt keine Tafel je Art.
2. foundry-core: der Bau einer Saat-Art über den EINEN Weg `buildInstance`. Der Wuchs für Kletterer, Sukkulente und Moos ist neu;
   die Palme wird zum Baum der Monokotylen (ein Stamm ohne Verzweigung, eine Wedel-Rosette).
3. Die Zypresse bekommt ihre Schuppenblatt-Säule. GATTUNG_OFFEN fällt.
4. Linse und Stations-Leser `scripts/lib/`: 100 Saaten → die Anzahl je Wuchsform und der Anteil unterscheidbarer Silhouetten-Paare.
   Ein Paar gilt als unterscheidbar, wenn es weiter auseinanderliegt als 95 % der Paare zweier Individuen DERSELBEN Art.

## Zwischenstand 30.11. ~10:30 UTC (Worktree k24, main e6ac79b7)

- phyto-core: `ART_RAUM` (das Band aus Díaz 2022, Tab. 2) und `artAusSaat` sind gesetzt. Von 30 Saaten zieht jede eine Art. Alle
  7 Wuchsformen kommen vor: Baum 4 (1 davon Palme), Strauch 4, Gras 4, Farn 6, Kletterer 5, Sukkulente 4, Moos 2.
- foundry-core: `__artVon` ist der EINE Leser (PRESETS oder „saat:<n>“). Neu gebaut werden Kletterer, Sukkulente (Rosette oder
  Stamm) und Moos. Die Palme ist ein Baum der EINEN Ableitung (`treeParams` mit `monokotyl`; `emitPalme` und ihr Skelett lesen
  dieselbe Stamm-Quelle `__palmStamm`).
- 30 von 30 Saaten bauen über die echte Brücke, auf L0 und auf L1. Es gibt 0 Brüche und 0 leere Bauten.
  - L0 Höchstwerte: Baum 6 582 Dreiecke · Palme 9 754 · Kletterer 2 838 · Sukkulente 1 364 · Moos 1 360.
- Das eigene Auge (Kontaktbogen, 50 Saaten): Kletterer und Moos wurden nachgeschnitten. Der Kletterer ist jetzt eine Laub-Säule am
  toten Stamm mit Kaskade, das Moos ein Polster mit Kapseln.
- Offen:
  - die Linse für die Silhouetten-Paare;
  - die Zahlen für 100 Saaten, vorher ↔ nachher;
  - die Zypresse mit Schuppenblatt;
  - PRESETS palme und zypresse mit ihren Golden-Dateien (Index-Muster);
  - der Stations-Diff.

## Stand 11:05 (k24)

- Palme und Zypresse sind eigene Studio-Arten, die Gesetze ihrer Wuchsform tragen sie:
  - die Palme die Monokotyle `emitPalme`;
  - die Zypresse die fastigiate Konifere `emitSaeule`, die auch aus der Saat wächst (`ph.saeule`, g[0] < 0,15 der Nadelbäume).
- Die L1 deckt die L0 (gate-Maß, ohne Atlas):
  - Zypresse 0,84 / 0,86;
  - Palme 1,07 / 1,11 (der Wedel ist EIN gekieltes Band);
  - Fächerpalme 0,96.
- Den Schatten-Teil (tree[1].wurf) tragen beide über einen Helfer `__wurfSchaft`.
- Das Jahr: `artImmergruen` (Nadel ODER Monokotyle) in phyto-core; die Linse (J) liest es.
- Die Klasse „Auto-Hain“: Kiefer und Erle standen seit Kopf 11 doppelt im Wald (Nische UND Auto-Hain 0,18). Kiefer, Erle, Palme und Zypresse tragen jetzt `place none` (wie Buche und Karst).

## Stand 11:25 UTC

- Soll-Tafel (Auftrag 12:09): der EINE Drucker `sollTafelBericht` (scripts/lib/abnahme-urteil.cjs) schreibt die Klasse unter
  ihrem Soll als „unter Soll“, nie ROT. Es druckt nur gate:kamera-laub (im `--selftest`-Zweig).
  - probeUrteil am Selbsttest-Log: vorher 15 rote Zeilen (Kopf + 14 Klassen) → 0, GRÜN.
  - Die Linse ist gate:apparat Klinge 9: der Bericht muss GRÜN lesen, sonst rot. Mit dem alten Wort feuert sie.
- asset-contract am Kopf 14: Goldens 176 von 176 byte-gleich, Bild 45 von 45 Bäume.
  - Rot 1: Selbsttest s6 „keine L1-Krone aus Klingen“ — palme und zypresse tragen in L1 Bänder.
  - Rot 2: die Plattform-Ratsche 55 statt 49 Fälle.
  - Schnitt läuft: die L1-Krone von Palme und Säule wird Karte der Wedel-Zelle (pushStraehne, tree[1].wedel).

## Stand 11:40 UTC
- L1-Krone Palme/Zypresse als Wedel-Karten (`__wedelKrone`), Deckung L1/L0 1,03–1,14 im Band [0,8; 1,15]; Budget s6 grün.
- Soll-Tafel: der EINE Drucker `sollTafelBericht` (abnahme-urteil), „unter Soll" statt ROT — Probe-Rot-Zeilen 15 → 0; Klinge 9 im apparat.
- gate:sprache F: „gestalt.palme“ / „gestalt.zypresse“ fehlten (spawn_studio im Spiel warf) → 2 Zeilen in stamm/daten.js, GRÜN 25 s.
- Wachstum --grund (Zwischenstand): Prüf +11 755 / Spiel +14 736 · erlaubt 38 736.
- offen: Golden-Neuprägung L1, Bild-Tafel, Plattform-Ratsche 55/49, Bilder im Spiel, Statik.

## Stand 12:41 UTC (Kopf 14 auf main 92425427, noch ohne Kopf-Hash)
- gate:asset-contract GRÜN 306 s (176 Goldens byte-gleich): Zypresse L1 3 → 2 Draws (der Kern der L1 ist innere Karten-Lage, Deckung 0,98–1,03), Plattform-Ratsche 49 → 55 Fälle, kein Fall kippt neu.
- statik ROT gefunden und geschnitten: B2c „lod.budget.climber[0] fehlt“ — Zeilen climber/succulent/moss gemessen über 100 Arten je Form (max 7 076/406 · 13 662/2 286 · 1 924/100 Tris).
- Bilder im Spiel: OFFEN — die Werkbank verliert hier das WebGPU-Gerät beim Boot (gpu-process Absturz, auch am alten Stand 9c5a4e17).
- Als Nächstes: arten#1 Deckel der Leiter (Zeit je Maß), dann die Leser der Welle erleben.* (16 Fronten).
