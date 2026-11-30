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
