# seuche-station — der Stations-Schnitt für mensch.menge.seuche#2 (nicht gestempelt, nicht auf punkte-maschine)

`k2-mensch-menge.diff` gilt gegen `meisterkarte-quelle/punkte/stationen/k2-mensch-menge.js` am punkte-maschine 36c658f8
(`git apply --check` grün im Leser-Baum). Er ersetzt den Leser S2 (`leser(…, "stamm/siedlung-bewohner.js:887")`) durch die
Messung: die neue Seite `SEUCHE` liest den Ausbruch 0 der Influenza, wie der Wirt ihn rechnet (`r._bewohnerSeuche(S,
"influenza", 0)`), und das Band des Erregers aus EINER Tafel (`KC.SEUCHE_GESETZ.erreger.influenza.r0`, Mills, Robins &
Lipsitch 2004, doi:10.1038/nature03063: R 2–3). Dazu der Kranke des Tags: derselbe Satz `b.krank`, den der Tagesplan liest,
gegen den Ausbruch (`_bewohnerSeucheKrank`) — fährt ein Zwilling (der Würfel je Woche), fällt `r0` auf 0 und der Täter nennt
`_bewohnerLauf (krank)`.

Maße (unverändert gegen den Stand der Karte): `sir` 1 = die Kurve hat die Form S-I-R, `r0` 1 = R0 der frühen Fälle im Band
UND Satz = Ausbruch am Tag der Prozesse. Die Proben 2 der Leiter (`Attrappe: ein Ausbruch ohne Kurve` {sir:0, r0:1}, `R0 fremd`
{sir:1, r0:0}) bleiben wie sie sind.

## Lokale Zahlen (Laptop, headless, Werkbank an stadt-voll, Kopf seuche 1 auf main 0cff336f)

- Die Seite SEUCHE selbst lief lokal NICHT (sie lebt nur im Diff); dieselben Größen misst die Probe gate:kreatur-takt `seuche`
  (derselbe Wirt `_bewohnerSeuche`, dasselbe Band): Ausbruch 0 der Influenza an der Stadt 842 von 1 357 Bewohnern, 0 ohne Kontakt-Kette, Kurve S-I-R, R0 der frühen Fälle 2,01 im Band 2–3, Spitze Tag 15 von 42
  → `sir` 1, `r0` 1; heute (Tag 0) krank im Satz 27, im Ausbruch 27 (vorher am Kopf 0cff336f: 43 im Satz aus dem Wurf, 0 im
  Ausbruch — die Seite würde dort `r0` 0 schreiben und `_bewohnerLauf (krank)` nennen; gelesen, nicht gefahren).
- An der Werkbank stadt-voll (10 Uhr, Seite KRANK, S1): 22 von 22 Kranken mit eigener Haltung, 22 daheim (vorher 43 von 43
  aus dem Wurf); der Ausbruch 0 aus frisch gerechneten Kontakten 840 Fälle, R0 2,015.
- Mutanten der Leiter: `Attrappe: ein Ausbruch ohne Kurve` {sir:0, r0:1} und `R0 fremd` {sir:1, r0:0} bleiben ungefahren
  stehen (die Maße und ihre Soll-Werte sind unverändert, nur ihr Leser ist neu) — die Station fährt sie beim Setzen.
- Kosten (Probe): der Ausbruch ≈ 7 ms, die Kontakte stehen aus dem Werk der Liste; ohne Werk (die Probe räumt
  `S.seuche`) ≈ 70 ms.

## Erwarteter Abdruck

Die Station liest nur: `seite` trägt SEUCHE neben STADT, ZENSUS und KRANK, S2 wechselt von `leser` (n = die Kranken des
Wurfs) auf `zahl` (n = die Fälle des Ausbruchs, 842 ≥ 100) — der Abdruck der Welt ändert sich dadurch nicht. Erwartet im
Abdruck des Spiel-Kopfs seuche 1 gegen 0cff336f: die Bewohner der Messorte mit Siedlung (wer heute krank ist: Wurf → Erreger,
und mit ihm Haltung, Ort des Tags und Husten), sonst byte-gleich.
