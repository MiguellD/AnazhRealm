# Zahlen — der Sockel, gemessen an diesem Gerät (13.12.)

## Wurf 2 — die Anker (mittlere Abweichung Entwurf ↔ Sockel, 0…255, 320×230, `__ankerAbw`; Bogen `konstrukt-reihe-2.jpg`)
| Anker | Wurf 1 | Wurf 2 | was es trägt |
|---|---|---|---|
| dichte (Buchen-Hallenwald, Adresse in reihe2/01) | 49,1 (Versatz +41/+39/+56) | **15,8** (Versatz +1,7/0/+0,2) | Hain = dichte-Kern GANZ, Film kleinbild 3,5, Luft und Himmel des Bestands |
| dichte, Gelände des Sockels zur Probe = 0 | — | **4,3** | derselbe Lauf, nur der Boden flach — der ganze Rest ist das Gelände |
| dichte ohne Wald-Ferne | — | 15,8 | die Wald-Kacheln jenseits 125 m tragen 0 bei |
| zerfall (reihe2/02) | Bild fremd (Leib klein, kein Krümelboden) | **38,1** (Versatz +20/+14/+8) | Kern ganz (build), Stoffe wortgleich, EIN Licht mit Schatten, ACES 1 |
| jahreslauf (reihe/03, unverändert) | 40,4 | 40,4 | nicht angefasst |

Gelände: 10 201 Haine (Fixpunkt Saat ⊕ Raster) abgesucht — kein Keil mit unter 1 m RMS Höhe bis 160 m (bester 0,98 m, max 3,1 m);
der Rest von 15,8 bis 4,3 ist allein der Boden der Welt unter dem flachen Boden des Entwurfs.
Zerfall-Licht: der Entwurf beleuchtet von az 256°/el 29° im Leib-Rahmen bei tageszeit 19,2 h — keine Adresse der Erde trägt beides;
die Anker-Adresse nimmt die Sonne (−50,5°, Tag 240, 12,9 h: el 29,1°, az 344,7°) und verliert dafür die Uhrzeit der Gelege.

Gehen im Buchenwald MIT Hain (`__geh(240, 1,4 m/s)`, ss 1): p50 14,9 · p95 411 · max 1 145 ms; stehend `__messe(30)` p50 157 /
p95 676 ms (die zweite Welt lief auf derselben GPU; das erste Bild des Laufs zeigte p50 8,5 ms). Das Budget 33 ms hält NICHT.
Hain im Bild 8,26–8,64 M Dreiecke, 4–5 Aufrufe; Bau p50 2,6–5,9 s in einem Werker; Sprung bis volles Bild 2,8–6,2 s.

Gerät: dieses Gerät, Chrome-Fenster 1280×960, WebGPU (three r184). Die GPU teilt sich das Gerät mit einer laufenden Welt —
alle ms-Zahlen sind deshalb obere Schranken. Gemessen mit den Proben der Seite (`__geh`, `__messe`, `__stand`, `__vergleich`)
und mit `node bauteil.js`.

## Bildzeit beim Gehen
`__geh(240 Bilder, 1,4 m/s, Drehung 0,1)`: jedes Bild = Gehen + Planen + Sammeln + Zeichnen, gewartet bis die GPU fertig ist.

| Ort | p50 | p95 | max | Dreiecke p50 |
|---|---|---|---|---|
| Buchenwald (Anker dichte), 11,2 m gegangen | 58,3 ms | 172,7 ms | 406,6 ms | 6,82 M |
| Fichtenwald, VOR der Art-Kalibrierung (Wald fiel beim Gehen aus) | 47,6 ms | 527,4 ms | 2 496 ms | 0,28 M |
| Buchenwald, stehend (`__messe(40)`, nur Zeichnen) | 24,1 ms | 90,4 ms | — | 5,55–6,83 M |
| Paradise, stehend (rAF-Takt) | 33,4 ms | 34,0 ms | — | 5,94 M |

Urteil: das Budget von 33 ms je Bild hält der Sockel beim GEHEN im Buchenwald nicht (p95 173 ms) — die Spitzen kommen vom
Hauptfaden (Hochladen und Sammeln gebauter Kacheln, Scheibe max 365 ms), nicht vom Bau (der läuft in 6 Werkern).

## Dreiecke und Zeichen-Aufrufe je Gesetz (im Bild)
| Adresse | boden | wald (dichte) | tal (jahreslauf) | zerfall | gesamt |
|---|---|---|---|---|---|
| Anker dichte (Buche, 51,5° N, Tag 287) | 0,23 M / 1 | 6,25 M / 6 (4 Kacheln, 23 als Fläche) | 0 | 0,34 M / 5 | 6,83 M / 15 |
| Anker jahreslauf (Paradise, Tag 222) | 0,23 M / 1 | 0 (kein warmer Wald) | 5,33 M / 9 | 0,37 M / 5 | 5,94 M / 16 |
| boreal, 64° N | 0,23 M | 2,98 M | 2,36 M | 0,39 M | 5,97 M / 30 |
| Fichte (nach Kalibrierung) | 0,23 M | 0 — alle Kacheln Fläche | 0 | 0,34 M | 0,58 M / 9 |

Budget: 9,0 M Dreiecke · 64 Aufrufe · 33 ms Bild · 7 ms Bau je Bild auf dem Hauptfaden. Anteile nach Gewicht der anwesenden
Gesetze (boden 0,03 · wald 0,62 · tal 0,2 · zerfall 0,15). Budget-Wand im node-Lauf: Fichte, sdiRel 1, 2 km Sicht ohne
Vertrag 452 819 M Dreiecke → mit Vertrag 8,35 M (darf 9,00 M), 5 016 Kacheln als Fläche.

Kosten je Baum und Stufe (kalib, 0,25 ha, Tag 287; Stufe 0 = Auge 1,6 m, Stufe 1 = Fuß-Rahmen, Stufe 2 = 160 m):
buche 25,5k / 9,0k / 6,1k · eiche 34,2k / 5,8k / 4,5k · kiefer 87,2k / 19,7k / 17,7k · fichte 265k / 61k / 54k.
Die Fichte kostet je 0,25-ha-Kachel 13–65 M Dreiecke (0,93–3,2 M Trieb-Instanzen aus dem Blattflächen-Gesetz) — sie passt
mit unverändertem Kern in KEINE Stufe und steht als Fläche.

## Bau je Scheibe
| Gesetz | Werker-Bau p50 | max | Proben |
|---|---|---|---|
| boden (Keil 340×340) | 302–511 ms | 429 ms | 13–21 |
| wald (eine Kachel 50 m) | 327–541 ms | 810–1 155 ms | 4–11 |
| zerfall (ein Tier) | 110–205 ms | 439 ms | 1–3 |
| Hauptfaden-Scheibe (Hochladen) | p50 2–8 ms · p95 17,7–21,3 ms | 239–365 ms | — |

node, eine Kachel in Scheiben: wald Scheibe p50 1,8 ms · p95 12,5 ms · max 332 ms (ein `baum()`-Ruf des Kerns ist unteilbar);
zerfall p50 5,6 ms · p95 57,9 ms.

## Sprung bis volles Bild
kalt geladen 1,00–1,88 s (Buchenwald), 0,51–0,83 s (Paradise) · Sprünge mit warmem Gedächtnis 0,34–0,52 s ·
Sprung Buche → Fichte vor der Kalibrierung 7,1 s (410 M Dreiecke gebaut), danach 0,42 s.
Sprung gegen kalt (`__vergleich`, mittlere Abweichung 0…255): Sprung Uhr (Tag 135 → 290) 0,46 · Sprung Art (Buche → Fichte)
0,97 · Sprung Nähe (6 m → 0,75 m am Tier) Bild gleich (Sichtprüfung). Rest-Abweichung = der Stempel-Text (Bildzeit).

## Adapter-Zeilen je Gesetz (ohne Kommentar und Leerzeilen)
boden 68 · wald (dichte) 80 · tal (jahreslauf) 65 · zerfall 69. Kerne: byte-unverändert aus den index.html der Entwürfe.

## Wurf 3 — Gehen durch den Buchenwald (Hain je 40-m-Kachel und Stufe, Tab vorn)
Adresse: breite 49 · mittelgebirge · Tag 287 · 12,9 h · buche · ost −1698,89 · nord −4796,69 (Saat 2131982027).

| Reihe | vorher (Wurf 2) | Wurf 3, erster Stand | Wurf 3, letzter Stand |
|---|---|---|---|
| Stand (60 Bilder) | — | p50 4,0 · p95 13,2 ms bei 23,5 M Dreiecken | p50 3,6 · p95 7,0 ms |
| Gehen 240 Bilder · 1,4 m/s | p95 411 ms · Hain fehlt (0,23 M p50) | p95 18,5 ms · 2 Bilder > 50 · Wald min 100 % | p95 15,4–29,9 ms · 3–8 Bilder > 50 · Wald min 100 % |
| Lauf 300 Bilder · 6 m/s (≈ 30 m) | — | p95 45,5 ms · 11 Bilder > 50 · Wald min 42 % | p95 30,6 ms · 7–8 Bilder > 50 · Wald min 72–75 % |

- Hain je Kachel: Stufe 0 ≈ 3,0–3,2 M Dreiecke / 43–54 MB · Stufe 1 ≈ 1,1–1,5 M / 23–35 MB · Stufe 2 ≈ 0,4–0,8 M / 8–15 MB;
  Streu-Kachel 2,25 M / 11,8 MB (140 k Blätter). Ein Baum, der steht, wird beim Gehen nie neu gebaut (Gedächtnis je Kachel und Stufe).
- Plan je Bild: hain 25–29 Kacheln 1–2 ms · tal 449 Kacheln 23 → 0–1 ms (Gedächtnis des Vorkommens je Kachel).
- Hochladen: Budget 8 MB je Bild, die Puffer entstehen beim Zulassen (vorher beim ersten Zeichnen: eine ganze Kachel bis 54 MB in einem Bild).
  GPU-Speicher gedeckelt bei 700 MB (gemessen 368–688 MB).
- compileAsync fiel: es baute Pipelines für einen fremden Zeichen-Kontext und hielt die GPU bis 8 s.
- Die Spitzen über 50 ms liegen fast alle in der GPU-Wartezeit (Plan, Sammeln, Hochladen je < 3 ms in diesen Bildern), 0 neue Pipelines.
  Dieselbe GPU trägt eine fremde Welt (puppeteer-Chrome pid 29196): allein 54–62 % 3D; läuft der Sockel, teilen sie sich die GPU
  (Sockel-Prozess 85–91 %, fremd 7–16 %). Mit verdecktem Fenster oder versteckter Ansicht fällt rAF auf 1–14 /s — solche Reihen sind verworfen.
- Frischling: Insel aus (uZerfall.w = −1), Streu rund ums Auge bis 5 m und im Blick bis 16 m, Leib auf `W.grund` — Bilder reihe3/01, reihe3/02.