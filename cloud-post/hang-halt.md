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
- `_rutschung` (das Volumen) lebt in der Sitzung, die Edits reisen im Stand — `_hangStand`.
- Die Reihe der Edit-Karte zwischen einem Akt „hang“ und einem Graben per Chat, der bei Ankunft schreibt (`_p2pMsgDsl` → `dslRun` →
  `carveVoxel`): der Akt wirkt zu seinem Stempel, das Programm zur Ankunft — wie jeder Feld-Akt neben einem Programm.
- Rodung durch den Spieler ändert die Bestandsdichte nicht (sd ist Funktion des Orts) — `_forestStandDensity`.
- Bild: swiftshader-GPU-Prozess stürzte, die Welt stand nach 3 612 Takten nicht — das Bildpaar am Gerät (Messort unten).

Messort fürs Bildpaar: Rutschung −68/−76 (Fuß −75/−70), Kamera 30 m seitlich, 25 m hoch (−48,5 · 110 · −53 → −70 · 84 · −73),
Mittag, Wetter stormy; vorher ↔ nach 12 Welt-Stunden Sturm.
Stations-Kandidat: `cloud-post/hang-halt-station/` (Diff gegen punkte-maschine 5d7aef80 + BEGRUENDUNG.txt).

## Wartezimmer (ab 00:08 UTC, Kopf e8edac5c)

- GPU-Probe omen-gtx1060 GRÜN: gate:stand-takt 263 s · gate:webgl-probe 52 s (der Probe-Post am Zweig koordination).
- Code-Check: kopf · puls 1/2 (check:statik 680 s) · puls 2/2 GRÜN; voll 1–18 in der Schlange.
- merge-tree e8edac5c gegen main 6a96e908 und gegen buendel-krone-3 1697d150: 0 Konflikte.
- Kandidat gehoben auf punkte-maschine 5d7aef80 (6a30d754 zurückgenommen): wendet sauber, liste Fehler 0, trocken EXIT 0.
- voll am Kopf e8edac5c, drei Rot beim Namen:
  - EIGEN `gate:mp-sync` (voll 1/18): „(e) Peers: der Abdruck der Schreib-Akte … — edits VERSCHIEDEN · bauten gleich · boden VERSCHIEDEN“
    und „(e) Reload: … edits VERSCHIEDEN“ (A 26 Edits für zwei Edits und einen Bau). Wurzel: `_hangRutscht` schreibt direkt, jede
    Seite aus ihrem Ring und ihrem Regen (`_wetterFeldAm` trägt den Eingriff des eigenen Spielers). Schnitt in Arbeit: die Rutschung
    ist ein FELD-AKT (`_feldAkt` art „hang“, reist, wirkt in der EINEN Folge zur selben Welt-Zeit; das Wirken idempotent am Abriss).
  - GEERBT `gate:wetter-wache` (voll 13/18): „(A) KRONE: … Median 0.2 m (Krone 0.2 m)“ — Kopf auf e80f9c5d, geheilt im main 6a96e908.
  - RENNEN `gate:kampf-gefuehl` (voll 14/18): „LF Posten 5: der Biss trifft — biss-weg: jagd — kein Biss im Takt“ — nicht eigen (Post des Koordinators 02:32: ein Rennen am main).

## Kopf 2 (auf main 6a96e908, Post 02:32)

- Schnitt: die Rutschung ist ein FELD-AKT (`_hangTakt` → `_feldAkt` art „hang“, reist über den dsl-Kanal `feld`; `_feldAktFremd`
  nimmt ihn an; `_feldAktWirkt` → `_hangWirkt`): sie wirkt auf jeder Seite zu ihrem Stempel in der EINEN Folge des Felds, das
  Wirken liest den Grund der Zelle (`_hangGrund`: Saat, Gesetz, Edit-Karte — ein Abriss über der Mitte nimmt den Boden), also EIN
  Abriss je Hang, gleich wie oft der Akt kommt. Der Weg `_tatReist` trägt Programme (das Wort des Spielers); der Weg des Brands
  (`_brandEntfachen` → `_feldAkt` reist) trägt die Eingabe einer Seite ohne Programm — derselbe Weg hier.
- Linse: `diag-wasser-leben --selftest` Teil R2 (Familie R): A im Sturm sendet 14 Akte „hang“ → B (trocken, empfängt sie zu ihren
  Stempeln) trägt dieselben 168 Edits Byte für Byte; jeder Akt zweimal (auch nach geleertem `_feldAktGewirkt`): nichts. Mutanten:
  „Rutschung direkt“ (die Gestalt von Kopf 1) → RUTSCHUNG REIST NICHT … (`_hangTakt` → `_feldAkt`); „Wirken ohne Grund“ →
  ZWEI ABRISSE … 336 statt 168 Edits (`_hangWirkt` ohne Grund). Selbsttest 17,4 s.
- Station: Kandidat + warme Welt des Sturms (`r._feldFolgeSteht` im Sturm, wie der Brand am Entfachen): GRÜN gerodet 0,479 m ↔
  bewaldet 0 m, 323 m³, 17 Akte gewirkt; ohne die warme Welt ROT (17 Akte warten in `feldAkte`).
- gate:mp-sync am Kopf 2: GRÜN 269 s — „A gräbt, schüttet und baut per Chat (zwei Edits und ein Bau bei A) — 2 Edits (neben 48
  Edits der Rutschungen im Sturm, `_hangRutscht`)“ · „(e) Peers: … edits gleich · bauten gleich · boden gleich · zug gleich“ ·
  „(e) Reload: … edits gleich · bauten gleich · boden gleich · zug gleich“. Die Bilanz des Gesprächs zählt die Edits des Hangs aus
  dem Abdruck (`abdruck.hang`), der Byte-Vergleich (e) trägt sie ungefiltert.


## Wartezimmer Kopf 2 (ab 02:12 UTC, `hang-halt-2` cd45cb87)

- merge-tree gegen main 6a96e908, buendel-krone-3 1697d150, buendel-krone-4 3e475de7, stadt-zehntausend-4 a69d622d: 0 Konflikte; PROBE-TAG OK.
- GPU-Probe omen: GRÜN (Lauf 46214719080: probe gate:stand-takt · gate:webgl-probe success, post success); Code-Check 46214719094 in der Schlange.
- main 0318bc05 (04:11) und Bündel 5 57fc7043: merge-tree von cd45cb87 gegen beide 0 Konflikte; Bündel 5 berührt keines von `_feldAkt` · `_feldTakt` · `_feldFolgeSteht` · `_hang*` · `_addVoxelEdit`.
- Batterie 46214719094 (03:38): 11 grün · 1 rot · 9 laufend — voll 14/18 `gate:kampf-gefuehl` „LF Posten 5: der Biss trifft — biss-weg: jagd — kein Biss im Takt“ = das benannte Rennen (nicht eigen, das Jagd-Gesetz bleibt unberührt); voll 13/18 Wasser-Leben GRÜN.
- Wartezimmer 02:12–05:13 ohne neue Post nach 04:47 Koordinator. Batterie 46214719094 durch (03:59): 20 grün · 1 rot · 1 übersprungen — voll 1/18 Mehrspieler-Wand GRÜN (Kopf 1 ROT), das eine Rot ist das benannte Rennen voll 14/18. Post 04:47: Kopf 2 fährt im Bündel 6 `buendel-krone-6` 4956efb6.
- Brief-Satz 04:24 (Kern-Köpfe): `node scripts/diag-daten-contract.cjs` GRÜN („DER DATEN-VERTRAG v7 STEHT“) und `gate:fachwerk-contract` GRÜN am Kopf 2; kein Golden bewegt.

## Nächste Sprosse (Post 04:18): leben-formt-planet#3 „Biber staut, Aue entsteht, Wald stirbt im Stau“ — Täter-Zahl

- Gebucht ist #1 (Punkt, 7de938ab); die Front steht an #2 (front-tafel); #3 ist NICHT gebucht (Leiter lückenlos → #3 vor #4).
- Richter #3: R11 Blind-Prüfer (2AFC Bildpaar 0/10 Jahre, Wasserfläche und Totholz, richter-tafel „fehlt“); Zahl der Station S3:
  Wasserfläche vor ↔ nach 10 Spieljahren am nächsten Fluss, `biberGattungen` im Buch.
- Täter (gelesen): tetrapoda-core `GATTUNGEN` trägt wolf · fox · bear · deer — 0 Biber; `stauFelder` (gelaende-core:9209) liest
  den Überlauf aus WERK und Feld-Boden, kein Tier; `_forestStandDensity` ist Funktion des Orts, kein Leser des Staus (kein Totholz).
- Der Schnitt (drei Glieder, EINE Wurzel „das Tier baut ein Werk, das der Stau liest“): die Gattung Biber im Gesetzbuch (additiv,
  Byte-Beweis Lehre 11) · der Damm des Bestands als Werk am Fluss-Abschnitt (derselbe Stau wie der Damm aus dem Verb, G6–G8) ·
  der Bestand des Walds liest den Spiegel (Totholz im Stau). Stand: 0 von 3 Gliedern.
- Gelesen für den Schnitt: `stauFelder` (gelaende-core:9209) sperrt jede Spalte am Boden „samt Edits: ein Damm aus Füllungen steht
  darin“, gewählt je Werk über Wasser (`stauWerkY`, Stamm `_stauFelder` stamm/wasser-zellen.js:2001). Der Biber-Damm tritt darum
  durch DIESELBE Edit-Karte und DENSELBEN Weg wie die Rutschung: ein Feld-Akt (`_feldAkt`, reist, idempotent am Grund), dessen
  Wirken Füllungen quer zum Fluss legt — kein zweiter Stau-Pfad.
- Weiter mit: `node scripts/diag-wasser-leben.cjs --selftest` (Familie R/G: der Damm aus dem Verb G6–G8 ist der Vergleich) ·
  Täter-Zahl der Station S3 im Null-Renderer (stations-richter am Teil „fluss“ der Datei k2-zusammenspiel.js, Z. ≈ 2210–2236).

Karte 2 gebucht 162 von 1 718 · Status ZWISCHENSTAND
