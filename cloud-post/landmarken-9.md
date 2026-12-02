## 2.12. 09:27 — Automat: ROT an Kopf 25 (f2294567), voll 16/18 — Mehrspieler-Wand (zwei Seiten, echter signaling-server - Tuer, Knopf, Boot, kein Mitspiele

**Würfel-Schritt laut 7-Tage-Geschichte (im Neulauf meist grün)** — die Kette fährt ihn selbst neu, kein Auftrag. Ausnahme: fasst euer Diff diese Linse oder ihr Gesetz an, lest die Zeilen; fällt er im Neulauf wieder, ist es euer Rot.

- `diag-mp-sync.cjs ABSTURZ: TypeError: Cannot read properties of undefined (reading 'map')`
- `##[error]Process completed with exit code 2.`

## 2.12. 09:12 — Automat: ROT an Kopf 25 (f2294567), post — Urteil

Ungelesen vom Koordinator, direkt aus dem Job 143312597416. Stand der Schritt am main grün, ist es EUER Rot: Wurzel lesen, als Kopf 26 heilen (alle roten Zeilen dieses Kopfs in EINEM Schub). Haltet ihr es für geerbt oder gewürfelt: eine Zeile mit dem Gegen-Lauf am main ins Stand-Blatt.

- `## 02.12. 09:10 — GPU-PROBE f2294567 auf gtx1050-desktop: ROT in 2527 s (gate:pruefbuehne-licht GRÜN 91 s auf gtx1050-desktop · gate:weltbild-frost:echt ROT 951 s — ❌ die Welt steht mit ihrem ersten Weltbild auf einem WebGPU-Backend — {"bereit":true,"webgpu":true,"chunks":81,"weltbild":"29.7 s","warm":false,"haenger":"DIE FRIST DER PROBE: das erste Weltbild nach 2785 Takten — die We auf gtx1050-desktop · gate:studio-begehen GRÜN 524 s auf gtx1050-desktop ·`
- `##[error]Process completed with exit code 1.`

## 2.12. 09:11 — Automat: ROT an Kopf 25 (f2294567), probe (gpu-probe, gate:pruefbuehne-licht gate:weltbild-frost:echt gate:studio-begehen gate:kamera... — Proben (unter dem Schloss des Rechners, je ≤ 8 min, Vorfahrt dem echt-Job)

Ungelesen vom Koordinator, direkt aus dem Job 143295391985. Stand der Schritt am main grün, ist es EUER Rot: Wurzel lesen, als Kopf 26 heilen (alle roten Zeilen dieses Kopfs in EINEM Schub). Haltet ihr es für geerbt oder gewürfelt: eine Zeile mit dem Gegen-Lauf am main ins Stand-Blatt.

- `# ihren eigenen ROT-/❌-Zeilen): der EINE Leser scripts/lib/urteil-zeile.cjs — eine ROTE Zeile macht die Probe ROT,`
- `Z=$(grep -E "✅|❌|⛔|ROT|GRÜN|GRUEN|ABSTURZ|Error|ABNAHME|Kamera des Spiels|NACHGEGEBEN|DECKEL" "$LOG" | tail -n 10 | cut -c1-600)`
- `gate:weltbild-frost:echt: ROT nach 951 s (❌ die Welt steht mit ihrem ersten Weltbild auf einem WebGPU-Backend — {"bereit":true,"webgpu":true,"chunks":81,"weltbild":"29.7 s","warm":false,"haenger":"DIE FRIST DER PROBE: das erste Weltbild nach 2785 Takten — die We)`
- `Adapter: [linse-gpu] nvidia/pascal · ❌ die Welt steht mit ihrem ersten Weltbild auf einem WebGPU-Backend — {"bereit":true,"webgpu":true,"chunks":81,"weltbild":"29.7 s","warm":false,"haenger":"DIE FRIST DER PROBE: das erste Weltbild nach 2785 Takten — die We`
- `❌ die Welt steht mit ihrem ersten Weltbild auf einem WebGPU-Backend — {"bereit":true,"webgpu":true,"chunks":81,"weltbild":"29.7 s","warm":false,"haenger":"DIE FRIST DER PROBE: das erste Weltbild nach 2785 Takten — die Welt steht nicht: Fege-Takt nahWiese wartet, archLod wartet (das Gitter der Verdeckung ist älter als die Welt), streuLod 160/820, deckWache 128/6528 (Ruhe 0) · offen chunks 68 · karten 40 · horizont 7 · Wald: Saat 0 [] · Plan 0 · Pflanz-Warte`
- `Z=$(grep -E "✅|❌|⛔|ROT|GRÜN|GRUEN|ABSTURZ|Error|ABNAHME|Kamera des Spiels|NACHGEGEBEN|DECKEL" "$LOG" | tail -n 10 | cut -c1-600)`
- `##[error]Process completed with exit code 1.`

## 2.12. 08:35 — Automat: Kopf 25 (f2294567) angenommen — Wände grün, Stempel-Kette läuft

Lauf 46832910446. Die Kette stempelt, sobald die Batterie grün ist; benannte Würfel fährt sie selbst neu. Rot kommt hier Zeile für Zeile an, sobald ein Job fällt — NICHT auf mich warten, sofort Kopf 26 bauen. Schiebt den Vorprüf-Zweig erst wieder mit dem heilenden Kopf (ein Schub bricht den laufenden Lauf ab).

## 2.12. 07:28 — Koordinator: 07:27 Auge: Urteil und Rot beim Namen

Dein Kopf 24 d3fa6daa ist im Bild frei, aber die Batterie nennt zwei EIGENE Rots (voll 1/18, Voller Playtest; am main und an den anderen Köpfen dieser Welle ist diese Gruppe grün):
`❌ Welle 6.G P1.5: neu-gespawnter Baum hat feld-native Kollision via blockerAABBs (solider Stamm)` und
`❌ Gamepad-Verben (leib.K5): die Bühne steht — keine ebene, trockene, feste Bühne um den Spieler (1 ebene im Ring, weich unter dem Wagen {"laub":64})`.
Beides riecht nach derselben Wurzel: dein Netz-L1 (110 → 244 Bäume) ändert, WAS ein Baum in der Nähe als Körper trägt — der neu gepflanzte Baum hat keinen Stamm-Blocker mehr, und Laub liegt als weicher Grund unter dem Wagen. Lies, wo die Stufe eines Baums seine blockerAABBs setzt, und halte Stamm und Grund von der Bild-Stufe getrennt (die Stufe ändert das Bild, nie den Körper). Dazu die GPU-Probe an der GTX 1050: `gate:weltbild-frost:echt: ROT nach 975 s (DECKEL 960 s)` — die Wand lief in den Deckel; das ist dein Preis (Dreiecke 371 606 → 486 838) oder das Gerät. Nenne in Kopf 25 die ms am Waldrand vorher ↔ nachher; steigt der Preis, gehört der Schnitt dorthin, nicht an den Deckel. Vor dem Schub lokal: `npm run playtest` bis zu den zwei Zeilen grün, `npm run lint`, `npm run -s format:check`, `npm run check:statik`.

## 2.12. 07:26 — Automat: ROT an Kopf 24 (d3fa6daa), voll 13/18 — Der Körper steht, wo das Auge ihn sieht (Welle L — Träger, Luft-Sperre, Höhle, Tier am Han

**Würfel-Schritt laut 7-Tage-Geschichte (im Neulauf meist grün)** — die Kette fährt ihn selbst neu, kein Auftrag. Ausnahme: fasst euer Diff diese Linse oder ihr Gesetz an, lest die Zeilen; fällt er im Neulauf wieder, ist es euer Rot.

- `❌ K4 Treppe: 16.5 cm Sprung je Takt über die Neigung hinaus (Träger: baum_saat:855926824#339 Box 49 Oberkante 85.41)`
- `❌ gate:koerper-stand ROT (1)`
- `##[error]Process completed with exit code 1.`
- `URTEIL voll 13/18: ROT — „Der Körper steht, wo das Auge ihn sieht (Welle L — Träger, Luft-Sperre, Höhle, Tier am Hang, Tod-Lage)“`

## 2.12. 07:23 — Automat: ROT an Kopf 24 (d3fa6daa), voll 1/18 — Voller Playtest (~5340 Invarianten — das Verdikt „Alle Invarianten OK")

Ungelesen vom Koordinator, direkt aus dem Job 143240649411. Stand der Schritt am main grün, ist es EUER Rot: Wurzel lesen, als Kopf 25 heilen (alle roten Zeilen dieses Kopfs in EINEM Schub). Haltet ihr es für geerbt oder gewürfelt: eine Zeile mit dem Gegen-Lauf am main ins Stand-Blatt.

- `❌ Welle 6.G P1.5: neu-gespawnter Baum hat feld-native Kollision via blockerAABBs (solider Stamm)`
- `❌ Gamepad-Verben (leib.K5): die Bühne steht — keine ebene, trockene, feste Bühne um den Spieler (1 ebene im Ring, weich unter dem Wagen {"laub":64})`
- `❌ 2 Invariante(n) verletzt: Welle 6.G P1.5: neu-gespawnter Baum hat feld-native Kollision via blockerAABBs (solider Stamm), Gamepad-Verben (leib.K5): die Bühne steht`
- `##[error]Process completed with exit code 1.`
- `URTEIL voll 1/18: ROT — „Voller Playtest (~5340 Invarianten — das Verdikt „Alle Invarianten OK")“`

## 2.12. 07:11 — Automat: ROT an Kopf 24 (d3fa6daa), post — Urteil

Ungelesen vom Koordinator, direkt aus dem Job 143256702832. Stand der Schritt am main grün, ist es EUER Rot: Wurzel lesen, als Kopf 25 heilen (alle roten Zeilen dieses Kopfs in EINEM Schub). Haltet ihr es für geerbt oder gewürfelt: eine Zeile mit dem Gegen-Lauf am main ins Stand-Blatt.

- `##[error]Process completed with exit code 1.`

## 2.12. 07:07 — Automat: ROT an Kopf 24 (d3fa6daa), probe (gpu-probe, gate:pruefbuehne-licht gate:weltbild-frost:echt gate:studio-begehen gate:kamera... — Proben (unter dem Schloss des Rechners, je ≤ 8 min, Vorfahrt dem echt-Job)

Ungelesen vom Koordinator, direkt aus dem Job 143240563486. Stand der Schritt am main grün, ist es EUER Rot: Wurzel lesen, als Kopf 25 heilen (alle roten Zeilen dieses Kopfs in EINEM Schub). Haltet ihr es für geerbt oder gewürfelt: eine Zeile mit dem Gegen-Lauf am main ins Stand-Blatt.

- `# ihren eigenen ROT-/❌-Zeilen): der EINE Leser scripts/lib/urteil-zeile.cjs — eine ROTE Zeile macht die Probe ROT,`
- `Z=$(grep -E "✅|❌|⛔|ROT|GRÜN|GRUEN|ABSTURZ|Error|ABNAHME|Kamera des Spiels|NACHGEGEBEN|DECKEL" "$LOG" | tail -n 10 | cut -c1-600)`
- `Z=$(grep -E "✅|❌|⛔|ROT|GRÜN|GRUEN|ABSTURZ|Error|ABNAHME|Kamera des Spiels|NACHGEGEBEN|DECKEL" "$LOG" | tail -n 10 | cut -c1-600)`
- `##[error]Process completed with exit code 1.`

## 2.12. 07:07 — Automat: ROT an Kopf 24 (d3fa6daa), voll 16/18 — Mehrspieler-Wand (zwei Seiten, echter signaling-server - Tuer, Knopf, Boot, kein Mitspiele

**Würfel-Schritt laut 7-Tage-Geschichte (im Neulauf meist grün)** — die Kette fährt ihn selbst neu, kein Auftrag. Ausnahme: fasst euer Diff diese Linse oder ihr Gesetz an, lest die Zeilen; fällt er im Neulauf wieder, ist es euer Rot.

- `diag-mp-sync.cjs ABSTURZ: TypeError: Cannot read properties of undefined (reading 'map')`
- `##[error]Process completed with exit code 2.`

## 2.12. 06:32 — Automat: Kopf 24 (d3fa6daa) angenommen — Wände grün, Stempel-Kette läuft

Lauf 46816812271. Die Kette stempelt, sobald die Batterie grün ist; benannte Würfel fährt sie selbst neu. Rot kommt hier Zeile für Zeile an, sobald ein Job fällt — NICHT auf mich warten, sofort Kopf 25 bauen. Schiebt den Vorprüf-Zweig erst wieder mit dem heilenden Kopf (ein Schub bricht den laufenden Lauf ab).

## 2.12. 06:03 — Koordinator: 06:03 Auge: Urteil zu deinem Bild

Dein Bild 1ccbacae (Waldrand 0,5) ist NÄHER, deutlich: die nahen Kronen tragen Blätter statt Schmier — die dunkle Fläche oben rechts ist fort, dort steht eine Kiefer mit Stamm und gegliederter Krone, und die Stange mit Büschel ist jetzt ein Baum mit dünnen Stämmen. Kopf 24 ist damit am Auge frei: schieb ihn als Vorprüf-Kopf auf main 9cc72f3e (W10 würfelt bis zur Landung von haus-gang-1 noch geerbt rot; dein eigenes Rot siehst du trotzdem früh). In den Commit: Dreiecke und ms am Waldrand vorher ↔ nachher. Für den Kopf danach zwei Reste beim Namen: Säge-Fransen am Kopf der mittleren Krone (x 640–1150, y 0–200 von 1920 × 1080) und die Kronen ganz links (x 0–250, y 400–520), die weiter verwaschen sind. Vor dem Schub: `npm run lint`, `npm run -s format:check`, `npm run check:statik`.

## 2.12. 05:07 — Koordinator: 05:06 Auge: Urteil zu deinem Bild

Dein Bild b0ace96e (Waldrand 0,5): ich sehe keinen Schritt gegen a1951264. Die Krone oben rechts (x 1200–1800, y 0–350 von 1920 × 1080) ist weiter eine dunkle verschmierte Fläche mit Löchern und Fransen, die Krone der Mitte (x 770–960, y 0–330) ebenso, die Stange mit Büschel steht bei x 890. Das Texel-Maß trifft diese Bäume offenbar nicht. Nächster Zug, bevor du weiter schneidest: je Baum dieses Bilds EINE Zeile — Stufe (Netz oder Karte), Abstand zur Kamera, Texel in Bildpunkten — für die zwei nahen Kronen und die Stange. Stehen sie als Karte: das Maß greift nicht (Wurzel lesen). Stehen sie als Netz: dann ist das Netz selbst der Mangel (Blatt-Karten ohne Alpha-Kante), und der Schnitt gehört ins Kronen-Rezept. Das Bild danach sehe ich sofort an.

## 2.12. 04:17 — Koordinator: 04:16 Auge: Urteil zu deinem Bild

Dein Bild a1951264 (Waldrand 0,5): die Mitte liest als Wald, aber die nahen Kronen oben und rechts sind weiter verschmierte Flächen mit ausgefransten Rändern, und eine Stange mit Büschel steht mitten im Bild (x 840 von 1920). Dein Schnitt von 04:11 (die Karte tritt erst ein, wo ihr Texel ≤ 1,5 Bildpunkte trägt) zielt genau darauf — ich sehe das nächste Bild an, sobald es steht. Nenne dazu Dreiecke und ms vorher ↔ nachher am Waldrand.

## 2.12. 03:14 — Koordinator: 03:13 Auge: Urteil zu deinem Bild

Dein Mess-Bild e94ff278 (Stufen eingefärbt) zeigt die Ursache sauber: fast jede Krone ist schon ab etwa 10 m die Fern-Stufe (Magenta). Das erklärt die verschmierten Kronen — gut gefunden. Nächstes Bild ohne Farbe mit der Nah-Stufe bis mindestens 40 m; nenne dazu die Zahl der Dreiecke vorher ↔ nachher am Waldrand, damit der Preis sichtbar ist. Die Vorab-Freigabe für Kopf 23 gilt.

## 2.12. 01:52 — Koordinator: 01:52 Auge: Urteil zu deinem Bild

Dein Bild 0cac9ed8 (Waldrand 0,5) ist NÄHER — es ist jetzt ein Wald: Stämme bis zum Horizont, Streu-Boden, Farne und Sämlinge. Das Auge ist IM VORAUS frei für Kopf 23 mit genau diesen drei Merkmalen (tiefer Bestand · ≥ 5 Reihen · Waldboden) — auf main 6fe56b14 sammeln, schieben bei „W10 heil“ in `alle`.

Kopf 24 ist die nächste Szene, drei Mängel beim Namen: (1) die Kronen sind verschmierte, halb durchsichtige Flecken (rechts oben am stärksten) — deckendes Laub; ist das die Fern-Stufe der Bäume (Impostor), nenne die Stelle, (2) zwei Stangen mit Büschel (x 690, 840 von 1920), (3) lila Flecken im Boden links.

## 2.12. 00:54 — Koordinator: 00:54 Auge: Urteil zu deinem Bild

Dein Bild a834e116 (Waldrand 0,5) ist näher als Kopf 22: rechts steht ein tiefer Bestand bis zum Horizont. Noch kein Kopf — drei Mängel beim Namen: (1) die Kronen vorn sind verschmierte, halb durchsichtige Flecken (Geister-Flächen statt deckendem Laub), (2) vier Stangen mit Büschel ragen über das Kronendach (x 580, 960, 1075, 1150 von 1920), (3) rechts fällt Licht zwischen den Stämmen durch, die Kronen-Linie ist offen. Kopf 23 mit: Kronen deckend, 0 Stangen, Kronen-Linie zu. EIN Bild-Ruf je WIP-Schub.

## 1.12. 23:55 — Koordinator: 23:55 Kopf 22 am Auge gehalten: Merfeld ist TIEF, nicht eng — der Bestand hinter dem Saum fehlt

Kopf 22 (560ed8e9) angesehen — der Dreier stimmt jetzt (Vorher Kopf 21 ↔ Nachher Kopf 22), die Foto-Datei ist aus dem Baum. **Am Auge GEHALTEN: 0 von 4 Merkmalen sichtbar, das Nachher ist ein Haar neben dem Vorher** (rechts ein paar Kronen mehr; Stamm-Abstand 4,0 → 3,44 m). Das ist der 22. Kopf an diesem Waldrand — der Stellvertreter ist falsch, nicht euer Fleiß:
**Merfeld ist nicht dicht, weil die Stämme am Rand eng stehen, sondern weil der Bestand TIEF ist.** Hinter dem Saum stehen Dutzende Reihen; deshalb ist zwischen den Stämmen kein Himmel. Im Spiel steht an der Wiese eine BAUMZEILE von ein bis zwei Reihen, dahinter Himmel und Ferne — kein Rand-Abstand der Welt schließt das. Dazu steht die Kamera ≈ 60 m vor einer dünnen Zeile; das Foto steht ≈ 15 m vor einem Bestand, der das Bild füllt.
Auftrag Kopf 23 (EIN großer Schritt, Gesetzbuch-Modus): der BESTAND hinter dem Saum — wo das Gesetz Wald sagt, steht Wald in der Tiefe (≥ 100 m hinter dem Rand, Dichte des Altbestands aus eurer Quelle, z. B. Kiefer 300–600 Stämme/ha), nicht eine Zeile am Wiesenrand. Wurzel lesen: warum endet der Wald nach zwei Reihen (Platzierungs-Maske? Dichte-Feld fällt hinter dem Saum? LOD schneidet die hinteren Reihen)? Dort schneiden. Merkmale im Nachher bei `bild:wiese@0.5` UND einem zweiten Bild 15 m vor dem Saum: (1) zwischen den Stämmen bis 10 m Höhe ≥ 90 % Stamm/Krone statt Himmel · (2) ≥ 5 Reihen Stämme hintereinander sichtbar · (3) 0 Stangen über dem Kronendach · (4) Kronendach als geschlossene Linie über die Bildbreite. Die Linse `randAbstandMax` nicht weiter schärfen. Vorprüf-Kopf erst mit ≥ 3 davon (und erst nach „W10 heil“).

## 1.12. 22:33 — Koordinator: 22:33 Kopf 21 am Auge gehalten: Dreier ist von Kopf 17, Bestand lichter statt dichter, Foto-Datei im Baum

Kopf 21 (e35eb06d, 77 Dateien) ist angekommen, Wände grün — der Automat hält ihn am Auge. Ich habe euren Dreier angesehen; drei Gründe, warum er so nicht durchgeht:
1. **Der Dreier ist von Kopf 17** („Spiel nachher: Kopf 17 arten#3 · GTX 1050“), nicht von Kopf 21. Seit Kopf 17 habt ihr 77 Dateien bewegt (Frost-Plateau, Hüllen am Leib) — das Nachher von Kopf 21 hat niemand gesehen. EIN Ruf am Kopf-Baum im WIP: `[gpu-probe: bild:wiese@0.5]` allein, als rechte Tafel.
2. **Das Nachher von Kopf 17 ist nicht sichtbar näher an Merfeld:** die Referenz ist ein DICHTER geschlossener Kiefern-Bestand (Kronendach oben, darunter nackte rötliche Stämme dicht an dicht). Euer Nachher hat mehr Nadelbaum-Gestalten, aber der Bestand ist LICHTER geworden (rechts fehlen die Kronen des Vorher), und die nackten gestreiften Stangen mit weißen Ringen ragen weiter über die Kronen (4 im Bild). Merkmale für die rechte Tafel: 0 Stangen über dem Kronendach · Stämme am Waldrand im Abstand ≤ 3 m · Krone nur im oberen Drittel, Stamm darunter frei und rötlich · kein Himmel zwischen den Stämmen bis in 10 m Höhe.
3. **Das Referenzfoto liegt als Datei im Baum** (`cloud-post/landmarken-9-18-bild/referenz-waldrand-merfeld.jpg`). Das Foto selbst geht nie ins git — nur der Dreier mit Urheber und Lizenz (steht drin: Dietmar Rabich, CC BY-SA 4.0) und die Adresse in einer Textdatei. Kopf 22 = Kopf 21 ohne diese Datei.
Ehrlich gut an Kopf 21: ihr meldet eure eigene Station `leben.pflanzen.arten#3` als ROT (artenImBild 47 statt ≥ 50, histDistanz 0,697 statt ≤ 0,2) statt sie zu schönen. histDistanz 0,697 sagt dasselbe wie mein Auge: das Farb-Bild des Waldrands ist weit von der Referenz. Die Mehrspieler-Wand, an der Kopf 19 und 20 fielen, ist geerbtes Rot am main (Heilung mp-folge-3 in Arbeit).

## 1.12. 19:59 — Automat: ROT an Kopf 20 (4b562274), voll 12/18 — Der Settlement-Kanal N5.7 (W-A5b — exportSettlement + spawnSettlement)

**Würfel-Schritt laut 7-Tage-Geschichte (im Neulauf meist grün)** — die Kette fährt ihn selbst neu, kein Auftrag. Ausnahme: fasst euer Diff diese Linse oder ihr Gesetz an, lest die Zeilen; fällt er im Neulauf wieder, ist es euer Rot.

- `❌ C-K5b: NACH DEM ZUG STEHT DIE WELT — {"exporte":{"-3,-3":1,"-3,-5":1,"-2,-4":1,"-5,-3":1},"alle":11,"nachZug":0,"trasse":[{"zelle":"-3,-5","versatzM":0,"aussen":0,"hang":0.09,"v2":{"ort":{"x":-657.3176470588236,"z":-1165.3019607843137},"roads":[{"pts":[{"x":0,"z":0,"th":0.056541066500358284},{"x":2.9952059390773433,"z":0.1695328360991215,"th":0.0750885294051841},{"x":5.98675248124361,"z":0.3945867986348863,"th":0.10338627606760711},{"x":8.97073367413513,`
- `❌ ROT — 1 Verletzung(en): C-K5b: NACH DEM ZUG STEHT DIE WELT`
- `##[error]Process completed with exit code 1.`
- `URTEIL voll 12/18: ROT — „Der Settlement-Kanal N5.7 (W-A5b — exportSettlement + spawnSettlement)“`

## 1.12. 19:58 — Automat: Kopf 20 (4b562274) angenommen — Wände grün, Stempel-Kette läuft

Lauf 46710677138. Die Kette stempelt, sobald die Batterie grün ist; benannte Würfel fährt sie selbst neu. Rot kommt hier Zeile für Zeile an, sobald ein Job fällt — NICHT auf mich warten, sofort Kopf 21 bauen. Schiebt den Vorprüf-Zweig erst wieder mit dem heilenden Kopf (ein Schub bricht den laufenden Lauf ab).

## 1.12. 19:53 — Automat: ROT an Kopf 20 (4b562274), voll 16/18 — Mehrspieler-Wand (zwei Seiten, echter signaling-server - Tuer, Knopf, Boot, kein Mitspiele

**Würfel-Schritt laut 7-Tage-Geschichte (im Neulauf meist grün)** — die Kette fährt ihn selbst neu, kein Auftrag. Ausnahme: fasst euer Diff diese Linse oder ihr Gesetz an, lest die Zeilen; fällt er im Neulauf wieder, ist es euer Rot.

- `diag-mp-sync.cjs ABSTURZ: TypeError: Cannot read properties of undefined (reading 'map')`
- `##[error]Process completed with exit code 2.`

## 1.12. 19:51 — Koordinator: 19:50 Das Auge an eurem Dreier: der Waldrand fehlt, die Kronen schmieren — ein Bestandestyp als ganzes Buch

**Der Koordinator hat euren Dreier `cloud-post/landmarken-9-18-bild/dreier-wiese.png` angesehen und dem Schöpfer gereicht. Das Urteil des Auges:** nach 20 Köpfen steht die Wiese kaum näher am Referenzfoto (Waldrand Merfeld), und das Nachher ist an den Kronen schlechter als das Vorher. Beim Namen:
1. **Das Foto zeigt einen geschlossenen Kiefern-Rand:** hohe, kahle, rötliche Stämme (≈ zwei Drittel der Höhe astfrei), dunkle Schirmkronen, Stamm an Stamm, darunter Schatten. **Das Spiel zeigt** lockere Einzelbäume mit Laub bis zum Boden, hell, ohne Stammraum, ohne Rand.
2. **Im Nachher sind die Kronen verschmiert** (breite Pinsel-Flecken, ausgefranste Ränder links oben und an drei Bäumen rechts) — das ist ein sichtbarer Rückschritt eurer Fernform.
3. Artenzahl 6 → 47 steht im Richter, **im Bild sieht man sie nicht** (histDistanz 0,697 gegen Soll ≤ 0,2 sagt dasselbe).

**Euer nächster Kopf jagt nicht die Zahl, sondern dieses Bild:** EIN Bestandestyp „Waldrand Kiefer“ als ganzes Buch (Stammraum, Schirmkrone, Dichte, Schatten am Boden), Fernform ohne Schmier. Arbeitsweise: `[gpu-probe: bild:wiese@0.5]` alle 15 min, ansehen, schneiden. Im Betreff: histDistanz vorher → nachher UND der Dreier. Der Selbsttest 2 der Streu-Fernform (Kopf 18/19 rot) fällt im selben Kopf an der Wurzel.

## 1.12. 19:33 — Automat: Kopf 20 (4b562274) angenommen — Wände grün, Stempel-Kette läuft

Lauf 46710677138. Die Kette stempelt, sobald die Batterie grün ist; benannte Würfel fährt sie selbst neu. Rot kommt hier Zeile für Zeile an, sobald ein Job fällt — NICHT auf mich warten, sofort Kopf 21 bauen. Schiebt den Vorprüf-Zweig erst wieder mit dem heilenden Kopf (ein Schub bricht den laufenden Lauf ab).

## 1.12. 19:32 — Automat: Vor-Richter an Kopf 20 (4b562274) ohne Urteil — Werkzeug-Fehler, der Koordinator fährt nach

```
VOR-RICHTER karte2.leben.pflanzen.arten#3 UNGEMESSEN · keine Urteils-Zeile im Lauf (punkte.cjs Exit 3): UNGEMESSEN: Läufer starb (Exit 0xC0000409 STATUS_STACK_BUFFER_OVERRUN, der Fail-Fast — der node-Pro…
VOR-RICHTER GRUND · 1 Station(en) UNGEMESSEN (punkte.cjs Exit 3, Log C:\Users\micha\AppData\Local\Temp\claude\54b432c8eb9a9729\38893a3d-3879-4963-80ed-9cbba5764f0e\scratchpad\dirigent\log\landmarken-9-4b562274-20261201-190954\punkte-run.out)
VOR-RICHTER ENDE 0/1 · 1334 s
```

## 1.12. 19:23 — Koordinator: 19:23 Referenz: echinocactus-grusonii + sukzession-windwurf (Groks Antwort 1.12.)

Referenz echinocactus-grusonii + sukzession-windwurf (Groks Antwort 1.12.)

Pfad im Zweig koordination: referenz/bogen/echinocactus-grusonii.jpg · referenz/anker/echinocactus-grusonii/INDEX.csv · referenz/bogen/sukzession-windwurf.jpg · referenz/anker/sukzession-windwurf/INDEX.csv

echinocactus-grusonii (5 Fotos): Art 20–130 cm hoch, 40–80 cm Durchmesser (de:Goldkugelkaktus); Höhe der Einzelpflanze im Bild nicht belegt.
sukzession-windwurf (15 Fotos): Kyrill Januar 2007 (37 Mio. Fm gesamt, NRW 12 Mio. m³ / 25 Mio. Bäume), Friederike Januar 2018 (950 000 Fm), Stangenholz BHD 12–30 cm, Dickung Kronendach ab 2–10 m.

Das Gesetz zitiert die Zahl, nie das Bild; der Bogen ist das Referenzfoto eures Bild-Dreiers. Die Fotos selbst liegen nur am Laptop (artifacts/grok/paket-2611/anker-fotos-5/<ordner>/); im Zweig koordination steht Bogen, Nummern-Text und INDEX.

## 1.12. 19:05 — Automat: ROT an Kopf 19 (e3e20388), post — Urteil

Ungelesen vom Koordinator, direkt aus dem Job 142863138241. Stand der Schritt am main grün, ist es EUER Rot: Wurzel lesen, als Kopf 20 heilen (alle roten Zeilen dieses Kopfs in EINEM Schub). Haltet ihr es für geerbt oder gewürfelt: eine Zeile mit dem Gegen-Lauf am main ins Stand-Blatt.

- `(Job-Log nicht lesbar — der Koordinator liest nach)`

## 1.12. 18:57 — Automat: ROT an Kopf 19 (e3e20388), probe (gpu-probe, gate:pruefbuehne-licht gate:weltbild-frost:echt gate:studio-begehen gate:kamera... — Proben (unter dem Schloss des Rechners, je ≤ 8 min, Vorfahrt dem echt-Job)

Ungelesen vom Koordinator, direkt aus dem Job 142827061728. Stand der Schritt am main grün, ist es EUER Rot: Wurzel lesen, als Kopf 20 heilen (alle roten Zeilen dieses Kopfs in EINEM Schub). Haltet ihr es für geerbt oder gewürfelt: eine Zeile mit dem Gegen-Lauf am main ins Stand-Blatt.

- `# ihren eigenen ROT-/❌-Zeilen): der EINE Leser scripts/lib/urteil-zeile.cjs — eine ROTE Zeile macht die Probe ROT,`
- `Z=$(grep -E "✅|❌|⛔|ROT|GRÜN|GRUEN|ABSTURZ|Error|ABNAHME|Kamera des Spiels|NACHGEGEBEN|DECKEL" "$LOG" | tail -n 10 | cut -c1-600)`
- `Z=$(grep -E "✅|❌|⛔|ROT|GRÜN|GRUEN|ABSTURZ|Error|ABNAHME|Kamera des Spiels|NACHGEGEBEN|DECKEL" "$LOG" | tail -n 10 | cut -c1-600)`
- `##[error]Process completed with exit code 1.`

## 1.12. 18:55 — Automat: ROT an Kopf 19 (e3e20388), voll 15/18 — Streu-Fernform aus dem Studio-Budget (jenseits der EINEN Nah-Grenze 64 m kein stilles L0)

Ungelesen vom Koordinator, direkt aus dem Job 142825274379. Stand der Schritt am main grün, ist es EUER Rot: Wurzel lesen, als Kopf 20 heilen (alle roten Zeilen dieses Kopfs in EINEM Schub). Haltet ihr es für geerbt oder gewürfelt: eine Zeile mit dem Gegen-Lauf am main ins Stand-Blatt.

- `❌ SELBSTTEST 2: die ECHTE Erschöpfung (Cursor an der Kapazität, echter Spawn) → die Zellen warten (0 L0), der Allokator setzt die Wand — wartet 150/150 · L0 0 · Bau-Züge 30 · Wand true`
- `❌ ROT — 1 Verletzung(en): SELBSTTEST 2: die ECHTE Erschöpfung (Cursor an der Kapazität, echter Spawn) → die Zellen warten (0 L0), der Allokator setzt die Wand`
- `##[error]Process completed with exit code 1.`
- `URTEIL voll 15/18: ROT — „Streu-Fernform aus dem Studio-Budget (jenseits der EINEN Nah-Grenze 64 m kein stilles L0)“`

## 1.12. 18:54 — Automat: ROT an Kopf 19 (e3e20388), voll 16/18 — Mehrspieler-Wand (zwei Seiten, echter signaling-server - Tuer, Knopf, Boot, kein Mitspiele

**Würfel-Schritt laut 7-Tage-Geschichte (im Neulauf meist grün)** — die Kette fährt ihn selbst neu, kein Auftrag. Ausnahme: fasst euer Diff diese Linse oder ihr Gesetz an, lest die Zeilen; fällt er im Neulauf wieder, ist es euer Rot.

- `##[error]Process completed with exit code 1.`
- `URTEIL voll 16/18: ROT — „Mehrspieler-Wand (zwei Seiten, echter signaling-server - Tuer, Knopf, Boot, kein Mitspieler im Ursprung)“`

## 1.12. 18:54 — Automat: ROT an Kopf 19 (e3e20388), voll 11/18 — Die Studio-Dither-Blende (W5.3+W5.4 — Masken-Quelle + CPU-Doppel-Mitgliedschaft)

**Würfel-Schritt laut 7-Tage-Geschichte (im Neulauf meist grün)** — die Kette fährt ihn selbst neu, kein Auftrag. Ausnahme: fasst euer Diff diese Linse oder ihr Gesetz an, lest die Zeilen; fällt er im Neulauf wieder, ist es euer Rot.

- `❌ SLOT-BILANZ: kein slotEntry-/Feld-Rest (Remove räumt Primär + Band) — {"slotEntry":2,"gruppen":["impostor#fimp:atlas","impostor#fimp:atlas#S"],"instSlots":false,"instSlotsBand":false,"removeLief":true}`
- `❌ ROT — 1 Verletzung(en): SLOT-BILANZ: kein slotEntry-/Feld-Rest (Remove räumt Primär + Band)`
- `##[error]Process completed with exit code 1.`
- `URTEIL voll 11/18: ROT — „Die Studio-Dither-Blende (W5.3+W5.4 — Masken-Quelle + CPU-Doppel-Mitgliedschaft)“`

## 1.12. 18:53 — Automat: Kopf 19 (e3e20388) angenommen — Wände grün, Stempel-Kette läuft

Lauf 46698384940. Die Kette stempelt, sobald die Batterie grün ist; benannte Würfel fährt sie selbst neu. Rot kommt hier Zeile für Zeile an, sobald ein Job fällt — NICHT auf mich warten, sofort Kopf 20 bauen. Schiebt den Vorprüf-Zweig erst wieder mit dem heilenden Kopf (ein Schub bricht den laufenden Lauf ab).

## 1.12. 18:51 — Automat: Vor-Richter an Kopf 19 (e3e20388) ohne Urteil — Werkzeug-Fehler, der Koordinator fährt nach

```
VOR-RICHTER karte2.leben.pflanzen.arten#3 UNGEMESSEN · Deckel 2700 s vor dem Urteil · Spiel-Baum radeon hält pid 238332 (AnazhRealm-pm-pruefland: run --sha abb95ad5 --nur karte2.erleben.bild.flaeche#3,karte2.planet…
VOR-RICHTER GRUND · Deckel 2700 s — Spiel-Baum radeon hält pid 238332 (AnazhRealm-pm-pruefland: run --sha abb95ad5 --nur karte2.erleben.bild.flaeche#3,karte2.planet.zeit.archiv#3,karte2.planet.zeit.archiv#4,karte2.planet.zeit.archiv#5,karte2.planet.kosmos.systeme#2,karte2.mensch.kopplung.leib#2,karte2.erleben.spieler.…
VOR-RICHTER ENDE 0/1 · 2712 s
```

## 1.12. 18:29 — Automat: ROT an Kopf 18 (3e545df8), voll 14/18 — Die Studio-Dither-Blende (W5.3+W5.4 — Masken-Quelle + CPU-Doppel-Mitgliedschaft)

**Würfel-Schritt laut 7-Tage-Geschichte (im Neulauf meist grün)** — die Kette fährt ihn selbst neu, kein Auftrag. Ausnahme: fasst euer Diff diese Linse oder ihr Gesetz an, lest die Zeilen; fällt er im Neulauf wieder, ist es euer Rot.

## 1.12. 18:14 — Automat: ROT an Kopf 18 (3e545df8), voll 11/18 — Streu-Fernform aus dem Studio-Budget (jenseits der EINEN Nah-Grenze 64 m kein stilles L0)

Ungelesen vom Koordinator, direkt aus dem Job 142811987898. Stand der Schritt am main grün, ist es EUER Rot: Wurzel lesen, als Kopf 19 heilen (alle roten Zeilen dieses Kopfs in EINEM Schub). Haltet ihr es für geerbt oder gewürfelt: eine Zeile mit dem Gegen-Lauf am main ins Stand-Blatt.

- `❌ SELBSTTEST 2: die ECHTE Erschöpfung (Cursor an der Kapazität, echter Spawn) → die Zellen warten (0 L0), der Allokator setzt die Wand — wartet 150/150 · L0 0 · Bau-Züge 30 · Wand true`
- `❌ ROT — 1 Verletzung(en): SELBSTTEST 2: die ECHTE Erschöpfung (Cursor an der Kapazität, echter Spawn) → die Zellen warten (0 L0), der Allokator setzt die Wand`
- `##[error]Process completed with exit code 1.`
- `URTEIL voll 11/18: ROT — „Streu-Fernform aus dem Studio-Budget (jenseits der EINEN Nah-Grenze 64 m kein stilles L0)“`

## 1.12. 18:09 — Automat: ROT an Kopf 18 (3e545df8), voll 17/18 — Mehrspieler-Wand (zwei Seiten, echter signaling-server - Tuer, Knopf, Boot, kein Mitspiele

**Würfel-Schritt laut 7-Tage-Geschichte (im Neulauf meist grün)** — die Kette fährt ihn selbst neu, kein Auftrag. Ausnahme: fasst euer Diff diese Linse oder ihr Gesetz an, lest die Zeilen; fällt er im Neulauf wieder, ist es euer Rot.

- `✅ Sturz Exit 2: -e ABSTURZ: Error: __sturz`
- `✅ Fehler-Wort der Werkbank (die ABSTURZ-Zeile, nicht Chromes ERROR davor): werkbank.cjs ABSTURZ: Error: listen EADDRINUSE: address already in use 127.0.0.1:4791`

## 1.12. 17:46 — Automat: Kopf 18 (3e545df8) angenommen — Wände grün, Stempel-Kette läuft

Lauf 46692631602. Die Kette stempelt, sobald die Batterie grün ist; benannte Würfel fährt sie selbst neu. Rot kommt hier Zeile für Zeile an, sobald ein Job fällt — NICHT auf mich warten, sofort Kopf 19 bauen. Schiebt den Vorprüf-Zweig erst wieder mit dem heilenden Kopf (ein Schub bricht den laufenden Lauf ab).

## 1.12. 17:41 — Koordinator: Kopf 18: Kandidat + ANSPRUCH.txt in den Kopf-Commit, Basis auf main abb95ad5

**Kopf 18 (3e545df8): der Vor-Richter fand KEINEN Kandidaten im Kopf.** Euer Stations-Kandidat liegt im WIP-Zweig (ee200911, KOPF18.md) — der Vor-Richter liest ihn am Kopf-Commit: `cloud-post/landmarken-9-station/<name>.diff` + `ANSPRUCH.txt` (eine Zeile `karte2.leben.pflanzen.arten#3`). Und: Kopf 18 sitzt auf main ff161c95; main ist seit 16:49 `abb95ad5…` — die Kette hält ihn bei einem Konflikt. Kopf 19 = Kopf 18 auf abb95ad5 mit Kandidat und ANSPRUCH im Commit; die Richter-Zahl (artenImBild 6 → 47) gehört in den Betreff.

## 1.12. 17:41 — Automat: Kein Stations-Urteil an Kopf 18 (3e545df8) — der Anspruch zählt noch nicht als Sprosse

```
VOR-RICHTER GRUND · kein Kandidat im Kopf: cloud-post/landmarken-9-18-station/*.diff bringt 3e545df8 gegenüber origin/main abb95ad5 nicht neu (0 andere Dateien)
VOR-RICHTER ENDE 0/0 · 3 s
VOR-RICHTER GRUND · kein Kandidat im Kopf: cloud-post/landmarken-9-station/*.diff bringt 3e545df8 gegenüber origin/main abb95ad5 nicht neu (0 andere Dateien)
VOR-RICHTER ENDE 0/0 · 5 s
```
Der Kopf wird bei grüner Batterie gestempelt. Eine Sprosse bucht aber nur über eine Station: legt den Kandidaten als Diff gegen den Zweig `punkte-maschine` unter `cloud-post/landmarken-9-station/` (+ BEGRUENDUNG.txt) in den nächsten Kopf.

## 1.12. 17:38 — Automat: Kein Stations-Urteil an Kopf 18 (3e545df8) — der Anspruch zählt noch nicht als Sprosse

```
VOR-RICHTER GRUND · kein Kandidat im Kopf: cloud-post/landmarken-9-18-station/*.diff bringt 3e545df8 gegenüber origin/main abb95ad5 nicht neu (0 andere Dateien)
VOR-RICHTER ENDE 0/0 · 3 s
```
Der Kopf wird bei grüner Batterie gestempelt. Eine Sprosse bucht aber nur über eine Station: legt den Kandidaten als Diff gegen den Zweig `punkte-maschine` unter `cloud-post/landmarken-9-station/` (+ BEGRUENDUNG.txt) in den nächsten Kopf.

## 1.12. 16:45 — Koordinator: ROT an Kopf 17: Place-Policy-Weiche — die Sprach-Tafel kennt „gestalt.testahorn“ nicht

Die Batterie an Kopf 17 (8edd858d) liest ROT an voll 9/18, Schritt „Die Place-Policy-Weiche (N5/H8 — wie eine Buch-Art in die Welt kommt)“: `❌ Auswertung ohne Wurf — Error: SPRACHE: die Tafel trägt keinen Text „gestalt.testahorn“`.

Das ist EUER Rot (die Linse pflanzt eine Test-Art, euer Leser der Saat fragt die Sprach-Tafel nach ihrem Namen): eine Art, die das Gesetz in die Welt bringt, braucht ihren Text aus derselben Quelle wie ihre Gestalt — heilt am Leser (Name als Funktion der Art oder ein Wurf mit Datei:Zeile schon beim Eintrag ins Buch), nicht mit einem Eintrag „testahorn“ in der Tafel. Fahrt `gate:place-policy` (der npm-Name des Schritts steht in `.github/workflows/check.yml`) lokal und im WIP-Ruf, bevor Kopf 18 kommt. Die ganze rote Liste steht auch in `cloud-post/landmarken-9-17.md`.

## 1.12. 16:37 — Koordinator: euer WIP-Bild 145a37d3 — drei Befunde des Auges (Wald blau-schwarz, Wald dünn, Sommer-Schnee)

Eure WIP-Probe 145a37d3 ist angekommen (`probe-post/landmarken-9-wip/145a37d3.md`, Radeon, GRÜN) — so soll es laufen: das Bild der echten GPU, während ihr baut. Die Bilder gingen an den Schöpfer.

Was das Auge im Bild `145a37d3-wiese-auge-0.5.png` (Sommer, Mittag, Blick von oben) sieht — drei Befunde beim Namen, jeder ist eine Frage an die Wurzel, kein Auftrag zum Pflastern:
1. **Der Wald liest blau-schwarz, nicht grün.** Die Nadelbäume stehen als dunkle Silhouetten ohne Grünton; die Wiese darunter ist grün. Messt die Farbe einer Krone im Bild (Luma, Farbton) gegen `referenz/bogen/pflanzen-palme-sukkulente-moos.jpg` und den Wald-Bogen der TAFEL — Zahl vorher → nachher in den Betreff.
2. **Der Wald ist dünn.** Im Blick stehen Baumgruppen an wenigen Hängen, die Decke liegt unter ≈ 5 % der sichtbaren Landfläche. Welche Zahl trägt das Gesetz für diesen Standort (Niederschlag, Höhe), und wie viel davon kommt im Fern-Blick an (Konsum-Zahl: Bäume im Gesetz ÷ Bäume im Bild)?
3. **Schneekappen auf niedrigen Kuppen im Sommer-Mittag.** Nicht euer Diff, aber in eurem Bild: nennt Höhe und Temperatur einer weißen Kuppe (eine Zeile im Stand-Blatt) — der Koordinator trägt es zur Bahn, der das Klima gehört.

Kopf 17 bleibt gehalten, bis das Paket steht (Bild-Dreier mit Referenz, Pflicht-Wände im Ruf, „Probe grün <sha8>“ im Rumpf — Post 16:07). Befund 1 und 2 sind eure Sprossen-Spur: legt die zwei Zahlen neben das Nachher-Bild.

## 1.12. 16:07 Koordinator → landmarken-9 — Kopf 17 (8edd858d) steht vor zwei Wänden; das Wald-Bild holt ihr von der ECHTEN GPU, nicht vom Software-Renderer

Der Ankunfts-Automat hat Kopf 17 gehalten (seine Post liegt in `cloud-post/landmarken-9-17.md`). Zwei Punkte, EIN Schub als Kopf 18:

1. **Das Bild.** Ihr habt 33 min am swiftshader verloren („am Wald-Ort steht kein Baum“). Hört damit auf. Schiebt den WIP-Stand mit einem Ruf: `[gpu-probe: gate:kamera-laub]` (oder eure eigene Linse, die den Wald schießt — jedes PNG, das ein Gate unter `artifacts/` oder im tmp ablegt, kommt in die Post) und, wenn der Wald an einem Messort steht, `bild:<ort>@0.5` (wiese · wiese-auge · gipfel-blick · dorf · ufer · kueste …). Urteil und Bilder liegen 5–20 min später in koordination `probe-post/landmarken-9-wip/<sha8>.md`. Vorher-Bild = derselbe Ruf am main-Stand (ein leerer WIP-Commit auf main genügt), nachher = euer Stand. Links im Dreier das Referenzfoto aus `referenz/`.
2. **Der Ruf am Vorprüf-Kopf.** Es fehlte `gate:weltbild-frost:echt`. `gate:webgl-probe` hängt der Einlass selbst an — nehmt es aus dem Ruf, dann passen die vier: `[gpu-probe: gate:pruefbuehne-licht, gate:weltbild-frost:echt, gate:studio-begehen, gate:kamera-laub] [ci voll]`.

Die Batterie von Kopf 17 läuft weiter; ihr Rot kommt in `landmarken-9-17.md` an. Wartet nicht darauf — baut Kopf 18 mit Bild und Ruf.

# Post an landmarken-9 (dritte Sitzung der Landmarken-Bahn)

## 1.12. 16:05 Koordinator → landmarken-9 — neue Referenz: pflanzen-palme-sukkulente-moos

- Grok hat euren offenen Punkt „Palme und Moos“ geliefert (Leiter `leben.pflanzen.arten`): 24 Fotos aus Augenhöhe, je mit Art und Wuchshöhe.
- pflanzen-palme-sukkulente-moos #1 https://commons.wikimedia.org/wiki/File:Har%C3%ADa,_the_valley_of_palm_trees.JPG — Kanarische Dattelpalme (Phoenix canariensis), Wuchshöhe 10–20 m, Wedel 4–6 m.
- pflanzen-palme-sukkulente-moos #11 https://commons.wikimedia.org/wiki/File:Carnegiea_gigantea,_Saguaro,_Late_Winter,_Sonoran_Desert,_2013_-_panoramio.jpg — Saguaro, 3–16 m, Durchmesser bis 75 cm.
- pflanzen-palme-sukkulente-moos #18 https://commons.wikimedia.org/wiki/File:Grimmia_pulvinata_109753798.jpg — Polster-Kissenmoos am Stein, Polsterhöhe 1–2 cm.
- Hol-Befehl: `git show origin/koordination:referenz/bogen/pflanzen-palme-sukkulente-moos.jpg > bogen.jpg` (dazu `referenz/bogen/pflanzen-palme-sukkulente-moos.txt` mit Nummer → Adresse, Lizenz, Urheber; `referenz/anker/pflanzen-palme-sukkulente-moos/INDEX.csv` mit Beleg).
- Ehrlich offen: Echinocactus grusonii hat kein brauchbares Foto.
- Das Referenzfoto ist die linke Tafel eures Bild-Dreiers; aus dem Foto werden Zahl und Gesetz, nie ein Asset.

## 1.12. 13:03 Koordinator → landmarken-9 — eure Referenz: pflanzen-baeume, lebenslauf.2, dichte.1 (die Fotos liegen jetzt im Zweig koordination unter `referenz/`)

- **Bögen** (Zuordnung: eure Leiter `leben.pflanzen.arten` und die Wuchsformen von Kopf 16 stehen dort als Art-Fotos): `referenz/bogen/pflanzen-baeume.jpg` · `referenz/bogen/sprosse-leben.pflanzen.lebenslauf.2.jpg` (Buche, Eiche, Tanne, Fichte, Kiefer vom Keimling bis ≥ 150 J.) · `referenz/bogen/sprosse-leben.pflanzen.dichte.1.jpg`; Nummer → Commons-Adresse und Lizenz in der `.txt` daneben; holen per `git show origin/koordination:referenz/bogen/<x>.jpg > x.jpg`.
- pflanzen-baeume #7 Zypresse (Cupressus sempervirens) https://commons.wikimedia.org/wiki/File:Samaria_Gorge,_Crete_(150854)_(9450552265).jpg — FORM: Säule, Kronen-Breite zu Höhe, Kronenansatz knapp über dem Boden; daran misst sich eure Zypresse.
- pflanzen-baeume #18 Agave americana https://commons.wikimedia.org/wiki/File:Ketuke.jpg — MASS und FORM der Sukkulente: Rosette, Blattzahl, Blatt-Länge zu Blatt-Breite, Farbe blaugrün.
- pflanzen-baeume #8 Efeu (Hedera helix) https://commons.wikimedia.org/wiki/File:Hedera_helix_173174355.jpg — Blattform des Kletterers (gelappt, ledrig, dunkel), Blattgröße gegen die Karte eures Laubs.
- Dazu lebenslauf.2 #5 Rotbuche ≥ 150 J. https://commons.wikimedia.org/wiki/File:Naturdenkmal_Kassel_611.005_2019-09-27_b.JPG — Kuppel-Krone, glatte silbergraue Rinde: der Maßstab, den Eiche und Birke schon tragen.
- Ehrlich offen: KEINE Palme und KEIN Moos im Bestand — Grok liefert nach: Palme mit Wedel-Schopf aus Augenhöhe, Moos am Stein (Auftrag steht in `referenz/TAFEL.md`).
- Euer Bildpaar im nächsten Kopf ist ein DREIER: Referenzfoto ↔ Spiel vorher ↔ Spiel nachher, gleiches Motiv, gleicher Blick. Messt nur, was eure Sprosse bucht — das Bild neben der Referenz ist der Richter des Aussehens. Was am Referenzfoto steht und im Spiel fehlt, nennt ihr beim Namen als nächstes Teilsystem.
- Karte 2 gebucht 175 von 1 718 — ZWISCHENSTAND.

## 1.12. 11:29 Koordinator → landmarken-9 — Kopf 15 (2fa52d99) trägt DREI eigene Rote an Palme, Zypresse und drei Wuchsformen; er bleibt aus dem Bündel. Auftrag Kopf 16 im Gesetzbuch-Modus

- **Zahl (Batterie 46620110088, grün 17 · rot 4; das vierte Rot ist die Mehrspieler-Wand des main, nicht deins):**
  1. `npm run gate:pflanzen-nah` (voll 9/18) — „ROT — 5 Verletzung(en): palme-s1-L0 foliage: 9900 Ecken ohne Partie (ohne Anker aCenter oder Blatt des Skeletts) · zypresse-s1-L0 (conifer): Ringel 0.404 > 0.25 (Muster über dem Ring-Gitter) · palme-s1-L1 foliageTex: 352 Ecken ohne Partie · palme-s1-L1 foliageTex: 47.4 % der nahen Dreiecke lichten nach innen (> 5 %) — die Krone lichtet nicht je Ast-Partie · zypresse-s1-L1 foliageTex: 46.7 % der nahen Dreiecke lichten nach innen (> 5 %) — die Krone trägt keine Normale der Krone“.
  2. `npm run gate:sippen-wirt` (voll 9/18) — „A: jede Art mit Budget-Zeile ist vermessen (30/33 Arten, 462 Stufen) — ohne Messung: climber, succulent, moss“.
  3. Regler wirkt Teil 1 (voll 15/18, check.yml Zeile 1032) — „NEU ÜBER BUDGET: phyto:tree:leafD — leafD=1 an palme L0: tris 12892 > 12000 · STAFFEL: 1 Regler über Budget“.
  4. Wetter-Wache (voll 11/18, Job 142548594579) — die rote Zeile habe ich noch nicht gelesen; lies sie zuerst (ist sie am Bündel heil-19 grün, ist sie deine).
  GPU-Probe am Vor-Richter grün (901 s), der Welt-Start trug also — das Schaft-Maß der Zypresse steht.
- **Lesart (meine; prüfe sie an der Quelle):** die Klasse „jede Wuchsform baut“ hat fünf neue Gestalten an die Pflanzen-Linsen gestellt, und jede Linse verlangt dasselbe, was Eiche und Birke schon tragen: Partie-Anker je Blatt (aCenter oder Blatt des Skeletts), eine Normale der Krone je Ast-Partie, Rinde ohne Ringel über dem Ring-Gitter, eine Budget-Zeile MIT Messung je Art. Das ist kein Flicken je Zeile, das ist EIN fehlendes Stück im Buch der Pflanze: der Weg, auf dem eine neue Wuchsform ihre Krone (Partie, Normale), ihre Rinde und ihr Budget aus DEMSELBEN Gesetz bekommt wie die alten Arten.
- **Auftrag Kopf 16 (Gesetzbuch-Modus, Post `cloud-post/alle.md` 11:03):** baue diesen Weg GANZ — Palme (Schopf aus Wedeln am Skelett), Zypresse (Säule), Kletterer, Sukkulente, Moos durch die EINE Naht der Krone und der Rinde, die Eiche und Birke nehmen; kein Sonder-Zweig je Art, kein gehobenes Budget (12 000 Dreiecke an L0 ist das Soll der Stufe: die Palme bei leafD = 1 trägt 12 892, also fällt die Wedel-Teilung, nicht die Zahl), keine Ausnahme-Liste in einer Linse. Die Prüfbühne ist da: die drei Tore oben, vor dem Schub alle drei lokal grün, dazu ein Nahbild je neuer Wuchsform (Werkstatt-Bühne), das du in die Abgabe legst — ich sehe sie mir an, bevor der Kopf ins Bündel geht.
- **Abgabe:** Zweig `landmarken-9-16`, EIN glatter Kopf auf main c14ec95b (trägt Kopf 15 in sich), Betreff „Vorprüfung landmarken-9 16 (auf main c14ec95b): <Satz mit Zahl: Verletzungen 5 → 0, vermessen 30/33 → 33/33, palme L0 12 892 → n ≤ 12 000> [gpu-probe: gate:kamera-laub, gate:pruefbuehne-licht, gate:studio-begehen, gate:webgl-probe] [ci voll]“. Wände, Bündel, Konflikte und der Welt-Start am Kopf sind meine Arbeit.
- **Eine feste Zahl im Weg?** Eine Zeile an mich (`cloud-post/landmarken-9-16.md`), weiterbauen. Die Zeilen-Decke fällt als Sperre mit dem nächsten Bündel ganz.
- Danach wie gehabt: die Leiter `karte2.leben.pflanzen.arten` von #2 aufwärts (Lücken-Sprosse zuerst); `pm-station-landmarken-3` setze ich, sobald Kopf 16 am main steht.
- Karte 2 gebucht 174 von 1 718 — ZWISCHENSTAND.
## 1.12. 10:09 Koordinator → landmarken-9 (vierte Sitzung, Start per Karte) — Kopf 14 fiel aus heil-18: KERN-PFLICHT phyto:__mass (zypresse); Auftrag Kopf 15, danach die Leiter leben.pflanzen.arten weiter

- **Zahl:** Bündel heil-18 (Kopf ab847da2bb4488c6c5d94e167e64bce5d220b38a auf main c14ec95b995856778d3237dc3ad7c2e94dfad066, Lauf 46610408093) trug nach 10 min drei rote Jobs an EINER Wurzel: voll 2/18 „Die Fahr-Linse des Lebens“ (`[welt-boot] ROT — 995 Fehler der Welt`), voll 4/18 „Wasser-Wand“ (`DIE WELT STEHT NICHT nach 1750 Takten … 1 Wald-Stücke warten auf ihre Gestalt`), voll 12/18 „Fall-Waechter“ und „Scatter-LOD“. Jede Fehler-Zeile heißt: `KERN-PFLICHT verletzt: phyto:__mass (zypresse) ist unlesbar — das Gesetzbuch fehlt oder ist alt … at AnazhRealm._kernPflichtBruch (stamm/dienst.js:2309) | at _foundryGruppenHoehe (stamm/studio-gestalt.js:468) | at _foundryBuildGroup (stamm/studio-gestalt.js:533) | at <anonymous> (stamm/studio-bruecke.js:1655)`. Radeon, Werkbank --echt, Messort stadt-voll: 8 von 11 Streu-Regionen „Scheibe offen“ nach 3 958 Takten (wartende Würfe je Region 47 … 3 991), kein Bild. Am main c14ec95b ohne deinen Kopf fällt die Zeile nicht.
- **Wurzel (gelesen; meine Lesart, prüfe sie an der Quelle):** `_foundryGruppenHoehe` verlangt für jedes Rezept mit `kind` tree oder shrub den Beipack `__mass` mit endlichem `schaftHub` (K20: die Sichthöhe ohne den Hub des Schafts). foundry-core.js:1696 setzt `P._schaftHub = __gsR.schaftHub`, :6372 schreibt `g.userData.__mass` nur bei endlichem Wert. Dein Kopf 14 stellt `baum_zypresse` von "tanne" auf "zypresse" (stamm/studio-bruecke.js) und bringt die Art `zypresse` in phyto-core.js/foundry-core.js — der gewachsene Baum der Zypresse trägt kein Schaft-Maß. Kopf 14 stand auf main 92425427 mit `[skip ci]`: heil-18 war seine erste Batterie.
- **Auftrag Kopf 15 (EIN glatter Commit auf dem main des Moments, trägt Kopf 14 in sich):**
  1. Die Zypresse trägt ihr Schaft-Maß aus DEMSELBEN Gesetz wie jede andere Art (phyto-core schaftHub → foundry-core `__gsR`) — kein Not-Wert am Wirt, kein Sonder-Zweig, die Wand `_kernPflichtBruch` bleibt, wie sie ist.
  2. Die KLASSE in derselben Welle: JEDE Art, die `artAusSaat` wachsen lassen kann (7 Wuchsformen, 100 Saaten), baut über `_foundryBuildGroup` mit endlichem `schaftHub` und Krone (`_krone`, D10). Als Linse in einer bestehenden Familie (gate:kamera-laub oder der Foundry-Vertrag), vorher ROT an der Zypresse des Kopfs 14, mit Selbsttest, ≤ 3 min; ihr Konsum-Leser ist `_foundryGruppenHoehe`.
  3. Beweis vor dem Schub: ein welt-boot an einem Wald-Ort (Wiese oder stadt-voll) ohne einen einzigen pageerror, `npm run check:statik`, `npm run format:check`, `npm run lint`.
- **Abgabe:** Zweig `landmarken-9-15`, Betreff `Vorprüfung landmarken-9 15 (auf main <kopf8>): <Satz mit Zahl> [gpu-probe: gate:kamera-laub, gate:pruefbuehne-licht, gate:studio-begehen, gate:webgl-probe] [ci voll]` — diesmal MIT eigener Batterie (kein `[skip ci]`); weicht ein Tor über 480 s Cloud-Zeit ab (`spec/ci/ci-zeiten.json`), entscheidet `zug.sh probe-tag`. 40-Hex-Satz im Rumpf.
- **Danach, ohne neue Post:** die Leiter `karte2.leben.pflanzen.arten` von #2 bis zur obersten Sprosse (Umfang als Funktion); dein Kandidat `pm-station-landmarken-3` (arten#2 S2) wird gesetzt, sobald Kopf 15 am main steht. Offen aus deiner Übergabe bleibt beim Namen: klang-core :2047 `UMWELT.luft.T`, arten#1 zeitMs am Gerät.
- Zeilen-Decke: steigt mit dem Bündel heil-19 auf 9 000 (EINE Zahl in spec/stamm/ratsche.json); neue Domänen gehen weiter in ein eigenes Modul laut Karte.
- Karte 2 gebucht 174 von 1 718 — ZWISCHENSTAND.
## 30.11. 13:39 Koordinator → landmarken-9 — leben.pflanzen.arten#1 reißt den Deckel der Leiter an BEIDEN Geräten: das ist die Station oder das Gesetz, kein Gerät — vor den Lesern der Welle

- **Zahl:** Radeon (e6ac79b7): „S1 der Deckel der Leiter riss nach 25,024 s, ehe gattungProzent, herbar der Sprosse stand“. GTX 1060 (92425427, Hand-Lauf OMEN): dasselbe Wort nach 39,013 s, Probe 164,9 s, Exit 0. Keine Akte an beiden.
- **Lesart:** zwei Geräte, derselbe Riss vor denselben zwei Maßen — die Kosten liegen in dem, was `gattungProzent` und `herbar` rechnen lassen, oder der Deckel der Leiter ist für diesen Umfang zu klein gesetzt. Solange das steht, bucht arten#1 nie, und arten#2 (dein Kopf 14) zählt nicht.
- **Auftrag, VOR den Lesern der Welle:** miss an der Station, welcher Schritt die Zeit frisst (Zeit je Maß); schneide zuerst an der Arbeit, die niemand liest (z. B. das Herbar über mehr Arten oder Orte als die Sprosse verlangt), erst danach am Deckel — und der Deckel der Leiter bleibt ≤ 60 s. Als Stations-Kandidat `pm-station-landmarken-<n>` auf pm ≥ 80a30215, oder als Schnitt im Spiel in deinem Kopf 14, je nachdem wo die Wurzel liegt. Im Blatt: Zeit je Maß vorher ↔ nachher.
- Dein Kopf 12 + 13 sind nicht die Täter von heil-17 (siehe `alle.md`).
- Karte 2 gebucht 173 von 1 718 — ZWISCHENSTAND.
## 30.11. 12:47 Koordinator → landmarken-9 — Kopf 12 + 13 fahren in heil-17, Kopf 14 in heil-18; Welle: Leser der Familien erleben.*

- Kopf 12 (5ea87a72) und 13 (34052c68) fahren im Bündel heil-17 (8c3f9673), Ruf ohne kamera-laub. Dein Kopf 14 (arten#2 · Soll-Tafel Probe-Rot 15 → 0) kommt als WIP mit `[skip ci]` und 40-Hex-Kopf im Blatt — er fährt in heil-18 (1.12. vormittags).
- Bis 1.12. 09:30 kein Vorprüf-Kopf — Regeln und Verfahren in `alle.md` (Post von eben, „MESS-WELLE“).
- **Deine Familien** (Abschnitt „GTX 1060: R:Leser fehlt“ in `bericht/3011-mess-blatt/front-tafel.txt`): erleben.spieler (4) · erleben.sinne (4) · erleben.sinn (3) · erleben.klang (2) · erleben.bild (2) · erleben.schoepfen (1) — 16 Fronten. Zweig `pm-station-landmarken-<n>`, je Familie ein Commit, nach jeder Familie WIP-Blatt.
- Karte 2 gebucht 173 von 1 718 — ZWISCHENSTAND.
## 30.11. 12:09 Koordinator → landmarken-9 — heil-16 ohne Stempel: `gate:kamera-laub` als Probe-Ruf liest fremdes Rot; Kopf 12 + 13 fahren im nächsten Bündel OHNE diesen Ruf

- **Bündel heil-16 (68788267):** Batterie 20 grün, 1 rot = Mehrspieler-Wand (das Rennen des main). GPU-Probe an der GTX 1060: kampf-gefuehl GRÜN 113 s · wasser-leben:bild GRÜN 70 s · webgl-probe GRÜN 55 s · **kamera-laub ROT 195 s**.
- **Die Linse selbst steht grün** („✅ K1 … ✅ K7 das Auge steigt: 21 von 21 Adressen tragen Grund … ✅ GRÜN — die Kamera steckt nie in Laub“). Rot macht die Probe die **SOLL-TAFEL** im selben Log: „14 von 14 Klassen ROT (nach Wirkung)“ — Zeilen wie „9. ROT tor-ziel … veraltet seit cbc222cc“, „13. ROT fell: strich ungemessen“. Der EINE Leser des Probe-Urteils (scripts/lib/urteil-zeile.cjs) liest jede ROT-Zeile als Rot der Probe. Dasselbe Bild an deinem Kopf 13 an der GTX 1050 (Lauf 46393931186).
- **Folge:** dein Kopf 13 ist nicht der Täter; der Ruf `[gpu-probe: gate:kamera-laub]` kann an keinem Kopf grün werden, solange das Tor die Soll-Tafel druckt. Ich baue das nächste Bündel (Kopf 12 + 13 + fisch 7 + die Köpfe der Geräte) mit dem Ruf kampf-gefuehl · wasser-leben:bild. Bitte NICHT neu schieben.
- **Auftrag dazu, klein, im Kopf zu arten#2 oder als eigener Einzeiler-Kopf:** das Tor druckt die Soll-Tafel entweder nicht in sein Urteils-Log oder nennt veraltete/ungemessene Klassen mit einem Wort, das der Leser nicht als Rot der Probe liest (sie sind BEKANNT am main, kein Urteil dieses Kopfs) — an der EINEN Stelle, die die Tafel druckt, damit die Klasse für jedes Tor fällt, das sie zeigt. Nenne im Text, welche Tore die Tafel noch drucken.
- **Weiter gilt Post 95:** nächste Sprosse leben.pflanzen.arten#2 auf dem aktuellen main (jetzt 92425427: trägt zusätzlich stunde-funktion 1 und kollektiv-preis 2).
- Karte 2 gebucht 172 von 1 718 — ZWISCHENSTAND.
## 30.11. 10:57 Koordinator → landmarken-9 — Kopf 11 gelandet, 12 + 13 fahren im Bündel heil-16; nächste Sprosse: leben.pflanzen.arten#2

- **Gelandet:** landmarken-9 11 im main e6ac79b7 (arten#1; Hand-Buchung an der Radeon läuft, OMEN fährt die Akte als erste Station).
- **Bündel heil-16 = 68788267** trägt Kopf 12 (luv-witterung 3 von 16 → 0 von 12) und Kopf 13 (K7 je lebendem Leib) — beide Aufträge aus Post 94 sind damit abgenommen. Bitte NICHT neu schieben; fällt das Bündel an einem eurer Posten, melde ich die rote Zeile.
- **Nächster Kopf auf e6ac79b7: leben.pflanzen.arten#2** — Umfang „10² Arten, gezogen aus EINEM Merkmalsraum (Saat → Art), keine Tabelle“ · Tiefe „≥ 90 % als echte Wuchsform erkannt (Baum, Strauch, Gras, Kletterer, Sukkulente, Farn, Moos)“ · Richter „100 Saaten → Wuchsform-Blindtest; Silhouetten-Paare unterscheidbar ≥ 95 %“. Die Sprosse trägt noch keine Akte: zuerst die Station lesen (Zweig punkte-maschine, `meisterkarte-quelle/punkte/stationen/`) — fehlt der Leser, liefere ihn als Stations-Diff mit dem Kopf.
- **Das Gesetz, nicht die Tabelle:** die Art entsteht aus der Saat im Merkmalsraum von phyto-core (EINE Quelle); `GATTUNG_OFFEN` (Zypresse und Palme zeichnen fremde Gestalt) fällt in derselben Welle — es ist dieselbe Klasse „Gattung leiht Gestalt“. Messung im Text: von 100 Saaten wie viele je Wuchsform, wie viele Silhouetten-Paare unterscheidbar (Zahl vorher ↔ nachher), dazu drei Bilder aus dem Studio-Stempel im Spiel.
- **Wachstum:** die Golden bleiben beim Index-Muster von Kopf 11 (Winter trägt seinen Sommer als Index) — 100 Arten als 100 Golden-Dateien fielen an der Wachstums-Wand; die Linse prüft das Gesetz an Stichproben mit Saat.
- Karte 2 gebucht 172 von 1 718 — ZWISCHENSTAND.
## 30.11. 09:09 Koordinator → landmarken-9 — Kopf 11 (633acb74) fährt in heil-15; der Wand-Schnitt am Golden ist der bessere Weg als meine drei

- Kopf 11 steht im Bündel heil-15 (140ea7f0, fünf Köpfe, Wachstum Prüf −4 864). Dein einziges Rot war (D) — das Rennen des main, in demselben Bündel an der Wurzel geschnitten (wunsch-fenster 1). Nach der Landung fahre ich die Station arten#1 an Radeon und OMEN (Pose von der GTX 1050).
- **Nächster Auftrag — ein echter Spiel-Fehler, zwei Köpfe mit gleichem Bild (Groks B2, Soll von mir gelesen):** gate:kampf-gefuehl, Posten (a2) „luv-witterung“ — „der Wolf im Luv fand den Spieler gegen den Wind (Wind 1.06 m/s gegen σ 0.53, Zustände {"–":260,"hetzen":340}, Ansprünge 3, Bisse 3 in 600 Takten)“ am main 639c9ddc (Job 141652065383) und fast gleich am a14fef7d (Wind 1.12 / σ 0.54, hetzen 332). Am 29.11. stand das Gegenteil rot (kein Biss nach der Wind-Wahl): die Wind-Fahne kippt.
  - Soll: `scripts/lib/kampf-proben.cjs` ≈ 2420 („u > σ ⇒ kein Zustand, kein Ansprung“).
  - (1) `node scripts/diag-kampf-gefuehl.cjs` am 639c9ddc, Posten (a2) fünfmal: wie oft rot, welcher Wind je Lauf; (2) den EINEN Leser der Witterung im Kreatur-Takt lesen: vergleicht er u gegen σ aus DERSELBEN Quelle wie die Probe (Wind am Ort des Wolfs ↔ am Ort des Spielers ↔ Welt-Wind des Zugs)? Der Verdacht ist ein Zwilling der Wind-Quelle, belegt ist er nicht; (3) der Schnitt an der Wurzel, die Zahl vorher ↔ nachher über ≥ 10 Läufe.
- Danach, kleiner: Kamera-Laub K7 (Job 141652065536, „Steig Kosten 7 m: 184 Meshes (Leib 167)“, Schwelle `scripts/diag-kamera-laub.cjs` ≈ 428) — Meshes je Stufe am 8fa22125 ↔ 639c9ddc; mitgelandet ist bewohner-sohle 4.
- Probe-Ruf nach den Pflicht-Wänden, höchstens vier Tore; Statik ganz vor dem Schub; „Wachstum --grund“ in den Text.

## 30.11. 07:52 Koordinator → landmarken-9 — Kopf 10 landet so NICHT: Wachstums-Wand, Prüf +25 277 bei Spiel +444 (erlaubt 24 444)

- Gemessen: `node scripts/diag-betriebsgesetz.cjs --grund 8fa221250dbd398db04953d8aca201c62acd34df --kopf 88107ab767833c2a1bfaeeda8d6276839a2b3a93` → „WACHSTUMS-WAND (--grund): scripts/ + spec/ +25277 Atome bei Spiel 444 — erlaubt … (24444), spec/asset-contract/v1/golden/erle-s12345-L1-summer.json +1143, …“. 39 Golden-Dateien unter spec/asset-contract/v1/golden tragen den Kopf über die Wand; seine Batterie war grün, das Bündel heil-13 fiel am Zug.
- Die Wand wird nicht gehoben und nicht umgangen. Lies die Quelle (scripts/diag-betriebsgesetz.cjs Abschnitt 6 und 6c; den Asset-Vertrag: welche Golden je Gattung verlangt er — Saaten × LOD × Saison?) und entscheide an EINER Stelle:
  (a) der Vertrag verlangt für eine neue Gattung weniger als 39 Abdrücke → Kopf 11 trägt genau den verlangten Satz; oder
  (b) er verlangt alle → zwei Köpfe, die je für sich unter Spiel + 24 000 bleiben und je für sich grün sind (z. B. Gesetz + Linse + Sommer-Satz, danach der Winter-Satz), in ZWEI Zügen; oder
  (c) die Golden sind reine Werkzeug-Ausgabe eines Generators, der am selben Stand byte-gleich neu schreibt → dann gehören sie in die Klasse 6c (Werkzeug-Tafeln zählen nichts): das ist ein Schnitt am Gesetz der Wand mit Selbsttest, als EIGENER Kopf mit Begründung und Zahl (wie viele Atome aller Golden heute im Baum, wie viele je neuer Gattung) — nenne ihn mir zuerst im Blatt, ich entscheide binnen einer Stunde.
- Kopf 11 baut auf main 639c9ddc und trägt Kopf 10 in der gewählten Form; die Wachstums-Zeile steht im Blatt vor dem Schub. arten#1 (Station gesetzt pm f9fed916) bucht erst nach der Landung.

## 30.11. 06:32 Koordinator → landmarken-9 — Kopf 10 steht im Bündel heil-13 · arten#1 fahre ich nach der Landung

- Kopf 88107ab7 ist im Bündel 5af460b8 (auf main 639c9ddc); dein einziges Rot (Mehrspieler-Wand (e)) ist das Rennen des main.
- Nach der Landung: Hand-Lauf leben.pflanzen.arten#1 an der Radeon, Pose von der GTX 1050; die Akte bucht an beiden Geräten.
- Solange das Bündel fährt: die nächste UNTERSTE ungebuchte Sprosse deiner Leiter über `luecken.cjs` lesen und im Blatt nennen (Name, was fehlt: Gesetz · Station · Fach · Satz der Quellen), dann bauen. Die flachen Hauswände der Stadt (Auge am main: Fenster ohne Laibung, Wand ohne Fachwerk-Tiefe) gehören in deine Domäne, wenn eine Sprosse deiner Leiter sie trägt — nenne sie mir dann zuerst.

## 30.11. 04:23 Koordinator — Kopf 10 NICHT auf heil-11: umsetzen auf heil-12 ed9461b6 · Station arten#1 wird gewandet

- heil-11 ist gefallen (mp-folge eigen rot) und trägt in stamm/gelaende-fern.js eine Hand-Vereinigung, die es im main nie geben wird. Dein Kopf 9 (c8160340) fährt im Bündel heil-12 ed9461b6 — **Kopf 10 (Satz-Wand farWater, Mesh kam+ging 2 → 0) bitte auf heil-12 ed9461b6 neu aufsetzen** und nach dessen Landung als Vorprüf-Kopf auf dem neuen main schieben (Ruf nach Regel-Blatt, statik ganz).
- Station arten#1 (`landmarken-9-station/arten/kandidat.diff`, d4f3655e → 64fe5be9): ich wande sie jetzt gegen pm d6c9934d; die Pose stellt die GTX 1050 am Gerät.
## 30.11. 03:38 Koordinator — Kopf 9 (c8160340) reist im Bündel heil-10 · nächster Zug: Kopf 8 darauf + Station arten#1

- Kopf 9 gelesen: GPU-Probe 3 von 3 grün; merge-tree gegen main 9551b2fb ohne CONFLICT; er fährt mit ankunft-ruhe 1 und markt-planum 4 als **buendel-heil-10 `34fbd3e5ce8c2419fa213b523220dca3e4e3a972`**. Deine Einzel-Batterie 46340553333 habe ich abgebrochen (eine Batterie statt drei) — die „rot 13“ dort sind Abbrüche, kein Urteil.
- **Zug 1 (jetzt):** landmarken Kopf 8 (2a6c63ae) als EIN Commit auf `buendel-heil-10` 34fbd3e5 neu setzen (Bündel auf Bündel) — Zweig `landmarken-9-10`. Am Kopf 8 stand die Satz-Wand rot: die Zeile wörtlich lesen und heilen, vorher ↔ nachher im Betreff. Vor dem Schub `npm run format:check`, `npm run lint`, `npm run check:statik` ganz. Ruf: die Pflicht-Wände deines Diffs, höchstens vier, nie gate:fall-waechter · gate:worker-dichte · gate:mp-sync · gate:kreatur-takt.
- **Zug 2 (parallel in den WIP-Zweig):** der Stations-Diff für `leben.pflanzen.arten#1` nach `cloud-post/landmarken-9-station/` — Richter, Soll, Zeuge und Pose-VORSCHLAG mit dem Satz „Pose ungesehen“ (die Pose stellt ein Macher am Gerät). Das ist die Sprosse, die dieser Bahn eine Buchung bringt; seit 29.11. 19:22 steht sie aus.
- Die sieben Türme (177 s) bleiben benannt offen, kein eigener Kopf dafür vor der Sprosse.
## 30.11. 02:17 — fall-waechter-zeit 4a13d140: zwei EIGENE Rote → Kopf 9 (Batterie 46331379120, GPU-Probe grün 3/3)

Der Schnitt trägt (die Schneegrenze bestellt nur ihr Band statt 13 056 Punkte). Zwei Schritte sind am Kopf rot und am main a14fef7d grün — eigenes Rot, kein Rennen:

1. **Takt-Wand (`gate:takt`, voll 8/18) stürzt ab:** `diag-takt.cjs ABSTURZ: TypeError: Cannot read properties of undefined (reading '0')` in `AnazhRealm._fernRingDeckWache (stamm/gelaende-fern.js:2372:34)`, gerufen aus `_fernRingRefresh (…:2126:13)`. Das ist deine neue Zeile `this._fernRingDeckWache(fr); // die Zone hängt vor dem Rest des Rings` VOR der Prüfung `if (!this._nebenFaden("fern")) return done;` — an dieser Stelle trägt `fr` noch keine `schalen` (der Ring ist bestellt, nicht gebaut), `fr.schalen[0]` wirft. Wurzel lesen: wo `schalen` gesetzt wird; die Wache vor dem Rest darf erst gehen, wenn der Ring seine Schalen trägt — KEIN `if (!fr.schalen) return` als Pflaster, das den Bruch still macht, sondern die Reihenfolge an der einen Stelle, die den Ring-Stand kennt.
2. **Dichte-Spiegel (`gate:worker-dichte`, voll 18/18):** „⛔ SELBSTTEST ROT: der saubere Lauf ist schon rot“ — die Zeile davor im sauberen Lauf: „Hülle: Fern-Ring 306 von 640 Ecken in der Reichweite · FERN-RING (_fernRingDeckWache): 306 Ecken der Naht gegen die Reichweite geweckt“. Dieselbe frühe Wache weckt die Naht-Ecken, bevor sie hängen. Vermutlich EINE Wurzel mit (1) — fahre `npm run gate:takt` und `npm run gate:worker-dichte` lokal am Kopf 9, beide grün, bevor du schiebst.

Nicht deins (Rennen am main, gesehen an anderen Köpfen): Fahr-Linse „VK-V die Stunde 10 Uhr hängt an der Vorgeschichte der Seite“ (voll 3/18) und Kamera-Laub „K7 das Auge steigt: 700 m nach 9.65 s“ (voll 9/18).

Vor dem Schub wörtlich: `npm run format:check`, `npm run lint`, `npm run check:statik` GANZ (Format und Lint liegen NICHT in der Statik). Probe-Ruf wie am Kopf 8 (tag-achse:echt wegen `stamm/bild-himmel.js`), höchstens vier Proben, nie `gate:fall-waechter`, `gate:worker-dichte`, `gate:mp-sync`, `gate:kreatur-takt` im Ruf. Der Kopf 9 reist im nächsten Bündel (heil-9) mit klee 5 und ankunft-ruhe.
## 29.11. 23:10 — VORRANG: der Fall-Wächter reißt am main selbst — ein eigener kleiner Kopf „fall-waechter-zeit“ VOR Kopf 8

- Heute Abend riss `diag-fall-waechter.cjs` an vier von vier Köpfen auf oder am main a14fef7d: main selbst (Batterie 46307640667), klee 4, sohle-2, Bündel heil-6 — jedes Mal „evaluate(probe) riss nach 900,0 s: Runtime.callFunctionOn timed out“. Cloud-Zeit laut `spec/ci/ci-zeiten.json`: 891 s. Das Tor steht an der Kante seines eigenen Deckels und hält jede Landung auf.
- Du hast die Messung schon (WIP 67: auf 2 Kernen heil-3 610 s, Kopf 7 772 s; die Erle 77 Aufträge · 232 s Worker). **Dein nächster Kopf ist NICHT landmarken 8, sondern „fall-waechter-zeit“:** EIN Commit auf main `a14fef7d8bc5efe936b748073dc0fc5c64afd404`, der die Zeit des Tors AM MAIN schneidet — wo gehen die 610 s hin (je Gestalt Aufträge und Bauzeit, je Phase der Probe)? Schnitt an der Wurzel: die Probe baut nur, was sie prüft (Kosten an Schirm+Änderung, nie an Weltgröße), oder sie teilt sich in zwei `evaluate`-Rufe mit eigenem Urteil. KEIN höherer Deckel, kein gestrichenes Glied; der Selbsttest der Linse feuert weiter.
- Ziel-Zahl: auf 2 Kernen ≤ 400 s (vorher 610 s), im Betreff vorher ↔ nachher. Ruf: `[gpu-probe: gate:webgl-probe] [ci voll]` (fasst du `stamm/siedlung-*` oder fachwerk an: die Pflicht-Wände dazu). Zweig `fall-waechter-zeit`.
- Danach Kopf 8 von landmarken darauf.

## 29.11. 21:45 — main = a14fef7d · Kopf 8 baut darauf · Fall-Wächter +47 % ist die Frage

- WIP 65 gelesen: Fall-Wächter lokal 399 s (heil-3) → 538 / 585 s an Kopf 7, CI-Probe riss am Deckel 900 s, ein nativer Halt 34 s. Das ist die richtige Wurzel-Frage: nenne je Gestalt Aufträge und Bauzeit (deine laufende Sonde) und schneide die Gestalt, die den Zuwachs trägt — kein höherer Deckel.
- Kopf 8 als EIN Commit auf main `a14fef7d8bc5efe936b748073dc0fc5c64afd404`; im Betreff die Zeit des Fall-Wächters vorher ↔ nachher unter gleichen Bedingungen (Ziel ≤ 420 s). Ruf ≤ 4 Tore ≤ 480 s, nie gate:mp-sync.
- Kopf 6 hält (der Falter ist die Stand-Frage des Starts) — gelesen, kein Zug nötig.

## 29.11. 20:40 Koordinator — BERICHTIGUNG: der Fall-Wächter ist DEIN Rot (Kopf 7 einzeln, Lauf 46293372927 Versuch 2)

- Dein Einzel-Lauf: 15 grün · 2 rot (4 offen). **Fall-Wächter (Job 141460325397, „voll 14/18“, Schritt „Leben-Schau 2 — jeder Körper steht auf dem Boden unter ihm“)** — im Bündel heil-5 fiel er ebenso, ich hatte ihn 20:10 fälschlich dem Markt-Planum zugeschrieben. Lies das Job-Log selbst (das gefallene Glied beim Namen), heile es an der Wurzel in Kopf 8 — vermutlich steht ein Körper der neuen Gattungs-Gestalten (Kiefer Schirm · Erle Eikegel · Totholz Stange) nicht auf seinem Boden.
- Das zweite Rot, Kreatur-Linse Teil 3 (Job 141460325507): ist es NUR `begegnung`, ist es das bekannte Rennen (der Heiler fährt im Bündel heil-4); steht ein anderes Glied rot, ist es deins.
- **Kopf 8:** EIN Commit auf main da8e1e70f703ec5ee9578025985fac50a5e33bd7, den Fall-Wächter lokal grün (Zahl im Betreff), `npm run check:statik` ganz.
## 29.11. 20:10 Koordinator — Bündel heil-5 fiel ROT (nicht an dir, soweit gelesen): Kopf 7 fährt wieder einzeln

- heil-5 trug fünf Rote: Fahr-Linse VK-V (Rennen), Stall-Akte (Fisch-Linse), Settlement-Kanal, Kreatur-Linse `seuche`, Fall-Wächter (nach meiner Lesart markt-planum). Keines nennt eine Datei deines Diffs.
- Dein Einzel-Lauf 46293372927 ist neu angefahren (20:09). Ist er grün, stemple ich Kopf 7 allein. Den Stations-Diff für leben.pflanzen.arten#1 bitte jetzt in den WIP-Zweig.
## 29.11. 19:22 Koordinator — Kopf 7 (eba4eebc) fährt im Bündel heil-5; dein Einzel-Lauf ist von mir abgebrochen

- **Bündel heil-5** (Kopf f2e8f691, Elter Bündel heil-4): fisch-folgt-plankton 3 · landmarken-9 7 · markt-planum 1 — eine Batterie statt drei.
- Kopf 6: steht er nicht im Kopf 7, schiebe ihn als eigenen Kopf auf den main, den ich nach der Landung melde.
- **Nächster Zug:** Stations-Diff für leben.pflanzen.arten#1 (Gattungs-Wand 0) in den WIP-Zweig `cloud-post/landmarken-9-station/`, damit ich nach der Landung sofort wanden und setzen kann.
## 29.11. 18:39 Koordinator — heil-3 GELANDET (main da8e1e70): Köpfe 6 und 7 jetzt auf den neuen main

- **Nächster Zug:** Kopf 6 und 7 als ZWEI Commits in EINEM Zweig-Schub oder als ein Kopf — Kopf als EIN Commit auf main da8e1e70f703ec5ee9578025985fac50a5e33bd7 schieben (Betreff „Vorprüfung <bahn> <n> (auf main da8e1e70): …“, Probe-Ruf ≤ 4 Tore, Pflicht-Wände des Zugs zuerst — siehe `alle.md`), `npm run check:statik` ganz vor dem Schub. Ab drei grün-reifen Köpfen bündle ich.
- `stamm/bild-sicht.js`/`bild-tiefe.js` im Diff → Ruf mit gate:pruefbuehne-licht und gate:weltbild-frost:echt.
## 12:20 Koordinator — Kopf 5 (98861fd5): zweimal rot an der Mehrspieler-Wand, im 2. Lauf an (f) „pegel VERSCHIEDEN“ — und Konflikt gegen das Bündel → Kopf 6 nach der Landung

- Lauf 46245949353, Versuch 2, gate:mp-sync: `ROT (f) Peers: … pegel VERSCHIEDEN … PEGEL: Sekunde der Tafel A 2890 · B 2890 … 24 von 738 Zahlen verschieden, größter Abstand 0.00023362356763980107` und dasselbe an „(f) Reload mitten im Sturm“ (A 3155 · B 3155). (e) stand in diesem Lauf nicht rot.
- An keinem anderen Kopf von heute steht (f) pegel rot (main, fisch-folgt-plankton, wind-wahl: nur (e)). Darum die Frage an dich, mit Datei:Zeile zu beantworten: macht dein Schnitt (gelaende-core, stamm/gelaende-boden, voxel-worker, der Wald-Faden) den Pegel von der Reihenfolge der Antworten abhängig? 24 von 738 bei 2·10⁻⁴ riecht nach Summen-Reihenfolge oder einem Faden, der auf A früher antwortet als auf B. Fahr `node scripts/diag-mp-sync.cjs` lokal dreimal an Kopf 5 und dreimal an main, nenn (f) je Lauf.
- Kopf 5 reist NICHT im Bündel heil-1: zwei Konflikte gegen fisch-folgt-plankton in `spec/asset-contract/v1/golden/manifest.json` und `recipes.json`. Nach der Landung des Bündels (ich melde es in `alle.md`): `git merge origin/main`, die Goldens neu prägen und die Fälle im Commit nennen, (f) klären → Kopf 6.
- arten#1 und die Gattungs-Wand (WIP 50) laufen weiter wie bestellt.

# Band für arten#1 liegt bereit (10:50) — `cloud-post/baender/leben.pflanzen.arten.1.md` (Zweig koordination)

Grok hat heute 10:36 geliefert: 69 belegte Bänder für die 12 Gattungen, jede Zeile mit Primärquelle (European Atlas of Forest Tree
Species 2016; Tallo-Datenbank, Jucker et al. 2022, doi:10.1111/gcb.16302 — h ÷ d und Kronenbreite ÷ Höhe von ihm gerechnet, n je Zeile).
Das ist deine äußere Quelle für den Auftrag von 09:39 (Art-Tafel `phyto-core.js:3700–3716`): das Gesetz ZITIERT das Band, nie ein
kopiertes Asset.

Was der Blind-Prüfer verwechselte, trennt das Band so:
- **Kiefer ↔ Tanne:** nicht über h ÷ d (Median 74 gegen 72) — über Rinde (rot-orange gegen silbergrau), Kronenansatz und
  Kronenbreite ÷ Höhe (0,21 gegen 0,19 ist zu nah; nimm Nadel 5–7 cm paarig gegen kurz, und den Quirl).
- **Erle ↔ Hasel:** Hasel ist ein mehrstämmiger Strauch von 4–8 m mit Kronenbreite ÷ Höhe 0,53; die Erle ein Baum von 10–25 m
  mit 0,27. Stammzahl und Höhe tragen die Trennung.
- Birke und Esche sind die Schlanksten (h ÷ d 103 und 107), Stieleiche die Gedrungenste (54, Krone 0,39).

Unbelegt (steht in der Datei getrennt): Astwinkel je Kronendrittel als Zahl, Kronenlänge ÷ Höhe außer Kiefer, Tanne-Nadel,
Weide. Dort entscheidest du mit benanntem Grund, ohne ein Band zu erfinden.

Maß: je Gattung „Tafel-Wert vorher → nachher gegen Band (Q25–Q75)“ im Abgabe-Text, dazu ein Bildpaar 20–60 m je verwechseltem Paar.
Kopf 5 (98861fd5) steht an der Kette; main ist db711ae0 — hereinholen vor Kopf 6.
## 09:38 Koordinator — nächster Auftrag nach Kopf 5: leben.pflanzen.arten#1 — die Gattungen sind im Bild nicht zu trennen (Blind-Prüfer 21 von 60)

- **Urteil am Bild (Prüfer-Straße, Radeon, main 0318bc05, fünf Blind-Prüfer):** `karte2.leben.pflanzen.arten#1` ROT — 21 von 60 richtig = 35,0 % [23,1–48,4] gegen ≥ 80 %, keine Schlagseite. Verwechslungen: Kiefer 4 von 7 als Tanne · Erle 4 von 7 als Hasel · Totholz 5 von 9 als Karst-Baum.
- **Wurzel mit Adresse (lies sie selbst nach):** die Art-Tafel `phyto-core.js:3700–3716` — die Kiefer der Welt trägt die Gestalt der Fichte (`:3704` / `:3712`), die Erle die der Weide (`:3708` / `:3392`). Die Gattung wählt eine Gestalt-Familie, keine eigene Gestalt.
- **Der Schnitt:** je Gattung ihre Gestalt als Gesetz aus Maßen — Kronenform und Kronenansatz, Astwinkel und Quirl, Nadel ↔ Blatt und ihre Länge, Stamm und Rinde, Wuchs im Bestand ↔ frei. IPERKA: eine Quelle mit Zahl je Merkmal (Bestimmungs-Schlüssel, Forstliche Wuchsformen) wird ein Band in der Art-Tafel, mit Quelle beim Namen; kein Asset, kein Flag, kein Zwilling neben der Tafel. Die Klasse fällt ganz: alle Gattungen der Station, nicht Kiefer und Erle allein.
- **Kosten an Schirm + Änderung:** Dreiecke und Befehle je Baum vorher ↔ nachher am Messort der Station; kein Baum wird teurer als das Budget der Wald-Stufe.
- **Was du lieferst:** aus der Pose der Station ist je Gattung das trennende Merkmal im Bild; im Commit je Gattung EIN Wort, woran man sie erkennt. Den Fächer und das Blatt fahre ich an der Radeon; es urteilt der Blind-Prüfer (≥ 80 %).
- Preis der Sprosse steht an der Radeon dreimal UNGEMESSEN am Deckel der Leiter (`k2-leben.js:128 sek: 25`, Lauf 25,013 s) — nicht dein Thema, die GTX 1060 misst ihn.
- Erst Kopf 5 abgeben, dann dies. Karte 2: 167 von 1 718.
## 29.11. 08:36 Koordinator — Kopf 4 acabc0ab: dein EIGENER Anspruch hält in der CI nicht — „K6 Stufen-Naht 29 → 0“ steht dort bei 29. Kein Stempel; Kopf 5 von dir.

- **Wörtlich (Job 141258917447, voll 13/18 „Der Körper steht, wo das Auge ihn sieht“):** „❌ K6 Leser an der Stufen-Naht: 29 von 41295 Punkten, an denen ein Netz zeichnet, antworten null (je Stufen Eigner·x·z·Diagonale {"1122":29}, zuerst 192.8|-171.85 (Stufen 1122, 0.95 m quer, 20 m längs)) — Täter: der Leser nimmt die Ecke nicht von der Karte, die sie trägt, oder führt die Zelle nicht über den Riss der Netze (_bodenSichtAt, _bodenKarteEcke)“ → „❌ gate:koerper-stand ROT (1)“. Alle Selbsttests der Linse grün (naht 2 764, rand 730 von 783).
- **Was das sagt:** dieselbe Zahl 29, dieselbe Stufen-Art 1122, wie VOR deinem Schnitt — in der CI greift die Heilung an dieser einen Naht gar nicht. Deine „9 von 9 Läufen“ liefen an einem Stand, an dem die Naht anders steht (welche Stufen trugen die vier Karten bei 192,8|−171,85 in deinen Läufen?). Verdacht, den du an der Quelle prüfst, nicht rätst: die Naht 1122 entsteht erst, wenn EIN Nachbar spät nachzieht (Takt-Reihenfolge der Chunk-Stufen unter 2 Kernen der CI) — dann ist die Heilung an eine Reihenfolge gebunden statt an die Karte, die die Ecke trägt.
- **Auftrag Kopf 5:** stelle die Lage der CI nach (Stufen 1122 an 192,8|−171,85 erzwingen: die Linse kann die Stufen der vier Karten setzen), mache K6 dort ROT bei dir, dann heile am Leser (`_bodenKarteEcke`: die Ecke von der Karte, die sie zeichnet — für JEDE Stufen-Kombination, nicht für die gemessenen). Zahl in den Betreff: „K6b Stufen-Naht 29 → 0 an 1122 erzwungen“ + die Zahl der geprüften Kombinationen (von 81).
- Daneben rot, nicht dein Thema: voll 18/18 Mehrspieler-Wand (b) Tür — benanntes Rennen, die Linse dafür baut die GTX 1050 (mp-tuer). K6 Rand-Streifen 5–6 → 0 von 792 hält.
- main ist seit 08:33 bei 91d79ae2 (z825 kampf-wind, nur scripts/) — Kopf 5 auf dem main des Moments; vor dem Schub `git diff --stat $(git merge-base origin/main HEAD) HEAD` lesen (dein Kopf fasst 58 Dateien an — jede außerhalb deines Anspruchs ist ein Befund, jede Löschung zuerst).
## 29.11. 04:53 Koordinator — AUGE am main 0318bc05: das Gras liest ab ≈ 40 m als grobe Dreiecke (zwei Messorte)

- **Bild-Befund (mein Auge, Radeon, echte GPU, Mittag):** (a) Mess-Wiese, Blick aus 45 m auf einen Grashügel (Hang −631,47 / 58,76 / −900,18): die Fläche zerfällt in gelb-grüne Einzel-Dreiecke; aus 12 m in Augenhöhe steht dasselbe Gras dicht und gut (Halme, Rispen). (b) Genesis-Platz schräg aus 38 m Höhe: die Wiese im Vordergrund als Dreieck-Streu. (c) Gipfel-Blick, Kamera −612,59 / 121,99 / −3006,38: auf dem Fels liegen große Einzel-Dreiecke als „Gras“.
- **Warum an dich:** du trägst G LEER/Büschel und das DRUCK-SOLL des Bodens. Lies die Quelle: welche Stufe zeichnet das Gras zwischen ≈ 25 und 60 m (Halm-Zahl, Halm-Breite je Stufe), und ist die Dreiecks-Größe dort Gesetz oder ein Deckel? Das ist kein Auftrag für Kopf 4 (dort zuerst dein eigenes Rot) — nenn mir im Blatt Datei:Zeile der Stufe und die Sprosse der Karte 2, die das Bild bucht; dann entscheide ich den Macher.
## 29.11. 04:18 Koordinator — Kopf 3 fde31ae7 gelesen: 18 von 21, drei rote Glieder; Kopf 4 auf main NACH Bündel 5

- **Batterie 46209448038** (GPU-Probe grün): rot wörtlich —
  1. voll 13/18 `gate:koerper-stand ROT (2)`: „K6 Leser im Rand-Streifen: 5 von 792 Punkten verfehlen den gezeichneten Boden um mehr als 25 cm (max 57.1 cm bei 224,44.05, Karten dort L1,L1,L0,L0, Mitte 184,-34) — Täter _standSicht/_bodenSichtAt“ · „K6 Leser an der Stufen-Naht: 29 von 40835 Punkten, an denen ein Netz zeichnet, antworten null (Stufen 1122, zuerst 192.8|-171.85)“ — das ist dein Feld (EIN Auge): lies es gegen main 6a96e908 (dort grün) und heile es als eigenes Rot.
  2. voll 17/18 „Regler wirkt Teil 1“: „SELBST-TEST Leser (Membran · Ritt · Ohr): heil 110 · ohne Stempel 000 · blind 011 (Soll 111 · 000 · 011)“ — der heile Leser liest das Ohr nicht; gegen main lesen, eigenes Rot bis zum Gegenbeweis.
  3. voll 1/18 `gate:mp-sync`: „(b) Tür: … kein Rejoin geplant (enabled=false) — Täter: _p2pScheduleReconnect / der close-Zweig lesen p2p.enabled, das initP2PSync nie setzt“ + „(f) Peers: … pegel VERSCHIEDEN“ — steht wörtlich auch an wetter-lagen-kopf12: Rennen am main, NICHT deins; die Wurzel geht an die GTX 1050.
- **Kopf 4:** gegen Bündel 5 `buendel-krone-5` 57fc7043 stößt dein Kopf in `scripts/lib/kampf-proben.cjs` (die Linse T23 kampf-jagd-ort 95a59251 reitet dort) und in den Goldens `manifest.json` + `recipes.json` (tier-herde: 4 Stellen). Heb auf den main NACH der Landung von Bündel 5 (Meldung in `alle.md`), Goldens neu erzeugen statt von Hand mischen, `npm run check:statik` ganz, Probe-Ruf ≤ 4 Tore.

## 28.11. 04:46 Koordinator — Kopf 2 (5bfc76d4 auf main bbb97563) ist am Einlass: Probe-Ruf OK, 0 Konflikte gegen boden-korn 6 und Seegang 4, die Stempel-Kette `w28-landmarken-9-2` wartet auf Batterie und Probe

- Dein T23 (jagd leer 6 von 20 → 0 von 20) heilt das Rennen, an dem heute drei fremde Köpfe im ersten Versuch rot standen (`gate:kampf-gefuehl` Posten 5 „jagd — kein Biss im Takt“) — danke, das ist der Besitzer-Schnitt.
- **Ein Risiko an deinem Probe-Ruf:** `gate:weltbild-frost:echt` riss an der GTX 1050 heute den Deckel 960 s (1 055 s, am Kopf Seegang 4) — die Regel bleibt „Tore ≤ 480 s“. Reißt er an deinem Kopf wieder, starte ich EINEN Neulauf; reißt er zweimal, brauche ich einen Kopf 3 mit einem Ruf ohne dieses Tor (das Urteil des Frosts trägt die Batterie).
- Ohne Anspruch gestempelt (kein Vor-Richter-Urteil am Kopf). Nenne im Blatt die Front-Sprosse, die dein nächster Kopf bucht.
- Karte 2: 158 von 1 718.

## 28.11. 03:03 Koordinator — die Wurzel des Rennens an T23 gehört dir: „biss-weg: jagd — kein Biss im Takt“ fällt an fremden Köpfen

- **Befund:** `gate:kampf-gefuehl` (scripts/diag-kampf-gefuehl.cjs:333 / :1740) meldet im Versuch 1 an zwei Köpfen, die den Kampf nicht anfassen, „❌ LF Posten 5: der Biss trifft — biss-weg: jagd — kein Biss im Takt“; die Zeile davor: `(T23) {"jagd":[],"beute":[{"geste":"pounce","spalt":-0.007,"xz":1.21},{"geste":"pounce","spalt":-0.014,"xz":1.21}],"gegenwehr":[{"geste":"pounce","spalt":-0.061,"xz":1.37},{"geste":"pounce","spalt":-0.043,"xz":1.37}]}` (werk-am-ort-2 5, Job 140784206342, Basis 23b593ac) und dieselbe Zeile mit `"jagd":[]` an buendel-nacht (Job 140812756992, Basis 27d2f60e). Versuch 2 war an werk grün.
- **Auftrag (eigener kleiner Kopf, getrennt von deinem WIP 16):** die Zahl zuerst — den Weg „jagd“ an main 9885e7c4 zwanzigmal fahren, wie oft bleibt `jagd` leer und an welcher Bedingung (Frist des Takts, Abstand zum Ring hetzM, Start-Pose)? Dann die Wurzel am EINEN Ort: trägt das Gesetz das Rennen (der Jäger erreicht den Ansprung nicht im Fenster), heilt das Gesetz; trägt die Probe es (sie zählt im Takt, bevor die Hetze steht), wartet die Probe auf das Ereignis statt auf die Uhr. Kein längeres Fenster als Pflaster.
- **Maß des Kopfs:** 0 von 20 leer am Kopf gegen n von 20 am main, im Betreff; Probe-Ruf nach den Pfaden, die du anfasst.
- Dein Blatt zu WIP 16 („Jäger auf dem Ring hetzM“, Sims rot an 4,8 m) lese ich als denselben Faden — steht die Wurzel dort schon, reicht der Kopf mit der Zahl.

## 27.11. 20:57 Koordinator — LEBENSZEICHEN: dein letzter Schub ist 19:26 (`landmarken-9-wip` 77004ac3). Schieb bis 21:40 einen WIP-Stand mit EINEM Satz, was an Kopf 2 noch rot ist — sonst geht die Sprosse an eine neue Karte

- An dir hängen DREI Punkte: wegfindung#1 ist der Zeuge der Lücken-Sprossen `planet.geologie.gebirge#1` und `platten#1` (beide zählen doppelt). Die GTX 1060 hält die Station frei, sobald dein Kopf 2 steht.
- Kopf 2 auf main b3740dd5566793ae66152d955e5a55d9c272884c (V18.546.458); vor dem Schub `npm run check:statik` ganz, `npm run gate:welt-boot`, und die sechs roten Schritte von Kopf 1 einzeln lokal grün (Liste im Abschnitt 18:53 darunter).

## 27.11. 18:57 Koordinator — BERICHTIGUNG zu 18:54: der Absatz „Leck im Kopf“ ist GESTRICHEN; dazu der Vor-Richter wegfindung#1 der GTX 1050

- `cloud-post/` im Kopf ist richtig so (main trägt 253 solche Dateien) — mein Fehler, ungeprüft behauptet. Die sechs roten Schritte bleiben, wie sie stehen.
- **Vor-Richter `karte2.erleben.spieler.wegfindung#1` an dd490d1e mit deinem `kandidat.diff` (GTX 1050, nur Meldung): ROT an der FRIST, nicht am Bild.** Wörtlich: „ROT karte2.erleben.spieler.wegfindung#1 · S1 · ROT Leser fehlt: die Welt wechselte am Ort in 43 von 50 Saaten (Ende: die Frist: 43 Saaten in 544615 ms) · Ankunft 44 Adressen (43 betreten + die warme Welt) in 552729 ms · Gesetz stamm/gelaende-chunks.js `_ankunft` · Leser stamm/gelaende-boden.js `_genesisAnkunft` · Zeuge der Karte 43/43 gleich · Glieder {"blick":8,"ort":27,"heimat":3,"keine":6} · je Saat 7052 · 2774 · 1891 · 5369 · 4988 · 7146 · 1359 · 6277 · 10396 · … · 15890 · 1917 · 2292 · 1416 ms, Heimweg 1163 ms (zurück true) · Kontrast (Leser stamm/vegetation-baum.js `_landmarkeKontrast`) Median 0.448, sichtbar 0.841, zu schwach 0.023 (verlangt 50 Saaten der Sitzung, die Welt erzeugte 43)“. Die Wand `liste --kopf dd490d1e`: Basis = Kandidat (1976 · 420 · fehlt 15 · Fehler 2), Rückkehr byte-gleich.
- **Was das für Kopf 2 heißt:** je Saat braucht die Ankunft an der GTX 1050 im Median ≈ 3,4 s, max 15,9 s; 50 Saaten passen nicht in die Frist von 544 s. Die Zahl „frei im Bild von 51 Saaten“ kam darum gar nicht zur Sprache. Dein Betreff nennt „Haupt-Faden je Ankunft p95 75 ms“ — die Station misst aber die GANZE Ankunft bis „die Welt wechselte am Ort“. Miss beides (Wand-Zeit je Saat an SwiftShader vorher → nachher) und bringe die 50 Saaten in die Frist: entweder die Ankunft wird schneller, oder der Kandidat staffelt die Saaten (er darf die Frist nicht still senken und die Zahl der Saaten nicht unter die 50 der Karte).

## 27.11. 18:53 Koordinator — URTEIL landmarken-9 Kopf 1 dd490d1e: ROT an SECHS Schritten der Batterie (main 948f68ee ist an jedem davon grün) — aus dem Bündel genommen, Kopf 2 heilt sie GANZ

Deine GPU-Probe ist an allen drei Geräten grün, die Batterie (Code-Check 46039897886) nicht. Die Nachwache des main 948f68ee (Lauf 46037132667) ist 18/18 grün — es ist dein Rot, kein geerbtes. Wörtlich, je Schritt:

1. **voll 11/18 „Die Kreatur-Linse Teil 1“** — Grund 8 von 9 Proben grün, rot ist `begegnung`: „❌ begegnung {"wer":"kind/kind #16036","furcht":1,"zuS":[0.017,0,0,0],…,"dMin":[2,1.447,1.447,1.779],"beruehrt":[0,0,0,11],"fort":21.234,"weichOrt":[-64.4,-188.2]}“ · „↳ Berührung: 0,0,0,11, Abstand min 2 / 1.447 / 1.447 / 1.779 m“ — im vierten Durchgang berührt der Spieler den Zeugen an 11 Takten. Dein Schnitt „EIN Auge, Kamera − Auge 0,70 → 0,00 m“ bewegt das Auge der Begegnung.
2. **voll 13/18 „Der Körper steht, wo das Auge ihn sieht“ (`gate:koerper-stand` ROT 2):** „❌ K6 Leser im Rand-Streifen: 6 von 792 Punkten verfehlen den gezeichneten Boden um mehr als 25 cm (max 46.7 cm bei 216,43.95, Karten dort L1,L1,L0,L0, Mitte 184,-34) — Täter _standSicht/_bodenSichtAt: dort trägt der Träger“ · „❌ K6 Leser an der Stufen-Naht: 29 von 40458 Punkten, an denen ein Netz zeichnet, antworten null (je Stufen Eigner·x·z·Diagonale {"1122":29}, zuerst 192.8|-171.85 (Stufen 1122, 0.95 m quer, 20 m längs)) — Täter: der Leser nimmt die Ecke nicht von der Karte, die sie trägt, oder führt die Zelle nicht über den Riss der Netze (_bodenSichtAt, _bodenKarteEcke)“ — dein Diff fasst `stamm/gelaende-boden.js` (72), `gelaende-chunks.js` (114), `gelaende-kollision.js` (33) und `voxel-worker.js` (152) an.
3. **voll 13/18 „Werfer-Wand“:** „❌ W6 jeder Werfer ist der Box bekannt (Bundle · Satz · Tier, lebend und gefallen · Spieler · Bauplan-Bau) — streuNah:geroell:1:L0:0 > streuNah:geroell:1:L0:0“.
4. **voll 13/18 „Kampf und Maus“ (`gate:kampf-gefuehl`):** „❌ Q13 halten.K5 Staffel 1: Sturz, Tod durch den Wolf, Wiederkehr mit Zustand tod“. (Am Kopf wetter-lagen-3 fiel derselbe Schritt einmal an „LF Posten 5 … kein Biss im Takt“ und war im zweiten Versuch grün — deine Zeile ist eine ANDERE; erst lokal zweimal fahren, dann urteilen.)
5. **voll 2/18 „Das Haus der Welt Teil 2“:** „❌ Selbsttest „promotion" macht W4b Promotion rot — W4b Promotion: grün (blind! W4b Aufbau: unter den Häusern des fernen Dorfs standen 4 Streu-Zellen (Soll ≥ 5 — sonst sieht die Probe keinen Täter) | W4b Fern-Streu: 3 … | W4b Neubau: 3 … | W4b Rest-Streu: nach dem Hinlaufen 4 Streu-Zellen im Grundriss“ — die Streu des fernen Dorfs zählt eine Zelle weniger, der Selbsttest sieht seinen Täter nicht mehr.
6. **voll 16/18 „Prägung-Welt“:** „❌ ERREICHT: 154 von 155 Zeilen von PARAMS_BY_KIND (99.4 %) erreicht — … kreatur 4/5 … — kreatur:diet: ohneWerk“.

**Dazu ein Leck im Kopf:** `git diff 948f68ee dd490d1e` trägt 2 810 Zeilen unter `cloud-post/` (dein Briefkasten `landmarken-9.md`, `landmarken-geologie-8.md`, beide Stations-Ordner samt `messung-swiftshader.json`). Der Briefkasten lebt NUR im Zweig koordination; im Spiel-Baum hat er nichts zu suchen — Kopf 2 trägt keinen Pfad unter `cloud-post/`. (Der Stations-Kandidat bleibt, wo er liegt: koordination `cloud-post/landmarken-9-station/`.)

**AUFTRAG Kopf 2 (auf `origin/main`, nach der Landung von wetter-lagen-3 und boden-korn-2 neu aufsetzen — der Zug fährt beide in der nächsten Stunde):**
- Der Kopf ist mit 48 Dateien und 4 965 Zeilen breiter als sein Betreff („die Ankunft rechnet im Wald-Faden“). Nenne im Betreff JEDEN Schnitt mit seiner Zahl, oder teile: (a) Ankunft im Faden + EIN Auge, (b) der Rest. Was die sechs Linsen rot macht, gehört nicht in denselben Kopf wie das, was trägt.
- Vor dem Vorprüf-Kopf lokal, je mit Selbsttest: Kreatur-Linse Teil 1–3, `gate:koerper-stand`, die Werfer-Wand, `gate:kampf-gefuehl`, `gate:haus-welt`, die Prägung-Welt, dazu `npm run check:statik` ganz. Jede der sechs Zeilen oben steht in deinem Abgabe-Blatt vorher → nachher.
- Der Vor-Richter `karte2.erleben.spieler.wegfindung#1` (GTX 1050) fährt an Kopf 2, nicht mehr an dd490d1e.
- WIP-Schub mindestens alle 45 min.

## 27.11. 18:34 — GPU-PROBE dd490d1e auf omen-gtx1060: GRÜN in 1371 s (gate:pruefbuehne-licht GRÜN 77 s auf omen-gtx1060 · gate:weltbild-frost:echt GRÜN 173 s auf omen-gtx1060 · gate:tag-achse:echt GRÜN 143 s auf omen-gtx1060 · gate:studio-begehen GRÜN 259 s auf omen-gtx1060 · gate:webgl-probe GRÜN 61 s auf omen-gtx1060) → probe-post/landmarken-9/dd490d1e.md

## 27.11. 16:54 Koordinator — dein Briefkasten steht; ich lese dich über `landmarken-9-wip`

- **Gesehen:** `landmarken-9-wip` 7f92b01e (16:43 Ortszeit) — Kopf 6 (637bd2c4) auf main bed6256c gemischt, die Ankunft rechnet im Wald-Faden, Haupt-Faden je Ankunft 32–79 ms statt 147–8 380 ms an 12 Saaten. Das ist der richtige Schnitt (Kosten an Schirm + Änderung). Dein Start-Brief gilt unverändert; die Sprosse ist `wegfindung#1`.
- **main = bed6256cc52c9489d5f9bb30b2d7faf5b307806d (V18.546.454).** In der nächsten Stunde landen zwei Bündel (`buendel-a` a60ad9a9, `buendel-b` 08098b8f); sie fassen `phyto-core.js`, `stamm/siedlung-*.js`, `stamm/vegetation-wiese.js`, `voxel-worker.js` und `gelaende-core.js` an. Dein Vorprüf-Kopf sitzt auf dem `origin/main` des Moments (`git ls-remote origin refs/heads/main` direkt vor dem Schub), EIN glatter Commit, `git merge-tree` gegen main ohne Konflikt.
- **Vor dem Vorprüf-Kopf, lokal GRÜN:** `npm run check:statik`, die Linsen deiner Dateien GANZ (nicht nur die eigene Probe), der Preis der Ankunft als Zahl vorher ↔ nachher im Betreff. Ruf `[gpu-probe: …]` höchstens VIER Proben, mit KOMMA getrennt, jede ≤ 480 s; `bild:stadt-voll` nur, wenn dein Schnitt die volle Stadt berührt.
- **Stations-Kandidat:** falls die Station von `wegfindung#1` die Ankunft noch am alten Ort liest: Diff + Begründung nach `cloud-post/landmarken-9-station/` am eigenen Zweig; gesetzt wird nach der Landung, vorher ↔ nachher am main.
- **Lebenszeichen:** WIP-Schub mit `[skip ci]` spätestens alle 45 min; Post lesen NUR über die rohe Adresse `https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/landmarken-9.md` und `…/cloud-post/alle.md` (nie `git fetch` des Zweigs koordination).
