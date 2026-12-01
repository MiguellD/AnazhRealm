# Die Vor-Schub-Tafel — was eine Bahn VOR dem Schub lokal fährt

Stand 2026-12-01 13:39 UTC · Quelle: 812 Läufe „Code-Check“ 2026-11-24 14:33 bis 2026-12-01 13:01, davon 442 Vorprüf-Läufe (Betreff „Vorprüfung …“) · Rufen: `curl -sO https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/vor-schub.cjs && node vor-schub.cjs` (mit `--fahre` fährt es die Liste, Exit 1 beim ersten Rot).

## Die Zahl

- **Erst-Durchlauf (Versuch 1, 404 volle Batterien):** grün 62 (15,3 %) · rot 205 (50,7 %) · abgebrochen 137 (33,9 %); 31 Läufe ohne Batterie (der Kopf erbte grün).
- **Job-Minuten Versuch 1:** grün 18009 · rot 67017 · abgebrochen 30287 (Summe 115313; rot trägt 58,1 %).
- **Rote Batterien nach Art des Rots:** 206 rot, davon 110 mit EIGENEM Rot (53,4 %), 96 nur geerbt oder gewürfelt; rote Schritte: eigen 205 · Würfel (Neulauf grün) 60 · Würfel-Verdacht (Würfel-Schritt ohne Neulauf) 95 · geerbt (an der Basis rot) 79.
- **Fangbar in ≤ 20 min CI-Zeit (die Tafel unten an denselben Daten):** 63 von 110 Batterien mit eigenem Rot = **57,3 %** (alle eigenen Roten gefangen: 43); sie trugen 19505 von 36022 Job-Minuten. Mittlere lokale Liste 19:32 min.
- **Zeit-Probe (ehrlich, ohne Rückschau):** Tafel nur aus den Köpfen davor, Fang an den Köpfen danach: ab 28.11. 12 Uhr 13 von 41 (31,7 %) · ab 29.11. 12 Uhr 10 von 24 (41,7 %) · ab 30.11. 6 von 13 (46,2 %). Das eigene Rot wandert mit den neuen Linsen; die Tafel wird je Tag neu gebaut — der Bau steht in koordination `bericht/0112-werkzeug/vor-schub-bau/` (`node hol2.cjs <seit> 0 1` · `node diffs.cjs` · `node diffs2.cjs` · `node browser.cjs` · `node auswert.cjs` · `node tafel.cjs`).

## Je Pfad-Klasse (sortiert nach Job-Minuten roter Batterien mit eigenem Rot)

Spalten: Köpfe = Vorprüf-Batterien, deren Diff die Klasse fasst · eigen-rot = davon mit eigenem Rot · Befehl · „n von m“ = an wie vielen der eigen-roten Batterien der Klasse dieser Schritt eigen-rot war · CI-Dauer = Median der grünen Läufe des Schritts. Eine Klassen-Linse trägt die Tafel erst ab 3 eigenen Roten in der Klasse (mit 1–2 fiel die Zeit-Probe von 32 auf 27 %); seltenere stehen in der JSON unter `selten`. „Chromium“ = das Skript trägt einen Browser-Start (puppeteer · page), headless mit CPU-Klasse (in der CI ubuntu ohne Karte, in der Cloud-Bahn im Xvfb-Fenster mit Software-WebGL lauffähig); keine Zeile braucht eine echte GPU — die GPU-Wände stehen nur im Job `echt` und nie in dieser Tafel.

### grund-code — `^(?!cloud-post/|vision/|bericht/|koordination/|referenz/|docs/|CLAUDE\.md$|\.claude/)`

205 Köpfe · 109 mit eigenem Rot · 35762 Job-Minuten · Liste 17 Befehle, 18:37 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run format:check` | 7 von 109 | 14 s | Node · Puls |
| `npm run gate:daten-contract` | 5 von 109 | 1 s | Chromium · Puls |
| `npm run gate:nervensystem-labs` | 4 von 109 | 8 s | Chromium |
| `npm run gate:chunk-satz` | 9 von 109 | 24 s | Chromium |
| `npm run gate:knick-euler` | 2 von 109 | 1 s | Node · Puls |
| `npm run gate:kopplung` | 1 von 109 | 5 s | Chromium |
| `npm run gate:weg-boden` | 1 von 109 | 9 s | Chromium |
| `npm run gate:nervensystem` | 4 von 109 | 31 s | Chromium |
| `npm run gate:pflanzen-nah` | 2 von 109 | 12 s | Chromium |
| `npm run gate:gelaende-studio` | 3 von 109 | 37 s | Chromium |
| `npm run gate:schatten-werfer` | 1 von 109 | 22 s | Chromium |
| `npm run gate:welt-boot` | 17 von 109 | 5:37 min | Node |
| `npm run playtest | tee playtest-voll.log ; grep -qx "✅ Alle Invarianten OK" playtest-voll.log` | 8 von 109 | 2:01 min | Chromium |
| `npm run gate:werkstatt-weg` | 3 von 109 | 3:16 min | Chromium |
| `npm run gate:gelaende-realismus` | 2 von 109 | 1:10 min | Chromium |
| `npm run gate:praegung-welt` | 3 von 109 | 2:29 min | Chromium |
| `npm run gate:fernwald` | 3 von 109 | 1:20 min | Chromium |

### scripts-diag — `^scripts/diag-`

194 Köpfe · 104 mit eigenem Rot · 34279 Job-Minuten · Liste 14 Befehle, 39:45 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:daten-contract` | 5 von 104 | 1 s | Chromium · Puls |
| `npm run format:check` | 6 von 104 | 14 s | Node · Puls |
| `npm run gate:nervensystem-labs` | 4 von 104 | 8 s | Chromium |
| `npm run gate:chunk-satz` | 9 von 104 | 24 s | Chromium |
| `npm run gate:nervensystem` | 4 von 104 | 31 s | Chromium |
| `npm run gate:gelaende-studio` | 3 von 104 | 37 s | Chromium |
| `npm run gate:welt-boot` | 17 von 104 | 5:37 min | Node |
| `npm run playtest | tee playtest-voll.log ; grep -qx "✅ Alle Invarianten OK" playtest-voll.log` | 6 von 104 | 2:01 min | Chromium |
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=3/3` | 17 von 104 | 11:23 min | Chromium |
| `npm run gate:werkstatt-weg` | 3 von 104 | 3:16 min | Chromium |
| `npm run gate:praegung-welt` | 3 von 104 | 2:29 min | Chromium |
| `npm run gate:fernwald` | 3 von 104 | 1:20 min | Chromium |
| `npm run check:statik` | 7 von 104 | 8:20 min | Chromium · Puls |
| `node scripts/diag-regler-wirkt.cjs --teil=1` | 3 von 104 | 3:24 min | Chromium |

### post-vision — `^cloud-post/|^vision/|^bericht/|^koordination/|^referenz/`

135 Köpfe · 81 mit eigenem Rot · 26527 Job-Minuten · Liste 0 Befehle, 0 s — LEER: kein Kopf, der NUR diese Pfade fasste, wurde in 7 Tagen eigen-rot; das Rot kam mit dem Code daneben

### spec-stamm — `^spec/stamm/`

124 Köpfe · 79 mit eigenem Rot · 26021 Job-Minuten · Liste 12 Befehle, 38:33 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:nervensystem-labs` | 4 von 79 | 8 s | Chromium |
| `npm run gate:chunk-satz` | 9 von 79 | 24 s | Chromium |
| `npm run gate:daten-contract` | 3 von 79 | 1 s | Chromium · Puls |
| `npm run format:check` | 3 von 79 | 14 s | Node · Puls |
| `npm run gate:nervensystem` | 4 von 79 | 31 s | Chromium |
| `npm run playtest | tee playtest-voll.log ; grep -qx "✅ Alle Invarianten OK" playtest-voll.log` | 8 von 79 | 2:01 min | Chromium |
| `npm run gate:welt-boot` | 11 von 79 | 5:37 min | Node |
| `npm run gate:werkstatt-weg` | 3 von 79 | 3:16 min | Chromium |
| `npm run gate:praegung-welt` | 3 von 79 | 2:29 min | Chromium |
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=1/3` | 13 von 79 | 11:57 min | Chromium |
| `npm run gate:werk-im-wasser` | 8 von 79 | 3:35 min | Chromium |
| `npm run check:statik` | 6 von 79 | 8:20 min | Chromium · Puls |

### kerne-wurzel — `^(?!fachwerk-|koerper-|planet-)[a-z0-9-]+-core\.js$`

109 Köpfe · 66 mit eigenem Rot · 22238 Job-Minuten · Liste 9 Befehle, 32:46 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:chunk-satz` | 9 von 66 | 24 s | Chromium |
| `npm run gate:gelaende-studio` | 3 von 66 | 37 s | Chromium |
| `npm run gate:welt-boot` | 12 von 66 | 5:37 min | Node |
| `npm run playtest | tee playtest-voll.log ; grep -qx "✅ Alle Invarianten OK" playtest-voll.log` | 5 von 66 | 2:01 min | Chromium |
| `npm run gate:werkstatt-weg` | 3 von 66 | 3:16 min | Chromium |
| `npm run gate:praegung-welt` | 3 von 66 | 2:29 min | Chromium |
| `node scripts/diag-regler-wirkt.cjs --teil=1` | 3 von 66 | 3:24 min | Chromium |
| `npm run gate:werk-im-wasser` | 8 von 66 | 3:35 min | Chromium |
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=3/3` | 9 von 66 | 11:23 min | Chromium |

### siedlung — `^stamm/siedlung-`

92 Köpfe · 53 mit eigenem Rot · 16314 Job-Minuten · Liste 9 Befehle, 32:13 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run format:check` | 5 von 53 | 14 s | Node · Puls |
| `npm run gate:nervensystem-labs` | 3 von 53 | 8 s | Chromium |
| `npm run gate:chunk-satz` | 6 von 53 | 24 s | Chromium |
| `npm run gate:nervensystem` | 4 von 53 | 31 s | Chromium |
| `npm run gate:welt-boot` | 8 von 53 | 5:37 min | Node |
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=3/3` | 10 von 53 | 11:23 min | Chromium |
| `npm run gate:werk-im-wasser` | 7 von 53 | 3:35 min | Chromium |
| `npm run playtest | tee playtest-voll.log ; grep -qx "✅ Alle Invarianten OK" playtest-voll.log` | 4 von 53 | 2:01 min | Chromium |
| `npm run check:statik` | 4 von 53 | 8:20 min | Chromium · Puls |

### koerper — `^koerper-core\.js$|^stamm/koerper-`

57 Köpfe · 42 mit eigenem Rot · 14179 Job-Minuten · Liste 6 Befehle, 17:54 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:nervensystem-labs` | 4 von 42 | 8 s | Chromium |
| `npm run gate:daten-contract` | 3 von 42 | 1 s | Chromium · Puls |
| `npm run format:check` | 4 von 42 | 14 s | Node · Puls |
| `npm run gate:nervensystem` | 3 von 42 | 31 s | Chromium |
| `npm run gate:welt-boot` | 7 von 42 | 5:37 min | Node |
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=3/3` | 8 von 42 | 11:23 min | Chromium |

### docs — `^docs/|^CLAUDE\.md$|^\.claude/`

67 Köpfe · 39 mit eigenem Rot · 12639 Job-Minuten · Liste 0 Befehle, 0 s — LEER: kein Kopf, der NUR diese Pfade fasste, wurde in 7 Tagen eigen-rot; das Rot kam mit dem Code daneben

### spec-goldens — `^spec/(asset-contract|profiband)/`

61 Köpfe · 38 mit eigenem Rot · 12516 Job-Minuten · Liste 6 Befehle, 11:57 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:daten-contract` | 5 von 38 | 1 s | Chromium · Puls |
| `npm run gate:nervensystem-labs` | 3 von 38 | 8 s | Chromium |
| `npm run gate:chunk-satz` | 3 von 38 | 24 s | Chromium |
| `node scripts/diag-regler-wirkt.cjs --teil=1` | 3 von 38 | 3:24 min | Chromium |
| `npm run gate:takt` | 3 von 38 | 2:23 min | Chromium |
| `npm run gate:welt-boot` | 3 von 38 | 5:37 min | Node |

### gelaende — `^stamm/gelaende-|^worlds/terrain/`

63 Köpfe · 35 mit eigenem Rot · 12038 Job-Minuten · Liste 4 Befehle, 13:17 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run playtest | tee playtest-voll.log ; grep -qx "✅ Alle Invarianten OK" playtest-voll.log` | 5 von 35 | 2:01 min | Chromium |
| `npm run gate:welt-boot` | 7 von 35 | 5:37 min | Node |
| `npm run gate:werkstatt-weg` | 3 von 35 | 3:16 min | Chromium |
| `npm run gate:takt` | 3 von 35 | 2:23 min | Chromium |

### kreatur — `^stamm/kreatur-|^scripts/lib/kreatur-`

50 Köpfe · 31 mit eigenem Rot · 10448 Job-Minuten · Liste 4 Befehle, 29:05 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:nervensystem-labs` | 3 von 31 | 8 s | Chromium |
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=1/3` | 7 von 31 | 11:57 min | Chromium |
| `npm run gate:welt-boot` | 4 von 31 | 5:37 min | Node |
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=3/3` | 5 von 31 | 11:23 min | Chromium |

### voxel-worker — `^voxel-worker\.js$`

59 Köpfe · 31 mit eigenem Rot · 9970 Job-Minuten · Liste 3 Befehle, 24:50 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:welt-boot` | 8 von 31 | 5:37 min | Node |
| `npm run gate:wasser-leben` | 5 von 31 | 7:50 min | Chromium |
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=3/3` | 6 von 31 | 11:23 min | Chromium |

### feld — `^stamm/feld-`

50 Köpfe · 29 mit eigenem Rot · 9581 Job-Minuten · Liste 4 Befehle, 11:18 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:chunk-satz` | 6 von 29 | 24 s | Chromium |
| `npm run gate:werkstatt-weg` | 3 von 29 | 3:16 min | Chromium |
| `npm run playtest | tee playtest-voll.log ; grep -qx "✅ Alle Invarianten OK" playtest-voll.log` | 4 von 29 | 2:01 min | Chromium |
| `npm run gate:welt-boot` | 3 von 29 | 5:37 min | Node |

### daten — `^stamm/daten\.js$`

48 Köpfe · 28 mit eigenem Rot · 9520 Job-Minuten · Liste 7 Befehle, 27:17 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:chunk-satz` | 3 von 28 | 24 s | Chromium |
| `npm run gate:nervensystem` | 3 von 28 | 31 s | Chromium |
| `node scripts/diag-regler-wirkt.cjs --teil=1` | 3 von 28 | 3:24 min | Chromium |
| `npm run gate:werk-im-wasser` | 3 von 28 | 3:35 min | Chromium |
| `npm run gate:takt` | 3 von 28 | 2:23 min | Chromium |
| `npm run gate:welt-boot` | 3 von 28 | 5:37 min | Node |
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=3/3` | 5 von 28 | 11:23 min | Chromium |

### licht-bild — `^welt-licht\.js$|^stamm/bild-|^scripts/lib/licht-linsen\.cjs$`

51 Köpfe · 27 mit eigenem Rot · 9205 Job-Minuten · Liste 3 Befehle, 11:16 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:werkstatt-weg` | 3 von 27 | 3:16 min | Chromium |
| `npm run gate:welt-boot` | 4 von 27 | 5:37 min | Node |
| `npm run gate:takt` | 3 von 27 | 2:23 min | Chromium |

### vegetation — `^stamm/vegetation-|^stamm/phyto`

41 Köpfe · 27 mit eigenem Rot · 9074 Job-Minuten · Liste 4 Befehle, 14:22 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:chunk-satz` | 7 von 27 | 24 s | Chromium |
| `npm run gate:nervensystem` | 3 von 27 | 31 s | Chromium |
| `npm run gate:welt-boot` | 4 von 27 | 5:37 min | Node |
| `npm run gate:wasser-leben` | 5 von 27 | 7:50 min | Chromium |

### scripts-lib — `^scripts/lib/(?!welt-boot\.cjs$|licht-linsen\.cjs$|kreatur-|wasser-linse|kampf-proben|fahr-proben)`

47 Köpfe · 23 mit eigenem Rot · 9005 Job-Minuten · Liste 2 Befehle, 17:00 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:welt-boot` | 6 von 23 | 5:37 min | Node |
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=3/3` | 6 von 23 | 11:23 min | Chromium |

### kampf-fahr — `^stamm/(kampf|fahr)|^scripts/lib/(kampf|fahr)-proben\.cjs$`

43 Köpfe · 27 mit eigenem Rot · 8343 Job-Minuten · Liste 5 Befehle, 13:32 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:chunk-satz` | 6 von 27 | 24 s | Chromium |
| `npm run gate:kollision-bild` | 3 von 27 | 1:55 min | Chromium |
| `npm run playtest | tee playtest-voll.log ; grep -qx "✅ Alle Invarianten OK" playtest-voll.log` | 6 von 27 | 2:01 min | Chromium |
| `npm run gate:werk-im-wasser` | 6 von 27 | 3:35 min | Chromium |
| `npm run gate:welt-boot` | 6 von 27 | 5:37 min | Node |

### scripts-werkzeug — `^scripts/(?!lib/|diag-)`

43 Köpfe · 25 mit eigenem Rot · 8244 Job-Minuten · Liste 4 Befehle, 11:26 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:chunk-satz` | 5 von 25 | 24 s | Chromium |
| `npm run playtest | tee playtest-voll.log ; grep -qx "✅ Alle Invarianten OK" playtest-voll.log` | 4 von 25 | 2:01 min | Chromium |
| `npm run gate:welt-boot` | 4 von 25 | 5:37 min | Node |
| `node scripts/diag-regler-wirkt.cjs --teil=1` | 3 von 25 | 3:24 min | Chromium |

### fachwerk-core — `^fachwerk-core\.js$`

45 Köpfe · 22 mit eigenem Rot · 7072 Job-Minuten · Liste 4 Befehle, 10:07 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:nervensystem` | 4 von 22 | 31 s | Chromium |
| `npm run gate:chunk-satz` | 3 von 22 | 24 s | Chromium |
| `npm run gate:werk-im-wasser` | 3 von 22 | 3:35 min | Chromium |
| `npm run gate:welt-boot` | 5 von 22 | 5:37 min | Node |

### dirigent — `^stamm/dirigent-`

32 Köpfe · 17 mit eigenem Rot · 6311 Job-Minuten · Liste 1 Befehle, 3:16 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:werkstatt-weg` | 3 von 17 | 3:16 min | Chromium |

### bau-werkstatt — `^stamm/(bau|werkstatt)-`

30 Köpfe · 18 mit eigenem Rot · 5971 Job-Minuten · Liste 2 Befehle, 2:54 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:nervensystem` | 3 von 18 | 31 s | Chromium |
| `npm run gate:takt` | 3 von 18 | 2:23 min | Chromium |

### stoff — `^stamm/stoff-`

24 Köpfe · 14 mit eigenem Rot · 5704 Job-Minuten · Liste 1 Befehle, 11:23 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=3/3` | 6 von 14 | 11:23 min | Chromium |

### wasser — `^stamm/wasser-|^scripts/lib/wasser-linse\.cjs$`

29 Köpfe · 15 mit eigenem Rot · 4596 Job-Minuten · Liste 2 Befehle, 9:12 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:werk-im-wasser` | 5 von 15 | 3:35 min | Chromium |
| `npm run gate:welt-boot` | 3 von 15 | 5:37 min | Node |

### spec-rest — `^spec/(?!stamm/|asset-contract/|profiband/)`

30 Köpfe · 15 mit eigenem Rot · 4480 Job-Minuten · Liste 1 Befehle, 7:50 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `npm run gate:wasser-leben` | 4 von 15 | 7:50 min | Chromium |

### studio-stamm — `^stamm/studio-`

24 Köpfe · 14 mit eigenem Rot · 4209 Job-Minuten · Liste 2 Befehle, 5:47 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `node scripts/diag-regler-wirkt.cjs --teil=1` | 3 von 14 | 3:24 min | Chromium |
| `npm run gate:takt` | 3 von 14 | 2:23 min | Chromium |

### speicher — `^stamm/speicher-|^save-server\.js$|^speicher-faden\.js$`

18 Köpfe · 12 mit eigenem Rot · 3952 Job-Minuten · Liste 0 Befehle, 0 s — keine Linse ≥ 3 eigene Rote hier; es greift grund-code

### ci-paket — `^\.github/|^package(-lock)?\.json$|^cores\.manifest\.json$`

21 Köpfe · 12 mit eigenem Rot · 3939 Job-Minuten · Liste 1 Befehle, 11:23 min

| Befehl | n von m | CI-Dauer | Art |
|---|---|---|---|
| `node scripts/diag-kreatur-takt.cjs --selftest --teil=3/3` | 3 von 12 | 11:23 min | Chromium |

### planet-core — `^planet-core\.js$`

30 Köpfe · 12 mit eigenem Rot · 3592 Job-Minuten · Liste 0 Befehle, 0 s — keine Linse ≥ 3 eigene Rote hier; es greift grund-code

### worlds — `^worlds/(?!terrain/)`

19 Köpfe · 7 mit eigenem Rot · 2223 Job-Minuten · Liste 0 Befehle, 0 s — keine Linse ≥ 3 eigene Rote hier; es greift grund-code

### klang — `^stamm/klang`

9 Köpfe · 5 mit eigenem Rot · 1978 Job-Minuten · Liste 0 Befehle, 0 s — keine Linse ≥ 3 eigene Rote hier; es greift grund-code

### welt-boot-lib — `^scripts/lib/welt-boot\.cjs$`

6 Köpfe · 5 mit eigenem Rot · 1398 Job-Minuten · Liste 0 Befehle, 0 s — keine Linse ≥ 3 eigene Rote hier; es greift grund-code

### index-html — `^[a-z-]+\.html$`

5 Köpfe · 3 mit eigenem Rot · 947 Job-Minuten · Liste 0 Befehle, 0 s — keine Linse ≥ 3 eigene Rote hier; es greift grund-code

### stamm-rest — `^stamm/(?!siedlung-|koerper-|gelaende-|feld-|vegetation-|phyto|bild-|dirigent-|daten\.js|stoff-|kreatur-|bau-|werkstatt-|studio-|speicher-|wasser-|kampf|fahr|klang)`

12 Köpfe · 3 mit eigenem Rot · 935 Job-Minuten · Liste 0 Befehle, 0 s — keine Linse ≥ 3 eigene Rote hier; es greift grund-code

### wurzel-rest — `^(?![a-z0-9-]+-core\.js$|voxel-worker\.js$|welt-licht\.js$|save-server\.js$|speicher-faden\.js$|package)[^/]+\.(js|cjs|mjs)$`

3 Köpfe · 2 mit eigenem Rot · 628 Job-Minuten · Liste 0 Befehle, 0 s — keine Linse ≥ 3 eigene Rote hier; es greift grund-code

## Die Würfel (rot, im Neulauf am selben Kopf grün)

| Schritt | Neulauf grün | Quote |
|---|---|---|
| Die Studio-Dither-Blende (W5.3+W5.4 — Masken-Quelle + CPU-Doppel-Mitgliedschaft) | 6 von 6 | 100,0 % · WÜRFEL-SCHRITT |
| Der Körper steht, wo das Auge ihn sieht (Welle L — Träger, Luft-Sperre, Höhle, Tier am Han | 3 von 3 | 100,0 % · WÜRFEL-SCHRITT |
| Die Kamera-Laub-Linse (K06 - Laub, Strauch und Fels vor der Linse, die Nah-Kugel der Durch | 2 von 2 | 100,0 % |
| Kampf und Maus (Welle L — das EINE Treffer-Urteil, die Maus-Absicht, die Blick-Wahrheit) | 10 von 11 | 90,9 % · WÜRFEL-SCHRITT |
| Mehrspieler-Wand (zwei Seiten, echter signaling-server - Tuer, Knopf, Boot, kein Mitspiele | 13 von 15 | 86,7 % · WÜRFEL-SCHRITT |
| Der Settlement-Kanal N5.7 (W-A5b — exportSettlement + spawnSettlement) | 5 von 6 | 83,3 % · WÜRFEL-SCHRITT |
| Persistenz-Härtung Teil 1 (Tab-Tod 0-7 ohne save-server, Lade-Pfad, save-server stirbt gan | 4 von 5 | 80,0 % · WÜRFEL-SCHRITT |
| Fall-Waechter (Leben-Schau 2 — jeder Koerper steht auf dem Boden unter ihm) | 4 von 5 | 80,0 % · WÜRFEL-SCHRITT |
| Stand-Takt (Welle K — im Stand kostet die Welt nichts, Gehen kostet die Änderung) | 4 von 6 | 66,7 % · WÜRFEL-SCHRITT |
| Die Klang-Linse (Welle 5 Klang — jede klingende Quelle traegt ein Gesetz) | 2 von 3 | 66,7 % · WÜRFEL-SCHRITT |
| Die Kreatur-Linse Teil 2 | 5 von 8 | 62,5 % |
| Satz-Wand (Welle B — die Draw-Einheit ist Material mal Geometrie über den Ring, nie Chunk  | 3 von 6 | 50,0 % |
| Die Kreatur-Linse Teil 3 | 3 von 15 | 20,0 % |
| Die Fahr-Linse des Lebens (Welle L — der Ritt im echten Spiel-Takt) | 1 von 6 | 16,7 % |
| Die Kreatur-Linse Teil 1 | 0 von 4 | 0,0 % |
| Voller Playtest (~5340 Invarianten — das Verdikt „Alle Invarianten OK") | 0 von 2 | 0,0 % |
| Werk im Wasser (Schau-2 — der Hain am Fluss, das Dorf am Ufer, der Wagen in der Furt, der  | 0 von 2 | 0,0 % |
| Die drei MESHFREI-Domaenen (W-A6/W-A7 — klang · koerper · kreatur) | 0 von 2 | 0,0 % |

Ein WÜRFEL-SCHRITT (≥ 3 Neuläufe, ≥ 2/3 grün) zählt nie als eigenes Rot und steht in keiner Liste; die Mehrspieler-Wand führt.

## Methode

1. Läufe „Code-Check“ über die API (7 Tage), Jobs aller Versuche mit Schritten; Versuch 1 urteilt: ein roter Job = rot (auch wenn der Lauf danach abgebrochen wurde), sonst ein abgebrochener = abgebrochen.
2. Basis je Kopf: merge-base mit origin/main; ist der Kopf schon gelandet, der main zur Zeit seines ersten Laufs. Diff = `git diff --name-only <basis> <kopf>`.
3. Roter Schritt: GEERBT, wenn er am main-Lauf der Basis rot war; WÜRFEL, wenn derselbe Schritt am selben Kopf später grün lief; sonst EIGEN (Würfel-Schritte ausgenommen).
4. Je Klasse gierig die Schritte mit den meisten gefangenen eigen-roten Batterien je CI-Sekunde bis ≥ 80 %; dazu grund-code für jeden Code-Diff bis 20 min.
5. Der Fang ist dieselbe `plan()`-Funktion wie in vor-schub.cjs: die Vereinigung der Klassen-Listen nach Treffer je Sekunde, geschnitten bei 20 min; gefangen = mindestens ein eigenes Rot im Lauf. Dauer = CI-Median, der Laptop braucht mehr.

