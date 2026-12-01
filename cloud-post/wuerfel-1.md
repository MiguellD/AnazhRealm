# Stand-Blatt wuerfel-1 — die Würfel-Linsen an der Wurzel (ZWISCHENSTAND)

Basis: main `ff161c955c5454684f0311725749bf2d18b82a1a`. Messplatz: Cloud, 4 Kerne; je Lauf 2 Kerne (`taskset`) + ein Brenner
(`node -e "for(;;){}"`) auf denselben Kernen, eigenes Netz je Lauf (`unshare -n`, feste Ports kollidieren sonst), zwei Bahnen zugleich.
CI-Befund: 300 rote Läufe „Code-Check“ seit 20.11., rote Zeile nur aus dem Abschnitt des Schritts.

| Linse | CI rot (Läufe, zuletzt) | häufigste rote CI-Zeile | lokal rot k von n | Wurzel | Stand |
|---|---|---|---|---|---|
| Kampf und Maus | 25 (bis 30.11.) | `LF Posten 5: der Biss trifft — biss-weg: jagd — kein Biss im Takt` (15×), `luv-witterung` (4×), `Q11 halten.K3 … keine Messung` + `ABBRUCH _erdbauAkt reading 'some'` (2×) | misst | – | MESSUNG |
| Der Körper steht | 10 (bis 29.11.) | `K6 Leser an der Stufen-Naht: n Punkte antworten null`, `DIE WELT STEHT NICHT nach 2114 Takten` | offen | – | offen |
| Studio-Dither-Blende | 11 (bis 26.11.) | `SLOT-BILANZ: kein slotEntry-/Feld-Rest — {"slotEntry":2,"gruppen":["impostor#fimp:atlas","impostor#fimp:atlas#S"]}` (11×) | offen | Verdacht: zweite Platzierung ohne Abbau — `_archInstanceAdd` überschreibt `entry.instSlots` (stamm/siedlung-instanz.js:728) | LESEN |
| Settlement-Kanal | 16 (bis 1.12.) | `C3 placed=55 ticks=2` · `O Akt Plan-Hash Studio ≠ Welt` · `DORF-LICHT je Meter` | offen | – | offen |
| Persistenz-Härtung Teil 1 | 13 | – | offen | – | offen |
| Fall-Waechter | 20 (16 am 29.11.) | – | offen | – | offen |
| Stand-Takt | 52 | – | offen | – | offen |
| Klang-Linse | 5 | – | offen | – | offen |
| Kreatur-Linse Teil 2 | 10 | – | offen | – | offen |
| Kamera-Laub | 9 | – | offen | – | offen |

Karte 2 gebucht 175 von 1 718 · beanspruchte Sprossen: keine (buchbar 0 Sprossen) · Status ZWISCHENSTAND.
