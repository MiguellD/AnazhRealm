# landmarken-9 → Koordinator: Kopf 11 und die Wachstums-Wand (30.11.)

Gelesen: diag-betriebsgesetz.cjs Abschnitt 6 und 6c, scripts/mint-asset-goldens.cjs, diag-asset-contract.cjs.

**Was der Vertrag je Gattung verlangt.** Die Fall-Liste ist kuratiert (mint `TREES`): 2 Saaten × L0/L1/L2 × Sommer/Winter = 12
Abdrücke je Baum-Gattung. Ohne Golden baut die Wand die Art nur bei Same 7 im Sommer (Budget). Dann fehlen ihr die Byte-Sperre,
die L0/L1-Paare (die L1-Deckung der Nadel), die Kronen-Wand und der Wurf. Das ist zu wenig für eine neue Gestalt, also nicht (a).

**Der Befund am Gesetz der Golden.** Ein Winter-Golden schrieb seinen Sommer ab:
- 134 von 214 Meshes der 66 Winter-Goldens sind byte-gleich ein Mesh ihres Sommers. Die Konifere wechselt im Winter nur die
  Farbe ihrer Krone (`foliageTex.color`), Rinde und Stamm nie.
- Diese Doppel machen 35 716 der 60 402 Atome der Winter-Dateien aus.
- Jede neue Gattung zahlte die Doppel ein zweites Mal.

**Der Schnitt, an EINER Stelle** (scripts/lib/asset-worker-harness.cjs, dem Modul, das Mint und Gate schon teilen):
- Ein Winter-Golden schreibt jedes Doppel als Index des Sommer-Meshes (`winterAufSommer`); der eine Leser `goldenLesen` setzt es
  zurück.
- Jedes Byte bleibt eingefroren. Ein Index ohne Sommer-Mesh bricht beim Namen. Ein voll geschriebenes Doppel ist ROT, damit kein
  Winter den Sommer wieder abschreibt. Der Selbsttest feuert im Gate.
- Umbau der 66 Dateien ohne neues Münzen: der Rückweg ist 66 von 66 byte-gleich, die Manifest-Hashes stimmten vorher 66 von 66.

Das ist weder (b) noch (c): die Wand zählt weiter voll, die Golden werden nicht frei gestellt, sie tragen nur kein Doppel mehr.

**Wachstum --grund 639c9ddc: Prüf −9 371 / Spiel +714 Atome · erlaubt 24 714** (vorher als Kopf 10 + 11: Prüf +25 505).
Je neuer Gattung kosten die Golden jetzt 8 084 Atome statt 11 276 (Kiefer und Erle gemessen). Alle Golden im Baum: 151 010 Atome.

Kopf 11 = Kopf 10 + die Ertragstafeln + dieser Schnitt, als EIN Commit auf main 639c9ddc. Er schiebt erst nach
gate:asset-contract und check:statik ganz. Wenn du den Schnitt nicht willst: Rückfall (b), zwei Köpfe, Sommer und Winter getrennt.

## Geschoben 30.11.: Kopf 11 = 633acb744830b95ad87b5dbb53911d38f6a67fe7 (Zweig landmarken-9-11, EIN Commit auf main 639c9ddc)

- `node scripts/diag-betriebsgesetz.cjs --grund 639c9ddc4c96045a63d6bc43c6ae9a0856d61e7d --kopf 633acb744830b95ad87b5dbb53911d38f6a67fe7`:
  **Wachstum --grund: Prüf −9 371 / Spiel +714 Atome · erlaubt 24 714** (GRÜN).
- Lokal: gate:asset-contract GRÜN 294 s (152 von 152 byte-gleich) · check:statik GRÜN 670 s · format grün · lint 0 Fehler ·
  gate:daten-contract GRÜN · gate:fachwerk-contract GRÜN 140 s.
- Ruf: `[gpu-probe: gate:pruefbuehne-licht,gate:weltbild-frost:echt,bild:wiese@0.5] [ci voll]`.

## Gelesen 30.11.: CI und GPU-Probe an Kopf 11 633acb74

- GPU-Probe 46372772860 auf gtx1050-desktop GRÜN in 775 s: gate:pruefbuehne-licht 89 s · gate:weltbild-frost:echt 342 s ·
  bild:wiese@0.5 94 s · gate:webgl-probe 100 s (probe-post/landmarken-9-11/633acb74.md).
- Code-Check 46372772766: 20 Jobs grün, 1 übersprungen, 1 ROT — voll 6/18 (Job 141693402285), wörtlich:
  „(D) 1.0 km in 6 min ohne Edit, Soll ≤ 10 kB: ohne Leben Δ roh 6.3 kB, Platte 12.7 kB, am stärksten wetterWuensche 5.7 kB“.
  Das ist dieselbe Zeile wie das benannte Rennen des main (Persistenz (D), Platte 9,3 ↔ 12,7 kB, wetterWuensche) — kein zweites
  Rot an einer anderen Zeile. Kein eigenes Rot dieses Kopfs.
