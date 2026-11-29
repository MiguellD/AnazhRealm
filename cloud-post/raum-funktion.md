# Stand-Blatt raum-funktion (ZWISCHENSTAND)

Sprosse: karte2.mensch.bau.innen#3 (Umfang „10² Bauten: Werkstatt, Laden, Schenke“, Tiefe „Raumfunktion lesbar“, Preis „P · außen ↔ innen“,
Richter „200 Räume blind klassifiziert ≥ 85 %“). Klasse P — gebucht wird am Bild des Blind-Prüfers, nie in der Cloud.

Täter (main 91d79ae2, gelesen): `fachwerk-core.js` vergab die Raumfunktionen nur nach dem Wohnprogramm (kueche · stube · vorrat · kammer),
`moebel()` stellte Bett, Truhe, Tisch, Schrank — die Rolle erreichte das Rezept (`bauProgramm`), nie den Raum. Linse am main: I1 ROT,
19 von 19 Rollen „Werk-Bau <rolle> ohne Gerät seiner Funktion“, 0 von 129 Türen zeigen Gerät (stadt-voll, „dorf 7 300“; gemessen am
main db711ae0 mit der Linse des Kopfs). Am Kopf: 129 von 129, 19 von 19 Rollen.

Schnitt (EIN Chokepoint Nutzung → Raumprogramm → Funktion → Gerät):
- `raumProgramm` (aus `bauProgramm`) setzt die Funktion der Räume im Erdgeschoss an der Tür (laden · schank · werk · lager · amt · wehr ·
  andacht · stall · backstube · gerbe · esse …); ein Raum mit Publikum steht offen zum Flur (`RAUM_OFFEN`), der Antritt der Treppe rückt
  hinter den Blick (`EINGANG`, Underhill / ASR A1.8), das Gerät sucht im Kegel der Tür seinen Platz (`blickFrei` gegen Lauf, Kellerloch, Herd).
- `moebel()` stellt je Funktion ihr Gerät aus Maßen mit Quelle im Gesetz (`RAUM_GERAET`: Roubo, Moxon, Nicholson, Hellental 1744, Weir
  1762, Walkerton, BGN, KTBL, MVStättV, DIN 33402-2, ASR A1.2/A1.8); Werkzeug und Waffen aus schmiede-core (`GM.werkzeug`), Möbel aus der EINEN Familie. Die Nahstufe spart
  an Türmen und armen Bauten Möbel, nie das Gerät an der Tür (`stufe0Param` → `nur.moebel = "tuer"`).
- Wohnhäuser byte-gleich (Absenz-Probe: 180 von 180 Wohnhäusern am Messort). Preis je Werk-Bau an stadt-voll (buildInstance lod 0,
  129 Bauten): Dreiecke 71 204 → 70 746 (−0,6 %), Befehle 16,98 → 18,11.

Maß im Spiel → Band (das Band „mensch.bau.innen.3“ der Koordination im Zweig koordination, 29.11.):
- werkstatt: Hobelbank 0,81 × 0,60 × 2,0 m → Roubo 1769 0,81 m hoch, 0,54–0,60 tief, 1,95–3,90 lang (Nicholson 1845 0,81) ✓ (vorher 0,86 hoch).
  Platz je Arbeiter 1,20 m (ASR A1.2) → Roubo 1,08 m: die heutige Norm ist die engere Wand, sie steht.
- schmiede: Esse 0,79 m → Moxon/Nicholson 0,76–0,84 ✓; Amboss-Bahn 0,76 m → Moxon 0,61 bis Shearer 0,76 ✓; Esse-Mitte ↔ Amboss-Mitte
  1,5 m → Shearer 1918 1,83 m (vorindustriell unbelegt): der Rahmen der Esse 2,3 m trägt 1,5 m — offen, benannt im Gesetz.
- backhaus: Mund 0,58 × 0,21 m → Hellental 58 × 21 (Vorschrift 1744 57 × 21) ✓ (vorher 0,56 × 0,38); Stirn 2,6 m → Herdsohle 2,60 breit ✓
  (die Kuppel 3,20 tief liegt im Anbau, nicht im Blick).
- gerberei: Lohgrube 1,22 × 1,22 m → Weir 1762 „handlers“ 1,22 × 1,22 ✓ (vorher 1,40); Tiefe 0,55 m über dem Boden → Band 1,22 m im
  Grund: der Boden des Baus ist eine Platte, die Grube steht als Bottich — offen, benannt.
- gasthaus (Schank): Schanktisch 2,1 m lang → Walkerton Käfig-Schank 1,8–2,1 m ✓ (vorher 2,4); Höhe 1,05 m: im Band unbelegt → BGN-Theke.
- kaufhaus · wohnturm (Laden): Theke 0,95 × 0,60 × 2,2 m: im Band unbelegt → BGN „Bedienungstheken“ (840–1 100 mm, Tiefe 60 cm).
- kontor · pfarrhaus · patrizierhaus · rathaus (Amt): Stehpult 1,10 m: im Band unbelegt → BGN-Band, sein oberer Rand (Arbeitshöhe im Stehen 840–1 100 mm).
- speicher (Lager): Sack- und Kistenstapel bis 1,45 m (DIN 33402-2 Schulter) → Band Schütthöhe Korn 0,45–0,49 m auf dem Kornboden:
  das Band misst das lose Korn im Obergeschoss, die Diele an der Tür trägt den Stapel der Säcke — Kornboden oben offen.
- kirche · kapelle (Bänke 0,90 m je Reihe, MVStättV), scheune (Krippe 2,2 m, KTBL), wache · burg · torhaus · bergfried (Waffenwand,
  Gattungen der Schmiede): außerhalb des Bands.

Linse: gate:settlement Teil I (`node scripts/diag-settlement.cjs --nur-i`, lib/raum-proben.cjs): je Bau der Weg der Welt (`hausParams` →
`stufe0Param` → `HAUS`), die Tür-Pose der Station (1,6 m hinter der Tür, Auge 1,4 m, Blick 7 m), das Gerät der Funktion frei im Bild
(≥ 25 % frei, ≥ 0,5 % des Bilds). Selbsttest I: „Flurwand zu“, „ohne Gerät“, „Wohnprogramm für alle“, „Nahstufe spart das Gerät“,
„ohne Programm“, „Wohnhaus mit Laden“ fallen je beim Namen.

Kopf 2 heilt das eigene Rot von Kopf 1 (b4e6d3ec, gate:haus-welt W10 Spielgang an 10 Häusern, „fuß attic 0.12 m neben“): kein Gerät im
Laufweg — ein Kommentar mitten in der dims-Zeile schluckte `stairX0 · stairX1 · stairZ0 · stairZ1`, der Gang um den Schacht zielte ins
NaN. Die Linse nennt ihn jetzt beim Namen (W10 Schacht ohne Maß, Selbsttest „schacht“ → ROT); dims der Wohnhäuser 180 von 180 byte-gleich
mit dem main, kein Schlüssel des main fehlt an einem der 309 Bauten.

Bündel heil-2 (Lauf 46264819437, Kopf 291cfb36), die roten Glieder gegen Kopf 2 gelesen, keines aus diesem Diff: voll 3/18 Fahr-Linse
(geerbt) · voll 7/18 Selbst-Test Hülle „greift 0×“ (die Mutanten zielen auf `fensterTeile`, das ein anderer Kopf des Bündels neu schnitt;
an 3637b5e4 und am main stehen ihre Anker) · voll 9/18 Kreatur-Linse Teil 3 (ein Rennen laut der Post an alle Bahnen) · voll 13/18 Gelaende-Linse (an
3637b5e4 lokal GRÜN) · voll 14/18 Satz-Wand (lokal mit dem Kern des main und des Kopfs derselbe Protokoll-Timeout — Container).
Mutanten-Anker (die Regel der Koordination vom 29.11.): jede Zeichenkette in scripts und spec, die der Kern des main trägt, steht auch an
3637b5e4 — kein Mutant verliert durch diesen Diff seinen Anker.
Wartezimmer nach Kopf 2 (12:29): Briefkasten, die Post an alle Bahnen und main ruhig bis 15:05 — Kopf 2 wartet im Bündel heil-3.

Station: Kandidat `cloud-post/raum-funktion-station/` (Blick entlang der Tür-Normale; 53 von 309 Slots weichen heute > 20° ab).

Offen (mit Grund): das Urteil des Blind-Prüfers (Klasse P, Radeon) · der Flur-Lauf steht mittig im Blick, sein Antritt 0,9 m vor dem
Auge (`EINGANG`), in 10 von 19 Bildern der Tür-Pose an Kopf 2 (bergfried, burg, gasthaus, gerberei, kapelle, kaufhaus, kontor, rathaus,
torhaus, wache; eigenes Auge, swiftshader) — das Gerät steht daneben frei; der Lauf an die Wand ist ein Schnitt der Treppe und des
Obergeschosses, nicht dieses Kopfs · Wehr-Bauten (bergfried) lesen am schwächsten (dunkle Waffenwand) · die drei Wände des Stations-Kandidaten (die Liste der Punkte-Maschine, Leiter
≤ 60 s) fuhren nicht: punkte-maschine lässt sich im Container nicht holen (flach Abbruch nach 300 s) · `zug.sh probe-tag` liegt in keinem
Zweig (wie gezeiten-3, fahrzeug-medium): der Ruf folgt dem Brief, drei Tore ≤ 480 s (43 · 135 · 185 s). Lokal (swiftshader, xvfb): studio-begehen GRÜN (218 s);
pruefbuehne-licht ROT an „S0 Himmel“ (Bestrahlung 1,16e-7 ↔ Himmel 1,07e-7) und weltbild-frost:echt ROT („DER BAU STEHT NICHT“ nach
1 534 Takten, WebGPU Device Lost) — am main db711ae0 dieselben Zeilen mit denselben Zahlen (1 541 Takte): das Gerät des Containers.
