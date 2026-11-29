# Stand-Blatt wind-wahl (Cloud-Bahn) — ZWISCHENSTAND

Sprosse: `karte2.erleben.kopplung.wahrnehmung#2` — Umfang „Räuber + Beute, Sicht + Geruch“ · Tiefe „Beute wählt die Lage gegen den Wind“ · Richter „Gegenlauf: Beute mit Wind-Wahl überlebt ≥ 1,5ב.
Station: k2-zusammenspiel der Meisterkarte (wahrnehmung S2 ≈ Z. 5405–5545 am Zweig punkte-maschine f096a319); Kandidat unter `cloud-post/wind-wahl-station/`.

## Kopf wind-wahl 4 (auf main db711ae0) und Diff 4 im selben Zug — 10:05 UTC

- Kopf 3 mit main db711ae0 gemischt; der Konflikt in der Linse fiel an DAUER_S (windwahl 32, die übrigen von main), fünf Teile wie main.
- Linse Teil 5/5 (trägt windwahl) 884 s: windwahl grün, Faktor 1,74, Täter 36/36; Grund jagdkreis ROT geerbt (rudel 29/228 = 0,13).
- Neu: `--jagden n` (die Zahl der Station als Vor-Richter). An 16 Jagden misst der Nachbau 1,33 · 1,11 · 2,0 · 2,8 an Saat 0–3.
- Die drei fehlenden Jagden (Raten des Geräts): erwartet 1,39, P(≥ 1,5) = 26 %. Der Würfel der 16 ist die Lücke, nicht die Zeit.
- Diff 4 (`cloud-post/wind-wahl-station/diff4/`): ms je Schritt und je Bild, ms Aufbau; Schätzung am Gerät ≈ 0,51 s je Adresse.
- Als Nächstes schneide ich die Größe der Wirkung im Gesetz der Wind-Wahl (furcht.windWahl), Soll 1,5 an 16 Jagden, Saaten 0–7.

## Kopf wind-wahl 3 (auf main ff45017c) — 09:25 UTC, Vorprüfung

- `wind-wahl` a97106cd (zwei Eltern: 8148a059 + main ff45017c, fast-forward, nie force): der Nachbau im Bild 50 ms wie Diff 4.
- Faktor 1,74 · 1,65 · 1,90 · 1,54 an den Saaten 0–3; Probe windwahl 32 s; Linse Teil 2 952 s grün, Täter 51/51.
- Teil 1 und 3 ROT geerbt (tagesbudget, jagdkreis 0,14); statik ganz, format, lint, fachwerk-contract, daten-contract grün.
- Ich warte auf OMENs Zahl zu Diff 4: schritte · ms je Bild · ms Aufbau je Adresse.

## Stations-Diff 4 (Auftrag 09:38, gegen pm 75805dd9) — 08:55 UTC
- Am Gerät mit Diff 2: jagden 7 von 16, 2,20 s je Adresse (Soll ≤ 0,94 s). Die Zeit liegt im Kreatur-Takt: im Nachbau 60,4 von 62,5 s (97 %) in updateCreatures, Leib-Löser 1,4 s, Aufbau 7 ms je Jagd. (c) „Aufbau je Saat“ trägt also nichts und fällt mit dieser Zahl.
- (b) Das Bild: der Leib-Löser steppt fest in FIXED_DT, der Kreatur-Takt einmal je Bild über 3 × FIXED_DT = 50 ms, wie das Spiel (`_stepFixedSim` / `_loopWeatherAndGrowth`). Grenzen aus dem Gesetz: die Spur schreibt je SCENT.spurTaktS 1 s, das Spiel ruft den Takt bis TAKT_DECKEL_S 0,1 s.
- Gemessen am Nachbau (Saat 0 / 1): 1/60 s 1,54 / 1,65 · 1/30 s 1,54 / 1,91 · 50 ms 1,74 / 1,65. Der Kreatur-Takt 60,4 → 33,3 → 26,4 s. Mit 50 ms an den Saaten 0–3: 1,74 · 1,65 · 1,90 · 1,54.
- (a) Die Uhr der Adresse: schritte · rufe · ms je Bild · ms Aufbau stehen im Zeugen und im Richter-Wort.
- Schätzung am Gerät ≈ 0,72 s je Adresse (an 1/30 s ≈ 0,88 s, 6 % Rand). Wand = Basis. Diff: `cloud-post/wind-wahl-station/diff4/`.
- Der Nachbau trägt dasselbe Bild; Selbsttest windwahl 2 von 2, 32 s. Kopf wind-wahl 3 folgt mit statik und Linse.

## Kopf wind-wahl 2 (auf main 91d79ae2) — 08:38 UTC, Vorprüfung
- Ein Linsen-Kopf ohne Spiel-Byte (scripts/lib/kreatur-proben.cjs, scripts/diag-kreatur-takt.cjs, dieses Blatt, die Stations-Diffs). Grund: main misst den Gegenlauf an der stehenden Uhr, 1,37 gegen die Ratsche 1,2.
- Probe windwahl: die Uhr der Jagd, die Rast 1,1 ×, das Ende der entschiedenen Jagd, Täter windwahl-uhr, Ratsche 1,5. Saaten 0–3: 1,54 · 1,65 · 1,90 · 1,64; Selbsttest 2 von 2 Täter, 69 s.
- Linse --selftest: Teil 1 1 069 s (ROT geerbt tagesbudget) · Teil 2 862 s grün · Teil 3 679 s (ROT geerbt jagdkreis „rudel“).
- Grün: check:statik ganz 583 s, format, lint, gate:fachwerk-contract, diag-daten-contract, gate:webgl-probe 274 s.

## Diff 3 bereit (für „jagden 15 von 16“, gegen pm 6330baf0) — 07:43 UTC
- `cloud-post/wind-wahl-station/diff3/` (+8 −1, die Jagd-Schleife von JAGD_AN): die entschiedene Jagd endet. Kriterium: das Kitz flieht nicht, kein Wolf pirscht oder hetzt, und das ganze Rudel steht 5 s lang weiter als 1,5 × jagd.scentRangeM vom Kitz. Der Deckel bleibt.
- Gemessen am Nachbau (je Jagd: wann das Kriterium hält, und ob danach noch ein Riss kommt): Saat 0 spart 30,3 % der Schritte, Saat 1 27,9 %; 0 späte Risse. Mit dem Ende im Lauf messen die Saaten 0–3 1,54 · 1,65 · 1,90 · 1,64 (ohne das Ende 1,58 · 1,72 · 1,85 · 1,86): kein Riss fiel weg, die folgenden Jagden lesen andere Würfe. Die Probe braucht 52–69 s statt 101 s; der Nachbau trägt dasselbe Ende. Verworfen: 1,0 × spart 33–38 %, verschluckt aber an Saat 1 einen Riss.
- Wand die Liste der Karte (punkte-maschine) = Basis. Schätzung am Gerät ≈ 0,53 s je Adresse statt 1,03 s; OMEN misst.
- Statt „Orte ohne fühlbaren Wind vorab verwerfen“: eine windstille Jagd kostet dieselben Schritte wie jede andere (beide Läufe gleich, Riss oder Deckel). Am Deckel kostet die Jagd ohne Riss, also fällt dort die Arbeit. Ein Ort-Filter hebt den Faktor, spart aber keine Schritte.
- Geerbt ROT, nicht von hier: Linse Teil 1/3 `tagesbudget` „kein Tier trinkt aus Durst: Trünke 4,8,2,3,9,10,1,2,0,0,0,0 (je Art 14,22,3,0)“ — byte-gleich an main 2cfbe72f ohne wind-wahl (55 s, Port 4591). Teil 2/3 riss den Deckel (Abbruch nach 1 200 s; an 6a96e908 1 079 s); er wird ohne Neben-Last neu gemessen. Teil 3/3 679 s: 14 von 15 grün, rot nur `jagdkreis` „rudel“ 33/231 = 0,14 (geerbt; Teil 3 fährt keine windwahl, mein Schnitt liegt nur in ihrer Bühne). Täter 44/44 und 55/55 beim Namen.

## Gesetzt und gelesen — 07:12 UTC
- Stations-Diff 2 gesetzt (pm 6330baf0, unverändert). OMEN fährt ihn; bis zu seiner Zahl kein Spiel-Kopf für #2. Der Nachbau-Kopf (Probe: die Uhr der Jagd, Täter windwahl-uhr, Ratsche 1,5, Rast 1,1 ×) liegt lokal: Selbsttest windwahl 2 von 2 Täter beim Namen, Grund 1,58 an Saat 0, 101 s. Die drei Linsen-Teile laufen. Er ist ein reiner Linsen-Kopf (scripts/lib/kreatur-proben.cjs, scripts/diag-kreatur-takt.cjs).
- Die nächste Sprosse wahrnehmung#3. Umfang „Bestäubung: UV-Saftmal ↔ Biene, koevolviert“, Tiefe „Saftmal entsteht aus dem Bestäuber-Sinn“, Richter „Saftmal aus → Bestäubung −≥ 30 %; N = 50 Saaten: bienenbestäubte Blüten mit Saftmal im Bienenspektrum ≥ 0,6“. Zeuge: blueten ≥ 1, besuche ≥ 1, saaten ≥ 50. Leser an der Station: tetrapoda-core.js bestaeuberBesuch.
- Was das Spiel heute trägt:
  - Die Besuchs-Zahl: `bestaeuberBesuch(h, t, aktiv, feuchte, B, out, leben)` (tetrapoda-core.js:3156) liest Wurf, Uhr, Aktivität, Feuchte und Leben. Farbe und Mal liest sie nicht.
  - Das Saftmal ist nur Bild: phyto-core.js:1767 `BLUETEN_BLATT` (Grund tiefer und satter, potenz 1,6 bis grundBis 0,38) tönt im sichtbaren Spektrum. Es hat keine UV-Spalte und keinen Bienen-Sinn (UV · Blau · Grün), und keine Blüte entsteht aus dem Sinn ihres Bestäubers.
  - Also gibt es keinen Gegenlauf „Saftmal aus“ (kein Leser) und keinen Anteil im Bienenspektrum (kein Spektrum).
- Diff 3 bereit für „jagden 15 von 16“ (siehe oben).

## Stations-Diff 2 (Auftrag 07:27 (a), gegen pm 0cb8b261) — 06:55 UTC, zuerst und allein
- Befund am Gerät (OMEN, main 5d732aef): jagden 15 · lebenMit 15 · lebenOhne 15 · risseOhne 0 · hetzenOhne 0 — kein Rudel hetzte. Wurzel: `_kreaturJagdBereit` (stamm/kreatur-verhalten.js:262) gibt false ohne getGameMode() „pfad“; JAGD_AN stellte ihn nie (die Jagd von Station #1, witterungJagd, tut es).
- Der Diff (+23 −1, JAGD_AN + roh[2].nicht): Modus „pfad“ mit Rückgabe im finally · die Uhr der Jagd · Rast 1,5 → 1,1 × windWahlLageS · Richter-Wort „Überleben ungemessen: jagden n von 16 (mit m, ohne o) · risseOhne n · hetzenOhne n“.
- Windab verworfen mit Zahl: Wölfe 45 m windab (Stellung JAEGER_WINDAB aus kampf-wind) → ohne Wind-Wahl 0/48 leben, Faktor unendlich, `lebenOhne > 0` verweigert ihn.
- Wand die Liste der Karte (punkte-maschine): 1976 · 420 · fehlt 15 · Fehler 2 = Basis (nur gelaende.K2#1/#2 HAKEN).
- Nachbau mit Rast 1,1 ×: Saat 0 1,58 · 1 1,72 · 2 1,85 · 3 1,86 (Streuung 1,58–1,86); Lage in 41–46 von 48 Jagden.
- Als Nächstes (b): Vorprüfung wind-wahl 2 auf main 2cfbe72f (Linse --selftest drei Teile, statik, webgl-probe).

## Kopf 2 (wind-wahl 2, auf main 2cfbe72f) — 06:52 UTC, Linse läuft
- WARUM die Kitze starben (Probe `windwahl`, Riss je Jagd geloggt: Lage des Rudels gegen windab, Flucht-Beginn, Hetz-Beginn): an der stehenden Uhr 12 Risse mit Wind-Wahl — 8 an Orten unter 1,6 m/s (Wind-Wahl aus, Rudel aus dem Lee, gemerkt erst beim Hetzen auf 5,8 m), 4 aus Luv und Seite (cos ≤ 0,17, gemerkt auf 3–7 m).
- DER BRUCH: die Jagd der Probe rief nur `updateCreatures`, die Sim-Uhr `_simZeit` stand auf 100 s. Jede Spur trug τ = 0 — die Nase der Beute (die Spur des Jägers, `_scentSpur`) roch NIE; der Wolf riecht die Beute über die Fahne ohne Laufzeit. Das Kitz, das gegen den Wind äst, lief taub in das Rudel im Luv. Dazu erbte der Lauf ohne Wind-Wahl die Uhr des Laufs mit ihr (ein anderer Wind an derselben Jagd: u 1,31 ↔ 2,44).
- Geschnitten (Probe, kein Gesetz): die Sim-Uhr läuft mit jedem Takt, jede Jagd i beginnt an T0 + i·200 s in beiden Läufen; T0 ist die Saat (`--saat n`). Neue Linse: Täter `windwahl-uhr` (die Uhr steht) — rot beim Namen „die Nase der Beute steht im Gegenlauf: mit Wind-Wahl 0, ohne 0“; Ratsche Faktor ≥ 1,5 (der Richter der Sprosse).
- Gemessen (das Gesetz von main unverändert, windWahlFuehlMS 1,6): Saat 0 42/48 ↔ 23/48 = 1,83 · Saat 1 1,75 · Saat 2 2,16 · Saat 3 1,63 (Streuung 1,63–2,16); Nase der Beute 258 ↔ 945 Witterungen an Saat 0 (an Saat 3 mit Wind-Wahl 0: das Auge windab hat den Jäger, ehe die Nase gefragt wird). Die Fahne als einziges Kriterium (Schwelle 0) gab 1,65 / 1,79 — kein Gewinn über die Streuung, das Gesetz bleibt, kein Golden bewegt.
- Selbsttest windwahl: Täter 2 von 2 rot beim Namen (windwahl-aus, windwahl-uhr: „mit Wind-Wahl 0, ohne 0“), 103 s.
- Auf main 2cfbe72f: check:statik ganz grün (562 s), format · lint · fachwerk-contract · diag-daten-contract grün; Linse --selftest Teil 1–3 läuft.
- Station: Kandidat 2 unter `cloud-post/wind-wahl-station/` (gegen pm 0cb8b261, +10 Zeilen in `JAGD_AN`: die Uhr der Jagd); die Liste der Karte (punkte-maschine) Basis = Kandidat 1976 · 420 · fehlt 15 · Fehler 2 (nur gelaende.K2#1/#2 HAKEN).

## Täter-Zahl (main e80f9c5d, headless, Probe `windwahl` der Kreatur-Linse — Nachbau der Station)
- `_windAt` im Kreatur-Takt der allein stehenden Beute: 0 Rufe in 15 × 300 Schritten an 5 Orten; gedreht 0 m, Rauschen 0 m.
- Gegenlauf: die Beute liest keinen Wind, mit ↔ ohne sind dieselben Jagden (Faktor 1,0).

## Geschnitten
- EIN Regler tetrapoda `VERHALTEN.furcht.windWahl` 0,5 (0 = die windblinde Beute), dazu `windWahlLageS` 30 s (die Rast der Lage) und `windWahlFuehlMS` 1,6 m/s (Beaufort 2: erst die leichte Brise ist fühlbar).
- EIN Glied `_kreaturWindWahl` (Kreatur/furcht): derselbe Wind wie die Fahne des Jägers (`_rauchWindAt` in Nasen-Höhe), k = windWahl × (1 − σ/u); der gefühlte Wind hält eine Rast lang durch Böen-Pausen.
- Leser: der Äsungs-Kurs dreht zum Luv (`_creatureCharacterWander`); steht die Lage, wacht das Auge, wo die Nase nicht trägt (`_creatureWarinessEigen`), und die Flucht dreht quer aus der Fahne (`updateCreatures`).
- Unter dem fühlbaren Wind (sonniger Tag, 0,2–1,2 m/s) ist die Beute bit-gleich zu main.

## Gemessen (Kopf auf main 6a96e908, bewölkter Tag)
- lage: 0 → 30 Wind-Rufe, gedreht 0 → 0,755 m (Rauschen 0) — grün am Nachbau.
- jagd (48 Jagden, Kitz rastet 45 s, Rudel im Anlauf 45 m): mit ↔ ohne Wind-Wahl 37/48 ↔ 27/48 überleben, 11 ↔ 21 Risse (−48 %), Faktor 1,37 — ROT (Soll ≥ 1,5; ohne überleben 56 %, 1,5× verlangt ≤ 7 Risse in 48). Auf e80f9c5d stand derselbe Kopf bei 1,24 (36/48 ↔ 29/48): die Welt von main verschob die Stichprobe.
- Nachbarn grün: witterung (#1), jagdkreis (rudel 11/55 = main), rudel, furcht, herde.
- Auf main 6a96e908 gehoben: check:statik ganz grün (553 s), format · lint · stamm:lint · fachwerk · daten grün; Linse kreatur-takt --selftest Teil 1/3 997 s · 2/3 1 079 s · 3/3 490 s, alle grün.

## Gelandet
- wind-wahl c00575a9 liegt in main 5d732aef (V18.546.469, Bündel 6, 29.11. 06:46); die Station wahrnehmung#2 steht in pm 9f28e78e.
- Wartezimmer 05:53 UTC: offen bleibt die rote Zeile wahrnehmung#2 (Gegenlauf 1,37 gegen Soll ≥ 1,5) — sie ist die nächste Arbeit.

## Kopf 2 (entfiel: Kopf 1 fuhr im Bündel 6) — Vorlauf
- Probebaum 5b 17e91074 + Kopf 1: sauber angewandt, Goldens byte-gleich (daten v7 grün); windwahl lage 30 Rufe 0,469 m, jagd 36/48 ↔ 29/48 (Risse 12 ↔ 19), Faktor 1,24 — ROT; witterung grün.
- GEERBT ROT, nicht von hier: jagdkreis „rudel“ 29/228 = 0,127 (Band 0,2–0,4) — gleich an main 0318bc05 OHNE wind-wahl, an 5b ohne wind-wahl und an 5b mit wind-wahl (byte-gleich); zuletzt grün an 6a96e908 (11/55). Täter liegt zwischen 6a96e908 und 0318bc05 (Bündel 4); die Kreatur-Linse fällt damit an jedem Kopf auf dem neuen main. Das Jagd-Gesetz fasse ich nicht an (Auftrag).

## Offen
- `karte2.erleben.kopplung.wahrnehmung#2` · ROT · Überleben-Faktor 1,37 (Soll ≥ 1,5) — Probe `windwahl` Teil jagd.
- Die Station misst keinen `ueberlebenFaktor` — Kandidat `cloud-post/wind-wahl-station/`.

Weitermachen: `node scripts/diag-kreatur-takt.cjs --proben windwahl`

Karte 2 gebucht 165 von 1 718 · Status ZWISCHENSTAND
