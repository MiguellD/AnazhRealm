# Stand-Blatt wind-wahl (Cloud-Bahn) — ZWISCHENSTAND

Sprosse: `karte2.erleben.kopplung.wahrnehmung#2` — Umfang „Räuber + Beute, Sicht + Geruch“ · Tiefe „Beute wählt die Lage gegen den Wind“ · Richter „Gegenlauf: Beute mit Wind-Wahl überlebt ≥ 1,5ב.
Station: `meisterkarte-quelle/punkte/stationen/k2-zusammenspiel.js` (Perspektive erleben, wahrnehmung S2 ≈ Z. 5410–5545 am Zweig punkte-maschine) — nicht g2.js (g2.js trägt nur S1 `witterungJagd`).

## Täter-Zahl (main e80f9c5d, headless, Probe `windwahl` der Kreatur-Linse — Nachbau der Station)
- `_windAt` im Kreatur-Takt der allein stehenden Beute: 0 Rufe in 15 × 300 Schritten an 5 Orten; gedreht 0 m, Rauschen 0 m.
- Gegenlauf (16 Jagden des Rudels der Station #1 auf ein Kitz): mit ↔ ohne 5/16 ↔ 5/16 überleben, Faktor 1,0.
- Täter: `stamm/kreatur-verhalten.js` `_creatureCharacterWander` (Kurs ohne Wind) und der Flucht-Zweig in `updateCreatures`; die Beute liest die Fahne nur, wenn ein Jäger in der Liste steht (`stamm/kreatur-furcht.js` `_creatureWarinessEigen`).

## Geschnitten (WIP)
- tetrapoda `VERHALTEN.furcht.windWahl` 0,5 (EIN Regler; 0 = die windblinde Beute) · `_kreaturWindWahl` (Kreatur/furcht): derselbe Wind wie die Fahne (`_rauchWindAt` in Nasen-Höhe), Gewicht × (1 − σ/u).
- Leser: der Wander-Kurs dreht zum Luv; die Flucht dreht quer aus der Fahne, wenn die Bedrohung windab steht.
- Linse: Probe `windwahl` in `scripts/lib/kreatur-proben.cjs` (Teile lage + jagd), Täter `windwahl-aus`.

## Gemessen
- lage: 0 → 15 Wind-Rufe, gedreht 0 → 0,258 m (Rauschen 0) — grün am Nachbau.
- jagd (Gegenlauf unter Wolken-Wind, 16 Jagden): mit ↔ ohne Wind-Wahl 13/16 ↔ 8/16 überleben (3 ↔ 8 Risse), Faktor 1,63 — grün; der Hebel ist die Wacht windab: das Rudel, das aus der Fahne pirscht, wird auf 25 m bemerkt.
- Windstille (sonnig, u < σ): k = 0, die Beute ist windblind wie vorher — ehrlich, die Fahne trägt dann keine Richtung.

## Offen
- Die Station misst keinen `ueberlebenFaktor` (Kandidat folgt unter `cloud-post/wind-wahl-station/`).
- Nachbar-Proben jagdkreis · rudel · witterung · furcht · herde am Kopf: Lauf folgt (der erste blieb im Boot NATIV stehen, Container neu gestartet).

Weitermachen: `node scripts/diag-kreatur-takt.cjs --proben windwahl`

Karte 2 gebucht 162 von 1 718 · Status ZWISCHENSTAND
