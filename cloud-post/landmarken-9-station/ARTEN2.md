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
