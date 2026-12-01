# landmarken-9 — Kopf 15: die Heilung von Kopf 14 (KERN-PFLICHT phyto:__mass (zypresse)) — ZWISCHENSTAND

Sitzung 4, Start 1.12. 09:10 UTC.

**ABGABE:** Zweig `landmarken-9-15` = 2fa52d99b083181cddcfc70b6227ef5787bd4ebb (EIN Commit auf main c14ec95b995856778d3237dc3ad7c2e94dfad066,
traegt Kopf 14 bbca45557bcd3346955a9e9662dfcaa6062827e7), Vorpruef-Betreff mit [ci voll] und dem Ruf kamera-laub · pruefbuehne-licht ·
studio-begehen · webgl-probe. Lokal GRUEN: check:statik 642 s · asset-contract 408 s · scatter-lod 45 s · format:check · lint.
Probe lokal: kamera-laub / webgl-probe / studio-begehen GRUEN; pruefbuehne-licht ROT mit 3 Zeilen S0 Himmel, byte-gleich am nackten main. Post gelesen: landmarken-9.md bis 1.12. 10:09, alle.md bis 30.11. 13:39, Regel-Blatt 26.11.

## Die Wurzel (an der Quelle gelesen)

- Der Wirt `_foundryGruppenHoehe` (stamm/studio-gestalt.js:463) verlangt für jedes Rezept `kind` tree|shrub den Beipack `__mass`
  mit endlichem `schaftHub`. Die Brücke legt ihn nur an, wenn `P._schaftHub` endlich ist (foundry-core.js `buildInstance`).
- `P._schaftHub` setzte allein `__wuchsDerStufe` aus `growSkeleton` (phyto-core). Die zwei Schaft-Formen des Kopfs 14 wachsen NICHT
  über `growSkeleton`: `emitTree` gibt Palme (`P.monokotyl` → `emitPalme`) und Säule (`P.saeule` → `emitSaeule`) an eigene Bauer —
  ihr `P._schaftHub` blieb undefiniert, der Beipack fehlte, der Wirt brach (heil-18: 995 Fehler der Welt).

## Der Schnitt

- phyto-core exportiert das EINE Gesetz `schaftHub` (K20). foundry-core `__schaftSkelett` misst den Hub des Schafts mit ihm
  (Ziel = die Höhe des Schafts `st.h`, kein Lauf setzt an); `emitPalme` und `emitSaeule` setzen `P._schaftHub` aus demselben Skelett,
  das der gefühlte Baum (`skelettDerGestalt`) liest. Die Wand `_kernPflichtBruch` bleibt, wie sie ist.

## Die Linse

- gate:asset-contract (A·M), der Leser scripts/lib/arten-linse.cjs `artenMass`: jede Art tree|shrub (Buch + 100 Saaten) an jeder
  Stufe über die echte Brücke, ihr Beipack in den ECHTEN `_foundryGruppenHoehe` der geladenen Klasse. Selbsttest: Kopf 14 als
  Mutante → ROT an der Zypresse, die Brücke ohne `__krone` → ROT an der Tanne. 37 s.

## Gemessen (Kopf 14 auf c14ec95b ↔ Kopf 15)

| Maß | Kopf 14 | Kopf 15 |
|---|---|---|
| gate:scatter-lod (Mess-Wiese, Foundry an) | ROT, 553 Fehler der Welt (KERN-PFLICHT phyto:__mass (zypresse)) | GRÜN, 0 |
| Bauten tree·shrub, die der Wirt bricht (Mass-Wand) | 12 von 123 (zypresse · palme · saat:19 · saat:63 × L0–L2) | 0 von 123 |
| Goldens | — | byte-gleich |
| Arten-Wand (A) | 100/100, 98,0 %, Blindtest 95,0 % | unverändert |

Wachstum --grund: Prüf +14185 / Spiel +15072 Atome · erlaubt 39072.

## Offen (mit Grund und Messname)

- `zug.sh probe-tag` nicht gefahren: artifacts/profiband/werkzeug/zug.sh liegt nur in `koordination` (nicht holbar, rohe Adresse 404).
  Die vier Tore des Rufs liegen nach spec/ci/ci-zeiten.json unter 480 s (kamera-laub 180 · pruefbuehne-licht 43 · studio-begehen 185 ·
  webgl-probe 79).
- Station leben.pflanzen.arten#2 nicht gefahren (Werkbank/WebGPU in dieser Wolke nicht vorhanden) — der Vor-Richter.
- die drei Bilder der Arten im Spiel (WebGPU) · klang-core :2047 `UMWELT.luft.T` · arten#1 zeitMs am Gerät.

## Stufe 2 — die Leiter leben.pflanzen.arten (gelesen an pm, stationen/k2-leben.js)

| Sprosse | Soll | Was die Welt heute trägt (der Leser der Station) |
|---|---|---|
| #3 | 10³ Arten, ≥ 50 zugleich im Bild, Histogramm Spiel ↔ Erde ≤ 0,2 | der Wald-Faden zieht aus FOREST_SPECIES (6 Arten); kein Leser `histDistanz` |
| #4 | 10⁴ Arten, ~300 Baumarten je Tropen-Hektar, Trefferquote ≤ 60 % | kein Artenpool je Biom (planForestCell) |
| #5 | Chao1 ≥ 10⁵, Schwesterarten ≥ 95 % | keine Gattung mit Schwesterarten |
| #6 | Chao1 ≥ 10⁶ über die Planeten einer Saat | eine Saat trägt EINEN Planeten |
| #7 | 1 000 Saaten, Chao1 ≥ 10⁷, Nische ≥ 90 %, Duplikate ≤ 1 % | forestNische sagt die Art des Orts, nie die Nische einer Art |

Die Wurzel aller fünf: die Welt pflanzt aus einer Tafel (phyto-core FOREST_SPECIES, 6 Arten), nicht aus dem Merkmalsraum
`artAusSaat`. Der Schnitt, der #3–#7 zugleich dreht: der Wald-Faden zieht die Art am Ort aus dem Merkmalsraum (Saat der Welt × Nische
→ Art-Saat), die Tafel fällt. Kosten: jede gezogene Art ist eine eigene Gestalt im Cache des Wirts — die Bindung an Schirm und
Änderung (Arten im Bild, nicht Arten der Welt) ist die erste Bedingung. Stand: nicht begonnen, 0 %.

Gemessen 1.12. 09:50 (scratchpad hist.cjs, 1 000 Saaten `artAusSaat`, 20 Klassen log10 je Merkmal gegen das Díaz-Band
`ART_RAUM.merkmal` als zweiseitige Log-Normale, Totalvariation): H 0,185 · SSD 0,046 · LA 0,036 · LMA 0,041 · N 0,036 ·
SM 0,106 (297 ohne Samen: farn 164 + moos 133 — Sporen, richtig). Das GESETZ hält das #3-Band ≤ 0,2 schon (H knapp); was #3 fehlt,
ist der KONSUM: die Welt pflanzt 6 Tafel-Arten, 0 aus dem Gesetz. Formen über 1 000 Saaten: baum 133 · strauch 150 · gras 145 ·
sukkulente 145 · kletterer 130 · farn 164 · moos 133.

Karte 2 gebucht 174 von 1 718 — ZWISCHENSTAND.

## Stufe 2 — arten#3, Schnitt im Bau (WIP, nicht abgegeben)

10:40 — phyto-core `forestArtDesOrts` · `forestSaatArt` · `forestKrone` · `forestFleck`: die Nische wählt den TYP (Nadel/Laub), die
Art trägt der Fleck (40 m, der gleichaltrige Bestand) aus dem Vorrat der Region (400 m, k 8: die benannte Art + 7 aus der Saat).
Ertragstafel und Krone der Saat-Art: die benannte Tafel ihres Blatts, deren Höhe ihr am nächsten liegt. rng-Folge des Darts unberührt.
Gemessen (Kopf, Gang wie die Station, 200 Zellen ±20 km): 5 → 499 Arten (493 aus der Saat), 6 591 Darts, 88 ms; Scheibe 600 m:
5 → 174 Arten, 419 ms. Offen: der Wirt — die Tür `baum_saat:<n>` → Buch + Bauplan (heute verschwindet die Art still in ~15 Lesern,
Karte des Explore-Laufs), die Kronen-Leser `FOREST.crown[...]` (8 Stellen) auf `forestKrone`, Gestalten V der Saat-Art (heute
G["*"] = 16 → Atlas 256 Schichten), dann Batterie + Bild. Stand ≈ 20 % der Sprosse #3.

10:28 — der Wirt: die Tür `_artDerSaat` (stamm/studio-bruecke.js) schreibt `baum_saat:<n>` als Rezept `saat:n` ins Buch und gebiert den
Bauplan (`_autoArtGeburt`); EIN Leser der Art (foundry-core `PHYTO_ART` statt PHYTO_PRESETS an 7 Lesern); Krone/Kamm/Ertrag aus
`forestKrone`/`forestKammArt` (8 Stellen); Gestalten V der Saat-Art 1 (Zeile „saat:*“); der Kronen-Wähler der Streu-Zellen (`_scatterSpeciesForCell`,
ein Zwilling mit eigener Tafel) fällt auf `forestArtDesOrts`. Gemessen in der Welt (welt-boot Wald, Bestand am Spieler): 7 → 27 Arten (22 aus der
Saat), 220 Bäume, 0 Fehler der Welt, Buch 220 → 225 Rezepte; Gang des Workers 5–6 → 184 Arten (179 aus der Saat). gate:scatter-lod GRÜN 44 s,
gate:kamera-laub GRÜN 160 s. Offen: Bild (blick), Klassen-Linse, Batterie. Stand ≈ 45 % der Sprosse #3.

11:40 — Mischbestand (der Fleck führt mit 0,6, der Rest mischt der Vorrat je Stamm nach dem Hash des Orts; Vorrat je TYP, k 4 —
die Saat-Arten des Ufers nie die des trockenen Laubs). Linse „Die Arten des Orts“ (diag-phyto-tree, GRÜN, Selbsttest ROT mit 6 Arten):
Gang 1 262 Arten (1 256 aus der Saat) · Scheibe 600 m 206 · je Hektar 19–36 (Median 21, Band 5–30). Reineke je Art (Kronen-Fläche):
Laub −1,619 · Nadel −1,601. GEPARKT für Kopf 16 (Post 11:29) — Patch `arten3.patch` im WIP-Zweig; Stand ≈ 60 % der Sprosse #3 (offen:
Bild, Batterie, die ~30 Linsen mit Tafel-Namen).
