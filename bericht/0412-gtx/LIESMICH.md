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
