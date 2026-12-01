# Stand-Blatt gelaende-kern-1 — ZWISCHENSTAND

Bahn `gelaende-kern` · Zweig `gelaende-kern-1` · Basis main c14ec95b995856778d3237dc3ad7c2e94dfad066 · Start 1.12. 08:54 UTC.

## Täter-Zahl (gemessen vor dem Schnitt, node am Kopf c14ec95b)

- `planet.zeit.archiv#3` — Radeon „Cannot read properties of undefined (reading 'cs')": das ist ein APPARAT-ROT der Station, nicht des
  Spiels. Die Station ruft `K.felsLage(x, y, z, 0, q)` mit fünf Argumenten (Zweig `punkte-maschine`,
  meisterkarte-quelle/punkte/stationen/k2-planet.js:7262, :7264, :7270); das Gesetz verlangt seit 3e475de die Geologie der Lage als
  sechstes (gelaende-core.js:4901 `felsLageO(o, x, y, z, welle, aus, G)`, `G.cs` an :4903). node: `felsLage(0, 90, 0, 0, q)` wirft
  „Cannot read properties of undefined (reading 'cs')". Der Leser muss `K.felsGeologie(L)` reichen (gelaende-core.js:4676).
- Das Spiel-Täter-Wort der Leiter bleibt wahr: `felsLageO` (gelaende-core.js:4901) trägt Paket und Bank aus Rausch und Neigung,
  0 Felder für Alter oder Fazies (Ausgabe `{ s, h1, h2, paket, bank, d, dicke, unten, oben }`).
- `leben.evolution.fossil#1` — 0 Exporte des Kerns zu Fossil (grep fels|schicht|alter|fossil|hoehl|karst|strati: 23 Namen, keiner trägt Alter).
- `planet.wetter.klimazonen#2` — gelaende-core.js:7612 `kuehlungKJeM = 18 / 162,5 = 0,110769 K/m` → Null-Grad-Linie des Sommers
  162,5 m (Erde ICAO 6,5 K/km: 2 769 m). Die Höhe der Welt ist GESTAUCHT (planet-core.js:3207 `sv = 0,0065 / kuehlungKJeM` = 0,0587).
- `planet.geologie.unterwelt#3` — die Höhle ist das Rausch-Band in `dichte` (gelaende-core.js), kein Netz.

## Plan (eine Zeile)

Chokepoint `felsLageO` → die Säule als Funktion der bereisten Geschichte (Episode → Lage mit Alter in Ma und Fazies, Lücke wo Land
abträgt); Fossil und Karst lesen dieselbe Säule. Was stirbt: die altersfreie Bank als einzige Wahrheit der Tiefe.

## Status

ZWISCHENSTAND · Karte 2 gebucht 174 von 1 718 · beanspruchte Sprossen: keine.
