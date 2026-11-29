# Stand-Blatt getreide-feld (ZWISCHENSTAND)

Sprosse: karte2.mensch.nahrung.frucht#1 (Umfang „1 Kulturpflanze auf 1 Acker“, Tiefe „Bestand in Reihen“).

Täter-Zahlen (main 6a96e908):
- Bestand: `stamm/siedlung-wege.js` `_ackerHalme` + `ACKER_KOERPER.halm` — 30 Blätter je 0,3-m-Kamm × 1,5 m = 67 Halme/m² (Soll Weizen 500–750 Ähren/m²).
- Hang: am Messort dorf liegen 8 von 10 Äckern über 18 % Gefälle (Median 42 %), Register `_stlWegeBuild` ohne Hang-Maß.

Schnitt (Vorprüfung 1/2): phyto-core `ACKER_GESETZ.bestand` (350 Körner × 0,8 Feldaufgang × 2 Bestockung = 560 Halme/m², Drillreihe 0,125 m),
`hangMax` 0,18, `ackerBestand`, `ackerHangTraegt`; Wirt: `_ackerHalme` baut die Strecke aus dem Gesetz, Drillreihen über die Kämme, fern
gebündelt (1 Reihe bis 10 m, 2 bis 20 m, 4 bis 45 m — k-fach breit, EIN Pool); das Gefälle am Register (seit Vorprüfung 5 gelaende-core `ackerGefaelle`); Linse gate:koerper-kern C4/C5.

Vorprüfung 4 (auf 520bf4fa, dem Kopf 3 des Koordinators):
- Täter des Probe-ROT am e0300346 (GTX 1050, bild:acker „kein gezeichnetes Objekt“ siedlung-frucht): `_ackerKoerperTakt` und
  `_bestandBildTakt` drosselten an der Bild-Uhr `_bildZeit`, die die Bühne hält (`uhrHalten`, T 12,5 s) — nach dem Sprung vom Anlauf an
  den Acker baute der Takt nie neu. Werkbank unter gehaltener Uhr: Halm-Pool 0 → 728 Strecken sichtbar. Beide zählen jetzt an der Welt-Uhr
  `state.spielZeit`. Linse gate:altlasten (Zwillings-Wand, Muster „Takt an der Bild-Uhr“): ROT am alten Stamm an beiden Gliedern, Selbsttest.
- Die Bewohner arbeiten nur auf Äckern, die liegen: `_ackerLiegt` (EIN Urteil für Register und Tagesplan), koerper `tagesOrte(…, feldLiegt)`;
  Linse gate:koerper-kern C6 (Mutante „phantom“, ROT am alten Kern „Orte der Äcker [0, 1]“), Selbsttest 78/78.

Vorprüfung 5 (auf main 0318bc05, über Kopf 4 2b2ffd1b — Probe GRÜN radeon-890m):
- Der Plan legt den Acker: fachwerk-core `ortPlan` Schritt 5 über gelaende-core `ortCtx.ackerLiegt` (`ACKER_LAND.hangMax` 0,18,
  `ackerGefaelle`, `ackerHangTraegt` — das Maß zog aus phyto-core in den Grund). Ein liegender Acker bleibt byte-gleich, einer am
  Steilhang rückt in 4-m-Schritten bis 24 m frei von Grundriss, Platz, Weg, Zaun, Brunnen, Stand, Hof-Baum; sonst `felderGefallen`.
  Linse gate:settlement Teil AH (Mutante „Acker bleibt, wo das Layout ihn legte“ ROT beim Namen); koerper-kern C5 liest gelaende-core.
- Am Messort dorf (Werkbank, 3 000 Takte, gleich an Kopf 4 und 5): liegend 3 / 530 m² → 7 / 1 332 m²; 4 gerückt (4–26 m), 3
  gefallen (529 m²); der Acker des Messorts acker (−817/−1027, Gefälle 0,05) bleibt am Ort. Einzelne Lagen: Station-BEGRUENDUNG.

Probe 9b55dfa7 (Kopf 5, auf main 0318bc05): omen-gtx1060 GRÜN in allen fünf Toren (studio-begehen 236 s, bild:acker@0.5 88 s);
gtx1050-desktop bild:acker@0.5 GRÜN (siedlung-frucht 30,8 % des Bilds, Luma 79,6), studio-begehen ROT — nativer Stall in
`gpu.createRenderPipeline` #10 (MeshBasicNodeMaterial_63, kein JS-Stapel), an der GTX 1060 und der Radeon (Kopf 4) grün. Der neue
Plan-Schritt kostet nichts Messbares: `ortPlan` nH 18 / 60 / 300 = 424 / 114 / 1 040 ms ohne Suche, 364 / 119 / 949 ms mit ihr.
Mein Auge am PNG der GTX 1050: geschlossene goldene Decke, Drillreihen laufen zum Fluchtpunkt, das Dorf dahinter; die Kante zum
Spieler steht als brauner Sockel, die Ähren lesen sich kaum (Halme als gerade Striche).

Kopf 7 802e80b2 (vom Koordinator geheilt, 29.11. 07:53): Kopf 6 8f9ab78e löschte zwei fremde Dateien (`spec/speicher-korpus/18.546.468.json.br`,
`cloud-post/wetter-lagen-satz.txt`). Täter in meinem Gang: ein Zwischenbaum aus einem Hilfs-Index (`read-tree HEAD` + `add -u` über
einem laufenden Merge) — `add -u` nimmt keine Datei auf, die der Merge neu brachte; Kopf 4 und Kopf 5 sind sauber (kein D gegen ihre
Basis). Ab jetzt vor jedem Schub `git diff --name-status <main> <kopf>`: jede Datei außerhalb des Anspruchs ist ein Befund.
GPU-Probe 8f9ab78e radeon-890m GRÜN 5/5 (bild:acker siedlung-frucht 30,8 %).

Kopf 8 (auf Kopf 7 802e80b2, Post 08:15): Kopf 6/7 ROT an gate:weg-boden (Job 141253058744: „Acker 0 · Ecke 0“, die Wiese im Acker
89/6 wie ohne ihn). Täter: das zweite Hang-Urteil im Wirt — `_ackerLiegt` (siedlung-wege, seit Kopf 4) verwarf still jeden Acker über
18 %, auch den, den das Tor an seinem Probe-Ort ausdrücklich stellt (der Probe-Ort liegt in der Welt der CI am Hang). Lokal am Täter ROT
gezeigt (Hang-Urteil „trägt nie“: wörtlich dasselbe Rot), am geheilten Baum unter derselben Mutante GRÜN. Schnitt: den Hang urteilt der
Plan (fachwerk `ortPlan` Schritt 5, zählt `felderGefallen`), der Wirt urteilt Land und Wuchs. Linse gate:altlasten Zwillings-Wand
„den Hang des Ackers urteilt der Plan“: ROT am Kopf 7 bei siedlung-wege.js:3065, Selbsttest feuert an der Täter-Form.

Kopf 8 230f051f gelandet (main db711ae0, V18.546.470, 29.11. 10:25). Kopf 9 auf db711ae0 gehoben (Post 08:37): der Leser der Reihen zog in den Spiel-Baum (`scripts/lib/reihen-spektrum.cjs`, Selbsttest in gate:koerper-kern
C7, Täter „blind“), der Stations-Diff lädt ihn und `pngLesen` per `path.resolve`; S1 fährt am Stand der Bühne (Sommer, Tag 137, BBCH 89).
Am PNG bild:acker@0.5: z 8,0 (GTX 1060 230f051f, GTX 1050 9b55dfa7) · 8,4 (Radeon 8f9ab78e). GPU-Probe 230f051f GRÜN 5/5.

Kopf 10 auf main 0cff336f (Post 12:20): Kopf 9 d64dff7f ROT an der Stall-Akte (Batterie 46248548825, voll 17/18) — die Rang-Wand von
welt-boot fasste im Leser einen eigenen Median (`nb[nb.length >> 1]` in `weiss`) neben dem EINEN `rang`. Schnitt: der Leser liest
`rang(nb.sort(aufsteigend))` aus welt-boot (über abnahme-urteil geladen); `rang(s, 0,5)` ist dasselbe Element, z bleibt byte-gleich
(Selbsttest 16,4 · 10 · −0,9 · 0; PNG 8,0 · 8,4 · 8,0). gate:welt-boot lokal ganz EXIT 0: „Träger keiner statt FREMD keiner“.
Kopf 10 75f7baa8 geschoben 11:37 UTC; GPU-Probe omen-gtx1060 GRÜN 5/5 (studio-begehen 471 s, bild:acker@0.5 siedlung-frucht 30,8 %,
am PNG z 8,0 — das Bild wie am Kopf 8, kein Laufzeit-Byte).

Kopf 10 fährt im Bündel heil-2 (Post 13:46). frucht#2 als WIP (Zweig getreide-feld-wip, kein Vorprüf-Kopf): die BBCH-Kurve des
Sommerweizens ist das Band im Gesetz (phyto-core `ACKER_GESETZ.frucht.bbch`, DWD Phänologie 1961–1990 · SDSU · ETH · AHDB · UMN),
die Stützen leiten sich ab; Richter scripts/lib/bbch-kurve.cjs, Linse gate:koerper-kern C8, Station-Kandidat S2 mit Seite `BBCH`.
Gemessen am gezeichneten Acker über die Saison (Werkbank, 50 Proben): 0,844 → 0,004 (Soll ≤ 0,15).
Post 14:34: Kopf 10 fährt im Bündel heil-3 (kein eigenes Rot). Der WIP ändert Kern-Text (phyto-core die Stützen und `ernteTag`): `git grep`
in scripts/ nach Mutanten auf genau diesen Text — 0 Treffer; check:statik am WIP-Baum ganz EXIT 0.
Wartezimmer bis 14:37 UTC (3 h nach dem Schub von Kopf 10): keine neue Order. Stand beim Gehen: Kopf 10 75f7baa8 (main 0cff336f) im
Bündel heil-3; der WIP (getreide-feld-wip) trägt frucht#2 auf Kopf 10 — er wird nach der Landung auf dem neuen main ein Vorprüf-Kopf.

Kopf 6 (Heilung des CI-Rots von 9b55dfa7, voll 3/18 und 5/18 „Das Haus der Welt“): Täter `var gelegt = []` des Schritts 5 im Rumpf
von fachwerk `ortPlan` — `var` hob ihn über die Feldweg-Funktion `gelegt` desselben Rumpfs; mit einem Fremd-Slot (`ctx.fest`) warf der
Ort-Faden „gelegt is not a function“ (677×), die Ort-Wahl des Start-Dorfs kehrte nie zurück. Schnitt: Schritt 5 ist die eigene Funktion
`aeckerAmHang(plan, ox, oz, ctx)` → { felder, gefallen } (kein Name teilt sich mehr mit dem Rumpf). Linse gate:settlement AH2 (derselbe
Plan mit Fremd-Slot und Feldweg): ROT am Kopf 9b55dfa7 beim Namen „gelegt is not a function“, Mutante (die Täter-Form zurück) ROT, Gesetz
GRÜN. diag-haus-welt am geheilten Baum: Teil 1/2 GRÜN 121 s (Start-Dorf 17/17, 26 Häuser), Teil 2/2 GRÜN 113 s.

Gemessen am Messort dorf bis Kopf 4 (Plan 10 Äcker, 1 861 m²): main malt 10 / 1 861 m², der Kopf 3 / 530 m² (−72 %) — das Register legt die 7 am
Steilhang NICHT neu, es lässt sie fallen. Tris an der Pose der Station (Acker −816,5/−1027,1): main siedlung-frucht 761 × 60 = 45 660,
Kopf 727 × 424 = 308 248 (+ Kämme 4 566 → 2 262); Draw-Calls 2 → 2, kein Schatten-Pass. Die Kosten trägt der Kreis `nahM` 90 m ums Auge
und das Band 10/20/45 m, nie die Zahl der Äcker der Welt.

Für den Koordinator: Messort `acker` (spec/profiband/haushalt.json), Ego 1,7 m, Blick auf die Mitte des Ackers; die Bühne stellt Mittag
(Uhr 0,5), Sonne und Sommer (Phase 0,375 = Tag 137 nach der Frühlings-Saat: Vollreife, 0,85 m, Deckung 0,8).

Offen:
- 3 von 10 Äckern am Messort dorf fallen (kein tragender, freier Grund in 24 m) — Messname `felderGefallen`.
- Bild im Spiel aus der Wolke: der GPU-Prozess der Werkbank stürzt bei jedem Boot — die Probe fährt `bild:acker@0.5`.
- Leser „Reihen im Bildspektrum ≥ 3σ“ im Spiel-Baum (scripts/lib/reihen-spektrum.cjs), der Stations-Diff wartet aufs Setzen.
- frucht#2 (WIP): Station-Kandidat S2 (Seite `BBCH`) wartet aufs Setzen und auf die Bestätigung der Sprosse; Messname bbch.
- Die Station frucht#1 am ALTEN Stand (OMEN): ROT „695 Pflanzen im Acker … GRÜN erst mit dem Urteil am Gerät (Blindpaar)“, p95 42,01 ms
  gegen das Band ≤ 33 ms — Messname: S1 Blindurteil, p95 am Messort acker.
- Am Reife-Stand liest der Acker z 8 gegen das reife Foto 0,8–3,0 (zu regelmäßig für Vollreife?) — Messname: Blindurteil S1.
- Die Kante des Ackers zum Spieler als brauner Sockel, die Ähre kaum lesbar (PNG 9b55dfa7 gtx1050) — Messname: bild:acker@0.5.
- Der native Stall von gate:studio-begehen an der GTX 1050 (createRenderPipeline #10) — gerätegebunden, Messname: Stall-Akte.
- Tris am Messort acker 308 k → 529 k (der gerückte Acker −813/−1045 steht im Kreis ums Auge) gegen das Profi-Band p95 ≤ 33 ms an der GTX 1050: ungemessen.
