# landmarken-9 — die unterste ungebuchte Sprosse der Leiter (30.11., gelesen mit luecken.cjs an pm c628b4f9)

Leiter: `leben.pflanzen.arten` (Pflanzenarten aus EINEM Wachstumsgesetz). `luecken.cjs` liest für sie keine gebankte Sprosse über einer
Lücke; die Trocken-Buchung (`vision/buche-2.cjs --trocken`) nennt S 1: 0 — „Richter ROT an Radeon 890M am 45bad33f“ (der alte main,
vor Kopf 10).

## S 1 — leben.pflanzen.arten#1 (die unterste, ungebucht)

| Teil | Stand |
|---|---|
| Gesetz | Kopf 10 (88107ab7, im Bündel heil-13): 10 Gattungen zeichnen ihre eigene Gestalt (`_foundryPresetFor`). Zwei leihen noch: Zypresse → Tanne, Palme → Weide (GATTUNG_OFFEN, mit Grund). Kopf 11 (in Arbeit, auf Kopf 10): Kiefer und Erle wachsen auf ihrer eigenen Ertragstafel. |
| Station | an der punkte-maschine gesetzt (f9fed916, arten#1) — der Kandidat von landmarken-9 (d4f3655e → 64fe5be9) |
| Fach | der Hand-Lauf an der Radeon mit der Pose der GTX 1050, nach der Landung von heil-13 (der Koordinator) |
| Satz der Quellen | European Atlas of Forest Tree Species 2016 · Tallo, Jucker et al. 2022 · Gort et al. 2010 Tab. IV · Pretzsch 2009 (Kronen-Mantel) · WBR 86 Tab. 3, Niedersachsen (Ertragstafeln: Kiefer Wiedemann 1953 S. 11, Erle Mitscherlich 1945 S. 6) |

## S 2 — leben.pflanzen.arten#2 (die nächste darüber)

Umfang „10² Arten, gezogen aus EINEM Merkmalsraum (Saat → Art), keine Tabelle“. Tiefe „≥ 90 % als echte Wuchsform erkannt (Baum, Strauch,
Gras, Kletterer, Sukkulente, Farn, Moos)“. Richter „100 Saaten → Wuchsform-Blindtest; Silhouetten-Paare unterscheidbar ≥ 95 %“.

| Teil | Stand |
|---|---|
| Gesetz | FEHLT GANZ. Kein Gesetz zieht eine Art aus einer Saat: die Arten sind 12 Hand-Gestalten in foundry-core PRESETS (der Beleg der Karte: „kein Gesetz erzeugt Arten“). Von den sieben Wuchsformen trägt der Kern vier als `kind` (tree 11, shrub 1, grass 2, fern 2); Kletterer, Sukkulente und Moos haben kein Wuchs-Gesetz. |
| Station | keine |
| Fach | keins: der Wuchsform-Blindtest (100 Saaten) und die Silhouetten-Paare (≥ 95 %) brauchen Bilder am Gerät |
| Satz der Quellen | Díaz et al. 2016, Nature 529: 167–171 (das globale Spektrum: Größe und Blatt-Ökonomie als die zwei Achsen aus sechs Merkmalen) · Kattge et al. 2020, TRY · Raunkiær 1934 (die Lebensformen) |

Der Schnitt, den diese Bahn als Nächstes für S 2 baut: der Merkmalsraum nach Díaz 2016 (die zwei Achsen) als EIN Gesetz im Kern,
Saat → Merkmale → die Parameter der Studio-Art, für die vier Wuchsformen, die der Kern schon trägt. Kletterer, Sukkulente und Moos
bleiben beim Namen offen, bis ihr Wuchs ein Gesetz hat.

## S 2 — die Kette, die ein Gesetz Saat → Art speisen muss (gelesen am Kopf 11 a794a04e, Datei:Zeile)

Eine Art ist heute ein Regler-Vektor und eine Phänotyp-Zeile. Das Gesetz von S 2 zieht beides aus der Saat. Jede Zeile unten
ist eine Tafel je Art, die es dann erzeugen muss statt nachschlagen:

| Tafel je Art | Ort | was ein Gesetz aus Merkmalen liefern muss |
|---|---|---|
| Regler `s` {api, delta, slim, trop, leaf} | foundry-core.js:4744 PRESETS | der Zug auf den zwei Achsen → die fünf Regler |
| Phänotyp aus den Reglern | phyto-core.js:2440 `treePhenotype` | liest die Regler schon, trägt also bereits ein Gesetz |
| Welt-Maß `ph.hoeheM` | foundry-core.js PRESETS `ph` | H (m) der Achse „Größe“ |
| Kronen-Zeile der Konifere | phyto-core.js:3563 FOREST_PACK.crown, :3581 kronenForm, :3585 schlank | heute 4 Nadel-Arten mit Hand-Zeile; eine gezogene Konifere bricht laut (`konifereKroneAnteil`, :2597) |
| Ertragskurve | phyto-core.js:3322 FOREST_ERTRAG | 9 Tafeln (Kopf 11); eine gezogene Art hat keine |
| Strauch-Wuchs | phyto-core.js:2955 STRAUCH_WUCHS | eine Wuchsform, kein Zug |

Die Quellen der Zahlen, an denen das Gesetz hängt: die Verteilung der Erde je Merkmal. TRY File 81 (Anmeldung) und die Global Wood
Density Database (Zanne et al. 2009, Dryad doi 10.5061/dryad.234, CC0) sind beide offen lizenziert. Der Download verlangt bei beiden
ein Konto: Dryad antwortete am 30.11. auf `/api/v2/files/94836/download` mit 401. OFFEN beim Namen: ohne diese Zahlen setzt diese
Bahn keine Konstante der Achsen (keine erfundene Spanne).
