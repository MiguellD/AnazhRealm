# Station: die hängende Probe (OMEN GTX 1060, 28.11.2026)

Auftrag Koordinator Radeon (Konto 22), 22:56: die Klasse „hängende Probe“ an der Wurzel schneiden, dann platten#1 und gebirge#1 mit `--akte`.

## Die Wurzel beim Namen

**Beleg:** platten#1 als Hand-Lauf am e80f9c5d (Slot plattena, Sitzung `roh/e80f9c5d-gtx/sitzung-20261128-105604/strom.ndjson`, 1 166 Zapfen).

- Die Probe reist zweimal [0,0] → [0,2600] → [0,0], das letzte Mal in 7 s (09:59:43Z → 09:59:50Z, Ring 4 → −1 → 4).
- Ab 09:59:56Z steht der Spieler 16 min bei [0,0]: Ring 4, Chunks **81** (vorher 90), `offen` springt je Takt zwischen `["chunkBau"]` und `["chunkBau","satzSchrumpft"]`.
- In dieser Zeit schreibt die Probe **0 Zeilen**, und `gerendert` steigt von 3 715 auf 26 168 (+24/s). Der Heap sägt alle ≈ 20 s zwischen 340 und 900 MB.

**(a) Die Leine** (`punkte.cjs` `weltSchritt`, e20826e1): Sie zählte „Bilder +N“ (`_gpuLeine.gerendert`) als Schritt der Welt. Jede wartende Schleife der Probe zeichnet aber selbst (`__weltStehtWarten` → `__seitenTakt`). Der einzige „Schritt“ in 16 min waren diese Bilder, darum feuerten weder die Stille noch der Deckel bis zum Slot-Ende.

**(b)(1) Der Deckel der Welt** (`scripts/lib/welt-boot.cjs:442` `deckel`): Er zählt einen Gang nur ohne Offenes. Sein Hänge-Zähler (`still` > 3600) begann neu, sobald das JSON von `_weltOffen` wechselte. Das flackernde Offene hielt `__weltStehtWarten` (ausgabe-aufnahme.cjs:343) darum ewig in der Schleife.

**(b)(2) Warum `chunkBau` nie schließt — der gelesene Kandidat ist am Gerät WIDERLEGT (Zählung unten), der Täter steht offen:** `stamm/gelaende-chunks.js:953–959` `_fetchOrRequestChunkMesh` verwirft die Antwort des Fadens, wenn sich `_pegelMarke` im Roundtrip änderte. Seit gezeiten trägt die Marke die Gezeit-Stufe (`stamm/wasser-hydro.js:359`, `gelaende-core.js:9194`: Stufe 5 cm, ab t = 0 an der Springtide ≈ 0,9 m/h). Wechselt die Stufe schneller, als der Faden antwortet, bestellen die Meer-Chunks endlos neu und verwerfen jede Antwort.

## Der Schnitt

**pm `meisterkarte-quelle/punkte/punkte.cjs`** (Blob 4d7c87ce → 0e42ef87, Diff `punkte-leine.diff`):

1. **Bilder sind kein Schritt.** `weltSchritt` zählt nur Weg ≥ 1 m, Ring und Chunks, die stiegen. `gerendert` bleibt im Strom, als Leser des Preises.
2. **Die Ruf-Wache der Sitzung** (`rufWache`): EINE je Sitzung vor der Werkbank. `WERKBANK_PORT` der Probe ist ihr Port, sie reicht jeden Ruf Byte für Byte weiter, samt `x-rufer`. Stirbt die Probe, schließt sie den Ruf, und die Werkbank bricht ab. Reißt die Werkbank, reißt sie den Ruf mit, eine erfundene Antwort gibt es nie. Je Ruf hält sie Weg, Name (`name` · erste Funktion · Datei), Beginn und Pose. Zapfen und Grundstellung rufen weiter direkt.
3. **Der stehende Ruf.** Steht ein Ruf länger als der Grund-Deckel der Probe und tut die Welt so lange keinen Schritt (Weg · Ring · Chunks · Bild im Loop, nie die Zeilen der Probe), tötet die Leine. Die Zeile lautet dann „Deckel N s gerissen: der Ruf /bild auge-….png steht seit S s (Pose px … · pz …) ohne Schritt der Welt nach L s — beendet, UNGEMESSEN“. Fällt die Probe vorher an der Stille, hängt die Stille-Zeile „— es stand der Ruf …“ an.

**Spiel `scripts/lib/welt-boot.cjs`** (Diff `welt-boot-deckel.diff`, auf e80f9c5d):

4. **Das Flackern ist kein Bau.** Der Hänge-Zähler zählt, solange irgendetwas offen ist, und nur ein Gang ohne Offenes setzt ihn zurück. Die Akte sagt „offen {…} seit N Gängen ohne Pause“ statt „ohne Bau-Ereignis“. Bei gleichbleibendem Offenem zählt er Takt für Takt wie bisher (haenger: 3601).

## Gemessen

- **Selbsttest pm** `punkte.cjs selbsttest --ohne 3c` am pm 1577088d: Basis **290/290 GRÜN** (7,7 min), Kandidat **291/291 GRÜN** (8,1 min, neu: „LEINE DER STEHENDE RUF“). Die Mutante (Kandidat mit der alten Leine: Bilder ein Schritt, kein stehender Ruf) ist **ROT genau an den Tätern**: Der stehende /bild (5 s, Bilder ohne Loop) „misst“ mit Zeilen (h) und ohne (z) nach 5,1 s GRÜN, und das Gesetz „Bilder +N“ fällt.
- **Zeilen des Kandidaten:** h → „Deckel 2 s gerissen: der Ruf /bild auge-geologie-platten.png steht seit 2.8 s (Pose px 0 · py 1800 · pz 2600) ohne Schritt der Welt nach 2.9 s — beendet, UNGEMESSEN“. z → „… Stille seit 1.9 s nach 2 s (…) — es stand der Ruf /bild auge-geologie-platten.png steht seit 1.9 s (Pose …) — beendet, UNGEMESSEN“.
- **Wand** `punkte.cjs liste` Basis ↔ Kandidat: **byte-gleich**, 1 364 739 Zeilen, 1976 Stationen · 420 Kriterien · fehlt 15 · Fehler 2 auf beiden Seiten, ROT-Zeilen 679 ↔ 679.
- **Selbsttest Spiel** `node scripts/lib/welt-boot.cjs --selbsttest` am e80f9c5d + Schnitt: GRÜN (1 min 45 s), neuer Fall „Bau FLACKERT … DIE WELT HÄNGT: flackert nach 3601 Takten — … seit 3601 Gängen ohne Pause“. Die Mutante (alter Zähler + neuer Fall) ist ROT „kein Wurf nach 8000 Gängen“. „Bau HÄNGT“ (gleiches Offenes) steht wie vorher bei 3601. `prettier --check` ist sauber.
- **(b)(2) am Gerät gezählt** (GTX 1060, e80f9c5d, Treiber `zz-gezeit-zaehle.cjs`, Hand-Slots gzv/gzk je 205 s): Die Reise wurde nachgestellt ([0,0] → [0,2600] → [0,0] → [0,2600], dann sofort [0,0], danach 90 s `__seitenTakt`). Ohne Kamera: 324 Aufträge an 162 Schlüssel (je ≤ 2), **0 verworfen**, **0 Gezeit-Stufenwechsel** (die Gezeit-Stunde steht bei 0,0007), Welt steht nach 31 s. Mit der Kamera an der Pose (0, 1800, 2600) wie `__weltStehtWarten`: 324/243, **0 verworfen**, 0 Wechsel, Welt steht nach 33 s, Heap 345–609 MB. → Kein Spiel-Schnitt gezeit-chunk-marke (Koordinator 23:5x).

## Ehrlich offen

- **Der Täter von „chunkBau schließt nie“ an platten#1 ist nicht benannt.** Zwei Nachstellungen stehen, der echte Lauf nicht. Verdacht (gelesen, ungemessen): Die abgebrochene Auge-Race (`k2-planet.js:693` „kein Bild im Deckel der Leiter“) lässt /bild in der Werkbank weiterlaufen, während die Probe ihre Stichprobe (`r._planetAuftrag`) über denselben Faden fährt. Ab jetzt nennt die Leine den stehenden Ruf selbst.
- **Die Leinen-Probe am Gerät (platten#1 Lauf b mit dem Kandidaten) ist nicht gefahren.** Der pm-Kopf 6a30d754 (00:19, Schwellen-Satz) bricht beim Laden: „planet.wetter.fremde-atmosphaeren S1: der Richter trägt eine Zahl — das Soll gehört K.soll“. Slot leinep 00:23, Lauf b EXIT 2 nach 8 s. Gemeldet; die Fahrt folgt, sobald der pm lädt.
- **Gerätezeit einer legitimen Probe:** Ein Ruf, der länger als der Grund-Deckel steht, während die Welt keinen Schritt tut (z. B. eine lange Rechnung in EINEM /eval ohne Reise), fällt jetzt beim Namen. Vorher hielten ihn Zeilen der Probe oder gezeichnete Bilder. Die Wand liste zeigt keine Änderung am Plan; ob am Gerät eine Station daran fällt, zeigt die nächste Runde am gesetzten Kandidaten.
- **welt-boot `deckel`:** Ein Bau, der mehr als 3600 Gänge am Stück irgendetwas offen hält, ohne dass das Offene einmal leer wird, wirft jetzt „DIE WELT HÄNGT“. Bisher hielt ihn jeder Wechsel des Offenen am Leben. Gemessen ist das nur im Selbsttest; CI und Gerät sprechen am Vorprüf-Kopf.
