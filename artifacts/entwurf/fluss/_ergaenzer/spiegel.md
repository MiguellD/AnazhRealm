# Fluss — SPIEGEL an der Seite 3f169e2e94 und am Kopf der Linie d54a353931 (ergaenzer-fluss, 17.12. abends)

Die Zahlen sind mit `_ergaenzer/spiegel-kopf.cjs` am Kopf d54a353931 neu gemessen (2 080 Glieder, drei Saaten; Ausgabe `spiegel-kopf-d54a.txt`). Sie gleichen denen vom Kopf b490f1eb94 auf jede Stelle. `windungBuch` der Seite liest `G.MAEANDER` lebend, also misst die Zeile Windung den heutigen MAEANDER (gelaende-core Z. 3000).
Das Paar steht in `paar-probe.cjs` (node, dieselbe Lage wie im Skelett-Studio) und im Bild `paar/c0982442bc76+e08b4f007fa8.jpg`.

**heben offen: 6 → 5** (Art des Wassers und nass dunkler gehen auf lesen, der Querschnitt im Bogen kommt neu dazu) · **gemessen 8 von 28**.

| Gesetz | Seite (Z.) | Buch (Datei:Z. am Kopf d54a353931) | Urteil | Zahl |
|---|---|---|---|---|
| Breite bordvoll (Parker 2007) | Kern derive | gelaende-core.js:1747ff flussForm | lesen | Seite/Buch 1,05 (0,53–1,11; 1 639/2 080 im Band) |
| Tiefe bordvoll | derive | flussForm | lesen | 0,90 (0,80–1,59; 1 325/2 080) |
| Korn D50 | WELT.rechne | gelaende-core.js:2063 kornSohle | lesen | 0,82 (0,42–1,00); Kern stellt auf τ*/τ*c 0,55 (funde #12) |
| Bordvoll/Mittel | BORDVOLL | gelaende-core.js:1747 flussAbflussVoll | lesen, **der Faden fehlt** | 1,00 an 2 080/2 080; `LINIE_BUECHER.flussLaeufe.welt` Z. 1815–1827 reicht kein qBord |
| Auen-Breite | rechne | auenBreite | lesen | 64 Sätze 1,79 (Klemme btal) |
| Windung (Schumm 1963) | derive | gelaende-core.js:3016 windungSchumm, MAEANDER 3000 | lesen | Seite/Gesetz 1,16 (1,02–1,22; 2 073/2 080) · Bahn/Gesetz 1,00 |
| λ = 11 w | derive | MAEANDER.lambdaBreiten | lesen | = Breite |
| Froude | derive | — | ergänzen | die Welt kennt kein U |
| Spiegel/Sohle längs | bauLinie | samen-core.js:1652 entwurfLinieLage | lesen | Bahn 1,00 (1 983/2 080) |
| Art des Wassers 0/1/2 | bauLinie (bahn.fall) | samen-core.js:1630–1650 entwurfLinieFall | **heben → lesen** | dasselbe Gesetz (S ≥ 0,2; waterfallSlope + MinDrop; Kante 0,715 y), die Welt reicht es jeder Bahn (1732) und dem Paar (1831) |
| Licht im Wasser (Lichtnetz ≤ 1,5×, F₀ 0,0204) | zeichnerVon | stamm/bild-sicht.js:1470 _ensureHydroSurfaceMaterial | **heben** | in stamm/ kein Lichtnetz, keine Kaustik |
| Durchsicht K_d | zeichnerVon | — | ergänzen | die Welt trägt keine Trübe je Lauf (funde LISTE 7) |
| **Querschnitt im Bogen** (neu) | Kern Z. 510 profil, Z. 558 a | gelaende-core.js:16793 kanalQuer | **heben** | Seite: Querneigung am Gleithang 3,3·h/r_c bei r_c = 2 w (Odgaard 1981: 4–5) · Welt: 0 im Bett, die Bank 0,7 (35°) |
| Grund unter dem Werk | bauLinie | samen-core.js:1734 linieGrund | lesen | — |
| Albedo der Gesteine | Kern Z. 1666 ALBEDO | gelaende-core.js:2486–2492 SEDIMENT_STUETZ/sedimentFarbe | **heben** | die Welt nimmt Farbe aus der Palette ohne Albedo-Quelle; die einzige Tafel mit Quelle ist FORM_STOFF Z. 543 (Vulkan) |
| nass dunkler (Lekner & Dorf 1988) | Kern Z. 1671 ALBEDO.nass | schmiede-core.js:3756–3766 nass | **heben → lesen**, Zwilling offen | Buch 0,572 · Seite 0,57 bei A 0,3, dieselben Zahlen (r_e 0,066, n 1,333). Der Zeichner der Seite rechnet noch selbst, weil T kein `nass` reicht |
| Korn quer, Narbe, Strand | bauLinie stoff() Z. 1991 | gelaende-core.js:2110 korn (Bett Z. 2164) | **heben** | die Welt: kornBett gleich über die ganze Bett-Breite |
| Galerie-Wald | — (nur Schau) | phyto-wald FOREST_PACK.ufer | lesen, **UNGESEHEN** | das Paar trägt keine reise (skelett.js:1066), also 0 Bäume rechts — Schnitt platz53 A246 |
| Totholz | bauLinie Z. 2251 | — | ergänzen | Tor d.w > 3 schließt 1 318/1 565 kleine Glieder (funde #13) |
| Uhr | bewege | samen-core entwurfWerkSetzen | lesen | — |
| Mäander-Geschichte | simSchritt | gelaende-core.js:5868 flussLaeufe | **heben** | die Bahn hat die Windung (A244), aber kein Alter und keine Schlute |
| Verträge, Lehren, Schnitt, Ansichten | — | samen-core | lesen / ergänzen | welt-pruef GRÜN, Bindung 10/10, Kern 15/15 |

## Das Paar (Schritt 0 und letzter Schritt), Merkmale von bild.jpg

| Merkmal | rechts? | wo es verloren geht |
|---|---|---|
| 1 Kiesbank mit Geröll | Steine ja, Bank nein | Die Steine baut `build`: im Rahmen 1920×1080 stehen 2 465 kiesel-fern (Median 5,2 px, 1 755 davon ≥ 4 px im unteren Drittel) und 3 kiesel (27 px). Die BANK hat die LAGE nicht: samen-core.js:1834–1842 legt eine Masche von 4 m (F.w/12) und eine symmetrische Parabel, also ist der Strand vom Spiegel zur Krone eine einzige Masche. In der Welt ist es kanalQuer (Bank 35°) |
| 2 flaches, klares Wasser mit Spiegelung | ja | gespiegelt wird nur Himmel, kein Baum (Grund: Merkmal 4) |
| 3 geschwungenes Ufer | nein | LAGE: samen-core.js:1826–1828 setzt z = Ziel für alle 65 Zeilen. In der Welt ist es der symmetrische kanalQuer |
| 4 Galerie-Wald mit Stämmen | nein | Griff/Spiegel: ohne `?reise` kein Wald des Buchs (skelett.js:1066–1067). Mit `reise=48,10` antwortete der Browser des Gasts nicht binnen 25 s |
| 5 heller Dunsthimmel | anders | Himmel der Welt; nicht Sache der Seite |
| 6 grüner Hang rechts | nein | LAGE: jenseits der Rinne flach auf der Krone (samen-core.js:1842) |

Vorher (Kern unberührt) 1 von 6 ganz, dazu die Steine ohne Bank; nachher dasselbe Bild. Die Seite hat sich nur in Zeilen des SPIEGELS geändert, der Kern-Block ist byte-gleich. Der echte Ort ohne Paar (`g=fluss&ort=3582,-11334`, Bild studio-4470-huelle.skelett-15.jpg) zeigt Wasser, links Kies, rechts Sand mit gerader Kante, keinen Baum und keine Bank. Das ist dieselbe Fräse.

## Am Lauf der Welt (17.12. abends, origin/welt 341fbe06f3, Seite 1db125a42b, Paar `paar/c0982442bc76+027aa9fa0bbd.jpg`)

Gesehen: `paar-rechts-2130-entwurf.png` (nur Seite) ↔ `paar-rechts-2130-buch.png` (nur Buch), Ort reise 60,120 128/5376. Gemessen: `paar-probe.cjs` (neu auf laufWahl + entwurfLinieLage).

| Merkmal bild.jpg | rechts? | wo es verloren geht |
|---|---|---|
| 1 Kiesbank mit Geröll | nein | Grund − Spiegel −0,60 m flach von n −24 bis +26 m (kanalQuer Z. 16961): 1 309 Kiesel der Seite im Rahmen (Median 5,3 px), alle unter Wasser — HEBEN Kiesbank |
| 2 flaches klares Wasser | halb | die Seite zeigt den Kies 0,6 m tief, das Buch-Wasser ist undurchsichtig blau und deckt es — HEBEN K_d |
| 3 geschwungenes Ufer | nein | die Bahn: 7 Zeilen auf 48 m, 13 von 20 Punkten im See, Bogen/Sehne 1,000, w/r_c 0,048 — Satz an laufWahl (samen-core Z. 1798) |
| 4 Galerie-Wald | ja | 145 Bäume des Buchs (Erle 86 …), die Seite zeichnet keinen |
| 5 Himmel | anders | nicht Sache der Seite |
| 6 grüner Hang | nein | jenseits der Kante flach brauner Boden (+1,0 bis +1,6 m) |

Merkmale 1 von 6 → 1½ von 6 (Wald gewonnen, Klarheit an das Buch-Wasser verloren). heben offen 5 → 9: Licht im Wasser · Durchsicht K_d · Querschnitt im Bogen · Kiesbank · Albedo · Korn quer · Mäander-Geschichte · Wandern über Jahre · Altarme und Gürtel.
