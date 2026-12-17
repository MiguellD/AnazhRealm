# Funde des Ergänzers bodenhaut — Lauf 1 (17.12., 03:04–03:25)

Auftrag: Befund des Koordinators an `artifacts/werkbank/studio-huelle.skelett-1797471170393.png` (Reise 47/8, Ort 120/-80).
Zahl: Anteil der Bodenfläche (Zeilen unter 20 % der Bildhöhe) mit Helligkeit V = max(R,G,B) > 95 % (242).
Messer: Scratchpad `hell.cjs` (PNG in node, ohne Bibliothek). Die Luma Rec.709 lag in jedem Bild unter 95 % (der Brand ist cremegelb).

## Täter mit Beleg (Abschalten je eines Terms, dasselbe Query)
| Lauf | geändert | V > 95 % |
|---|---|---|
| Koordinator ...393.png | — | 47,2 % |
| lauf1-1 | `horst.thicknessScaleNode = 0` (SSS aus) | 50,7 % — SSS ist NICHT der Täter |
| lauf1-2 | dazu `specularIntensity = 0` | 49,6 % — Glanz ist NICHT der Täter |
| lauf1-3 | `horst.colorNode = rot` | die ganze Fläche rot: es ist der Teil horst-koerper |
| lauf1-4 | colorNode liest die Höhe aus der VORLAGE | **0,00 %** |

Täter: Kern Z. 1185, `horst.colorNode = horstC().mul(positionLocal.y.mul(0.45).add(0.55))`. Nach der Instanz trägt `positionLocal`
die Höhe des Orts (in der Reise hunderte Meter, flach ≈ 0): die Albedo wuchs um 10², alles klemmt weißgelb. Dieselbe Lehre steht
am Halm schon im Kern (`vVorlage`, Z. 1051: „positionLocal ist nach positionNode schon verformt“). Geheilt an der Stelle:
`varying(attribute('position','vec3'))`.

## Geheilt an seiner Stelle im Kern (welt-pruef: 3 Zeilen, Lehren 7/7 + 17/17, FEST; ROT nur „kein Bildpaar“ wie vorher)
1. Albedo-Höhe aus der Vorlage (der Täter, s. o.).
2. Durchlass des dicken Horsts: `thicknessScale = 1,6 · exp(−G·LAD·d)`, G 0,5 (Ross 1981), LAD 20 m²/m³ (im Band 10–60 nach
   Caldwell et al. 1983, Oecologia 59:178 — die Zahl ist gewählt, nicht nachgeschlagen: FUND), d = r_b + 0,45 H aus den Uniformen
   grasRb/grasH (Savanne 0,55 m → 0,4 %, 47/8 0,23 m → 10 %). Je Instanz statt je Satz wäre genauer (Skalierung der Instanz).
3. Körperhöhe: nah 0,15 H (nur die Bestockung unter gezeichneten Blättern), bis 0,55 H, wo der Blattanteil qa auf 0,3 fällt.
4. Der Körper zum Fuß im Eigenschatten (Faktor 0,25 … 1 mit y^1,5) und sein Scheitel zerfällt in Blattspitzen (Discard über
   einer Kante je Richtung aus der Saat) — keine glatte Kuppe, kein Sägezahn am Rand.
5. Der Blütenhalm dünnt mit den Blättern aus (Cook 2007, derselbe Anteil) — fern stand er allein wie eine Nadel.
Verworfen (schlechter im Bild, zurückgenommen): DoubleSide am Körper (lauf1-6: dunkle Sterne), engere Kante (lauf1-7: Heuballen).

## Einbau (nicht in der Seite, nichts geändert)
- `worlds/huelle/skelett.js` `pAus` (Z. 110–133): mit `?reise=B,L` holt das Studio nur die Höhe (`reiseLage`), das Klima nicht —
  `w` sind die Ruhewerte der GROESSEN (850 mm, 25 °C, sommerAnteil 0,85 = Savanne). Die Welt gibt an 47/8
  (planet-core `planetKlima(S, 47°, 8°)`, Bogenmaß): tJahrC 2,6 · niederschlagMm 1 252 · sommerAnteil 0,51 · hoeheKm 0,57.
  Die Bindung legt daraus: C3 (C4 0), Deckung 0,96, Trockenmonate 0, Risse 0 (rissAktiv 0,78 → 0), Kruste 0,002, Streu 535 g/m²,
  Feuer 1 000 a, H 0,38 m, Strauch 7 %, im Winter (saison 0,8) Schnee 1. Die Seite legt also eine Wiese, das Bild zeigt eine
  Savanne, weil das Studio sie nicht fragt. Vorschlag: in `pAus` bei `reise` die Größen mit `buch: "planet-core.js planetKlima …"`
  aus `planetKlima(reisePlanet(...).S, B·π/180, L·π/180, saison)` füllen (ob der Rufer der Fläche in der Welt, studio-bruecke `_entwurfFlaecheRufen`, das schon tut, habe ich nicht gelesen).
- Das Paar (`paar/<sha>.jpg`) liegt nicht: der Griff `reihe --query 'g=bodenhaut&paar=1'` war nicht Teil dieses Auftrags.

## Bilder (dieser Ordner)
lauf1-1/-2/-3 Beleg · lauf1-4 Täter geheilt (0,00 %) · **lauf1-5 = der Stand der Seite (sha 54ed0ef8cac3+88c39676d946), 0,00 %** ·
lauf1-6/-7 verworfen · lauf1-8-flach ebener Grund mit demselben Stand (0,00 %; vorher ...586.png: Kuppen-Teppich).
