**ABGABE:** Zweig `landmarken-9-16` = d394488477be451a634ec9132b96ff7b42478bb5 (EIN Commit auf main c14ec95b, trägt Kopf 15
2fa52d99), Vorprüf-Betreff mit [ci voll] und dem Ruf. Lokal GRÜN (Endstand): check:statik 598 s · pflanzen-nah · sippen-wirt ·
regler-wirkt Teil 1 · wetter-wache · asset-contract 351 s · scatter-lod 45 s · format:check · lint; Probe kamera-laub 122 s (Wald-Boot,
0 pageerror) · webgl-probe 72 s · studio-begehen 243 s GRÜN, pruefbuehne-licht ROT 3 Zeilen S0 Himmel (geerbt, wie am nackten main).
Wachstum --grund: Prüf +14426 / Spiel +15478 Atome · erlaubt 39478.

# landmarken-9 — Kopf 16: die neuen Wuchsformen durch die EINE Naht (Post 1.12. 11:29) — ZWISCHENSTAND

Zweig `landmarken-9-16` (auf Kopf 15 2fa52d99, Abgabe als EIN Kopf auf main c14ec95b). Die arten#3-Arbeit ist geparkt
(`park/arten3.patch`, WIP cea41736).

## Die Wurzeln (an der Quelle gelesen) und die Schnitte

| Rot | Wurzel | Schnitt |
|---|---|---|
| pflanzen-nah palme L0/L1 „ohne Partie“ | die Linse fragte Partien jeder Nicht-Konifere über `growSkeleton` — die Palme wächst nicht dort (`emitTree` → `emitPalme`); ein Zwilling der Bedingung des Bauers | phyto-core `kronenPartienTraeger(P)`: EIN Prädikat für Bauer (foundry `_partieVon`) und Linse — wer verzweigt, trägt Partien; Schopf und Säule sind EINE Krone |
| pflanzen-nah palme/zypresse L1 „nach innen“ 47 % | `__bandAdd` kehrte bei leerem Band VOR der Normale der Krone um — die Karten-Krone der L1 trug ihre flache Normale | die Krone ohne Band lichtet über ihre Karten (`kronenNormalen`) |
| pflanzen-nah zypresse L0 Ringel 0,404 | der Schaft trug 8 Ringe (0,76 m) — Furchen-Warp und Flechte sprangen je Ring | `__schaftRinge`: an der L0 ein Ring je Plattenperiode der Rinde (`barkProfile.hFreq`), das Skelett bleibt |
| sippen-wirt 30/33 (climber, succulent, moss ohne Messung) | die drei Formen leben nur im Merkmalsraum, das Buch des Wirts trägt sie nie | die Tür `_artDerSaat` (das Buch als Funktion, `saatVon` der EINE Leser der Saat, foundry `__saatVon` delegiert); die Linse fragt je Art ohne Zeile die erste Saat ihrer Form |
| regler-wirkt palme L0 leafD 1: 12 892 > 12 000 | die Stufe hält ihre Zeile nur über die Röhren-Seiten; die Palme trägt ihre Dreiecke in der Krone | `__stufenTeilung(P)`: die Fieder-, Fächer- und Säulen-Teilung folgt demselben Detail `_roehreDetail` |
| wetter-wache palme „sommergrün“ | die Linse las `.conifer` statt des Gesetzes des Jahrs | `artImmergruen` (Nadel und Monokotyle), der EINE Leser |

## Gemessen (Kopf 15 ↔ Kopf 16, gleiche Bedingungen)

| Maß | Kopf 15 | Kopf 16 |
|---|---|---|
| gate:pflanzen-nah | ROT, 5 Verletzungen | GRÜN, 0 (45 Fälle: + Kletterer · Sukkulente · Moos je L0/L1) |
| Kletterer · Sukkulente · Moos, Laub nach innen L0/L1 | 32,5/17,0 · 46,0/66,0 · 11,4/4,4 % | 0 an allen sechs |
| Goldens | — | 12 Sommer (palme · zypresse) neu gemünzt, 164 byte-gleich; asset-contract GRÜN 351 s |
| zypresse L0 Ringel / palme L0 Ringel | 0,404 / 0,193 | 0,132 / 0,128 (Soll ≤ 0,25) |
| palme / zypresse L1 Krone nach innen | 47,4 % / 46,7 % | 0 / 0 |
| gate:sippen-wirt | 30/33 vermessen | 33/33, 468 Stufen |
| gate:regler-wirkt Teil 1 | ROT, palme leafD=1 L0 12 892 > 12 000, STAFFEL | GRÜN, 134/134, über Budget 0; palme leafD=1 L0 11 724 |
| gate:wetter-wache | 3 Verletzungen | GRÜN, 0 |
| palme / zypresse L0 (Standard) | — | 10 908 / 3 592 Dreiecke |
| Kletterer saat:11 · Sukkulente saat:8 · Moos saat:27 L0/L1 | nicht vermessen | 5 308/342 · 1 364/254 · 664/84 |

Nahbilder (Werkstatt-Bühne, `diag-blick --werk`, je GRÜN): `nah16/` — palme · zypresse · saat-11 (Kletterer) · saat-8 (Sukkulente)
· saat-27 (Moos). Gesehen: Schopf mit Kuppel auf geschwungenem Schaft; Säulenkrone; Ranke am Stab (das obere Drittel des Stabs
nackt); Rosette mit Blütenschaft; Polster mit Sporenkapseln.

## Offen (mit Grund und Messname)

- kein Leser der Welt pflanzt Kletterer, Sukkulente, Moos — die Wuchsformen leben in Werkstatt und Buch (die Tür), der Wald-Faden zieht
  sie nicht (arten#3, geparkt).
- zug.sh probe-tag nicht gefahren (koordination nicht holbar).

## Der siebte Schnitt (nach der Batterie, vom Auge der Linse gefunden)

Die Linse pflanzen-nah fuhr nur die Arten des Buchs; (W) baut jetzt je Saat-Form ihre erste Saat. Vorher ROT am Täter: Kletterer,
Sukkulente, Moos trugen die flache Normale des Blatts — `__bandAdd` legt die Normale der Krone nur an, wenn der Bauer seine Krone
ansagt (`karten`). Die drei Bauer sagen sie an (`[]`), Farn und Schilf bleiben Band ohne Krone. Nahbilder neu (`nah16/`, saat-*).

Karte 2 gebucht 174 von 1 718 — ZWISCHENSTAND.

## Stufe 2 — arten#3 auf Kopf 16 (WIP, nicht abgegeben)

- Der Patch liegt auf Kopf 16; EIN Leser der Saat (`saatVon`, `forestSaatVon` fällt), EINE Tür `_artDerSaat` (Bauplan-Geburt aus arten#3,
  Leser nun auch `_foundryRecipeFor`); der Mutanten-Leser der Selbsttests EINER (`phytoMutante`, die Quelltext-Wand); der Umschlag
  trägt `gestalten.saat:* 1` (MINT_NUR_DATEN).
- ROT gefunden: Mess-Wiese H1 (gate profiband) — ein Baum im Blick binnen 15 m. Wurzel: der Vorrat zog Saat-Arten nach dem Typ, nie
  nach dem Dach des Standorts — Median 7,4 m gegen 13–27 m der Tafeln; der Kleinbaum schloss die Lücken (Dach Laub 85 → 318/ha,
  Nadel 129 → 551/ha). Schnitt: `FOREST_ARTEN.dach` 1,4 (die Glieder des Vorrats binnen Faktor 1,4 um die Höhe der Tafel-Art ihres
  Typs) → Dach 109 / 165 je ha, Wiese frei (nächster Stamm 17,5 m, Krone 3,47 m). `artMerkmale` (die erste Stufe von `artAusSaat`,
  byte-gleich über 20 000 Saaten) prüft Typ und Dach für 1,45 µs statt 6 µs je Saat: Gang 200 Zellen 862 ms (ohne Band 155), Scheibe
  600 m 541 ms (457) — ≈ 3,5 ms je neuer Region.
- Gemessen: Gang 1 261 Arten (1 255 aus der Saat) · Scheibe 600 m 206 · je Hektar 19–36 · Reineke Laub −1,762 · Nadel −1,740.
- Offen: das Bild im Spiel (Wald-Blick), die Batterie (statik läuft), der Kosten-Blick am Gerät. Stand ≈ 70 % der Sprosse #3.
