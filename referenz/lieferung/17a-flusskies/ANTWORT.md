# Punkt 17a — Flusskies trocken ↔ nass (Reflexion, 450–650 nm)

Stand: 09.12.2026 00:15 (Zürich). Bearbeiter: Koordi (Grok Bot). Nur Zahlen, die so gedruckt stehen; keine eigene Umrechnung.

## Kurz
- **Das Verhältnis R_nass ÷ R_trocken für Flusskies im Sichtbaren ist in keiner der drei Kandidatenquellen als Zahl gedruckt.** Für Kies (Geröll/Schotter) gibt es keine gedruckte nass/trocken-Messung, die ich frei lesen konnte (siehe SUCHWEG.txt). Der Punkt fällt für Kies damit offen und final, mit Suchweg.
- **Für hellen Sand** (die Alternative im Auftrag) liefert die USGS-Spektralbibliothek splib07 (Lizenz „This work is marked with CC0 1.0 Universal“) echte gemessene Reflexionsfaktoren bei 450, 500, 550, 600, 650 nm, nass und trocken, gleicher Ort, gleicher Tag (Bird's Foot, Mississippi-Delta, 14.08.2010). Beide Werte stehen in `tafel_17a.csv`; das Verhältnis ist **nicht gedruckt**, ich rechne es nicht.
- Dazu Breitband-Albedo trocken/nass aus Lekner & Dorf 1988, S. 1280 (nach Ångström 1925): Sand 0.182 → 0.091, schwarzer Mulm 0.141 → 0.084.

## Die Zahlen (alle in tafel_17a.csv, Wert wie gedruckt)
Reflexionsfaktor (AREF), ASD-Kanäle bei 450 / 500 / 550 / 600 / 650 nm:

| Probe (USGS-Name) | Zustand | 450 | 500 | 550 | 600 | 650 |
|---|---|---|---|---|---|---|
| Sand DWO-3-DEL2ar1 no oil (Record 13218) | blanker Sand, nicht als nass bezeichnet | 1.5650459e-001 | 1.8315564e-001 | 2.1800974e-001 | 2.4401657e-001 | 2.5410941e-001 |
| Sand DWO-3-DEL2ar2 wet noOil (Record 13234) | nass, blanke Flecken am nassen Strand | 9.0440184e-002 | 1.0057632e-001 | 1.1486774e-001 | 1.2558658e-001 | 1.2906817e-001 |
| Sand DWO-3-DEL2a no vis.oil (Record 13155) | trocken, mit kleinen grünen Pflanzen und Streu | 9.4920442e-002 | 1.1777598e-001 | 1.4634539e-001 | 1.7040947e-001 | 1.8820684e-001 |
| Sand DWO-3-DEL2b wet no oil (Record 13170) | nass, Pflanzen < 10 % | 7.3018461e-002 | 9.0572521e-002 | 1.2278737e-001 | 1.3539517e-001 | 1.4131880e-001 |

Fundstelle: `belege/splib07a_…txt` (die vier Originaldateien aus ASCIIdata_splib07a.zip, CC0, unverändert) mit `belege/splib07a_Wavelengths_ASD_0.35-2.5_microns_2151_ch.txt` (Datenzeile 101/151/201/251/301 = 450/500/550/600/650 nm). Quelle: Kokaly et al. 2017, USGS Spectral Library Version 7 Data, DOI 10.5066/F7RR1WDJ.

Aus Twomey, Bohren & Mergenthaler 1986 (Appl. Opt. 25:431–437), nur als Aussage mit Fundstelle: „größte relative Änderung der Albedo beim Benetzen bei trockener Albedo 0.3–0.6, Abnahme etwa 0.1“ und das **Modell**-Beispiel „trocken 0.3 → nass 0.12, weniger als die Hälfte“. Das ist Theorie, keine Messung an Kies.

## Zweifel (ehrlich)
1. **Kein Flusskies.** Alle gemessenen Spektren sind Strandsand. Für Kies/Geröll fehlt ein gedrucktes nass/trocken-Paar.
2. **ar1 ist nicht ausdrücklich „trocken“.** USGS beschreibt DEL2ar1 als „bare sand that appeared to be oil-free“, ohne Feuchteangabe; ar2 als „wet, bare sand patches on the wet beach“. Ausdrücklich „dry“ ist nur DEL2a, und der hat Pflanzen und Streu im Bild (heller Anteil durch Streu/Pflanze möglich, ändert vor allem das Rot). Nimm das Paar ar1/ar2 als Spanne, nicht als Reinmessung der Benetzung.
3. **Probenbeschreibungen** habe ich von den Spiegelseiten friederikekoerting.info gelesen (wörtlich USGS-Felder), nicht aus dem Original-SPECPR. Zahlen und Namen stimmen mit den Originaldateien in belege/ überein.
4. **Breitband ≠ 450–650 nm.** Die Ångström-Zahlen sind Pyranometer-Albedo, Sand und Mulm.
5. **Seitenzahl TBM** (433 oder 434) nach der Seitenkopf-Reihenfolge der Textkopie geschätzt; bitte bei Verwendung gegenlesen. L&D S. 1280 ist sicher (Seitenfuß 1279 davor, 1280 danach).
6. Die Kopien der Zeitschriften (Optica, ptacts, detlefkaiser.de) liegen **nicht** im Ordner; ich gebe nur Zahlen mit Fundstelle weiter.

## Was fehlt / Vorschlag
- Kies-Paar: Messung mit Gesteinsproben (z. B. Carrara/Basalt-Splitt nass/trocken, GRSG 2023 — nur Abstract gefunden) oder die Rohdaten von Nolet et al. 2014 (4TU, aber „4TU General Terms of Use“, keine freie Lizenz der Liste). Falls ihr diese Lizenz akzeptiert, kann ich Strandsand 0.01 % bis 32 % Feuchte nachliefern.
- Fotos: keine im Ordner (Sinn: nein; die USGS-Probenfotos liegen im großen SPECPR-Archiv, nicht geholt).

## Dateien
`tafel_17a.csv` (26 Zeilen) · `SUCHWEG.txt` · `belege/` (5 Dateien) · `SHA256SUMS.txt`. Keine Fotos, kein INDEX.csv, keine Skripte.
