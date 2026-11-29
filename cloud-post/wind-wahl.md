# Stand-Blatt wind-wahl (Cloud-Bahn) — ZWISCHENSTAND

Sprosse: `karte2.erleben.kopplung.wahrnehmung#2` — Umfang „Räuber + Beute, Sicht + Geruch“ · Tiefe „Beute wählt die Lage gegen den Wind“ · Richter „Gegenlauf: Beute mit Wind-Wahl überlebt ≥ 1,5ב.
Station: k2-zusammenspiel der Meisterkarte (wahrnehmung S2 ≈ Z. 5405–5545 am Zweig punkte-maschine f096a319); Kandidat unter `cloud-post/wind-wahl-station/`.

## Täter-Zahl (main e80f9c5d, headless, Probe `windwahl` der Kreatur-Linse — Nachbau der Station)
- `_windAt` im Kreatur-Takt der allein stehenden Beute: 0 Rufe in 15 × 300 Schritten an 5 Orten; gedreht 0 m, Rauschen 0 m.
- Gegenlauf: die Beute liest keinen Wind, mit ↔ ohne sind dieselben Jagden (Faktor 1,0).

## Geschnitten
- EIN Regler tetrapoda `VERHALTEN.furcht.windWahl` 0,5 (0 = die windblinde Beute), dazu `windWahlLageS` 30 s (die Rast der Lage) und `windWahlFuehlMS` 1,6 m/s (Beaufort 2: erst die leichte Brise ist fühlbar).
- EIN Glied `_kreaturWindWahl` (Kreatur/furcht): derselbe Wind wie die Fahne des Jägers (`_rauchWindAt` in Nasen-Höhe), k = windWahl × (1 − σ/u); der gefühlte Wind hält eine Rast lang durch Böen-Pausen.
- Leser: der Äsungs-Kurs dreht zum Luv (`_creatureCharacterWander`); steht die Lage, wacht das Auge, wo die Nase nicht trägt (`_creatureWarinessEigen`), und die Flucht dreht quer aus der Fahne (`updateCreatures`).
- Unter dem fühlbaren Wind (sonniger Tag, 0,2–1,2 m/s) ist die Beute bit-gleich zu main.

## Gemessen (Kopf auf main 6a96e908, bewölkter Tag)
- lage: 0 → 30 Wind-Rufe, gedreht 0 → 0,755 m (Rauschen 0) — grün am Nachbau.
- jagd (48 Jagden, Kitz rastet 45 s, Rudel im Anlauf 45 m): mit ↔ ohne Wind-Wahl 37/48 ↔ 27/48 überleben, 11 ↔ 21 Risse (−48 %), Faktor 1,37 — ROT (Soll ≥ 1,5; ohne überleben 56 %, 1,5× verlangt ≤ 7 Risse in 48). Auf e80f9c5d stand derselbe Kopf bei 1,24 (36/48 ↔ 29/48): die Welt von main verschob die Stichprobe.
- Nachbarn grün: witterung (#1), jagdkreis (rudel 11/55 = main), rudel, furcht, herde.
- Auf main 6a96e908 gehoben: check:statik ganz grün (553 s), format · lint · stamm:lint · fachwerk · daten grün; Linse kreatur-takt --selftest Teil 1/3 997 s · 2/3 1 079 s · 3/3 490 s, alle grün.

## Gelandet
- wind-wahl c00575a9 liegt in main 5d732aef (V18.546.469, Bündel 6, 29.11. 06:46); die Station wahrnehmung#2 steht in pm 9f28e78e.
- Wartezimmer 05:53 UTC: offen bleibt die rote Zeile wahrnehmung#2 (Gegenlauf 1,37 gegen Soll ≥ 1,5) — sie ist die nächste Arbeit.

## Kopf 2 (entfiel: Kopf 1 fuhr im Bündel 6) — Vorlauf
- Probebaum 5b 17e91074 + Kopf 1: sauber angewandt, Goldens byte-gleich (daten v7 grün); windwahl lage 30 Rufe 0,469 m, jagd 36/48 ↔ 29/48 (Risse 12 ↔ 19), Faktor 1,24 — ROT; witterung grün.
- GEERBT ROT, nicht von hier: jagdkreis „rudel“ 29/228 = 0,127 (Band 0,2–0,4) — gleich an main 0318bc05 OHNE wind-wahl, an 5b ohne wind-wahl und an 5b mit wind-wahl (byte-gleich); zuletzt grün an 6a96e908 (11/55). Täter liegt zwischen 6a96e908 und 0318bc05 (Bündel 4); die Kreatur-Linse fällt damit an jedem Kopf auf dem neuen main. Das Jagd-Gesetz fasse ich nicht an (Auftrag).

## Offen
- `karte2.erleben.kopplung.wahrnehmung#2` · ROT · Überleben-Faktor 1,37 (Soll ≥ 1,5) — Probe `windwahl` Teil jagd.
- Die Station misst keinen `ueberlebenFaktor` — Kandidat `cloud-post/wind-wahl-station/`.

Weitermachen: `node scripts/diag-kreatur-takt.cjs --proben windwahl`

Karte 2 gebucht 162 von 1 718 · Status ZWISCHENSTAND
