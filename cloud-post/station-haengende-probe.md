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

## Nachtrag 29.11. 01:0x — die Leinen-Probe am Gerät und der Schnitt -2

**Leinen-Probe** (GTX 1060, platten#1 Lauf b am e80f9c5d, Kandidat `punkte-leine.diff`, Slot leinep2): Die Probe fällt nach **327 s** (vorher 16 min bis zum Slot-Ende): „Deckel 327 s gerissen: Stille seit 97.7 s nach 327 s (kein Lebenszeichen …)“. Die Zeile nennt **keinen Ruf**. Das Werkbank-Log zeigt beim Tod der Probe zwei offene `/bild` und ein `/umstellen` („endete 0.0 s nach dem Tod des Rufers“). Strom: der letzte Schritt der Welt um 23:36:49Z (Chunks 81, Ring 4 an [0,0]), danach flackert `chunkBau` ↔ `chunkBau+satzSchrumpft` bis zum Ende — dieselbe Signatur wie am 28.11.

**Warum die Ruf-Wache blind war:** `meisterkarte-quelle/punkte/stationen/seite.cjs:32` `const W = Number(port) + 20000` — der Läufer aller k2-Proben rechnet den Port der Werkbank selbst aus {PORT} und liest `WERKBANK_PORT` nie. `k2-same.js:250` las schon `Number(process.env.WERKBANK_PORT) || H.W`.

**Der stehende Ruf von platten#1:** `stationen/k2-planet.js:693–697` `auge` = `Promise.race([M.auge(…), Timer])`. Gewinnt der Timer („kein Bild im Deckel der Leiter“), bleibt `H.ruf("/bild")` offen und wird nie abgebrochen. Der `/bild` wartet in `__weltStehtWarten` auf eine Welt, die an [0,0] mit der Kamera bei (0, 1800, 2600) nie steht; die nächsten Rufe der Probe stehen dahinter.

**Der Schnitt -2** (`punkte-leine-2.diff`, auf pm 4d7c87ce-Blob von punkte.cjs):

5. `seite.cjs:32` und die 8 Läufer in g1/g2, die nur die Werkbank der Sitzung rufen (g1.js:1209, g2.js:345 · 490 · 965 · 1253 · 1511 · 2393 · 4416): `Number(process.env.WERKBANK_PORT) || Number(port) + 20000` — EINE Zeile je Läufer.

**Wand -2:** `punkte.cjs liste` Basis ↔ Kandidat: 1976 Stationen · 420 Kriterien · fehlt 15 · Fehler 2 gleich, ROT-Zeilen 679 ↔ 679. Es ändern sich nur die Zeilen des Läufer-Texts und die 632 Code-Abdrücke der Stationen, die ihn tragen. `punkte.cjs selbsttest --ohne 3c`: **GRÜN 291/291** (8,0 min).

**Offen beim Namen (bleiben, mit Grund):**

- Die vier Läufer, die mit `werkbankTor(W)` eine EIGENE Werkbank starten, brauchen den echten Port: g2.js:1195 · 2823 · 4341, g5.js:3759.
- Die 40 Shell-Vorlagen `W=$(( {PORT} + 20000 )); export WERKBANK_PORT=$W` überschreiben den Port der Wache: g1.js:1199 · 3761 · 3783 · 4397; g2.js:332 · 481 · 950 · 1186 · 1242 · 1470 · 1654 · 1887 · 2191 · 2204 · 2228 · 2240 · 2369 · 2815 · 4333 · 4410 · 4760 · 4908 · 4927 · 5020 · 5853 · 5866 · 6094 · 6177 · 6216 · 6579 · 6652 · 6887 · 6958 · 6972; g3.js:98; g4.js:438 · 447; g5.js:11 · 18 · 3489. Eine davon (g1.js:3761) startet selbst eine Werkbank. Dort hält weiter die Stille der Leine, ohne den Namen des Rufs.

**Das Flackern** (gelesen): `satzSchrumpft` schreibt `stamm/siedlung-bauten.js:2192–2198` `_chunkSatzVerdichten` (`ueberSeit` = Takt, solange die Kapazität über Schwelle × Ziel liegt; −1 nach `ruheTakte`). Es ist das Echo des Chunks, der immer neu eintritt. Das Offene, das nie schließt, ist `chunkBau` = `voxelMeshPending` (`stamm/gelaende-chunks.js:942/954/975`). Die Zählung mit dem echten `/bild` der Probe (Treiber `flacker.cjs`) folgt.

## Nachtrag 29.11. 03:5x — die Flut hält nichts; das Auge bricht seinen Ruf ab (`punkte-auge.diff`)

**A/B an der GTX 1060** (main 6a96e908, die Pose von vulkan#1, Sprung nach [0,0] ohne Einschwingen; Roh: OMEN p3/n2411/wechsel fl0.txt · fl1.txt):

| | /bild-Antwort | voxelMeshPending 0 | das Offene leer |
|---|---|---|---|
| ohne Flut (fl0) | 19,2 s | 6 s | 13 s |
| mit Flut (fl1, 40 s planet-ort: 358 800 Aufträge in 1 495 Runden) | 21,3 s | 5 s | 14 s |

Die Chunks verhungern nicht, und die Flut hält den /bild nicht auf (+2,1 s). Den Chunk stellt EIN Auftraggeber: `_tickVoxelChunkStreaming` gelaende-chunks.js:2999 → `_ensureVoxelChunkAt` :2069 → `_acquireVoxelChunkBuild` :1556 (324 Aufträge auf 164 Schlüssel, je Schlüssel ≤ 3). Ein Spiel-Schnitt im voxel-worker entfällt.

**Der Schnitt** (`punkte-auge.diff`, pm cf6ec628 = punkte-maschine bc026856 in diesen drei Dateien):

6. `M.auge(name, pose, o, frist)` trägt seinen Deckel `{ bis, grund }` selbst: an `bis` (M.uhr) bricht es seinen Ruf ab. Der Weg: AbortSignal → `H.ruf(weg, o, signal)` (seite.cjs) → `werkbankRuf`; die Ruf-Wache trägt den Abriss weiter (res close → up.destroy), die Werkbank bricht /bild ab, wenn ihr Rufer geht. Die Antwort ist dann `{ bild: null, grund: "… (der Ruf brach ab)" }`. Treffer des grep über stationen/: **9 Rennen** M.auge ↔ Timer, alle in dieser EINEN Form: k2-planet 7 (:693 Helfer der Leiter → platten · vulkan · gebirge · unterwelt · lagerstaette · inneres · einschlag), k2-zusammenspiel 2 (:7456 Helfer · :7840 same-erdsaat-ort).
7. **Die Pose am Grund** (vulkan#1 3/3 „Ziel Blickziel verdeckt von Gelände in 9.32 m“, Sicht 0,0 %: Auge y 95, Ziel y 88 als feste Zahlen, das Ziel lag unter dem Grund). **Von den 9 Rennen tragen 7 eine feste Pose.** Die 4 am Grund (vulkan · gebirge · unterwelt · lagerstaette) bekommen `M.amGrund(x, z, auf, lx, lz, ziel)`: Auge und Ziel stehen über Grund (werkbank /bild `+h` = `_voxelSurfaceY + h`), dazu die EINE Blick-Wahl (`wahl` 42 wie `freiePose` in g1.js). Die 3 im Orbit (platten · inneres · einschlag, 1800 m) stehen über jedem Gelände und bleiben. Die 2 Rennen in zusammenspiel tragen Posen aus der Welt (x.pose, lv.ort) oder einen Messort.

**Wand:** `punkte.cjs liste` Basis cf6ec628 ↔ Kandidat: 1976 Stationen · 420 Kriterien · fehlt 15 · Fehler 2 gleich. Es ändern sich nur die Zeilen des geschnittenen Texts und die 601 Code-Abdrücke der Stationen, die ihn tragen. `selbsttest --ohne 3c` **GRÜN 291/291** · `zensus --pruefe` GRÜN 367 · `pruefer --selbsttest` 36/0.

## Nachtrag 29.11. 05:4x — das Auge zuerst (`punkte-auge-zuerst.diff`, auf pm cfbc6958)

**Gerätezeile platten#1 am Diff -3** (GTX 1060, main 6a96e908): die Leiter hängt nicht mehr (7 Leitern in 217 s statt 16 min). Richter ROT nur am fehlenden Bild, Preis GRÜN p95 25,11 ms. Was die 208 s stand:

- (a) Das Auge kam als letztes Glied NACH seinem Deckel (platten augeBis 58 s auf M.t0, die Arbeit davor lief am Gerät bis ≈ 67 s) und bekam 0,5 s. Von den 7 Augen trugen 2 ein Bild.
- (b) Die Werkbank brach nur kooperativ ab („endete 25,3 · 46,0 · 30,3 s nach dem Tod des Rufers“). Das schneidet der Vorprüf-Kopf welt-boot-deckel 2 + werkbank-abbruch.

**Der Schnitt (Koordinator, Entscheid b):** eine Leiter ARBEITET in ≤ 60 s; ihr Auge davor trägt höchstens A. Die EINE Tabelle ist `M.AUGE_A` { grund 15 · orbit 25 }.

- Je Leiter steht `auge: { name, art, pose }` in der Kopfzeile. Sie reist im Text der Leiter mit (`stuecke` k2-planet.js:538).
- `M.vorAuge(L)` fährt nach `rafferStellen` und vor dem Rennen der Leiter. Danach rückt `M.t0` um die GEMESSENE Augen-Dauer vor: jede absolute Frist der Arbeit bleibt Byte für Byte, der Deckel der Leiter beginnt nach dem Auge (= sekL + Auge).
- Ein Auge über A bricht seinen Ruf ab: „Auge > A s — der Ruf brach ab“. Die Arbeit läuft trotzdem voll.
- Die ZEIT-Zeile nennt beides getrennt: `@@PUNKTE@@ ZEIT <id> <t> s · Auge x s · Arbeit y s` (seite.cjs `H.schritt(n, zu)`; kein Leser parst sie).
- Die 7 `augeBis` der Umfänge fallen, ebenso der Helfer `auge` und `auge1` der platten-Leiter. Das Glied in der Arbeit liest `M.bildVorab`.

**Wand** (Basis cfbc6958): liste 1976 · 420 · fehlt 15 · Fehler 2 gleich; selbsttest --ohne 3c GRÜN 291/291; zensus --pruefe 367; pruefer 36/0.
