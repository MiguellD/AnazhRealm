# Übergabe GTX 1050 — 1.12. (Konto-Wechsel), ZWISCHENSTAND · Karte 2 gebucht 173 von 1 718

## Auftrag (Koordinator „Radeon Koordinater Optimierung“, Brücke session_01Ga8nXEyjPy1JyS6NDhCnBn)
mp-folge-3 = der Wurzelschnitt hinter „(e) Reload … boden VERSCHIEDEN“ und dem Feld-Stillstand B in gate:mp-sync, auf main c14ec95b
(mp-folge-2 ist seit 30.11. 13:56 gelandet). Beweis: auf 2 Kernen vorher ROT ↔ nachher GRÜN, n ≥ 5; dann 10× auf 2 und 10× auf 8 Kernen.
WIP [skip ci]; kein Vorprüf-Kopf vor 1.12. 09:30.

## Stand
- Heiler: 0 %. Diagnose-Zweig `mp-folge-3-wip` 54cca29232 (auf 8c3f9673): Linse in scripts/diag-mp-sync.cjs druckt je
  abweichender Boden-Stelle Gedächtnis ↔ frische Spalte ↔ Felder, die Kacheln je Seite, Bestellungen, Voxel-Faden-Zähler (nur Ausgabe).
- Tafeln: koordination bericht/3011-mess-blatt/ (wuerfel-tafel.txt, tor-zeiten.txt).
  Würfel 4 Kerne swiftshader (CI-Last) 10×: Kopf 8c3f9673 ROT 5 · main 92425427 ROT 4. Kopf: 0× edits (mp-folge-2 heilt die Klasse),
  3× Feld-Stillstand B, 2× Reload boden. Tor-Zeiten main 92425427: 127/127, 108 GRÜN, 105 GRÜN ≤ 480 s.

## Die zwei Täter (beim Namen)
(a) Nach dem Reload bestellt niemand Gau 0,0: „Gau 0,0: kein Bild“, Gau-Revier und Gau-Zeile FEHLT; Hydro beantwortet (4/4),
    Voxel-Faden lebt (chunk-mesh-result vor 2,4 s). B steht: Rate 0,00 Welt-s je s. Zu lesen: wer den Gau beim Boot bestellt und
    warum der Reload-Pfad diesen Leser auslässt.
(b) gelaende-core `hydroRegion(L,x,z)`: fehlt die Kachel, `return h` (Heimat) — still „kein Fluss“, das Feld `surf` der dichteSpalte
    weicht ab (A 74,85 ↔ B 79,88). B trägt nach dem Reload 2 von A's 5 Kacheln (fehlen -1,-1 · -1,0 · 0,-1). Schnitt: der Leser
    BESTELLT die Kachel und wartet, statt ohne sie zu antworten (kein fail-soft).
Widerlegt: der Spalten-Gedächtnis-Verdacht (`_terrainColumnContextIn`) — Gedächtnis = frisch auf beiden Seiten.

## Werkzeug (Scratchpad dieser Sitzung, st/)
- mess-nacht.sh: Läufe unter dem GPU-Schloss mit CI-Vorfahrt, Deckel, Waisen-Kill, eine TSV-Zeile je Lauf. Modi diag/diag8/kern2.
  Affinität `cmd start /wait /affinity` VERLIERT den Exit-Code → rc aus dem Log (ist eingebaut). 0x55 = 4 Kerne (reproduziert die CI),
  0x5 = 2 Kerne (zu langsam: B rechnet nach dem Reload nie ein Feld-Ereignis, 5/5 ROT — kein sauberer Zeuge).
- schub-blatt.sh: Schub nach koordination mit 40-Hex-Wache. LEHRE: ein leeres $C in `push origin $C:refs/heads/x` LÖSCHT den Zweig
  mit Exit 0 — so fiel koordination am 30.11. 15:15:52 durch mich (wiederhergestellt ab 0ff56699, nichts verloren).
- Bäume: C:\mess\k8c3 (8c3f9673, echte node_modules), C:\mess\m924 (92425427, Verbindung).

## Weitere offene Punkte (nicht heute)
ID-Kollision `architectureNextId` (siedlung-satz.js:1362) · leben.pflanzen.arten#1 Pose · Aufräumen .wt-rauch/.wt-halb, lokaler Zweig mp-folge-2.
