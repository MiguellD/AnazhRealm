# Stand-Blatt wuerfel-1 — die Würfel-Linsen an der Wurzel (ZWISCHENSTAND)

Basis: main `ff161c955c5454684f0311725749bf2d18b82a1a`. Messplatz: Cloud, 4 Kerne; je Lauf 2 Kerne (`taskset`) + ein Brenner
(`node -e "for(;;){}"`) auf denselben Kernen, eigenes Netz je Lauf (`unshare -n`, feste Ports kollidieren sonst), zwei Bahnen zugleich.
Chrome: ab 15:00 der Chrome der CI (puppeteer-core 24.43.1 → Chrome 148.0.7778.97). Der Container trägt als `PUPPETEER_EXECUTABLE_PATH`
Chromium 158, das sich headless als Software-Rasterer meldet → HOLZ-Profil „kienspan“, Ring-Ziel 2 statt 4 (stamm/dirigent-regler.js:514,
:523) — dort fallen die Körper-Selbsttests „wiese“ (K7: 3 statt 29 Chunks einer Stufe) und „ring“ (K8: Ziel 2) blind, in der CI nie.
CI-Befund: 300 rote Läufe „Code-Check“ seit 20.11., rote Zeile nur aus dem Abschnitt des Schritts.

| Linse | CI rot (Läufe, zuletzt) | häufigste rote CI-Zeile | lokal rot k von n | Wurzel | Stand |
|---|---|---|---|---|---|
| Kampf und Maus | 25 (bis 30.11.) | `LF Posten 5: der Biss trifft — biss-weg: jagd — kein Biss im Takt` (15×), `luv-witterung` (4×), `Q11 halten.K3 … keine Messung` + `ABBRUCH _erdbauAkt reading 'some'` (2×) | **0 von 8** (main ff161c95, je 102–121 s) | geschnitten von zwei Bahnen vor diesem Kopf: biss-weg endet mit `kampf-wind` (d55950ed, 29.11. 06:44 — der Wolf windab), luv-witterung mit landmarken-9 12 (im main ff161c95); kein CI-Rot nach c14ec95b | GEMESSEN, kein eigener Schnitt |
| Der Körper steht | 10 (bis 29.11.) | `K6 Leser an der Stufen-Naht: n Punkte antworten null` (Stufen 1122 ×4 an 192.8\|-171.85, 2121 ×2, 0110 ×1), `K6 Rand-Streifen 5–6 von 792 > 25 cm` (×3), `K9 Mutante` (×2) | Chromium 158: Selbsttests „wiese“/„ring“ blind 2 von 2 (Messplatz, siehe oben); mit Chrome 148 „ring“ ROT wie die CI (2 von 4); unter Last mit Chrome 148: bisher **rot 0 von 4** (je 1 205–1 359 s), 4 weitere laufen | K6-Naht: Leser-Lücke `_bodenSichtAt` (stamm/gelaende-boden.js:72–98, Diagonale/zwei Ecken ohne Nachbar) — Verdacht, wird gemessen | MISST (Chrome 148) |
| Studio-Dither-Blende | 11 (bis 26.11.) | `SLOT-BILANZ: kein slotEntry-/Feld-Rest — {"slotEntry":2,"gruppen":["impostor#fimp:atlas","impostor#fimp:atlas#S"]}` (11×) | **vorher rot 1 von 8** (main ff161c95: `{"slotEntry":3,"gruppen":["f:eiche\|2\|0:0",…]}`) → Schnitt im Spiel: rot 1 von 8 (`Σ liveCount 356 → 353`, vorPlatziert) → mit Baseline-Schnitt **rot 0 von 8** (Chromium 158, 2 der 8 vorplatziert) · **rot 0 von 8** (CI-Chrome 148) | **Täter-Klasse im Spiel (latent):** die zweite Platzierung eines platzierten Eintrags überschrieb `entry.instSlots` ohne Abbau (`_archInstanceAdd`, stamm/siedlung-instanz.js:728) — Geister-Slots. Gemessen im Spiel (Null-Welt, Chrome 148): Messort „dorf“ + ein verlangtes Dorf (11 Häuser, `_nachDorfOrientieren` stamm/siedlung-ort.js:1433) → 0 zweite Platzierungen von 3 082, 0 Waisen — der Weg trifft dort ein kaltes Haus; ausgelöst hat die Klasse in der CI die Linse selbst (die Wärme-Pumpe platzierte den Proben-Baum vor, die Probe platzierte ihn noch einmal). Schnitt 1 (Spiel): die Platzierung räumt die alten Marken zuerst. Schnitt 2 (Linse): die Baseline ist die Welt OHNE den Proben-Baum (Σ liveCount minus seine Slots) — die Wärme-Pumpe platziert ihn je nach Takt vor. Neue Probe DOPPEL-PLATZIERUNG: alter Stamm ROT `{"marken":2,"refs":4,"waisen":2}`, Schnitt GRÜN, Selbsttest feuert | GESCHNITTEN · GPU-Probe GRÜN an 8d623a37 (Radeon 890M: pruefbuehne-licht, weltbild-frost:echt, studio-begehen, webgl-probe, bild:dorf@0.5) · Bild vorher 1858daf0 ↔ nachher 8d623a37: die Bauten pixelgleich, 5 066 von 2 073 600 Pixeln anders (0,24 %: Rauch, Feuer, Leute) · Kopf 1 in Vorbereitung auf main 3b5b53e0 |
| Settlement-Kanal | 16 (bis 1.12.) | `C3 placed=55 ticks=2` · `O Akt Plan-Hash Studio ≠ Welt` · `DORF-LICHT je Meter` | offen | – | offen |
| Persistenz-Härtung Teil 1 | 13 | – | offen | – | offen |
| Fall-Waechter | 20 (16 am 29.11.) | – | offen | – | offen |
| Stand-Takt | 52 | – | offen | – | offen |
| Klang-Linse | 5 | – | offen | – | offen |
| Kreatur-Linse Teil 2 | 10 | – | offen | – | offen |
| Kamera-Laub | 9 | – | offen | – | offen |

Karte 2 gebucht 176 von 1 718 · beanspruchte Sprossen: keine (buchbar 0 Sprossen) · Status ZWISCHENSTAND.
