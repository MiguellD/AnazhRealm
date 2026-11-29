# landmarken-9 — dritte Sitzung der Bahn Landmarken (Stand-Blatt)

Sprossen: `karte2.erleben.spieler.wegfindung#1` (Kopf 1–2) · `karte2.erleben.sinn.entdeckung#1` (Kandidat zu Kopf 3). Status ZWISCHENSTAND.
Karte 2 gebucht 162 von 1 718 (meisterkarte-2.json am punkte-maschine 43919e90).

## Heimgeholt

- `landmarken-geologie-8-wip` 637bd2c4 auf main bed6256c: `git merge-tree` EIN Konflikt, `spec/stamm/modul-karte.json` (main ↔ Kopf 6:
  `Gelaende/chunks` trägt `AnazhRealm.ANKUNFT_SICHT`). Gelöst durch Neu-Erzeugung aus dem Stamm (`node scripts/stamm-umzug.cjs --nach-karte`:
  5 355 Glieder, Abweichungen 0), keine Hand-Zeile.

## Urteil der Bahn (Koordinator 27.11. 12:42, GTX 1060 am f07abc1a)

Zeuge 3 ohne Lesung · Richter ROT an drei Saaten („Blickziel verdeckt“ von Laub, Kamm-Krone, Natur) · Preis ROT p95 41,72 ms (ohne den Kopf 25,02 ms).

## Täter-Zahl (Werkbank in der Wolke, swiftshader, Kopf 6 auf main bed6256c)

1. **Verdeckung — das Gesetz sieht die Verdecker des Bilds.** Die drei Zeugen-Ziele vom Kopf 5 (b32c6773, Bild der GTX: s1-1 Kiefer
   74,5 m · s1-2 Kamm-Krone 389,6 m · s1-3 Tanne 100,0 m) liest `_landmarkeSicht` (stamm/vegetation-baum.js:2725) am selben Auge als
   verdeckt: s1-1 Tanne 76,4 m · s1-2 Birke 369,0 m (¼° über dem Gipfel: Tanne 84,2 m) · s1-3 Kiefer 100,1 m — 3 von 3. Die Ankunft
   des Kopfs 6 wählt dort andere Marken (s1-1 blick 1 325 m · s1-2 ort 25/−25 1 278 m · s1-3 blick 1 847 m), alle frei nach dem Gesetz.
2. **Preis — die Ankunft plant den Wald im Haupt-Faden.** `_ankunft` (stamm/gelaende-chunks.js:1410) kalt je Ankunft, 12 Saaten:
   147 · 589 · 656 · 673 · 725 · 1 140 · 1 385 · 2 815 · 3 148 · 3 766 · 5 335 · 8 380 ms (Kopf 5: 25–28 ms). Zerlegung Saat 6 (7 522 ms):
   1 378 Sicht-Prüfungen an 114 Ständen der Spirale, 4 459 Wald-Zellen geplant (`_forestGeborene` 5 240 ms, davon `_voxelSurfaceY`
   3 304 ms in 424 762 Rufen), 4 459 Stapel-Texte `_fadenUmgangen` 897 ms. Glieder an 12 Saaten: heimat 2 · blick 3 · ort 6 · keine 1.

## Geschnitten (Vorprüf-Kopf landmarken-9 1 auf main 42a14279)

0. **Gemischt mit buendel-a** (main bed6256c → 42a14279): `voxel-worker.js` — stadt-am-schirm hält das Wald-Gedächtnis gepackt und strich
   `kammGeboren`; die Ankunft liest jetzt dasselbe gepackte Gedächtnis über EINEN Helfer (`waldGedaechtnis` · `waldGeborene`, auch
   `waldDarts` ruft ihn), fern je Auftrag wie `kammKrone`. Die Goldens `recipes.json` / `manifest.json` als Vereinigung (die Bahn:
   felsturm · felsbogen; main: Laterne 2 000 lm). Gleichheit nach der Mischung: 12 von 12 Saaten derselbe Stand, dieselbe Gier,
   dasselbe Ziel; Haupt-Faden je Ankunft 36–107 ms.

1. **Preis an der Wurzel — die Ankunft rechnet im Wald-Faden.** Wahl und Sicht sind Kern-Gesetz (phyto-core `landmarkeSicht`:4457,
   `landmarkeAnkunft`:4517); der Wirt reicht Stände, Marken und Kegel (`_ankunft`, stamm/gelaende-chunks.js:1415), der Wald-Faden rechnet
   über DEMSELBEN Bestand, den er für das Bild plant (voxel-worker `ankunftRechnen`:1682, `fernWaldCtx`:4917), Rang −1 in der
   Wald-Schlange. `_landmarkeSicht` (stamm/vegetation-baum.js:2721) ist ein dünner Leser desselben Kern-Gesetzes. Die Antwort merkt der
   Wirt je Wald-Stand, Hydrosphäre und Heimat: die Rückkehr nach dem Tod fragt nicht neu.
2. **Verdeckung an der Wurzel — EIN Auge.** `_genesisAnkunft` (stamm/gelaende-boden.js:644) setzte den Leib auf Grund + 1,2 m: die Kamera
   stand 0,70 m über dem Auge des Gesetzes (Grund + 0,5 + `EGO_AUGE_M`). Jetzt steht der Leib dort, wo das Gesetz sah; die Marke des
   ersten Blicks reist in der Antwort mit (`marke`) — der Leser der Station liest sie, statt selbst zu wählen.
3. **Stations-Kandidat** `cloud-post/landmarken-9-station/` (kandidat.diff gegen punkte-maschine Blob e71c1770, BEGRUENDUNG.txt): S1
   wartet auf das Versprechen der Ankunft, nennt FREI über `r._landmarkeSicht` (kein zweiter Sichttest) und misst zuerst die Marke der
   Ankunft. Gesetzt wird mit der Landung: die Station der GTX liest `_genesisAnkunft` synchron und bräche am Kopf.

## Gemessen (Werkbank in der Wolke, swiftshader — die Bilder-p95 der GTX sind hier nicht messbar)

| Größe | vorher | nachher |
|---|---|---|
| Haupt-Faden je Ankunft (kalt) | 147 – 8 380 ms an 12 Saaten (Kopf 6) | p50 49,3 · p95 74,6 · max 82,4 ms an 50 Saaten |
| Wald-Faden je Ankunft | — (lief im Haupt-Faden) | p50 1 263 · p95 4 061 · max 7 703 ms (Summe 87,5 s an 50) |
| Welt bis Ankunft | — | p50 1,73 s · p95 4,68 s |
| Rückkehr nach dem Tod | — | 1,15 ms synchron, derselbe Stand aus dem Gedächtnis |
| Wahl gleich dem Haupt-Faden-Gesetz | — | 12 von 12 Saaten |
| frei nach dem Gesetz | — | 43 von 50 Saaten tragen eine freie Marke (keine: s1-9 · 16 · 17 · 24 · 25 · 40 · 47) |
| Kamera − Auge des Gesetzes | 0,70 m (s1-1, s1-2) | 0,00 m |
| Blickziel frei nach dem Kandidaten-S1 | s1-2 verdeckt_baum_tanne 81,6 m | frei an 7 von 7 (s1-1 … s1-7), trägt den Wert an 7 von 7 |
| frei im Bild von 51 Saaten | ROT 3 von 3 (GTX f07abc1a) | ungemessen — braucht die GTX (der Zeuge mit dem Kandidaten) |
| Bilder-p95 GTX 1060 | 41,72 ms (ohne den Kopf 25,02) | ungemessen in der Wolke |

## Kopf 2 (auf main bbb97563; die Batterie lief am gemischten 9885e7c4, am bbb97563 erneut: Verträge, statik, kampf, welt-boot) — die sechs roten Schritte von Kopf 1, je vorher → nachher (lokal, swiftshader, je mit Selbsttest)

**Front-Sprosse des nächsten Kopfs (Post 04:46):** `karte2.erleben.sinn.entdeckung#1` — Fach, Leser des Prüfer-Urteils, Zeile P
der Auge-Klasse und die Sätze leben im Zweig `punkte-maschine` (Basis damals 5e895684); danach `karte2.planet.erde.gestalt#1`;
`wegfindung#1` bucht, sobald ihre Station an der GPU fährt.

Der Kopf steht im Zweig `landmarken-9-2`: `landmarken-9` trägt Kopf 1 (dd490d1e auf main 948f68ee), ein glatter Commit auf dem
heutigen main ist dort kein Fast-Forward, und force ist verboten.

Die gemeinsame Wurzel: Kopf 2 stellt den Spieler an den Stand der Landmarke (34/−34 statt der Plan-Mitte 0/0). Jede Linse, deren Probe
vom Start aus zählt, stand auf dem Glück des alten Orts — die Klasse fällt je Linse an ihrer Wahl, nie an einer gesenkten Schwelle.

| Schritt (Kopf 1 rot) | vorher | nachher | Schnitt |
|---|---|---|---|
| Kreatur-Linse 1/3 `begegnung` | beruehrt [0,0,0,11] | [0,0,0,0], Teil 1 GRÜN | EIN Auge (der Leib, wo das Gesetz sah) |
| koerper-stand K6 Rand-Streifen + Stufen-Naht | 6 von 792 · 29 von 40 458 | 0 · 0 | `_bodenSichtAt` (stamm/gelaende-boden.js:68): der Rand der gröberen Karte weicht nur der Karte, die die Zelle ganz trägt |
| Kreatur-Linse 3/3 `querhang` (Folge des ersten K6-Schnitts) | Stand-Schlupf Wolf 0,178 | 0,024 | derselbe Leser: die Karte gleicher Stufe mit Teil-Ecken zählt wieder |
| Kreatur-Linse 2/3 `herde` | vakuös: Anker 1 040 m vor den Gliedern, sie zogen 372 m fort, die Flucht fand niemanden | GRÜN, Leine jenseits 0, Anker 0 m, Selbsttest 9 von 9 Tätern (herde 32 s) | scripts/lib/kreatur-proben.cjs:1047: das Heim ist ein Ort, an dem `_kreaturRevier` den Anker des Wurfs lässt (die Frage von herde-bild T3); Täter herde-park an der Plan-Mitte + 70 m |
| Kreatur-Linse 2/3 `lebensraum` | vakuös: der Rand-Leib stand 31 m fern im Nah-Kreis und hielt | GRÜN, 6 von 6 Tätern (18 s) | scripts/diag-kreatur-leben.cjs: der Rand-Leib jenseits von `_kreaturNah` |
| Werfer-Wand W6 | 1 unbekannter Werfer (streuNah:geroell) | 0 | WIP 3 |
| Werfer-Wand S10 (blind an 34/142) | Zellen falsch 0 bei Kapsel-Schnitt 19 | 1 (W9 an Sonne [0,5, π/2], 15 Zellen) | scripts/diag-schatten-werfer.cjs: ungestempelte Höhlen-Zellen zählen nicht, die Pose sucht den Schnitt |
| kampf Q13 Staffel 1 | tod (Anker 1 076 m) | GRÜN 6 von 6 | WIP 2: der Anker der Wiederkehr; der Wolf im Ring 0,8 × hetzM (scripts/lib/kampf-proben.cjs:3327) |
| kampf LF Posten 5 jagd + Sims (Post 03:03: das Rennen an T23) | `"jagd":[]` in **6 von 20** Läufen an main 9885e7c4 (lokal, gleichzeitig gefahren, jedes Rot nur Posten 5); Sims 4,8 m waagrecht (1 Lauf) | **0 von 20** leer am Kopf, 20 von 20 GRÜN (83–94 s), Sims 0,5 m | scripts/lib/kampf-proben.cjs:2310: der Täter beim Namen (Spur `jagdSpur`): der Wolf stand 6,01 m fern — GENAU auf dem Ring hetzM 6 m; lag er knapp darüber, pirschte er zum Ring und stand 1 500 Takte in „jagd“ auf 6,0 m. Die Klasse in einer Welle: (a), Sims (b) :2648 und Q13 :3327 im Ring 0,8 × hetzM, (a)/(b) windab |
| haus-welt 2/2 Selbsttest `promotion` | blind: 4 Zellen unter den Häusern (Soll ≥ 5) | Täter sieht 8 Natur-Einträge im Grundriss; Teil 2/2 21 grün, 0 rot (912 s) | scripts/diag-haus-welt.cjs:1613: das ferne Dorf am dichtesten Kreis der Baum-Zellen (`promotable`) |
| Prägung kreatur:diet | 154 von 155 | 155 von 155 | scripts/diag-praegung-welt.cjs: je kreatur-Zeile die volle Kappe gewürfelt (Würfe diet 2, sonst 1) |

Die Frist der 50 Saaten (GTX 1050: 43 von 50 in 544 s): die Erde-Decke fragt nur das OB (`nurOb`), Wand-Zeit je Saat 6,68 → 5,97 s,
Faden der Ankunft an der teuersten Saat 5 305 → 2 752 ms; die Saaten fahren gestaffelt in zwei Teilen je mit voller Frist
(`cloud-post/landmarken-9-station/BEGRUENDUNG.txt` Punkte 6–7).

## Batterie lokal (Werkbank in der Wolke, je mit Selbsttest)

| Tor | Baum | Urteil | Zeit |
|---|---|---|---|
| check:statik | b56b51f0 · 9885e7c4 · bbb97563 gemischt | GRÜN · GRÜN · GRÜN (probeUrteil liest am bbb97563 die Mutanten-Zeile „[H Mutant Objekt-Liste] … ROT“ als rot: Selbsttest, Exit 0) | 581 · 597 · 528 s |
| gate:daten-contract · gate:fachwerk-contract · gate:asset-contract · gate:welt-boot | 9885e7c4 · bbb97563 gemischt | GRÜN · GRÜN (asset 128 von 128) | 1 · 118 · 269 · 82 s · 1 · 101 · – · 81 s |
| Kreatur-Linse 1/3 · 2/3 · 3/3 (Stoppuhr, je ≤ 1 150 s) | b56b51f0 gemischt | GRÜN | 976 · 885 · 708 s |
| herde · lebensraum · querhang · begegnung | 9885e7c4 gemischt | GRÜN, 23 Täter | 32 · 19 · 14 · 57 s |
| gate:kampf-gefuehl ×3 · ×20 · ×1 | 9885e7c4 gemischt · Kopf · bbb97563 gemischt | GRÜN 3 von 3 · 20 von 20 · 1 von 1 | 80 · 80 · 79 s · 77–94 s · 75 s |
| gate:haus-welt 2/2 | b3740dd5 | GRÜN 21 / 0 | 912 s |
| gate:schatten-werfer · gate:praegung-welt | b56b51f0 gemischt | GRÜN | 17 · 169 s |
| gate:studio-begehen (probeUrteil) | b56b51f0 gemischt | GRÜN | 260 s |
| gate:pruefbuehne-licht · gate:tag-achse:echt (probeUrteil) | Kopf und main | ROT gleich main (offen) | 76 · 585 s |
| Kreatur-Linse 1/3 · 2/3 · 3/3 | bbb97563 gemischt | GRÜN · GRÜN · läuft | 846 · 755 s · – |

## GPU-Probe Kopf 2 (5bfc76d4, GTX 1050, Lauf 46103198587) — GRÜN

| Tor | Urteil | Zeit |
|---|---|---|
| gate:pruefbuehne-licht | GRÜN (S0 Bild: Feuerkreis aus 2 m, Nacht Luma 44,3) | 100 s |
| gate:weltbild-frost:echt | GRÜN (608 997 writeBuffer, keiner schief; Täter beim Namen) | 353 s |
| gate:tag-achse:echt | GRÜN (genesis · wiese) | 254 s |
| gate:studio-begehen | GRÜN | 493 s — über dem Deckel 480 s und doch grün; die Probe trägt den Deckel nicht als Urteil |
| gate:webgl-probe (Pflicht der Probe) | GRÜN | 100 s |

Die lokalen Rötungen licht S0 und tag „3601 Takte“ sind an der GPU grün: die Werkbank in der Wolke, nicht der Kopf.

## Kopf 3 (main e80f9c5d, dann 6a96e908 hineingeholt, je 0 Konflikte) — die rote Zeile der Batterie und der Stations-Kandidat

| Schritt | vorher | nachher | Schnitt |
|---|---|---|---|
| gate:stand-takt DRUCK-SOLL Staub (Soll ≤ 4 507) | 8 666 Einheiten, `_bodenFlaeche` 6 144 Rufe an 384 Ballen | 4 058, GRÜN | `_bodenSichtAt` (stamm/gelaende-boden.js): je Ecke EIN Gang über die Karten, `_bodenFlaeche` legt die Fläche jeder Karte in `E4[q][Ecke]` — vier Rufe je Zelle wie vor Kopf 2, derselbe Leser |
| gate:wasser-leben G LEER (CI voll 14/18 am Kopf 2, Job 140851393174: eigenes Rot, keine Frist) | Graben 1 m: 0 Büschel neben dem Hieb (main 3) | 3 · Graben 3 m 81; die ganze Wand lokal nur K10 LEER, am main e80f9c5d in derselben Werkbank gleich rot | scripts/lib/wasser-linse.cjs `wasserGraben`: die Nah-Wiese wählt ihre Kacheln im Fächer des Blicks, die Probe erbte die Gier der Ankunft (Kopf 2: der Blick auf die Landmarke) — der Spieler blickt jetzt ins Land, wo die Wiese wächst (zum Wasser 0, stromauf 0, stromab 3, ins Land 3 · 81); jede Kachel trug an Kopf und main dieselben Büschel |

| gate:koerper-stand K6 Rand-Streifen + K6b Stufen-Naht an der Ankunft 184,-34 | Kopf 3: K6 5–6 von 792 in 4–7 von 10 Läufen · K6b 29 null (CI) | K6 0 von 792 (lokal 9 von 9, CI Kopf 4 46233903199) · K6b **weiter ROT in der CI: 29 null von 41 295 (42 Paare), 192,8/−171,85, Stufen 1122** — die lokalen „0 null“ maßen nur 9 Paare / 5 804–6 331 Punkte ohne L1/L2-Naht (Ring 2 statt 4): kein Beweis, die Aussage im Kopf-4-Betreff ist FALSCH | scripts/diag-koerper-stand.cjs vor K6: der Spieler steht wieder an der Mitte, `__weltStehtNach(takt)` — K4/K5 setzten den Leib an Hang und Ebene, das Auge (`_lodAuge`, die Kamera) sprang mit, K6 maß ohne Einschwingen den Übergang: die Stufen-Gewichte folgen dem Auge im selben Takt (`_stufeAugeTakt`, stamm/gelaende-chunks.js:2947), die Stufe der Chunks erst dem Streaming — Reihe 0 noch L0 neben L1, beide mit f = 1 (Abstand 112,5 > L1 bis 100) — der Saum klafft 0,54 m. Grüne Läufe trugen dort schon L1. Der Leser ist unverändert |

Am Baum des Kopfs 3 (auf 6a96e908, lokal, je allein): check:statik GRÜN 559 s · gate:stand-takt GRÜN 237 s · gate:wasser-leben 399 s
nur K10 LEER (am main in derselben Werkbank gleich rot) · Kreatur-Linse 1/3 GRÜN 1 024 s · 2/3 GRÜN 910 s · 3/3 1 011 s im Grund
`jagdkreis` ROT (Rudel 216 Jagden · 35 Risse = 0,16, Band 0,2–0,4): an der unberührten Kopf-2-Wurzel 5bfc76d4 hier byte-gleich rot,
in der CI am Kopf 2 (Job 140851393161) 51 · 10 grün, main hier 55 · 11 grün — die Werkbank in der Wolke, kein Schnitt von Kopf 3.

GPU-Probe Kopf 3 (fde31ae7, Lauf 46209448003, omen-gtx1060, 01:05–01:17 UTC): GRÜN — pruefbuehne-licht · weltbild-frost:echt · tag-achse:echt · studio-begehen. Die Batterie (Code-Check 46209448038, 02:47–03:09 UTC): ROT an drei Gliedern, main 6a96e908 ist in derselben Lage nur an voll 7/18 (Settlement-Kanal) rot.

| Glied | CI am Kopf 3 | lokal am selben Baum (allein) | Lesart |
|---|---|---|---|
| voll 1/18 gate:mp-sync | (f) Peers · Reload: pegel VERSCHIEDEN, 24 von 738 Zahlen | GRÜN 289 s (pegel gleich) | Wackler der Wolke; am Kopf 2 in der CI grün |
| voll 17/18 Regler wirkt Teil 1 | SELBST-TEST Leser: heil 110 (das Ohr, klang `space`) | GRÜN 250 s (heil 111) | Gegenbeweis (29.11.): derselbe Baum lokal heil 111 in 250 s; `git diff --name-only 6a96e908 HEAD` trifft keine Datei mit klang · audio · ohr · regler — die Ohr-Kette (`leserMessen`, scripts/diag-regler-wirkt.cjs:291, OfflineAudioContext) liest nichts, was der Kopf ändert. Kein eigenes ROT |
| voll 13/18 gate:koerper-stand | K6 Rand-Streifen 5 von 792 (57,1 cm bei 224/44,05, L1,L1,L0,L0) · K6b Stufen-Naht 29 null (192,8/−171,85, Stufen 1122) | K6 rot in 4–7 von 10 Läufen | ECHT, streaming-abhängig, Wurzel gemessen: die Linse maß K6/K6b im Übergang nach dem Sprung des Auges (Zeile oben); geheilt am Einschwingen vor K6 — der Übergang selbst steht unten, Ehrlich offen |


## Kopf 4 (auf main 2cfbe72f V18.546.469 — Bündel 5 `buendel-krone-5b` 17e91074, Bündel 6 und w28-werkbank-abbruch darin) — K6/K6b, Regler, Gras-Befund

| Glied | Kopf 3 | Kopf 4 | Schnitt |
|---|---|---|---|
| gate:koerper-stand K6 + K6b (die rote Zeile der Batterie am Kopf 3) | K6 5–6 von 792 in 4–7 von 10 · K6b 29 null (CI) | K6 0 von 792 (CI grün) · K6b 29 null bleibt (CI 42 Paare; lokal nur 9 Paare, keine L1/L2-Naht im Ring — die lokale „0“ ist leer) | die Linse schwingt vor K6 an der Mitte ein (Zeile unten im Kopf 3) |
| Regler wirkt Teil 1 (Ohr heil 110) | ROT in der CI | Gegenbeweis: heil 111 lokal, kein Klang-Pfad im Diff | kein Schnitt — kein eigenes ROT |

Vier Konflikte gegen main gelöst: scripts/lib/kampf-proben.cjs (die Jagd-Linse `jagdLage` des Bündels trägt jetzt den Ring `wolfAb` und
den Wind; die Kopf-2-Spur `jagdSpur` fällt in sie) · spec/stamm/modul-karte.json (vier Zeilen: die Vereinigung beider Seiten, kein Name,
den eine Seite strich, kehrt zurück — gegen 6a96e908 geprüft) · die Goldens v1 manifest/recipes (unten).
Kern-Regel 04:24 (der Kopf berührt gelaende-core, phyto-core, foundry-core): `node scripts/diag-daten-contract.cjs` GRÜN · `npm run gate:fachwerk-contract`
GRÜN — Zahlen im Commit. DIE GOLDENS bewegen sich, wissentlich erneuert (`MINT_FORCE=1 npm run mint:asset-goldens`, 12 s): die bewegten Zeilen
sind allein die Fels-Landmarken des Kopfs — recipes.json `felsturm`, `felsbogen` (neu) · render-config.json `placement.scale.felsturm`,
`placement.scale.felsbogen` (1) · manifest.json ihre zwei sha256. daten.json v7 steht byte-gleich.
`zug.sh probe-tag` liegt nicht in diesem Container — der PROBE-TAG steht darum nicht im Kopf; ehrlich benannt.

Geschoben: `landmarken-9-4` acabc0ab (06:32 UTC). GPU-Probe Kopf 4 (Lauf 46233903234, radeon-890m, 06:38–06:48 UTC): GRÜN —
pruefbuehne-licht · weltbild-frost:echt · tag-achse:echt · studio-begehen. Code-Check (Lauf 46233903199): K6 GRÜN (0 von 792, max 7,1 cm) · **K6b ROT (eigenes Rot, nicht geheilt): 29 null von 41 295
Punkten, 42 Paare, 192,8/−171,85 und 200,8/−171,85, Stufen 1122 (Eigner L1 · x L1 · z L2 · Diagonale L2), alle 4 Ecken der Zelle
„ohne Karte“** — der Kopf-4-Betreff „K6b 29 → 0“ ist falsch: lokal stand im Ring keine L1/L2-Naht (9 Paare). Wurzel gemessen (lokal mit `anazhHolz=voll`, Ring 4 wie die CI — lokal wählte die Holz-Wahl
„kienspan“, Ring 2: darum 9 Paare): die 29 Punkte zeichnet das Netz des NACHBARN über seine Kante hinaus (L2 4,−5 bis 1,25 m
jenseits, L1 3,1 bis 1 m), der Eigner trägt dort ein Loch; der Leser verlangte die Karte an Rasterpunkten, die kein Netz mehr
trägt. Drei Klassen, ein Gesetz (der Saum setzt die eigene Zelle fort): `_bodenKarteSaum` (die gröbere Karte über ihre Kante, 12),
`_bodenStufeMisch` (trägt nur ein Ende des Geomorphs, das nähere: w < ½ die Lage, sonst das Ziel — 11), `_bodenSichtAt` (trägt nur
eine Ecke: die Ebene hinter ihr längs beider Achsen — 6). Gleicher Baum, gleicher Lauf vorher↔nachher: null 29 → 0 · Abweichung
≥ 1 m 693 → 438 · über 25 cm 79 → 50 · K6 0 von 792 bleibt. Der Kopf 5 trägt es. voll 18/18 rot: (b) Tür (benanntes Rennen)
und (f) Peers pegel VERSCHIEDEN 24/738 (nicht meins).

## Kopf 5 (auf main ff45017c — kampf-wind und mp-tuer darin) — K6b an der Wurzel: der Saum der Karte

Die CI des Kopfs 4 maß K6b weiter ROT (29 null von 41 295, 42 Paare); die lokalen „0“ maßen eine leere Naht (Ring 2, 9 Paare — die
Holz-Wahl gibt swiftshader „kienspan“). Lokal mit `anazhHolz=voll` (Ring 4 wie die CI) steht die CI-Zahl byte-gleich: 42 · 41 295 · 29.

| Klasse (Wurzel, Datei:Zeile) | Ort (Stufen Eigner·x·z·Diag.) | Punkte |
|---|---|---|
| die gröbere Karte zeichnet über ihren letzten Rasterpunkt, keine Karte trägt die Ecke → ihre Zelle setzt sich fort (`_bodenKarteSaum` stamm/gelaende-boden.js:249, Ruf :241) | 192,8/−171,85 (1122): L2 4,−5 zeichnet bis 1,25 m jenseits seiner Kante, der L1-Eigner trägt ein Loch | 12 |
| nur EIN Ende des Geomorphs trägt → das nähere (w < ½ Lage, sonst Ziel; `_bodenStufeMisch` :311) | 208,8/−170,95 (1122): L1 voll gemorpht (w = 1) zeichnet sein Ziel, die Lage-Karte leer | 11 |
| die Zelle trägt nur EINE Ecke → die Ebene hinter ihr längs beider Achsen (`_bodenSichtAt` :134, dasselbe Gesetz wie zwei Ecken) | 173,75/85,8 (1100) und 208,8/−166,45 (1122): der Nachbar gleicher Stufe zeichnet 1 m in ein Loch des Eigners | 6 |

Gemessen am selben Baum (Kopf 4 + Schnitt gegen Kopf 4), gleicher Lauf, Ring 4: **null 29 → 0** · Abweichung ≥ 1 m 693 → 438 · über
25 cm 79 → 50 · über 5 cm 790 → 743 · Summe 26 701 → 24 939 cm · K6 Rand-Streifen 0 von 792 (max 7,1 cm) bleibt.
DIE 81 STUFEN (Auftrag 08:36): K6b erzwingt jede Kombination der Stufen 0–2 an den vier Chunks um die Ecke der CI-Naht
(`K6_KOMBI_ORT` 192,8/−171,85 in scripts/diag-koerper-stand.cjs; Leihe der EINEN Wahl `_voxelChunkLodFor`, `_weltRegt` weckt den
Strom, der Takt tauscht die Stufe auf dem Weg des Spiels). Erreicht 81 von 81. Leser vor dem Schnitt: 222 null von 120 505 in 19 von 81
Kombinationen (0020 … 0222 je 18, 1020 … 1222 je 6, 2110 6) — mit dem Schnitt: 0 null von 120 457, 81 von 81 (57 s). Die Gegenprobe an der
Ecke der MITTE las auch der alte Leser in allen 81 ohne null (241 562 Punkte): die Klasse ist nicht die Kombination, sondern der Saum —
darum steht die Linse an der Ecke, an der ein Netz über seine Kante in ein Loch des Eigners zeichnet. Der Verdacht „Takt-Reihenfolge
unter 2 Kernen“ fällt: mit Ring 4 steht die CI-Zahl lokal byte-gleich, ohne Reihenfolge. Selbsttest „naht“: der Täter macht beide
rot (K6 Leser an der Stufen-Naht + K6 Kombinationen der Stufen; er hält an der ersten roten Kombination).
`git diff --stat` gegen die merge-base 91d79ae2: 58 Dateien, 12 neu, 46 geändert, 0 gelöscht — dieselben 58 wie Kopf 4 (alle aus
landmarken-geologie-8/landmarken-9, keine fremde).
Konflikt mit main: scripts/lib/kampf-proben.cjs (6 Stücke) — main (`windab`, kampf-wind) ist die EINE Quelle des Wolf-Platzes, mein
`wolfAb` (Kopf 2) und mein zweites `wind`-Feld fallen (kein Zwilling). Goldens wie Kopf 4 (felsturm/felsbogen), daten-contract v7 und
fachwerk-contract grün (113 s). Modul-Karte: `_bodenKarteSaum` in Gelaende/boden.

## Stations-Kandidat erleben.sinn.entdeckung#1 (`cloud-post/landmarken-9-station/entdeckung/`)

Gegen punkte-maschine 43919e90, 7 Dateien, 239 + / 29 −; verträgt sich mit dem wegfindung-Kandidaten (beide glatt, node --check grün).
Die Wurzel: die Zensus-Zeile stand als Art `spieler` mit Maß null („≥ 1 Ort“ im Null-Muster) — kein Leser urteilte. Der Schnitt: das Maß
`anzahl` im Prüfer (`wegZaehlen`: ein Ort zählt, wenn der Prüfer ihn UND den vorigen desselben Wegs richtig benennt und die Klassen sich
unterscheiden; GRÜN nur bei Treffer ≥ 0,8), der Weg der 10 min im Fach aus dem Gehtempo des Leibs (`r.state.speed` × 600 s), Stelle und
vorige in der Zuordnung (nie im Blatt), die Station trägt `richtung`, die Zensus-Zeile wird `ordnen` mit Schwelle „≥ 1 Ort“.

| Probe | Basis | Kandidat |
|---|---|---|
| Fach-Selbsttest | 21 / 0 | 22 GRÜN · 0 ROT |
| Prüfer-Selbsttest | 35 GRÜN · 1 ROT | 42 GRÜN · 1 ROT (das ROT „Zensus am Stand“ geerbt: zensus.json am pm bucht 126 gegen 162) |
| Wand `liste` der Punkte-Maschine | ROT nur gelaende.K2#1/#2 (Wand HAKEN) | dieselben zwei, sonst nichts · 29 s |

Offen: der Lauf am Gerät (Bild + Prüfer-Urteil), das Holen der Sätze ort-wald/ort-fels am Gerät, kein Kristall-Satz (Commons-Geoden sind Handstücke).

## Antwort auf 04:53 — das Gras ab ≈ 40 m als grobe Dreiecke (Quelle gelesen am main 0318bc05, kein Schnitt in diesem Kopf)

- **Die Stufe:** von der Übergabe `NAH_WIESE.radius` 10 m (stamm/daten.js:514) bis `fern.bis` 200 m zeichnet DIE FERNE die Studio-Stufe L2
  (stamm/vegetation-wiese.js:1181, Stoff `_halmFerne` stamm/stoff-material.js:66). L2 = `HALM_STUFEN[2]` (foundry-core.js:3187): ein Drittel
  der Füße (`anteil` 0,333), je Fuß EIN Dreieck auf der Sehne des Bogen-Blatts, Breite aus Fläche ÷ Dreiecke 121–133 mm, Höhe wie die Nähe (Spitze 0,74 m).
- **Die Breite ist Gesetz bis 40,5 m, dahinter ein Deckel.** `_wieseFern` (stamm/vegetation-wiese.js:747) dünnt die Zahl ab Q = 16,2 m
  (die Kappe (fuss/Q)³, `fuss` 13,8, daten.js:543) und gibt die Fläche dem Halm in die BREITE (`_wieseFernHalm` :767, breite = s²). Gerechnet
  am Gesetz (Breite bei 127 mm): Q 25 m → 0,30 m · 30 m → 0,44 m · 40 m → 0,77 m — die Deckung hält bis hier genau die Lücke. Bei
  Q = 40,5 m greift `skalaMax` 2,5 (daten.js:547, s² 6,25): die Halme bleiben 0,79 m breit × 0,74 m hoch, die Zahl fällt weiter mit Q⁻³ —
  die Deckung sinkt auf 81 % (45 m) und 46 % (60 m) des Gesetzes. Das Bild: einzelne Dreiecke von ≈ 0,8 m auf offenem Grund — genau ab ≈ 40 m.
- **Der hohe Blick (b, c):** Q = dist · (h/S)^⅓ (`_wieseFuss` :792) wächst mit der Höhe h des Auges über dem eigenen Boden — aus 38 m Höhe
  oder vom Gipfel liegt fast die ganze Wiese hinter Q 40,5 m, schon im Vordergrund. Gras auf dem Fels (c) ist eine eigene Frage des Grunds
  (`groundCover.grass` des Studios, `_wieseGrund`), nicht der Stufe.
- **Die Sprosse:** `karte2.leben.pflanzen.dichte#2` („Wiese 0–40 m ohne Saum“, Richter „Ring-Bildanteil 20–40 m wie 0–20 m“), am Rand
  #3 („jede Pflanze bis 1 km ohne Sprung“). Der Schnitt läge am Deckel (die Fläche jenseits 40,5 m in mehr Dreiecken statt in breiteren —
  die Kosten am Schirm, Lehre 25), Richter das Profi-Band und das Bild an beiden Geräten.

## Ehrlich offen (mit Datei und Zeile)

- koerper-stand K7 Aufbau (406 Büschel / 33 Pflanzen, Soll ≥ 1 000 / 500) und die blinden Selbsttests wiese/ring: am main b3740dd5
  lokal gleich rot (415 / 33) — die Werkbank in der Wolke, geerbt, nicht Kopf 2.
- Die Falle im Jagd-Gesetz selbst (nicht angefasst, Regel jagdkreis): der einzelne Jäger pirscht zu einem Ziel GENAU auf dem Ring hetzM
  und hetzt erst bei d ≤ hetzM (stamm/kreatur-verhalten.js:423 `hetze`, :465 „auf dem Platz“, :469 das Pirsch-Ziel) — kommt er knapp
  außerhalb an, steht er dort. In der Welt trifft das jeden Ungebundenen, der von außen kommt; die Probe steht jetzt im Ring.
- Lokal rot, am main 9885e7c4/b56b51f0 in DERSELBEN Werkbank gleich rot (swiftshader in der Wolke, nicht Kopf 2): gate:pruefbuehne-licht
  „S0 Himmel … 1.16e-7 / 1.07e-7“ (68 s main, 76 s Kopf) · gate:tag-achse:echt „DIE WELT STEHT NICHT nach 3601 Takten“ (637 / 585 s) ·
  koerper-stand K7 Aufbau 415/33, blind wiese/ring, K8 streu wiese p95 3,3 cm (447 / 582 s). gate:weltbild-frost:echt startet hier
  nur unter xvfb und stand 27 min an der ersten Zeile — abgebrochen (eigene PID); Richter ist die GPU-Probe.
- Der Übergang nach einem Sprung des Auges (Teleport, Ankunft): `_stufeGewicht` (stamm/gelaende-boden.js:3083) und sein Shader-Zwilling
  des Geomorphs (stamm/stoff-material.js:2336, `stufeAuge`) messen am Auge DIESES Takts, die Stufe eines Chunks gilt seit seinem Bau. Bis das
  Streaming die Stufen nachzieht, steht ein L0 im L2-Gebiet neben L1, beide voll gemorpht (L0 → L1-Form, L1 → L2-Form): 0,54 m Saum an
  216/44,1 (Ankunft 184,-34, Auge 198/−68,5). Gemessen nur im Takt NACH dem Sprung; nach `__weltStehtNach` 0 von 792 in 9 Läufen. Der
  Schnitt wäre ein Stufen-Gewicht, das der Stufe des Chunks folgt (CDLOD: Wahl und Morph am selben Auge) — im Kern, mit gate:seam
  und der GPU als Richter; nicht in diesem Kopf. Der früher hier genannte Rand-Morph (`bodenMorph` :5835/:5973) ist an diesem Saum NICHT der Täter.
- Die Gesamt-Arbeit im Faden: p95 4 061 ms Wald-Faden je Ankunft (die Spirale × Wald, phyto-core `landmarkeAnkunft`:4521, voxel-worker
  `ankunftRechnen`:1780); die 7 Saaten ohne Marke kosten zusammen ~30,7 s Faden-Zeit, ehe „keine“ steht.
- Die Aufzählung der Marken im Haupt-Faden ~45 ms je Ankunft (`_landmarkenDesChunks` stamm/vegetation-baum.js:2642, je Zelle
  `_rollGenome`, 18 132 Zellen) — der größte Rest der 74,6 ms.
- Die Station rechnet den Kronen-Leser im Haupt-Faden (`_landmarkeSicht` → `_sichtWald` stamm/vegetation-baum.js:2747), auch für die
  Erde-Decke im 200-m-Gitter: S1 0,6 – 8,4 s je Saat in der Werkbank.
- Mutant M2 des Kandidaten (S1 wählt die nächste freie) fällt an s1-3/4/7 nicht (die Marke der Ankunft ist dort auch die nächste).
- Bilder-p95 und „frei im Bild“: erst die GTX misst sie.
- DER RISS DER NETZE an der Naht L1 (voll gemorpht) über L2: bei 192,8/−171,85 zeichnet 1,35–2,55 m jenseits der Kante KEIN Netz
  (das L2-Netz endet 1,25 m jenseits, das L1-Netz beginnt bei 2,7 m) — der Leser trägt dort nun die Ebene fort, das Bild zeigt den
  Riss (ob die Naht-Netze `lodStitchMesh` ihn decken, misst `__gezeichnet` nicht: es liest nur `E.mesh`). Richter: gate:seam an der GPU.
- Das Auge der Stufen in gate:koerper-stand steht beim Lesen von K6/K6b bei −280,4/−1 045,6 (`_stufeAugeTakt` stamm/gelaende-boden.js:3445,
  gerufen aus stamm/gelaende-chunks.js:2947 — 1 518 Rufe, der letzte mit diesem Punkt), Spieler und Kamera stehen an 184/−34: die Linse
  misst eine Welt, deren Stufen-Gewichte voll gemorpht sind (strenger als das Spiel nahe am Auge; dieselbe Lage am main).


Geschoben: `landmarken-9-5` 98861fd5 (09:08 UTC) auf main ff45017c. Statik 705 s GRÜN · koerper-stand mit Selbsttest (Ring 4) GRÜN,
16 von 16 Tätern rot, 1 161 s parallel zur Statik — der Lauf allein läuft nach.

**Nachtrag Kopf 5 (09:30 UTC):** koerper-stand mit Selbsttest (Ring 4) ALLEIN 1 115 s (≤ 1 150), GRÜN, 16 von 16 Tätern rot. CI an 98861fd5: GPU-Probe läuft, Code-Check in der Schlange.

## Im Bau: leben.pflanzen.arten#1 (Koordinator 09:38) — Zwischenstand
- Das Auge stand still: `blick:werk <rezept>` brach an main für JEDEN Baum („Die Saat der Welt fehlt“ — der Baum-Stoff liest den Wind der Saat seit wind-boee-haus, der Wirt der Bühne trug keine). Schnitt: `worlds/huelle/huelle.js` der Wirt der Bühne heilt seine Welt (`_weltMetaHeil`). eiche 15 s GRÜN.
- Kiefer und Erle tragen eigene Gestalt (foundry-core `kiefer`, `erle`; STREU_NAMEN; FOREST_SPECIES Labor-Namen kiefer/erle; phytogenesis). Kiefer: Kronen-Anteil im Bestand 0,34 (vorher 0,6 des Gesetzes), Mantel t^0,35 (Kegel 1), Krone 3,2 m (gewachsen 3,31). Erle: monopodial api 0,68, Krone gewachsen 3,66 → Tafel 3,65 (vorher 5,65 der Weide). Totholz: die Stange (api 0,68). gate:pflanzen-nah GRÜN 35 Fälle.
- Kosten L0/L1 △: Kiefer 8 496 / 1 962 (Fichte 7 088 / 1 712) · Erle 5 126 / 1 554 (Weide 6 922 / 3 160) · Totholz 1 920 / 948 — Budget Baum 12 000 / 2 900.
- Die Klasse ganz: die Zypresse der armen Böden zeichnete die Tanne (STREU_NAMEN) — eigene Studio-Art `zypresse`, die Säule (Krone bis 0,9 der Höhe, Mantel t^0,18, gewachsen 1,51 m gegen Tafel 1,35 = +11,9 %, Band 12 % knapp). Die Palme (warme Orte) zeichnet weiter die Weide: OFFEN mit Grund — der Wuchs der Monokotyle hat kein Gesetz im Skelett (phyto-core growSkeleton).
- Die Linse (Gebot 10): Gattungs-Wand in gate:altlasten (`checkGattungGestalt`) — an main ROT 3 (baum_kiefer→fichte, baum_erle→weide, baum_zypresse→tanne), im Stand 0, Palme als OFFEN-Zeile; Selbsttest feuert (Kiefer als Fichte beim Namen, die geheilte Palme als stale Zeile).
- 10:50 (Band arten#1 gelesen): Kiefer `kroneBestand` 0,34 → 0,40 [GORT 0,38–0,43], Kronenbreite ÷ Höhe 0,27 [TALLO 0,16–0,29], h ÷ d 70 [TALLO 55–93]; Erle 0,37 am Rand [TALLO Q75 0,36, n 13]. Die Zypresse fiel zurück auf die Tanne als OFFEN-Zeile der Gattungs-Wand: als eigene Säule deckte ihre L1 0,61–0,64 der L0 (Band 0,8) — die Wedel-Breite misst zur Mitte des Stücks (foundry-core `__wedelBreiten`); der Schnitt an der Spanne hob alle Koniferen über ihr Bild (Fichte L1 1,21, Kiefer 19 Lagen > 16), eine Eichung aller Koniferen. main 0cff336f hereingeholt, Goldens neu gemünzt, Gates laufen.
- Gates im Stand: phyto-core GRÜN 107 s · altlasten GRÜN 143 s · pflanzen-nah GRÜN 24 s; asset-contract wartet auf Goldens + Bild-Tafel (Re-Mint läuft: neue Zeilen kiefer/erle/zypresse, Totholz neue Gestalt, Ratsche v1 43 → 52 Fälle).

## WIP 50 (11:02 UTC) — arten#1 auf main 0cff336f
- Gattungs-Wand ist jetzt ein Konsum-Leser (die Klasse im vm, `_foundryPresetFor` je `baum_<g>`) statt Text-Präsenz — gate:source-probes QUELLTEXT-WAND GRÜN, altlasten Selbsttest feuert (91 s); die Text-Wand der Bühnen-Saat fiel (kein Konsum-Leser ohne Browser, die Heilung in huelle.js bleibt, das Auge ist blick:werk).
- check:statik: ein Rot (gate:sprache, `gestalt.kiefer`/`gestalt.erle` fehlten in der Tafel) → zwei Zeilen in stamm/daten.js, sprache + daten-contract v7 GRÜN.
- Band-Messung Kronenbreite ÷ Höhe, main → Stand: Kiefer 0,210 → 0,274 [TALLO 0,16–0,29] · Erle 1,614 → 0,374 [0,20–0,36] · Birke 0,531 [0,21–0,29] AUSSERHALB · Tanne 0,219 [0,15–0,24] · Fichte 0,210 [0,15–0,24] · Buche 0,344 [0,22–0,40] · Eiche 0,514 [0,27–0,53]. Nächster Schnitt: Erle und Birke ins Band.

## WIP 51 (12:04 UTC) — Antwort 12:20 (f) pegel, erste Zahl
- gate:mp-sync lokal (swiftshader), je Lauf (f): Kopf 5 98861fd5 ROT · ROT · ROT (pegel VERSCHIEDEN, 279–280 s; wetter · leben · brand gleich, (e) GRÜN) — main 0cff336f GRÜN · GRÜN (465 s, 328 s; der dritte Lauf am Zeitdeckel abgebrochen). Der Pegel-Bruch ist Kopf 5 eigen, 3 von 3 — kein Rennen. Täter mit Datei:Zeile folgt.
- arten#1: check:statik GRÜN 624 s · asset-contract 349 s · pflanzen-nah 16 s · fachwerk-contract 125 s · daten-contract 1 s; der Kopf steht lokal als EIN Commit auf main 0cff336f, er reist nach der Landung des Bündels.

## WIP 52 (Antwort auf 12:20, (f) pegel — Täter mit Datei:Zeile, gemessen)
- Lokal gate:mp-sync (f) je Lauf: Kopf 5 ROT · ROT · ROT (je 24 von 738, Δ 2,336·10⁻⁴, dieselbe Sekunde) — main 0cff336f GRÜN · GRÜN. Dann mit einer Sonde (nur lokal, nicht im Kopf) die Eingänge der Tafel je Seite: gleich sind Stempel S, Uhr t, Mittel, Brand — verschieden ist allein der Zustand `pegelZustand` (Z): A trägt die gefaltete Vergangenheit (grund 1,066, Speicher gefüllt), B den leeren (grund 1, 48 × 0).
- Der Ort der Faltung je Seite (`_pegelVergangenheit(x, z)`, stamm/wasser-hydro.js:241, gerufen vom ersten Zug stamm/dirigent-takt.js:1767 mit der Lage des Spielers): main A (0, 0) @0,011 s · B (0, 0) @0,044 s → gleich. Kopf 5 A (34, −34) @0,004 s — der Punkt der Ring-Spirale der Ankunft (48 m diagonal) — · B faltet NIE: sein `pegelZustand` steht schon vor seinem ersten Zug (aus einem Stand mit Stempeln ohne Vergangenheit, `_pegelZustand` wasser-hydro.js:309), und wasser-hydro.js:243 `if (st.pegelZustand) return;` sperrt die Faltung.
- Also ja: der Pegel hängt an Ort und Reihenfolge — die Vergangenheit ist eine Funktion des Beobachters (Lage beim ersten Zug, und ob ein Stand vor dem ersten Zug gezogen wurde), nicht von Saat + Uhr. main trägt dieselbe Klasse, verdeckt: beide Seiten stehen beim ersten Zug zufällig im Ursprung. Der Schnitt (Kopf 6, nach der Landung des Bündels): die Vergangenheit faltet an der Heimat der Saat (0, 0, wie `_regenMittel`), und `_pegelZustand` faltet sie, bevor er einen Zustand ohne Vergangenheit in einen Stand schreibt — dann ist sie Saat + Uhr, gleich wer zuerst zieht.

## WIP 53 (13:05 UTC) — der (f)-Schnitt gemessen, Kopf 6 steht vor auf heil-1
- Schnitt (stamm/wasser-hydro.js `_pegelVergangenheit` + `_pegelZustand`, stamm/dirigent-takt.js der Ruf): die Vergangenheit des Pegels faltet an der Heimat der Saat (0, 0, wie `_regenMittel`), unter derselben Bedingung wie der Zug, und kein Stand schreibt einen laufenden Pegel ohne sie. Am selben Kopf 5 gemessen: gate:mp-sync (f) ROT 3 von 3 → GRÜN 3 von 3 (rc 0 · 281 · 311 · 281 s).
- Kopf 6 = Kopf 5 + Schnitt, vorgebaut auf `buendel-heil-1` 7362f4c0: Konflikt nur golden manifest.json/recipes.json, neu gemünzt — jedes Asset-Golden byte-gleich mit Kopf 5, recipes/render-config tragen die Kopf-5-Rezepte. check:statik GRÜN 635 s · gate:wetter-wache GRÜN 93 s; persistence · mp-sync · asset · fachwerk · daten · koerper-stand laufen. Er reist, sobald heil-1 auf main liegt.
- arten#1 steht als eigener Kopf (EIN Commit, alle Gates GRÜN) und folgt nach Kopf 6.
