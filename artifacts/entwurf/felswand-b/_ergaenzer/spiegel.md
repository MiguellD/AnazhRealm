# Felswand B — DER SPIEGEL, Gesetz gegen Gesetz (Ergänzer, 17.12. 03:28–03:40; Baum platz2, Zweig `felswand-spiegel` von `origin/platz3-a215`)

Entscheid des Koordinators: die Platte der Seite entfällt; die besseren Gesetze der Seite HEBEN das Fels-Buch des Bodens.
Der vorige Spiegel (Seite gegen Einbau, 16.12.) liegt als `spiegel-1612.md` daneben.

## Was dem Hang der Welt zum Fels fehlt (Bild `wv2-rot.png`, reise 30 120, gegen `bild.jpg`)

Der Hang ist eine GLATTE, dunkle Fläche (Grundton Y 0,22), über die feine dunkle Linien laufen. Die Linien liegen im Abstand von
ein bis zwei Metern dicht und parallel und schwingen in großen U- und V-Bögen über die ganze Wand. Das liest sich als Höhenlinien
einer Karte, nicht als Fels. Es gibt keine Stufe, keinen Absatz, keinen Block, keinen Wurf eines Schattens, keine Kante in der
Silhouette; Klüfte sind Strichel in der Farbe. Ein Granit (Gestein 3) hat keine Bänke: er steht in Großplatten zwischen steilen
Klüften und schalt parallel zur Wand ab (Gilbert 1904, Bahat 2005). Das Bild der Seite ist selbst schwach (Pfeiler, senkrechte
Patina-Streifen, Schatten-Flecken ohne Kante), trägt aber genau das, was dem Hang fehlt: Körper mit eigenem Schatten.

## Die Tabelle (gleicher Satz: Gestein 3 Granit · Wand 60–70 m, Hang 70° · Entwurf `TYPEN["Granit-Bigwall"]`, hoehe 65, saat 7)

Gerechnet in node aus beiden Kernen: `spiegel-zahl.cjs`, `granit-faltung.cjs`, `schalen-winkel.cjs` (alle hier im Ordner).

| Gesetz | Entwurf (index.html) | Buch der Welt (Datei:Zeile) | Zahl Entwurf | Zahl Welt | Urteil |
|---|---|---|---|---|---|
| Bankung | `massiv` Z.395, Schalen Z.423–426 (Granit ist `massig` 1,0: keine Bank) | `felsGeoGestein` gelaende-core.js:8187 (te Z.8198, Falte Z.8195), `bankYO` :8283, `felsLageO` :8571 | Schalen 1,68 m dick, Fuge = Isolinie eines Felds F(x/55, y/90): Winkel zur Höhenlinie Ø 54,1°, 770/899 > 20° | Bänke 1,90 m waagrecht (Einfallen −1 der Tafel gelesen als 0°), Fuge = Höhenlinie: Winkel Ø **0,00°**, max 0,00° (899 Proben) | HEBEN |
| Faltung am Granit | — (Granit faltet nicht) | `felsGeoGestein` :8195 `f = max(faltung des Orts, θ/60)` | keine Falte | Feld-Faltung 1 an **249 von 249** Granit-Orten (5 Saaten): Chevron λ 64,3 m, Amplitude 24,3 m, Schenkel 60° | HEBEN (die Wurzel, s. u.) |
| Kluftscharen und Blockmaß | `massiv` Z.399–421: Zellen 30 · 8,6 · 2,1 m, je Zelle eine Kluftfläche ±15–35°; Risse Z.428 alle 3k = 48 m | `felsKantenO` :8884 (Kluft 3,2 m × 0,6–1,6, nur Farbe); `wandKoerper` :9073 J = 6,1·1,9/0,4 = 29 m, Sprung ±1,0 m | Relief der Haut −18,0 … 2,3 m (20,3 m), Kanten > 0,3 m in 23,4 % der 0,5-m-Schritte | Kluft als dunkler Strich 5 % ihres Abstands, kein Versatz in der Fläche | HEBEN |
| Versatz und Überhang | `massiv` Z.410: Kopf bis 14° vorkragend, Zelle ±3,3 m; Nische Z.436–443 | `felsWandZO` :8950 (Schollen 17 m, ±1,4 m, Rippe 1,35/Kehle 0,66) — im Bildpunkt NUR die Normale, stoff-material.js:2571–2588 | Versatz als Geometrie mit Wurf | Spanne des Körpers 2,0–10,3 m (`WAND_SPANNE`), Silhouette und Schatten 0 m | HEBEN; die Nische NICHT (s. Funde) |
| Kantenrundung | `punkt` Z.563–565: r = 0,56 + 0,67·(1 − e^(−Alter/30 ka)) = 0,82 m (nur im geschichteten Zweig) | `WAND.kante` :8916 / :8953 = 0,12 m fest; `felsFarbe` Rinde an konvexer Kante :9418 | 0,82 m, wächst mit dem Alter | 0,12 m, ohne Alter | HEBEN (Alter), im massigen Zweig des Entwurfs fehlt sie: ERGÄNZEN |
| Gesteinsfarbe je Art | `PARAMETER.hell` Z.81: Granit 0,38 (Hapke 1993: 0,3–0,4) | `felsBasisGestein` :8349 → `felsBasis` :8331 kappt auf `FELS.grundMax` 0,22 (:8026) | Y 0,38 | Grundton Y **0,220**, harte Bank 0,228, weiche 0,136 | HEBEN (die Kappe je Gestein aus der Tafel) |
| Patina und Flechte | `derive` Z.263–269: τ Patina 307 a, τ Flechte 596 a, je FLÄCHE ihr Alter (`_mv.alter`, `fels().texp`) | `felsAnwitterung` :8368 (Rinde 1 − e^(−Alter/180), EIN Alter je Szene), Flechte :9456–9465 (Flecken λ 2,4 m) | Alter je Fläche: frischer Ausbruch hell, alte Platte Rinde | ein Alter für die ganze Wand | HEBEN (Alter der Fläche) |
| Nässe | `nass` Z.1252 (Regentage aus der Saat, τ 20 h) | stamm/stoff-material.js:1051 `_naesseTakt`, Nässe aus dem Wetter der Welt | Saat-Regen | Wetter der Welt | LESEN |
| Halde | `derive` Z.211–226 (Fisher/Lehmann, Geschichte dA/dt) | `wandKoerper` :9085–9095 (Statham 35°, Anteil je Stufe) | Halde 3,32 m hoch nach 15 ka (r 0,016 mm/a) | Halde 1,6 % je 5,7-m-Stufe, keine Geschichte | ERGÄNZEN (Geschichte) |
| Schnee in Bänken | `schneeAnteil` Z.1060–1065: nur wo n.y 0,42–0,8 (Simse) | stoff-material.js:1273–1291 Decke über dem Belag nach Gewicht | Schnee auf Absätzen | Decke der Welt | LESEN (Decke) — Simse trägt sie erst, wenn die Geometrie sie trägt |
| Licht und Eigenschatten | Großform ist Geometrie, wirft selbst (Z.430); AO nur für Risse unter der Masche | Körper nur als Normale (stoff-material.js:2571), Kavitäts-AO :1174–1182 | Schatten der Platten im Bild (Beweis Mitte/rechts) | kein Wurf aus Bank oder Kluft | HEBEN (folgt aus Zeile 3/4) |

## Die EINE Wurzel der geschwungenen Streifen

**gelaende-core.js:8195** in `felsGeoGestein`: `f = Math.max(faltung des Orts, θ/FALTUNG.grad)` — das Feld `faltung` des Orts
(planet-core.js:3777, 1 ab Gebirgs-Hub 400 m) faltet JEDES Gestein, auch den Granit, dessen Tafel-Zeile mit Verkürzung 0,03 ausdrücklich
flach liegt. Der Granit steht am Bogen-Pluton (ortGestein :8223), also immer im Orogen: in 5 Saaten tragen **249 von 249** Granit-Orten
Faltung 1, das heißt Chevron-Falten mit λ 64,3 m, Amplitude 24,3 m und Schenkeln von 60° (`granit-faltung.cjs`). Auf einer Wand von
60 m liegt so genau ein Faltenbogen: das sind die U-Bögen im Bild. Dazu kommt **:8198**, `te` aus `einfallen` −1: die Tafel meint „Schalen
folgen der Wand“ (Gilbert 1904, Martel 2017), der Leser macht daraus waagrechte Bänke. Eine waagrechte Bank auf einer glatten Fläche IST die
Höhenlinie: Winkel Fuge ↔ Höhenlinie 0,00° an allen 899 Proben. Der Körper (`felsWandZO`) kommt nur als Normale an (stoff-material.js:2571), und
`wandKoerper` stuft das Netz entlang derselben `felsBankY(h)`, also wieder entlang der Höhe. Beide Verdachte stimmen, sie sind eine
Ursache: das Buch zeichnet am massigen Gestein eine Schichtung, die es nicht hat, als Schnitt über eine glatte Fläche.

## Der Beweis ohne Welt

`spiegel-beweis.png` (Zeichner `spiegel-bild.cjs`, node, 4 s). Drei Felder, je 60 × 60 m, Hang 70° mit Rinne und Rippen, Sonne links oben, Wurf im Höhenfeld:
links das Buch der Welt am Granit des Orts (`felsGeoGestein(3, 1)`, `felsWandZ` als Normale, `felsBasisGestein`): die Höhenlinien-Bögen
des Spiels, nachgestellt. Mitte der Entwurf wörtlich (`massiv` als Geometrie, Albedo 0,38, Patina nach Alter): Fels mit Platten, Klüften,
Absätzen, Schatten, aber 22 % der Zellen tragen eine Ausbruchnische, die sich als Rundbogen-Tor liest. Rechts gehoben, die Nische in 4 % der Zellen:
liest sich als Granitwand, die Linien sind weg. Ehrlich offen: der Zeichner ist ein Höhenfeld-Schattierer in node, nicht der Einbau der
Welt, und die Belichtung ist heller als im Spiel. Der Weg über `werkbank studio huelle.skelett bild` wurde nicht gefahren: er zeigt die Seite,
nicht das Fels-Buch des Bodens.

## Funde (gehen nicht in den Schnitt)

- Die Ausbruchnische des Entwurfs (`massiv` Z.436–443) ist bis 7 × 1,68 = 11,8 m tief und in 22 % der Mittelzellen gesetzt: im Bild ein Tor.
  An der Seite zu heilen (Tiefe ≤ eine Schale, Anteil nach Stock et al. 2012), nicht ins Buch zu heben.
- `FELS.grundMax` 0,22 gilt für jedes Gestein; Granit 0,3–0,4, Kalk 0,4–0,55 (Hapke 1993; Entwurf Z.81) liegen darüber.
- Der massige Zweig des Entwurfs (`punkt` Z.547–559) ruft die Kantenrundung nicht.

## Der Schnitt für EINEN Macher

**Datei:** gelaende-core.js, **Funktion** `felsGeoGestein` (:8187) und `bankYO` (:8283); sonst nichts. Kein neues Modul, kein Flag.
1. `:8195`: das Feld des Orts faltet nur Gestein, das Schichtung trägt. Die Tafel-Zeile sagt es selbst: `einfallen < 0` (Schalen folgen der
   Wand) oder `gitter === 1` (Säulen) faltet nicht, `f = 0`. Turbidit, Gneis und Schiefer bleiben byte-gleich (ihre θ und Felder unverändert).
2. `:8198` mit `bankYO`: für `einfallen < 0` trägt `G` `schale = true`, und `bankYO` nimmt statt `y + te·h1` das Schalen-Feld des Entwurfs
   (`massiv` Z.423: `s = 1,7 · F(h1/55, y/90) + 2` in Bänken, F = Summe aus drei Oktaven Rauschen). Im Shader ist das die EINE Probe im
   Rausch-Atlas, die `felsWelleO` (:8903) schon liest, an zweiter Skala; im Netz liest `wandKoerper` (:9083) dieselbe Funktion, also stuft
   auch die Geometrie nach Schalen statt nach Höhe.
- **Die Zahl:** Winkel Fuge ↔ Höhenlinie am Granit, Ø **0,00° → 54,1°** (Fugen schräg zur Höhenlinie > 20°: 0 → 770 von 899);
  Schenkel der Falte am Granit **60° → 0°** an 249 von 249 Orten. Prüfbar in node in < 1 s mit `spiegel-zahl.cjs` und `schalen-winkel.cjs`.
- **Kosten je Bildpunkt:** +1 Abfrage im Rausch-Atlas und ≈ 6 ALU im Fels-Zweig, nur für Gestein mit Schalen; der Knick-Zug (≈ 12 ALU)
  fällt dort weg. Netto ≈ 0. Das ist aus dem Ausdruck geschätzt, nicht am Gerät gemessen: der Macher nennt die ms seines Tauschs.
- Das Heben der Großform (`massiv` als Geometrie im Netz statt `felsWandZO` als Normale) ist der zweite, größere Schritt. Er folgt
  diesem Schnitt und gehört NICHT in denselben Kopf.
