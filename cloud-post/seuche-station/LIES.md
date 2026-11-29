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

## Lokale Zahlen (Laptop, headless, Kopf seuche 2 auf main 0cff336f)

- Die Seite SEUCHE selbst lief lokal NICHT (sie lebt nur im Diff); dieselben Größen misst die Probe gate:kreatur-takt `seuche`
  (derselbe Wirt `_bewohnerSeuche`, dasselbe Band): Ausbruch 0 der Influenza 846 Fälle, 0 ohne Kontakt-Kette, Kurve S-I-R,
  R0 der frühen Fälle 2,46 im Band 2–3 (Ziel 2,5), Spitze Tag 14 → `sir` 1, `r0` 1; heute (Tag 0) krank im Satz 41, im
  Ausbruch 41, daheim 254 von 254 der Spitze. Vorher am Kopf 0cff336f: Kranke aus dem Wurf je Woche, 0 im Ausbruch — die Seite
  würde dort `r0` 0 schreiben und `_bewohnerLauf (krank)` nennen (gelesen, nicht gefahren).
- An der Werkbank stadt-voll (1 357 Bewohner, 10 Uhr, Seite KRANK, S1): 41 von 41 Kranken mit eigener Haltung, 41 von 41
  daheim, Satz 41 = Ausbruch 41; der Ausbruch 0 dort 855 Fälle, R0 2,444, Spitze Tag 13; der Schnupfen 178 Fälle, R0 0,689.
- Mutanten der Leiter: `Attrappe: ein Ausbruch ohne Kurve` {sir:0, r0:1} und `R0 fremd` {sir:1, r0:0} bleiben ungefahren
  stehen (Maße und Soll-Werte unverändert, nur ihr Leser ist neu) — die Station fährt sie beim Setzen.
- Kosten (Werkbank): Kontakte 86,8 ms einmal je Liste, Ausbruch 10,1 ms, Schnupfen 3,7 ms (die Eichung am Baum: bis zu 5 Läufe).

## Erwarteter Abdruck

Die Station liest nur: `seite` trägt SEUCHE neben STADT, ZENSUS und KRANK, S2 wechselt von `leser` (n = die Kranken des
Wurfs) auf `zahl` (n = die Fälle des Ausbruchs, 846 ≥ 100) — der Abdruck der Welt ändert sich dadurch nicht. Erwartet im
Abdruck des Spiel-Kopfs seuche 2 gegen 0cff336f: die Bewohner der Messorte mit Siedlung (wer heute krank ist: Wurf → Erreger,
und mit ihm Haltung, Ort des Tags und Husten), sonst byte-gleich.
