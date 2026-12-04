# Buch Tier · GTX 1050 · 04.12. — der Leib ganz, die Tiere als Gast der Ankunft

Kalt gebootet (frischer `werkbank start --echt`), Spieler an die Bären 1400/−3568, Kamera an ein Tier aus `st.creatures` gebunden (`tier-bild.cjs`, nie der Vorwärm-Gast).

| Bild | Kopf | was es zeigt |
|---|---|---|
| 01-vorher-augen-wurf.png | welt vor b1fff5174 | Bär kalt: zwei Augen und der Wurf, kein Leib |
| 02-zwischen-werdend.png | b1fff5174 (Leib ganz oder gar nicht) | der werdende Bär zeichnet nichts, auch keinen Wurf |
| 03-nachher-erster-baer.png | 06cf54aa7 (Tiere als Gast der Ankunft) | erstes kaltes Bild am ersten Bären (1,7 m): ganz, mit Wurf |
| 04-referenz-warm.png | b1fff5174, ~4 s später | derselbe Bär warm, ganz |

Zahl (zahl.js, 85 s, Leib-Bilder ≤ 20 m am Auge): Wurf ohne Leib 533 → 3 → 0 · halber Leib 1 237 → 0 → 0 · kein Leib — → 58 → 0 · ganz 0/1 237 → 359/420 → 489/489 · p95 171 → 143 → 117,7 ms.

## Der Bestand am lebenden Auge (welt e0bcfcd15, Schnitt „gtx: … Bestand lebt um das lebende Auge“)

| Bild | Kopf | was es zeigt |
|---|---|---|
| 05-frei-290m.png | e0bcfcd15 | freie Sicht am Bären-Ort, der Leib 290 m fern: die Bären stehen da (Welt der Kontrolle, vorher stand der Leib dort) |

Zahl (frei2.js, frische Welt je Lauf, Tiere ≤ 150 m in vier Blicken nach 10 · 25 · 45 s): vorher Auge allein 0, am Leib 6 · nachher Auge allein 8 · 10 · 10, Kontrolle Leib mit dem Auge 5 · 5 · 6. Streuung je Lauf 5–10.

## leben.tiere.arten S1 — welt 0cf2211a4 (der schweigende Singvogel sitzt)

| Bild | Kopf | was es zeigt |
|---|---|---|
| 06-vogel-vorher.png | welt 89141d15 + Gesetz, ohne Vogel-Schnitt | Revier-Mitte (68,3 · 35,4), 1,5 m: leerer Waldboden — der Sänger schweigt und ist aus der Welt (22 Vögel gezeichnet) |
| 07-vogel-nachher.png | 0cf2211a4 | dieselbe Pose: er sitzt am Boden seines Reviers, Schwingen angelegt, der Rumpf über dem Grund (40 Vögel gezeichnet) |
| 08-mangel-gras.png | 0cf2211a4 | Mangel: im hohen Gras deckt das Gras den sitzenden Vogel ganz |
| 09-mangel-stamm.png | 0cf2211a4 | Mangel: eine Revier-Mitte liegt in einem Stamm — der Vogel sitzt darin (1 von 4 Proben) |

Zahl (Gesetz `_artenImBild`, Spielgang 3 × 55 s ≈ 1 Spielstunde, Blick reihum 45°/5 s): Bach·Wald·Hang 4 → 6
(bear, deer, forelle, fox, hummel, singvogel), Sprosse ohne Rot. An den Orten des Lesers (Wald·Saum·Hang, kein Ufer)
vorher 4, nachher 3: der Singvogel steht jetzt in jedem Gang, die Säuger streuen; ohne Wasser-Biom fehlt die fünfte Art.
Gefieder: drei braune Keile (Rumpf, Kopf, Schwanz) und zwei Flügel — die Zeichnung trägt das Gesetz nicht.

## leben.tiere.arten S1 — welt 63a67ee555 (Kopf 2ade13f8e4: der Punkt geht, wie er kam · das Reich eines Orts)

| Bild | Kopf | was es zeigt |
|---|---|---|
| 10-arten-vorher.png | welt 4d0c7e085b | Leser-Ort Wald (60,0), 90 s bei Uhr 0.42, feste Kamera 38.78/92.95/−16.02 → 26.81/91.89/−25.06: kein Leib in Reichweite |
| 11-arten-nachher.png | 2ade13f8e4 | dieselbe Pose, frische Welt: drei Rehe im Bild (die Herde in 41–44 m vom Leser-Ort) |
| 12-warte-schwebt.png | Versuch, zurückgenommen | Mangel Singwarte: `_kronenOben` sitzt über der gezeichneten Krone, der Sänger schwebt — offen beim Namen |

Zahl (Gesetz `_artenImBild`, frische Welt je Lauf, 3 Gänge × 3 Leser-Orte à 70 s, Uhr 0.42): Arten ≥ 5 in vorher 5·4·4
(1 von 3) → nachher 4·5·5 (2 von 3); Wald/Saum 1–2 → 3–4 Arten. Die Sprosse nennt arten_im_bild ≥ 5 · biome ≥ 3 ·
spielstunden ≥ 1 · min_px ≥ 200 als Zahlen.
Offen: 3 von 3 (der Fuchs steht 53–70 m von den Leser-Orten, Gründer-Ort nach Feld-Resonanz statt Lebensraum);
Singwarte (`_kronenOben` 0,7–22,9 m über der gezeichneten Krone); die Linse misst Box-Fläche ohne Verdeckung — aus
Augenhöhe decken Gras und Wald die Rehe in 16–40 m.

## leben.wasser.rhythmen — Riff im Bild (welt 35f01383 · 7da323a2 · 4f0fb8fd)

Der Ort der Welt kurz auf −20° (Sonnen-Anker + Riff, `riff-bild.cjs`; danach zurück, Spieler auf −280/−1046), Schelf
1269/10495 in 4,1 m Tiefe, Uhr 12:00, freie Sicht 1,2 m über dem Grund, 4 m vor der dichtesten Korallen-Gruppe.
Riff-Deckung 0,29 (mittel 0,144 ÷ trägt 0,5), Licht am Grund e^(−Kd·z) 0,65 → 208 Ast- und 92 Kuppel-Korallen in den Kacheln.

| Bild | Kopf | was es zeigt |
|---|---|---|
| 13-riff-vorher-kuppel-innen.png | 35f01383 | Acropora steht verzweigt mit hellen Spitzen; die Kuppeln zeigen ihr Inneres (der Ring wickelte nach innen: 0 % der Flächen außen) |
| 14-riff-kuppel-zu.png | 7da323a2 | dieselbe Pose: die Kuppeln geschlossen und beleuchtet (100 % außen); oben noch das Banner des Wort-Wurfs `gestalt.koralle-ast` |
| 15-riff-sauber.png | 4b72be42 (trägt 4f0fb8fd) | nach den Tafel-Wörtern ohne Banner, die nächste Gruppe nach dem Neu-Laden (Kuppeln nah) |

Referenz (verlinkt, nicht kopiert): USGS, gemeinfrei — Porites und Acropora in den Becken des Saumriff-Dachs, Ofu,
Amerikanisch-Samoa: https://commons.wikimedia.org/wiki/File:Porites_and_Acropora_corals_in_American_Samoa.jpg

Eigene Mängel gegen die Referenz: die Kuppeln sind glatt (keine Höcker, keine Polypen-Textur) und tragen eine Farbe; sie
stehen zu groß und zu dominant gegen die Acropora, die zu licht verzweigt (ein Busch statt eines dichten Dickichts);
zwischen den Stöcken fehlt der Schutt und die Weichkoralle; das Wasser tönt alles grün-türkis gleich.

### Riff-Gestalt (welt 56fde4ec, Bild an 62876a77)

| Bild | Kopf | was es zeigt |
|---|---|---|
| 16-riff-gestalt.png | 56fde4ec | derselbe Schelf 1269/10494, 4,1 m, Uhr 12:00, freie Sicht 1,2 m über dem Grund: verzweigte Acropora, die Tafel auf ihrem Stiel (der Schatten der Platte darunter), die Kuppel, der Schutt (Bruchstücke rechts unten) |

Wuchsformen IM BILD am Riff-Ort: 1 → 4 (gezählt im Sichtkegel); in den Kacheln um das Auge: Acropora 212 · Kuppel 49 ·
Tafel 39 · Schutt 60. Die Weichkoralle steht hier nicht — ihr Licht-Band endet bei 0,6, der Grund in 4 m trägt 0,65
(sie gehört in den Dämmer, die Terrasse von 20 m); das ist das Gesetz, kein Fehlen. Brandung am Grund (seegangBett) in
der Bucht 0,10 m/s in 4 m — die Kanten (Tafel 3,6 m/s, Madin 2005) beißen hier nicht.
Eigene Mängel, offen in diesem Kopf: die Farbe der Art fehlt (alles trägt Braun unter dem Grün des Wassers — Band aus
der Quelle offen), die Tafel liest als dünnes Blatt (ihre Ästchen tragen nur L0), die Kuppel noch glatt in der Ferne
(Knollen nur L0), keine Kante zum Sand; das Bild trägt noch die Oberfläche (der Blick der Tür fällt am Riff, weil die
Welt dort keinen Chunk um den Spieler trägt).

### Riff-Farbe (welt 91abb000; Bild an 91abb000, Werkbank neu gestartet)

| Bild | Kopf | was es zeigt |
|---|---|---|
| 17-riff-vorher.png | 56fde4ec | VORHER: derselbe Schelf 1269/10495, Uhr 12:00, freie Sicht 1,2 m über dem Grund — alles Braun unter dem Grün des Wassers, die Kuppel einfarbig grün, mit Oberfläche |
| 17-riff-farbe.png | 91abb000 | NACHHER, ohne Oberfläche: die Acropora mit purpurnen Spitzen (die CP-Morphe), die Kuppel mit rosa Scheitel, die Tafel auf dem Stiel, der Schutt hell |

Gesetz: Bollati et al. 2022 (eLife 11:e73521) — die Chromoproteine (pink, Absorption 565 nm; purpur; blau) sammeln sich,
wo die Symbionten dünn stehen: wachsende Spitzen, Tafel-Rand, Knollen; die Farbe ist ein Polymorphismus der Art (braune
und CP-Morphe). Je Gestalt trägt die Hälfte eine CP-Morphe, ihr Ton aus der Liste der Art. Die Kuppel trägt Knollen
jetzt auch in L1 (16 × 6), ihr Fuß-Ring den graugrünen Algen-Rasen der toten Basis.
Kacheln um das Auge: Acropora 186 · Kuppel 42 · Tafel 34 · Schutt 48 (Wuchsformen im Bild 4; die Weichkoralle steht
nach dem Licht-Band nicht in 2,6–4 m).

Referenz (verlinkt, nicht kopiert): Bollati et al. 2022, Abb. 1 (Farbmorphe der Riff-Korallen):
https://elifesciences.org/articles/73521 · USGS, gemeinfrei, Ofu:
https://commons.wikimedia.org/wiki/File:Porites_and_Acropora_corals_in_American_Samoa.jpg

Eigene Mängel, offen: die Knollen der Kuppel lesen auf 4 m Abstand kaum (Höhe 3,5–7 % des Radius), der Fuß-Ring ist
schmal; die Tafel liest von der Seite als dunkle Scheibe (ihr Rand-CP sieht nur das Auge von oben); das Wasser nimmt
die Farbe mit der Tiefe (exp(−kd·z), gewollt). Leser: leben.wasser.rhythmen#4.
Werkzeug (Akt, C:/mess/werkzeug/leib/riff-bild.cjs): OHNE_UI=1 blendet jedes body-Kind außer dem Zeichen-Canvas für den
Schirm aus; ORT=x,z hält den Schelf fest; die Kacheln am Auge baut der Akt ohne Frist (die stehende Welt gab der
Nah-Streu beim Laden ferner Chunks keine Zeit: 0 Pflanzen in 6 Kacheln).
