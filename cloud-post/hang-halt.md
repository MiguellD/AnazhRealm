# Stand-Blatt der Bahn hang-halt (Cloud) — ZWISCHENSTAND

Sprosse: `karte2.leben.kopplung.leben-formt-planet#2` (Wurzeln halten den Hang), dieselbe Wurzel #4 (Ufer mit ↔ ohne Wölfe).

## Täter-Zahl (gelesen an main e80f9c5d)

- Station: die Stations-Datei k2-zusammenspiel der Leiter LF (Zweig punkte-maschine), ABTRAG_AN ≈ Z. 2181:
  Höhe `r._voxelSurfaceY` an 24 Hang-Orten (12 Wald sd ≥ 0,7, 12 offen sd < 0,5, Klasse „hang“ tan ≥ 0,36) vor ↔ nach
  20 Takten `_gameLoopTick` im Wort „stormy“; die Rutschung fragt drei Namen der Welt (darunter `_rutschung`) — an main trug keiner Code.
- Täter: das Gelände kennt keinen Abtrag (stamm/gelaende-boden.js:316 „keine Erosions-Simulation“, gelaende-core `hoehe` ohne
  Regen- und Wurzel-Term). Δh = 0 m an 17 Hang-Orten.
- Das Fenster der Station: 20 Takte zu 1/60 s = 0,33 s Welt-Uhr; der Tag dauert 3 600 s (DAY_LENGTH_DEFAULT_MINUTES 60), also
  8 Spiel-Sekunden Sturm. Der Regen der Stärke 1 trägt 10 mm/h (gelaende-core `ABFLUSS_CN.mm`). In 8 s fallen 0,02 mm — kein
  Gesetz der Welt bewegt darin einen Hang: die Station braucht ein Fenster in Sturm-STUNDEN (Kandidat folgt unter
  `cloud-post/hang-halt-station/`).

## Schnitt (in Arbeit, WIP-Stand)

EIN Hang-Gesetz im Gelände-Kern (`HANG`, gelaende-core: Bodenart aus der Körnung → φ', c', K_s; Bodentiefe dünnt 35°–45°; der
Regen füllt den Hangboden als linearer Speicher, die Interzeption der Deckung mindert ihn; Standsicherheit der unendlichen
Böschung mit Wurzel-Kohäsion 1–15 kPa nach Bestandsdichte, γ = ρ · die Schwere der Welt `state.gravity`). Der Wirt (`_hangTakt` im Takt `_loopWeatherAndGrowth`) trägt
Zellen à 8 m im Ring 400 m um den Spieler, 256 Zellen je Takt, 128 neue; FS < 1 → `_hangRutscht`: Abriss und Ablagerung am
Fuß über die EINE Edit-Karte (`_addVoxelEdit`), Volumen-treu. `_rutschung(x, z)` nennt das abgegangene Volumen.
Gerodet ↔ bewaldet ist derselbe Regler (`_forestStandDensity`, Brand-Narbe `_brandNarbe`).

## Gemessen (Null-Renderer, Richter-Teil der Station wörtlich, 17 Hang-Orte um 0/0)

| Kopf × Station | Urteil | Zahl |
|---|---|---|
| main e80f9c5d × origin | ROT | Δh 0 m, kein `_rutschung` |
| main e80f9c5d × Kandidat (12 h) | ROT | Δh 0 m — das Fenster allein trägt nichts |
| hang-halt × origin (8 s) | ROT | Δh 0 m — 0,02 mm Regen sättigen nichts |
| hang-halt × Kandidat (12 h) | GRÜN | gerodet 0,479 m ↔ bewaldet 0 m, 323 m³, 17 Rutschungen |

Kosten: `_hangTakt` 0,041 ms je Takt im Stand (256 Zellen), 0,73 ms bei 128 neuen Zellen; Ankunft ohne Sturm: 0 Rutschungen.

Linse: `diag-wasser-leben --selftest` Teil R (der Wirt in node, in check:statik, +4,8 s): an main ROT „KEIN HANG-GESETZ … kein
`_hangTakt`“; am Kopf GRÜN, Mutanten „Bewuchs ohne Deckung“ → WURZEL OHNE HALT, „Hang ohne Gesetz“ → KEIN ABTRAG.

## Offen (mit Adresse)

- Flächen-Abtrag (RUSLE, mm je Sturm): die Edit-Form (Zylinder r ≥ 1 m) trägt keine mm-Senkung — Edit-Karte `_addVoxelEdit`.
- #4 Ufer-Erosion mit ↔ ohne Wölfe: fluvial, nicht diese Wurzel — Station S4 (`bestand`).
- Mehrspieler: jeder Peer rechnet das Gesetz, die Rutschung käme doppelt — gate:mp-sync.
- `_rutschung` (das Volumen) lebt in der Sitzung, die Edits reisen im Stand — `_hangStand`.
- Rodung durch den Spieler ändert die Bestandsdichte nicht (sd ist Funktion des Orts) — `_forestStandDensity`.
- Bild: swiftshader-GPU-Prozess stürzte, die Welt stand nach 3 612 Takten nicht — das Bildpaar am Gerät (Messort unten).

Messort fürs Bildpaar: Rutschung −68/−76 (Fuß −75/−70), Kamera 30 m seitlich, 25 m hoch (−48,5 · 110 · −53 → −70 · 84 · −73),
Mittag, Wetter stormy; vorher ↔ nach 12 Welt-Stunden Sturm.
Stations-Kandidat: `cloud-post/hang-halt-station/` (Diff gegen punkte-maschine 5d7aef80 + BEGRUENDUNG.txt).

## Wartezimmer (ab 00:08 UTC, Kopf e8edac5c)

- GPU-Probe omen-gtx1060 GRÜN: gate:stand-takt 263 s · gate:webgl-probe 52 s (probe-post/hang-halt/e8edac5c.md).
- Code-Check: kopf · puls 1/2 (check:statik 680 s) · puls 2/2 GRÜN; voll 1–18 in der Schlange.
- merge-tree e8edac5c gegen main 6a96e908 und gegen buendel-krone-3 1697d150: 0 Konflikte.
- Kandidat gehoben auf punkte-maschine 5d7aef80 (6a30d754 zurückgenommen): wendet sauber, liste Fehler 0, trocken EXIT 0.
- voll am Kopf e8edac5c, drei Rot beim Namen:
  - EIGEN `gate:mp-sync` (voll 1/18): „(e) Peers: der Abdruck der Schreib-Akte … — edits VERSCHIEDEN · bauten gleich · boden VERSCHIEDEN“
    und „(e) Reload: … edits VERSCHIEDEN“ (A 26 Edits für zwei Edits und einen Bau). Wurzel: `_hangRutscht` schreibt direkt, jede
    Seite aus ihrem Ring und ihrem Regen (`_wetterFeldAm` trägt den Eingriff des eigenen Spielers). Schnitt in Arbeit: die Rutschung
    ist ein FELD-AKT (`_feldAkt` art „hang“, reist, wirkt in der EINEN Folge zur selben Welt-Zeit; das Wirken idempotent am Abriss).
  - GEERBT `gate:wetter-wache` (voll 13/18): „(A) KRONE: … Median 0.2 m (Krone 0.2 m)“ — Kopf auf e80f9c5d, geheilt im main 6a96e908.
  - RENNEN `gate:kampf-gefuehl` (voll 14/18): „LF Posten 5: der Biss trifft — biss-weg: jagd — kein Biss im Takt“ — nicht eigen (alle.md).

Karte 2 gebucht 162 von 1 718 · Status ZWISCHENSTAND
