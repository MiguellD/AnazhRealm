# Stand regen-dach — ZWISCHENSTAND

Sprosse: `karte2.erleben.kopplung.klang#1` (Regen auf jedem Dach nach dessen Stoff).

## Täter-Zahl am main ff45017c (vorher)
- `klang-core.js:923` umweltMischung → regen liest nur `regen` und `deckung`; `stamm/klang.js:507` `_umweltLageZwei` trägt kein Feld des Dachs.
- node, die 7 Deckungen von `fachwerk-core.js:201 DECKUNG_GESETZ` bei Regen 1 am Ohr: **1 Regenklang** (−26,00 dB / 5 000 Hz) für alle 7.

## Schnitt (im Gang)
- fachwerk-core buildInstance: die Hülle trägt `deckung` = `deckungVon(p)` (die EINE Stoff-Quelle des Hauses).
- stamm/klang.js `_umweltLageZwei`: `dach = { stoff, anteil }` — der Raumwinkel der Decken (`_deckenVon`) der nahen Bauten am Ohr.
- klang-core UMWELT.stimmen.regen.dach: Stoff-Größen je Deckung → Pegel (Massengesetz + Dämpfung) und Helligkeit (Härte).

Karte 2 gebucht 167 von 1 718 · Status ZWISCHENSTAND.
