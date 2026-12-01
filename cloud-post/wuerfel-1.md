# Stand-Blatt wuerfel-1 — die Würfel-Linsen an der Wurzel (ZWISCHENSTAND)

Basis: main `ff161c955c5454684f0311725749bf2d18b82a1a`. Messplatz: Cloud, 4 Kerne; je Lauf 2 Kerne (`taskset`) + ein Brenner
(`node -e "for(;;){}"`) auf denselben Kernen, eigenes Netz je Lauf (`unshare -n`, feste Ports kollidieren sonst), zwei Bahnen zugleich.
CI-Befund: 300 rote Läufe „Code-Check“ seit 20.11., rote Zeile nur aus dem Abschnitt des Schritts.

| Linse | CI rot (Läufe, zuletzt) | häufigste rote CI-Zeile | lokal rot k von n | Wurzel | Stand |
|---|---|---|---|---|---|
| Kampf und Maus | 25 (bis 30.11.) | `LF Posten 5: der Biss trifft — biss-weg: jagd — kein Biss im Takt` (15×), `luv-witterung` (4×), `Q11 halten.K3 … keine Messung` + `ABBRUCH _erdbauAkt reading 'some'` (2×) | **0 von 8** (main ff161c95, je 102–121 s) | geschnitten von zwei Bahnen vor diesem Kopf: biss-weg endet mit `kampf-wind` (d55950ed, 29.11. 06:44 — der Wolf windab), luv-witterung mit landmarken-9 12 (im main ff161c95); kein CI-Rot nach c14ec95b | GEMESSEN, kein eigener Schnitt |
| Der Körper steht | 10 (bis 29.11.) | `K6 Leser an der Stufen-Naht: n Punkte antworten null` (Stufen 1122 ×4 an 192.8\|-171.85, 2121 ×2, 0110 ×1), `K6 Rand-Streifen 5–6 von 792 > 25 cm` (×3), `K9 Mutante` (×2) | 2 von 2 an der Frist 900 s (CI braucht 14,5 min ohne Last); unter Last zwei Selbsttests blind: `„wiese“ K7 … grün (blind!)`, `„ring“ K8 … grün (blind!)` | Verdacht: der Täter wird NACH `warteAufWelt` gepflanzt — Wiese und Ring sind dann schon gebaut (scripts/diag-koerper-stand.cjs:1443); K6-Naht: Leser-Lücke `_bodenSichtAt` (stamm/gelaende-boden.js:72–98, Diagonale/zwei Ecken ohne Nachbar) | MISST (Frist 2 700 s) |
| Studio-Dither-Blende | 11 (bis 26.11.) | `SLOT-BILANZ: kein slotEntry-/Feld-Rest — {"slotEntry":2,"gruppen":["impostor#fimp:atlas","impostor#fimp:atlas#S"]}` (11×) | vorher misst | **TÄTER IM SPIEL:** die zweite Platzierung überschreibt `entry.instSlots` ohne Abbau (`_archInstanceAdd`, stamm/siedlung-instanz.js:728); die Welt platziert den kalten Proben-Baum in der Wärme-Pumpe, die Linse platziert ihn danach noch einmal; im Spiel derselbe Weg: `_nachDorfOrientieren` (stamm/siedlung-ort.js:1433) baut das schon gesetzte nächste Haus ein zweites Mal → Geister-Slots. Schnitt: die Platzierung räumt die alten Marken zuerst (EIN Chokepoint). Neue Probe DOPPEL-PLATZIERUNG: am alten Stamm ROT `{"marken":2,"refs":4,"waisen":2}`, mit Schnitt GRÜN `{"marken":2,"refs":2,"waisen":0}`, Selbsttest (Platzierung ohne Räumen) feuert | GESCHNITTEN (Worktree), Messung nachher folgt |
| Settlement-Kanal | 16 (bis 1.12.) | `C3 placed=55 ticks=2` · `O Akt Plan-Hash Studio ≠ Welt` · `DORF-LICHT je Meter` | offen | – | offen |
| Persistenz-Härtung Teil 1 | 13 | – | offen | – | offen |
| Fall-Waechter | 20 (16 am 29.11.) | – | offen | – | offen |
| Stand-Takt | 52 | – | offen | – | offen |
| Klang-Linse | 5 | – | offen | – | offen |
| Kreatur-Linse Teil 2 | 10 | – | offen | – | offen |
| Kamera-Laub | 9 | – | offen | – | offen |

Karte 2 gebucht 175 von 1 718 · beanspruchte Sprossen: keine (buchbar 0 Sprossen) · Status ZWISCHENSTAND.
