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

## Gemessen (Kopf, bewölkter Tag)
- lage: 0 → 30 Wind-Rufe, gedreht 0 → 0,469 m (Rauschen 0) — grün am Nachbau.
- jagd (48 Jagden, Kitz rastet 45 s, Rudel im Anlauf 45 m): mit ↔ ohne Wind-Wahl 36/48 ↔ 29/48 überleben, 12 ↔ 19 Risse (−37 %), Faktor 1,24 — ROT (Soll ≥ 1,5; ohne überleben schon 60 %, 1,5× verlangt ≤ 4 Risse in 48).
- Nachbarn grün: witterung (#1), jagdkreis (rudel 11/55 = main), rudel, furcht, herde.
- Auf main 6a96e908 gehoben: check:statik ganz grün (553 s), format · lint · stamm:lint · fachwerk · daten grün; Linse kreatur-takt --selftest Teil 1/3 grün 997 s, 2/3 und 3/3 laufen.

## Offen
- `karte2.erleben.kopplung.wahrnehmung#2` · ROT · Überleben-Faktor 1,24 (Soll ≥ 1,5) — Probe `windwahl` Teil jagd.
- Die Station misst keinen `ueberlebenFaktor` — Kandidat `cloud-post/wind-wahl-station/`.

Weitermachen: `node scripts/diag-kreatur-takt.cjs --proben windwahl`

Karte 2 gebucht 162 von 1 718 · Status ZWISCHENSTAND
