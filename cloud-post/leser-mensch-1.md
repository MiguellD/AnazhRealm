# Stand-Blatt leser-mensch-1 — Klasse „Leser fehlt“, Kapitel same + mensch-Rest

Bahn `leser-mensch` · Zweig `leser-mensch-1` (WIP `leser-mensch-1-wip`) · Basis main `c14ec95b995856778d3237dc3ad7c2e94dfad066` ·
Stationen am Zweig `punkte-maschine` `3eaddede9ea24e9e277fd987c022aa4b0f3c0dc8` (einzeln über die rohe Adresse geholt).
`git log c14ec95b..origin/main` ist leer (main = Basis) — die Täter-Zeilen gelten wie zitiert.

## Täter-Zahl je Leiter (vor dem Schnitt, 1.12. 09:1x UTC, node + grep am Kopf c14ec95b)

| Leiter | Täter-Zahl | Täter (Datei:Zeile) |
|---|---|---|
| `same.entfaltung.reise#1` | **0 Bilder** der Bahn tragen eine Lücken-Zahl; `lueckeKacheln` hat 2 Leser, beide in der Kalt-Boot-Bühne (scripts/diag-boot-stage.cjs:577 Ankunft K2, :901 Selbsttest), 0 in der Bahn von /lauf | scripts/lib/zerlege-linse.cjs:488 (Bahn 4 m/s, Kette des Orts) · Maß scripts/diag-boot-stage.cjs:117 |
| `same.preis.bytes#2` | **0 von 16** Studios (worlds/) im Kalt-Boot mitgeschnitten; netzMitschnitt hängt an 4 Kalt-Boots, alle `index.html` am Spawn (roh je Boot 31,98 MB an der Radeon fe885d9d laut g6.js-Kommentar — Soll S2 ≤ 20 MB roh) | Zweig `punkte-maschine` meisterkarte-quelle/punkte/stationen/g6.js:1268 netzMitschnitt, :1419 ANKUNFT_VIER |
| `same.preis.zugang#2` | **0 Sitzungs-Leser** für ΔE unter Machado; die Messung lebt nur in der headless-Station spielgang.K4#2 | Zweig `punkte-maschine` meisterkarte-quelle/punkte/stationen/g5.js:3570 zugangFarbe · scripts/diag-klang-zensus.cjs:359 |
| `mensch.menge.kollektiv#3` | **1 357 Bewohner der Stadt, 0 im Zug** (GTX 1060 @c14ec95b 11-30T16:44, gemessen 1357); der Plan der Stunde kennt sechs Akte, keinen gemeinsamen — die SACHE fehlt, ein Leser allein bucht nichts | koerper-core.js:5326 (TAGES_GESETZ / Ziel-Kette) |

## Entscheid (Station ↔ Spiel)

- reise#1, bytes#2, zugang#2: das Maß steht im Spiel bzw. in den Werkzeugen (lueckeKacheln, netzMitschnitt, zugangFarbe) — Schnitt = Leser
  als Stations-Kandidat unter `cloud-post/leser-mensch-1-station/` (Diff gegen den Zweig `punkte-maschine`).
- kollektiv#3: zuerst die Sache im Spiel (ein gemeinsamer Akt: Zug mit Ziel, Ruf, Kordon), dann der Leser.

## Geschnitten · Gemessen · Offen

- Geschnitten: — (Täter-Zahl steht)
- Offen: alle 25 Sprossen der vier Leitern (reise#1–#8 · bytes#2–#7 · zugang#2–#7 · kollektiv#3–#7).
- Karte 2 gebucht 174 von 1 718 · Status ZWISCHENSTAND.
