# landmarken-9 — Kopf 18: das Paket zu arten#3 (ZWISCHENSTAND)

Kopf 18 = Kopf 17 (8edd858d, arten#3) + die Heilung des eigenen Rots (Post 16:45) + das Bild (Post 16:07/16:37), EIN Schub.

## Das Rot der Batterie an Kopf 17, beim Namen
- **voll 9/18 Place-Policy-Weiche** — EUER Rot: `_bauplanGeburt` merkt seit arten#3 die Geburt jeder gewachsenen Art, `_bauplanMarke`
  liest jedes Feld des Bauplans, der Getter des Etiketts ruft die Tafel — die Linsen-Art `testahorn` trägt weder Tafel-Text noch `lab`, der
  Wurf fiel erst dort. Schnitt an der Tür: `_buchWort` (stamm/studio-bruecke.js) bricht beim EINTRAG ins Buch, nicht beim ersten Leser;
  die Linsen-Rezepte tragen ihren Namen (`lab`), kein Eintrag „testahorn“ in der Tafel. Das echte Buch: 192 von 192 Zeilen benannt,
  212 Etiketten lesbar (Null-Welt). Linse (n) in gate:place-policy: vorher ROT am Täter (1 Verletzung), nachher GRÜN 23 Prüfungen.
- **voll 9/18 Kreatur-Linse Teil 3** — `begegnung` im Grund (kind #16036, Berührung 0,0,0,6): Gegen-Lauf `--proben begegnung` am main
  ff161c95 GRÜN, am Kopf zweimal GRÜN, byte-gleich (Berührung 0,0,0,0, Ausweich-Ort −56,5/−188,2): gewürfelt, kein Diff an der Linse.
- **voll 17/18 Mehrspieler-Wand** — laut Automat Würfel-Schritt (EADDRINUSE 4791), der Diff fasst die Linse nicht an.

## Die Richter-Zahl der Sprosse (node-Lauf `bild/richter-arten3.cjs` am Wirt des Gesetzes; Stations-Kandidat)
Die Station k2-leben.js Sprosse 3 trägt heute `nicht: 10³ Arten, ≥ 50 zugleich im Bild` (Leser phyto-core treeParams). Der Lauf misst ihre
drei Werte:

| Wert | main ff161c95 | Kopf 17/18 | Soll |
|---|---|---|---|
| artenPlanet (400 Zufalls-Zellen über ±20 km) | 7 | 496 | — (Gang 1 261 auf 200 Zellen des Fadens) |
| artenImBild (Kegel ±37° ≤ 400 m an der Pose der Leiter) | 6 | 47 | ≥ 50 — ROT um 3 |
| histDistanz (TV, 20 Klassen log10, Art = Punkt, gegen ART_RAUM Díaz 2022) | nicht messbar: kein Merkmalsraum (ART_RAUM fehlt am main) | 0,697 (H 0,697 · SSD 0,660 · LA 0,218) | ≤ 0,2 — ROT |

Grund des Rots, beim Namen: das DACH DES STANDORTS hält jede Art binnen Faktor 1,4 um die Oberhöhe ihres Typs — der Wald pflanzt nur
Kronendach-Arten (Median H 17,2 m, SSD 0,751) gegen die Baumarten der Erde (die meisten 5–10 m; Mittel aller Arten H 1,62 m, SSD 0,47).
Die Unterschicht der Bäume (Zwischen- und Unterstand) und die Sträucher fehlen als Arten. Das nächste Teilsystem: DIE SCHICHTEN DES BESTANDS
(Unterstand unter dem Dach, eigene Arten). Sprosse #3 bleibt ungebucht.

## Die Zahlen der Post 16:37 (`cloud-post/landmarken-9-18-bild/LIESMICH.txt`)
- Befund 1 Krone fern 203° → 202° (Luma 49,7 → 48,7), nah 104° → 101°; Referenz-Laub 71–113°.
- Befund 2 Deckung im Bild 0,55 % → 0,63 % gegen 39,2 % → 38,0 % im Gesetz (Konsum 1,4 % → 1,7 %).
- Befund 3 (für die Bahn des Klimas): die tiefste weiße Kuppe im Blick x −3338 · z −4098, 158 m über dem Meer, Luft 4,0 °C zur Sommer-Mitte
  am Mittag (Meer 21,5 °C) — die Schneegrenze `SCHNEE.start` 140 m über dem Meer, die Kühlung 0,11 K je m (17,5 K auf 158 m).

Karte 2 gebucht 176 von 1 718 (Stand `vision/karte-2-stand.json` heute 176).
