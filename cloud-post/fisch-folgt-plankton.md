# Stand-Blatt fisch-folgt-plankton (Cloud-Bahn, ZWISCHENSTAND)

Sprossen: `karte2.leben.wasser.netz#3` (Fischdichte folgt der Primärproduktion, r ≥ 0,6 an 50 Orten) ·
`karte2.leben.wasser.rhythmen#3` (Lachs flussauf, Wal Pol ↔ Tropen, Ankunft im Monat ±1).

## Täter-Zahl (gelesen an main 91d79ae2, vor dem Schnitt)
- Fisch in stehendem Wasser: **0** — `tetrapoda-core.js:3045` `fischStand` verwirft jede Probe unter `minMs` 0,05 m/s; See und Meer
  tragen keinen Stand. Die Dichte im Lauf ist der Wurf `FISCH_GESETZ.anteil` 0,55 (`stamm/kreatur-fauna.js:574` `_fischZelle`),
  sie liest kein Plankton.
- Station netz#3 (Station k2-leben am Zweig punkte-maschine, Zeile 4771, Mess-Teil `kette`): rechnet kein `rFischPlankton`, `nicht` „kein Plankton-Feld, gegen das die
  Fischdichte korrelierte … aus dem Wurf der Zelle“.
- Station rhythmen#3 (:4948, Mess-Teil `jahr`): `zuege: 0`, kein `ankunftAbwMonate` — „kein Zug im Jahr … kein Lachs, kein Wal“.
- Plankton-Gesetz am main (plankton-gesetz 0ae3034e): `gelaende-core.js` `planktonJahr` trägt chl und Mischschicht je Tag, aber
  KEINE Primärproduktion — die Größe, der der Fisch folgt (Ryther 1969), fehlt.

## Die EINE Funktion, die ich konsumiere
`gelaende-core.js` `planktonJahr(breite, neigung, tiefeM, zufuhr, g)` — im selben Lauf die Aufnahme μ·P·h über das letzte Jahr als
`pp` (gC m⁻² a⁻¹, Redfield C:N 6,625). Erste Zahl (node, Erde): Äquator offen 77 · 50° Schelf 50 m 57 · Auftrieb 0° 457 gC m⁻² a⁻¹
(Ryther: offen 50, Küste 100, Auftrieb 300).

## Gemessen (node, Heimat-Klima Sommer 18 · Winter −4 · Gipfel 0,375)
- `fischNetz`: pp 100 → Schwarm 3,4 g/m², pp 300 → 268 g/m² (voll 1).
- `fischZug` (Monate nach dem lokalen Frühlings-Äquinoktium): Lachs-Ankunft 6,50 (Bach 1,9 d Trägheit; Adams River Mitte Oktober
  ≈ 6,7), Fenster bis 6,93; Wal am Futtergrund 3,47 (Dawbin 1966: Dez.–Jan. ≈ 3,3), in den Tropen 10,82 (August ≈ 10,8), Weg 41 d.
- Stationen am Kopf (Null-Renderer der Cloud, eigener Harness mit `probe` und `urteil` der Station; die Werkbank-Sitzung trägt
  hier nicht — ihr GPU-Prozess stirbt 33 s nach dem Laden):
  `karte2.leben.wasser.netz#3 · GRÜN · S3 orte 50 Orte gegen Soll ≥ 50 Orte ✓ · rFischPlankton 0,977 gegen Soll ≥ 0,6 ✓`;
  `karte2.leben.wasser.rhythmen#3 · GRÜN · S3 ankunftAbwMonate 0,82 Monate gegen Soll 0 ± 1 Monate ✓` (Lachs 5,88 · Wal Pol 3,47 ·
  Tropen 10,82). Am main 91d79ae2 beide ROT (`rFischPlankton` / `ankunftAbwMonate` ungemessen).
- Linse `scripts/diag-wasser-leben.cjs` B13 (Netz) · B14 (Zug): am main ROT beim Namen („tetrapoda-core trägt kein Netz …“,
  „… keinen Zug …“), am Kopf ✅ r 0,96 über 72 Säulen · Lachs 6,36, Wal 3,47 / 10,82; Selbsttest mit vier Mutanten ≈ 26 s.

## Offen (benannt)
- `rFischChlorophyll` 0,297 (die Station sagt ihn ohne Soll) — das Gesetz folgt der Produktion, nie dem Pigment.
- Lagune und See tragen keinen Schwarm (Ryther ist marin; See 3,4 m → 0,0035 g/m²).
- Der Lachs trägt den Leib der Forelle ×2 (0,6 m), kein eigenes Glieder-Bild; ob der Lachs-Fluss das Meer erreicht, prüft kein Gesetz.
- Der Wal ist nicht gezeichnet — er steht im Satz der Reise, nicht im Bild.
- `zug.sh` (probe-tag) liegt in keinem Zweig, den die Cloud liest (main trägt unter `artifacts/profiband/werkzeug/` nichts).

## Schnitt
1. gelaende-core `planktonJahr` → `pp`.
2. tetrapoda-core `FISCH_GESETZ.netz` (Ryther 1969: Stufen 5/3/1,5, Transfer 10/15/20 % bei 50/100/300 gC) + `fischNetz(pp)`.
3. Leser: Planet-Faden (`planktonAmOrt` → `fisch`), der Schwarm im stehenden Wasser (`_fischZelle`), der Reise-Satz auf See.
4. Züge: tetrapoda `FISCH_GESETZ.zug` + `fischZug`; Leser: der Lachs im Lauf im Fenster (`_fischZelle`/`_fischTakt`, Leib 0,6 m), der Wal im Meer-Satz der Reise.
5. Stations-Kandidat unter `cloud-post/fisch-folgt-plankton-station/` (k2-leben.diff + BEGRUENDUNG.txt).

## Die unterste ungebuchte Sprosse je Leiter nach netz#3 · rhythmen#3 (Auftrag 10:32; Station am Kopf 64a3f644, Null-Renderer)

Gebucht laut Meisterkarte 2 (punkte-maschine): lebensraeume 1 · bild 0 · netz 2 · rhythmen 2.

- `karte2.leben.wasser.lebensraeume#2` (3 von 15: Bach, See, Küstenflachwasser mit Uferflora) · ROT · „klassifikatorProzent
  ungemessen gegen Soll ≥ 80 % ✗ · uferProzent ungemessen gegen Soll ≥ 90 % ✗“ — das Urteil spricht der Blind-Prüfer (R11) am Bild.
- `karte2.leben.wasser.bild#1` (Sicht unter Wasser an Bach, See, Fluss) · ROT · „S1 Umfang nicht erzeugbar: kein Fluss am Messort:
  der breiteste Lauf in 9 geladenen Hydro-Regionen um die Mess-Wiese ist 18.69 m, ein Fluss beginnt bei 27.828 m“ — Bach 9,028 m ✓,
  See 2,921 m ✓, sichtFlussM ungemessen ✗.
- `karte2.leben.wasser.netz#4` (volles Größenspektrum vom Plankton bis zum Wal) · ROT · „S4 Umfang nicht erzeugbar: eine
  Größenklasse im Wasser (die Forelle 0.3 m) — kein Plankton, kein Wal, keine Steigung · steigung ungemessen gegen Soll -1 ± 0,2 ✗ ·
  Täter: tetrapoda-core.js FISCH_GESETZ.leib (eine Größe)“.
- `karte2.leben.wasser.rhythmen#4` (Jahrzehnt: Riff-Bleiche und Erholung) · ROT · „S4 Umfang nicht erzeugbar: kein Riff, keine
  Korallendeckung, keine Bleiche … deckungVerhaeltnis ungemessen gegen Soll 1 ± 50 % ✗ · Täter: phyto-core.js / tetrapoda-core.js
  (kein Riff)“.

Die nächste nehme ich selbst: **netz#4** — sie wächst aus `fischNetz` (Stufen und Transfer je Provinz): das Größenspektrum als
Funktion von Transfer-Effizienz und Räuber-Beute-Massenverhältnis (Sheldon 1972; Jennings & Mackinson 2003).

## Kopf 3 in Arbeit: netz#4 (das Größenspektrum vom Plankton bis zum Wal)

- Vorher (Station am Kopf 64a3f644): `netz#4 · ROT · S4 Umfang nicht erzeugbar: eine Größenklasse im Wasser (die Forelle 0.3 m)`.
- Schnitt: gelaende-core `planktonJahr` trägt den Bestand `phytoC`; tetrapoda `FISCH_GESETZ.spektrum` + `fischSpektrum` (die
  Provinzen Rythers tragen ihre Zelle 2 · 10 · 50 µm; ppmr = (Schwarm 15 g ÷ Zelle)^(1/Stufen), P/B ∝ m^−0,25); Leser der
  Planet-Faden (`planktonAmOrt` → `spektrum`) und der Satz der Reise auf das Meer; Linse B15 (am main ROT beim Namen, vier Mutanten).
- Nachher (Null-Renderer): `netz#4 · GRÜN · S4 steigung -0,939 gegen Soll -1 ± 0,2 ✓`; Linse B15 Steigung −1,176 … −0,869 über
  72 Säulen. Er geht als eigener Kopf auf main, sobald Kopf 1 gelandet ist (Kopf 1 bleibt in der Batterie unberührt).

## Befund für den Koordinator: Kopf 1 gegen den neuen main 0cff336f (tier-herde-3)

- `git merge-tree --write-tree origin/main 64a3f644`: **CONFLICT (content) in spec/stamm/modul-karte.json** — main änderte die
  Zeile „Kreatur/leben“, Kopf 1 die Nachbarzeile „Kreatur/fauna“ (+ `_fischNetzAt`, `_fischZugAt`). Sonst glatt (gelaende-core,
  tetrapoda-core, docs/studio-vertrag.md mischen automatisch).
- Geheilt lokal: beide Zeilen genommen (die leben-Zeile von main, die fauna-Zeile von main + genau die zwei Namen); JSON gültig;
  `npm run check:statik` ganz am gehobenen Kopf = 0. Den Kopf des Zweigs bewege ich NICHT, solange die Batterie an 64a3f644 hängt —
  sagst du „heben“, schiebe ich den gehobenen Kopf 1 als neuen Vorprüf-Kopf.
- Nach der Post an alle Bahnen 11:23 („wer auf db711ae0 oder älter steht: main hereinmischen“) gehoben: **Kopf 2 = c6bc6681** (Misch-Commit
  64a3f644 + main 0cff336f, schnell vorwärts im Zweig, Baum byte-gleich dem geprüften lokalen Kopf). Am Mischbaum: check:statik
  ganz 0 · format 0 · lint 0 Fehler · fachwerk 0 · daten 0 · merge-tree glatt · 13 Dateien (+645 −15), keine Löschung ·
  netz#3 GRÜN r 0,977 an 50 Orten · rhythmen#3 GRÜN 0,82 Monate. Die GPU-Probe von 64a3f644 gilt für Kopf 2 nicht — sie fehlt neu.
- netz#4 heißt damit Kopf 3: am gehobenen Kopf B15 GRÜN (−1,176 … −0,869 über 72 Säulen, vier Mutanten ROT, Selbsttest 33 s).

Karte 2 gebucht 167 von 1 718. Status ZWISCHENSTAND.

## Befund bild#1 (die unterste Sprosse der Leiter bild, heute 0): die Welt trägt keinen Fluss — die Wurzel ist das Netz

Gemessen am Null-Renderer am Kopf 3 (main 0cff336f + Kopf 1 + netz#4), Heimat-Saat:
- Hydro-Kacheln in Ringen um die Mess-Wiese geladen: 15 · 29 · 85 · 169 Regionen (R 2 · 4 · 8 · 12 km) — der breiteste Lauf
  bleibt **18,69 m** (bei 2534, −5121); kein Punkt mit `gewaesserArt` „fluss“. Ein Fluss beginnt bei 27,83 m
  (`flussBreite(GEWAESSER_ART.bachBisKm2 = 100 km²)`, Dunne & Leopold 1978).
- `flussLaeufe` über 16 × 16 km und 60 × 60 km (Zelle 256 m): größtes Einzugsgebiet **35,8 km² bzw. 64 km²**, kein Glied
  ≥ 100 km² auf 3 600 km² Land und Meer; von 15 710 Läufen enden 865 in einem See, 304 im Meer, 393 am Rand, 14 148 als Mündung.
- Die Station sagt darum zu Recht „kein Fluss am Messort“; eine weitere Suche der Station heilt nichts. Der Täter steht im
  Gelände-Netz (gelaende-core `knotenFluss`/`knotenA`: die Ebene 0 endet am See `senke = 1`, statt über seinen Abfluss
  weiterzulaufen — der Einzug eines Sees fließt nie in den Unterlauf; Lehner & Grill 2013 HydroLAKES: der weit überwiegende
  Teil der Seen hat einen Abfluss). Dieser Schnitt bewegt das Netz, das die Täler schneidet — jede Bahn erbt ihn. Ich schneide
  ihn NICHT neben netz#4, ohne dein Wort; er steht hier mit Zahl und Messort.

## Kandidat 2 bereit: die Pose des Meeres (Antwort auf den OMEN-Vorab am Bündel-Kopf 291cfb36)

- Befund: **die Pose, nicht die Route.** Die Pose S3 stand in der Lagune O.meer (0,1 m Wasser: Spiegel −3, Grund −3,1); Auge −3,5
  und Ziel −4 lagen 0,4 / 0,9 m im Grund. scripts/lib/ausgabe-aufnahme.cjs:960 setzt h0 = max(0,35, Auge − Grund) = 0,35 m, und
  :968–970 stellt jede der 42 Posen (scripts/werkbank.cjs:1365, gerufen :1378) auf Grund + 0,35 = −2,75 — das Ziel im Grund ist aus
  keiner frei, die Wahl läuft alle 42 Stufen und reißt den Deckel 116 s. Die Ruhe der Welt an der Pose tritt ein (9 s am Null-Renderer).
- Schnitt im Stations-Diff (beide Stellen): die Pose am tiefsten Punkt `tief` des Gitters, Auge 1 m, Ziel 2 m unter dem Spiegel,
  ohne ≥ 4 m Säule keine Pose. Neu: px −304 · py −4 · pz 11776 · lx −298 · ly −5 · lz 11776, Säule 16,97 m, Wasserart meer, die
  Welt steht nach 7,4 s, Kamera unter Wasser. Kein Wert, kein Soll, kein `nicht` ändert sich.
- Leiter: lebensraeume#2–7 · bild#1–7 · netz#3/#4 + rhythmen#3 je 36 s; die Liste der Punkte-Maschine genau 2 ROT gelaende.K2#1/#2.
- Kopf 3 (netz#4) liegt auf buendel-heil-3 0d9dfaa9 bereit: check:statik ganz 0 (2 115 Zeilen) · format 0 · lint 0 Fehler ·
  fachwerk 0 · daten 0 · B15 GRÜN. Vorprüf-Kopf erst nach der Landung (Elter = neuer main).

## Kopf 3 geschoben: fc36d157 auf main da8e1e70 (Zweig fisch-folgt-plankton-kopf3)

- Nach der Landung von heil-3 (Brief 18:39): EIN Commit, Elter main da8e1e70, Zweig `fisch-folgt-plankton-kopf3` — der Zweig
  `fisch-folgt-plankton` steht an c6bc6681 und wird nicht überschrieben (kein Force; dieselbe Form wie wetter-lagen-kopf13).
- Vorher am main da8e1e70: `netz#4 · ROT · S4 Umfang nicht erzeugbar: eine Größenklasse im Wasser (die Forelle 0.3 m)`; nachher am
  Kopf `netz#4 · GRÜN · S4 steigung -0,939 gegen Soll -1 ± 0,2 ✓`, netz#3 und rhythmen#3 GRÜN, Leiter 38 s.
- Wände am Kopf: check:statik ganz 0 (2 115 Zeilen) · format 0 · lint 0 Fehler · fachwerk 0 · daten 0 · Selbsttest
  diag-wasser-leben 32 s (B12–B15, zwölf Mutanten ROT, keine „greift 0×“) · fremde Mutanten auf dem geänderten Kern-Text 0.
- Probe-Ruf `gate:wasser-leben:bild` (Tafel 24 s). Keine Pflicht-Wand des Zugs (kein stamm/siedlung-*, kein fachwerk-/samen-core,
  kein bild-himmel/welt-licht). `probe-tag` des Zug-Werkzeugs ist in keinem lesbaren Zweig — die Tore nach den Pfaden gewählt.

## Die unterste Sprosse (Brief 18:39): bild#1 — der See läuft über, gemessen; der Schnitt bewegt das Gelände JEDER Bahn

Stand der Leitern am Kopf 3 (Null-Renderer, je 37 s): GRÜN und nur ungebucht, weil das Geräte-Urteil fehlt — netz#1
(fischHubJePegelHub 0,837 · fluchtAbstandM 8,4 m) · netz#2 (phaseAbwMonate 0,26) · rhythmen#2 (hubM 559 m) · netz#3 · netz#4 ·
rhythmen#3. ROT am Gesetz, die unterste: **bild#1** (S1, `sichtFlussM` ungemessen: kein Fluss am Messort). lebensraeume#2 (S2)
urteilt der R11-Prüfer am Bild (`klassifikatorProzent`) — keine Stations- oder Welt-Zeile kippt sie allein.

Schnitt als Probe (cloud-post/fisch-folgt-plankton-befund/see-ueberlauf.patch, 73 Zeilen, gegen Kopf 3): die Senke der Ebene 0
über dem Meer (gelaende-core.js:759 `senke = 1`) gibt ihr Einzugsgebiet an ihren Ausfluss weiter — Füllung vom Seegrund in
Höhe-Reihenfolge, Ausfluss ist die erste Zelle, deren Fall in das Meer oder eine tiefere Senke führt (Reihenfolge der Senken
streng → kein Zyklus), Radius 12 Knoten; der Leser ist allein `knotenA` (die EINE Stelle, aus der Breite und Sohle wachsen).
Der See bleibt (seine Sohle ist seine Grundhöhe), sein Wasser fließt weiter (Lehner & Grill 2013: der weit überwiegende Teil
der Seen hat einen Abfluss).

Gemessen, Heimat-Saat, vorher → nachher:
- größtes Einzugsgebiet 16 km: 35,8 → **174 km²**; 60 km: 64 → **834 km²**; Glieder ≥ 100 km² (60 km): 0 → **127**;
  Läufe, die im See enden: 865 → 865 (die Seen stehen).
- um die Mess-Wiese: breitester Lauf binnen 4 km 18,69 → 22,53 m; der erste Fluss (28,66 m, Wasserart fluss, nass) bei
  (4148, 10164) — 12 km fort. Die Station sucht in 10 Hydro-Regionen: bild#1 bliebe ROT ohne eine weitere Suche der Station.
- **das Gelände wandert:** auf 81 × 81 Punkten (200 m) um die Mess-Wiese ändern sich 43,3 % (Median 0,68 m, Spitze 104,35 m),
  an der Mess-Wiese selbst bis 2,18 m; der See der Orte wandert (1816, −6168) → (1912, −6056), das Meer (1896, 8776) →
  (1624, 8312). Die Wurzel: die Sohle der Ebene 0 steigt mit S = ks·U·A^−θ (gelaende-core.js:851) — mehr Einzug, flachere
  Sohle, jede Höhe stromauf neu. Ein Zwilling (A nur für die Breite) wäre das Pflaster.

Entscheid: der Schnitt ist richtig und klein im Code, aber er verschiebt die Welt, an der jede Bahn misst (Seen, Meer,
Ufer, die Referenzen der GPU-Proben). Er gehört als EIGENER Kopf in einen Zug, den du allein setzt — ich schiebe ihn nicht
neben die Bahnen. Sagst du „See-Überlauf“, setze ich ihn als Kopf 4 auf main mit der Stations-Suche bis zum nächsten Fluss
(bild#1) und messe die Drift aller Stationen der Leiter leben.wasser.* vorher ↔ nachher.

## netz#4 steht schon im Stations-Diff (Antwort auf den Brief 19:22)

- Der Kandidat `cloud-post/fisch-folgt-plankton-station/k2-leben.diff` trägt netz#4 seit Kopf 2 — derselbe Diff, den deine Wand
  (679 ↔ 679) gefahren hat: der Mess-Teil `netz` sammelt `plankton.spektrum` je Ort (Hunk `@@ -4657`, Diff-Zeilen 41–43), das
  Urteil `spektrum` rechnet je Ort das normalisierte Biomasse-Spektrum und urteilt am Median (Hunk `@@ -4711`), Täter und Leser
  der Sprosse 4 (Hunk `@@ -4780`). BEGRUENDUNG.txt Punkt 3 nennt ihn.
- Am Kopf 3 mit dem Kandidaten: `karte2.leben.wasser.netz#4 · GRÜN · S4 steigung -0,939 gegen Soll -1 ± 0,2 ✓ · Zeuge: die Welt
  geändert`; am main da8e1e70: `netz#4 · ROT · S4 Umfang nicht erzeugbar: eine Größenklasse im Wasser (die Forelle 0.3 m)`.
- Setzt du den Diff, fallen netz#3, netz#4 und rhythmen#3 in einem Zug; netz#4 ist GRÜN erst am main mit Kopf 3 (Bündel heil-5).

Karte 2 gebucht 167 von 1 718. Status ZWISCHENSTAND.

## Kandidat 3 im Stations-Diff: lebensraeume#2 — das Ufer steht, ehe es gezählt wird

- Vorher: uferProzent ungemessen — die Ufer-Kacheln waren nie gebaut (gebaut 0 von 12; der Spieler stand 1,16 km vom Bach).
- Schnitt (nur Station): vor dem Zählen der EINE Weg der Wasser-Linse an den Bach, `__wasserStrom` (scripts/lib/wasser-linse.cjs:949). Täter neu benannt: gelaende-core.js:9393 `flussAm` (Kronen-Blende), Leser stamm/vegetation-wiese.js:1547.
- Gemessen: uferPunkte 0 → 12 · uferProzent ungemessen → 58,3 % (Soll ≥ 90 %, ehrlich ROT) · Leiter lebensraeume#2–7 44 s · die Liste der Punkte-Maschine genau 2 ROT gelaende.K2#1/#2.
- Offen mit Grund: der Welt-Schnitt am Schilf — der Prototyp am gezeichneten Leib hob das Schilf 97 → 225, riss aber U3 SCHILF-SPRUNG (46 Sprünge); die Krone zu weiten bewegt die Ufer-Farbe jeder Bahn. Sagst du „Krone“, schneide ich ihn als eigenen Kopf mit U1/U3 voll.
- ZWISCHENSTAND · Karte 2 gebucht 167 von 1 718.

## Die Leitern leben.wasser.\* am main da8e1e70 (Null-Renderer, mit Kandidat 3) — was ungebucht GRÜN steht, was woran hängt

- **GRÜN, ungebucht (zum Buchen bereit):** netz#1 (fischHubJePegelHub 0,844 ≥ 0,8 · fluchtAbstandM 8,3 m ≥ 3 m) · netz#2 (phaseAbwMonate 0,26) · rhythmen#2 (hubM 559 m ≥ 200 m) — je „Zeuge: die Welt geändert“; dazu im Kandidaten netz#3 · netz#4 · rhythmen#3.
- **lebensraeume#2:** uferProzent 58,3 % (Kandidat 3) — der Rest hängt an der Krone (dein Wort) und am Klassifikator R11 (Bild, nicht in der Cloud).
- **bild#1:** der See-Überlauf (Befund oben) — dein Wort.
- **lebensraeume#3–7 · netz#5 · rhythmen#4:** „Umfang nicht erzeugbar“ — die Welt trägt keinen Kelpwald/Seegras/Mangrove, keine Tide (Küste 0 m), kein Orbit-Bild, kein Riff. Das ist Breite als Gesetzbuch-Tiefe; ich setze sie als Kopf, sobald du sie freigibst und den main nach heil-5 meldest.
- ZWISCHENSTAND · Karte 2 gebucht 167 von 1 718.

## Kopf 4 (Brief 20:10): das eigene Rot der Stall-Akte geheilt

- Täter: scripts/diag-wasser-leben.cjs (B15, der Median der Steigungen) las das Element am Anteil ½ von Hand (`[st.length >> 1]`) — ein Zwilling von `rang` der Boot-Lib. Schnitt: `rang(st.slice().sort(aufsteigend))`, die EINE Quelle, derselbe Wert.
- Gemessen: `gate:welt-boot` am Kopf 3 ROT „eigene Ränge neben rang: Träger diag-wasser-leben.cjs“ → am Kopf 4 GRÜN „Träger keiner“ (81 s); die Linse diag-wasser-leben Selbsttest grün, B15 Median −0,916 über 72 Säulen, alle Mutanten ROT.
- Kopf 4 = Kopf 3 + diese Heilung + der Stations-Kandidat 3, EIN Commit auf main da8e1e70.
- ZWISCHENSTAND · Karte 2 gebucht 167 von 1 718.

## Fassung 2 des Stations-Diffs bereit (Brief 21:45): das Bild über dem Spiegel, die Zahl vor dem Bild

- Datei: cloud-post/fisch-folgt-plankton-station/k2-leben-fassung2.diff (trägt Kandidat 1–3 und ersetzt k2-leben.diff), Begründung im Abschnitt FASSUNG 2 der BEGRUENDUNG.txt.
- Bild: die Meer-Pose 3 m über dem Spiegel, 45° hinab auf 3 m Tiefe (px −310 · py 0 · pz 11776 → lx −304 · ly −6); Spiegel −3, Grund −20,6.
- Zahl: netz und rhythmen messen vor lebensraeume und bild (die Probe fährt in Schlüssel-Reihenfolge) — netz nach 8,8 s statt 43,3 s; `rFischPlankton` rief nie /bild, sie stand nur hinter dem Bild.
- 24 Urteile gleich vor ↔ nach (netz#1 streut 0,844 → 0,837, beide GRÜN); die Liste der Punkte-Maschine genau 2 ROT.
- netz#4 (Steigung −0,939) steht in beiden Fassungen seit Kopf 2 im Diff.
- Gemessen am Spielbaum Kopf 4 (78bcd043 auf da8e1e70); die Vorhersage am gelandeten Kopf 4 steht in BEGRUENDUNG.txt (VORHERSAGE): netz#3 0,977 · netz#4 −0,939 · rhythmen#3 0,82, je GRÜN.
- Zeile 15 der Stations-Tafel 22:17 („KAPUTT … keine Arbeit daran“) stand vor dieser Fassung: sie ist die Antwort auf den Hänger.
- ZWISCHENSTAND · Karte 2 gebucht 168 von 1 718.

## Batterie Kopf 4 (46303371407): ein Rot, kein eigenes — Persistenz (D) schwankt an `wetterWuensche`

- Stand 21:5x: 19 Jobs grün, 1 rot, 1 läuft. Rot: „voll 6/18“, Schritt „Persistenz-Härtung Teil 1“, wörtlich „❌ (D) 1.0 km in 6 min ohne Edit, Soll ≤ 10 kB: ohne Leben Δ roh 6.4 kB, Platte 12.7 kB, am stärksten wetterWuensche 5.7 kB“ (20/21 Invarianten).
- Beweis, dass es nicht der Kopf ist: dasselbe Glied „voll 6/18“ stand am Kopf 3 (Lauf 46291684457, Job 141460334474) GRÜN; Kopf 4 unterscheidet sich von Kopf 3 nur in scripts/diag-wasser-leben.cjs (eine Linse, kein Spiel-Code) und cloud-post/ — nichts davon schreibt in den Stand. Der größte Posten ist `wetterWuensche`, ein Feld der Wetter-Bahn, das dieser Kopf nicht berührt.
- Lesart: ein Rennen der Wetter-Wünsche im 6-min-Gang (wie die Mehrspieler-Wand (e)) — einmal neu fahren; der Täter-Name für den Heiler: der Stand-Zuwachs von `wetterWuensche` ohne Edit.
- ZWISCHENSTAND · Karte 2 gebucht 168 von 1 718.

## Fassung 3 des Stations-Diffs bereit (Brief 22:21): die Probe misst im Ring der Wiese, das Auge blickt auf den Trupp

- Datei: cloud-post/fisch-folgt-plankton-station/k2-leben-fassung3.diff (trägt Fassung 2 und ersetzt sie), Begründung im Abschnitt FASSUNG 3 der BEGRUENDUNG.txt, mit der Vorhersage am main a14fef7d.
- Wurzel: die Wasser-Probe nannte keinen Messort, die Sitzung ließ den Spieler am Spawn, und jedes Auge zog ihn im Deckel fort (Bach 1 159 m, Meer 9–12 km).
- Schnitt 1: netz ruft `/umstellen { ort: "wiese" }`. Die Ort-Muster der Punkte-Maschine lesen „wiese“ für 24 von 24 Sprossen, also steht der Spieler vor dem Deckel an der Wiese.
- Schnitt 2: die Meer-Augen (lebensraeume S3/S4, bild S6/S7) blicken von oben auf den Bach der Sitzung. Das Meer bleibt offen im `nicht` beim Namen.
- Schnitt 3: das Auge blickt auf den Trupp mit den meisten Fischen, 6 m stromauf und 4 m über dem Spiegel (EINE Quelle `TRUPP_INSTALL`). Im Kegel 1 → 20 von 21 Fischen; bild S2 hat 7, der nächste 0,6 m.
- Gemessen am main a14fef7d (Null-Renderer, 24 Sprossen in 37,2 s): weitester Ort 83 m vom Stand (vorher 1 083 m), `rFischPlankton` 0,977 GRÜN, rhythmen#3 0,82 GRÜN, netz#4 ROT beim Namen (das trägt Kopf 4); die Liste der Punkte-Maschine genau 2 ROT.
- Offen mit Grund: das Bild selbst urteilt OMEN. Die Werkbank auf swiftshader stürzte in der Cloud (GPU-Prozess), der Kegel ist der Beweis der Geometrie.
- ZWISCHENSTAND · Karte 2 gebucht 168 von 1 718.

## wasser.bild#1 (Brief 23:32): derselbe Schnitt, ein eigener Diff

- Datei: cloud-post/fisch-folgt-plankton-station/k2-leben-wasser-bild1.diff = Fassung 3 + der Patch der Bahn unter-wasser (die Wasser-Körper aus `GEWAESSER_OPTIK`). Er trägt netz#3 ganz mit: gesetzt wird einer der beiden Diffs, nie beide.
- Der Hänger am OMEN stand am Auge von lebensraeume S2 (−267,2 | 25,8 | −1127,4): 1 159 m vom Spawn, 82 m von der Wiese. Fassung 3 stellt die Sitzung an die Wiese, die Pose selbst bleibt.
- Gemessen am main a14fef7d (24 Sprossen, 40,0 s): weitester Ort 83 m; bild#1 GEMESSEN, ROT beim Namen „kein Fluss am Messort“ (breitester Lauf 18,69 m, ein Fluss ab 27,828 m); sichtBachM 8,655 m ✓ · sichtSeeM 2,891 m ✓; netz#3 0,977 GRÜN; die Liste der Punkte-Maschine genau 2 ROT.
- Offen mit Grund: bild#1 wird erst GRÜN mit einem Fluss im Ring der Wiese (der See-Überlauf wartet auf dein Wort).
- Pose ungesehen (Regel 02:33): der Blick auf den Trupp, bild S2 und lebensraeume S2 sind Vorschläge ohne GPU. Der Kegel ist Geometrie, keine Vorhersage eines Bild-Maßes; gestellt wird am Gerät.
- ZWISCHENSTAND · Karte 2 gebucht 167 von 1 718.

## wasser.bild#1 (Brief 30.11. 02:53): der Ort des Flusses als Funktion der Welt

- Datei: cloud-post/fisch-folgt-plankton-station/k2-leben-wasser-bild1-fluss.diff (69 Zeilen, auf der gesetzten Station), Begründung im gleichnamigen Abschnitt der BEGRUENDUNG.txt.
- Schnitt: der Fluss kommt aus dem Gesetz der Läufe (`flussLaeufe` ± 24 576 m um den Stand, Breite aus dem Einzugsgebiet, Art ab 100 km²) statt aus den geladenen Hydro-Regionen. Die Hydrosphäre muss ihn am Ort als Fluss tragen, sonst steht der Widerspruch beim Namen. Die Schwelle bleibt.
- Gemessen: die Standard-Welt trägt in ± 98 304 m um die Wiese keinen Fluss (160 762 Läufe, der breiteste 25,13 m bei 74,2 km²). Der nächste Fluss liegt also weiter als 98 km, und die Sitzung erreicht ihn in keinem Deckel.
- Der Zweig „Fluss gefunden“ ist mit einem Mutanten gefahren (Lauf 1 590 m, die Hydrosphäre nennt ihn Bach, die Station nennt den Widerspruch). 23 Urteile gleich der gesetzten Station; die Liste der Punkte-Maschine genau 2 ROT.
- Am gelandeten main 9551b2fb (das Gesetz der Station steht jetzt im main): 24 Sprossen in 40,6 s, netz#3 0,977 · netz#4 −0,939 · rhythmen#3 0,82 je GRÜN, bild#1 ROT beim Namen; die Liste der Punkte-Maschine genau 2 ROT. Der Diff ist auf diesen Kopf nachgezogen (Zeile von `flussLaeufe`).
- Offen mit Grund: bild#1 wird erst GRÜN, wenn die Welt einen Lauf ≥ 100 km² trägt. Das ist eine Frage an das Gesetz der Läufe (gelaende-core `knotenA`, die Senken), nicht an die Station. Pose ungesehen.
- ZWISCHENSTAND · Karte 2 gebucht 167 von 1 718.

## Die offene Kachel der Wasser-Wand (alle 03:55): `-1,-2 · 0,-2 · 1,-2`, bestellt jenseits der Reichweite ihrer Leser

- Die Zeile: `wasserStrom` (scripts/lib/wasser-linse.cjs:956) wartet auf `_ensureHydroTilesAround(ort, 2048)`. Die Reichweite der Kachel-Leser ist aber 1 280 m (`_hydroReichweite`, hier `_siedlungReichweite`; Ring 2 · Fern-Wasser 720 · Streu 576). Die Zell-Gedächtnisse (`_zellGedaechtnisGeht`, Kasten ± Reichweite um den Spieler) werfen deshalb jede Kachel, die nur der Kasten ± 2 048 m trifft. Danach bestellt die Warte sie neu: eine Bestell-Räum-Schleife.
- Gemessen am main 9551b2fb (Null-Renderer, der Fluss der Wand −258 | −1133, der Spieler 150 m daneben wie `ferne`): in 60 s fehlten die drei Kacheln der Reihe z = −2 siebenmal, `_hydroGeht` warf sie neunmal, `_hydroBestellen` bestellte sie 4 · 3 · 5-mal.
- Hier fand die Warte nach 2 s ein Fenster, in dem alle drei zugleich standen. Ein Räum-Gang folgt jeder Ankunft nach `ZELL_RAEUMEN.nachMs` 2 000 ms. Braucht der Faden je Kachel länger (die Nachwache, der Faden voll mit Chunks), stehen die drei nie zugleich, und das sind die 900 s.
- Die Klasse sind dieselben Warten an Orten, deren Kasten über die Reichweite um den Spieler reicht: wasser-linse.cjs:2483 (eine ganze Kachel + 256 m), :2835, :3540 und :3619 (1 024 m um einen fernen Punkt).
- Der Schnitt gehört an die EINE Stelle: entweder hält die Bestellung ihre Kachel, bis der Wartende sie gelesen hat, oder die Warte bestellt höchstens `_hydroReichweite()`. Kein Diff von mir, die Wand ist nicht meine Bahn.
- ZWISCHENSTAND · Karte 2 gebucht 167 von 1 718.

## wasser-halter-1 (Brief 04:23): der Fragende hält seine Kachel — im Schnitt

- Schnitt: `_ensureHydroTilesAround` setzt je Kachel seines Kastens den Halter (der Halter, die Zeit der letzten Frage). Der Räum-Gang lässt eine gehaltene Kachel stehen (`lebt` der Einträge `_hydroBestellt` und `hydroTiles` → der Halter) und kommt am Ende des frühesten Halts wieder. Frist 20 000 ms, Decke 64, über der Decke bricht es laut.
- Linse G9 in der Wasser-Wand (die Probe des Halters, die Familie G6–G8 des Damms), mit Selbsttest am Täter. Gemessen am main 9551b2fb, Null-Renderer, 20 s Fragen: vorher 3 Würfe, 2 · 2 · 2 Bestellungen, 5 Lücken (ROT) → nachher 0 Würfe, 1 · 1 · 1, 0 Lücken. `wasserStrom` 7,37 s → 7,05 s.
- In der ganzen Wand am main 9551b2fb: G9 GEWORFEN ROT (3 Würfe, 2 · 2 · 2, 19 Lücken) → G9 grün; sonst an beiden Köpfen allein das geerbte K10 LEER (8). G9 steht nach den Proben am Meer, davor ließen ihre 400 Takte die Gezeit laufen (E5 MEER, K5 MEDIUM fielen).
- Am gelandeten main 8fa22125 (Probe in frischer Welt): 3 Würfe · 2/2/2 · 4 Lücken → 0 · 1/1/1 · 0. Der Kopf ist EIN Commit auf 8fa22125; vor dem Schub laufen die Pflicht, gate:webgl-probe und die Wasser-Wand noch einmal. Der Diff steht im Kopf selbst (Zweig fisch-folgt-plankton-wasser-halter-1).
- ZWISCHENSTAND · Karte 2 gebucht 171 von 1 718.
- Kopf: 92203942052dce7e53fa97f15630b6c8681fc11d auf Zweig fisch-folgt-plankton-wasser-halter-1, EIN Commit auf main 8fa22125, Ruf `[gpu-probe: gate:webgl-probe] [ci voll]`. Lokal: format:check 0 · lint 0 · check:statik 0 · gate:webgl-probe GRÜN (das Urteil der Probe, 0 rote Zeilen) · fachwerk- und daten-contract GRÜN · die Wasser-Wand am Kopf allein mit dem geerbten K10 LEER (8), G9 grün.
- Beanspruchte Sprossen: keine Karte-2-Sprosse (die Wand des main). Offen mit Grund: den 900-s-Hänger der Nachwache selbst stellt die Cloud nicht nach; er ist auf das Fenster aus Faden-Latenz und Räum-Frist (2 000 ms) zurückgeführt, die Nachwache am Gerät richtet.
- Urteil der GPU-Probe (probe-post, 30.11. 06:17, Läufer radeon-890m): `gate:webgl-probe` GRÜN in 39 s, Lauf 46357357117. Der Code-Check des Kopfs (Lauf 46357357146) steht noch in der Schlange.
- ZWISCHENSTAND · Karte 2 gebucht 171 von 1 718.

## leben.wasser.bild#1 (Brief 06:32): die gelesene Stelle — Zwischenstand

- wasser-halter 1 fährt im Bündel heil-13 (Kopf 92203942 auf main 639c9ddc, merge-tree sauber); die Einzel-Batterie wich dem Bündel.
- Gelesen, die Kette des Nah-Wassers: der Wasser-Stoff in `stamm/bild-sicht.js` (die Fragment-Stufe: Durchlass nach Beer-Lambert über den optischen Weg plus die Säule, Körper je Typ aus dem Medium, Deckung α = 1 − T·(1 − F)·(1 − Schaum), Farbe = Eigen ÷ α) und der Blick des Wassers in `stamm/wasser-hydro.js` (`_wasserBlick`: Schlick je Kanal aus der Brechzahl der Stoff-Zeile, F0 ≈ 0,020 · 0,021 · 0,021; Eigen = Körper × Licht × (1 − T) × (1 − F) + Himmel × F + Glanz; der Himmel = der Spiegel-Pass, wo er deckt, sonst die Himmels-Sicht der Kuppel in Richtung des gespiegelten Strahls). Schlick mit F0 0,02 und Beer-Lambert stehen also schon im Stoff.
- Gemessen im Null-Renderer am Ort `ufer` (−118 | −838), Sommer, Uhr 0,5: die Eis-Linien des Gesetzes liegen bei 88,9 m (Beginn) und 90,1 m (tragend), der Spiegel am Ufer bei 21,96 m — die Eis-Deckung ist 0 für jede Säule 0,2–4 m. Das weiße Bild ist also kein Eis. Der Körper je Typ (R∞/n²): See 0,013 · 0,020 · 0,007, Bach 0,003 · 0,005 · 0,002 — der Körper trägt fast nichts, das Bild am Ufer ist F × Himmel plus T × (1 − F) × Grund.
- Die Rechnung am Blick des Orts (Auge 1,7 m, das Wasser ab 4,75 m): n·v 0,34 → F 0,15 am nahen Rand, bei 20 m n·v 0,085 → F 0,65. Fresnel ≈ 1 gilt erst in der Ferne; die Verdrängung der Körperfarbe liegt nicht im Schlick selbst. Verdächtig sind die zwei Leser des Himmels-Terms (der Spiegel-Pass `sp.rgb` und die Himmels-Sicht in Richtung des gespiegelten Strahls) und der Grund, den T ≈ 1 am Ufer zeigt. Das Bild am Ort nehme ich jetzt selbst (Werkbank, WebGL2-Rückfall unter swiftshader; WebGPU unter swiftshader stürzt hier im GPU-Prozess ab).
- Nebenbefund der Wasser-Wand, offen mit Grund: K10 LEER (8 Proben) ist kein Rennen des main, sondern die Lage der Probe. Der See der Mess-Wiese (1816 | −6168, Spiegel 0,93 m) liegt so tief, dass das Höhlen-Gesetz des Kerns (die Decke 24 m unter dem Boden unter Wasser, der Höhlen-Boden 28 m unter der Basis) dort keine Höhle zulässt; 555 Spalten mit Höhlen liegen trocken daneben. Die Probe braucht einen See, unter dem das Gesetz Höhlen trägt.
- Das Bild am Ort `ufer` (Werkbank, WebGL2 unter swiftshader, Sommer, Uhr 0,52 — Pose ungesehen auf WebGPU). Die Puffer des Wasser-Satzes sind gelesen und unschuldig. Der Satz-Index (Speicher-Attribut, unter WebGL zwei GL-Puffer) zeichnet aus dem aktiven Puffer, und der gleicht der CPU: 4 308 Indizes, 0 Abweichungen. Die Lage der Vertices auf der GPU gleicht der CPU: 0 von 4 308 abweichend, Spiegel 21,4–22,6 m. Den Befund „die Fragment-Stufe liest die Welt-Höhe unter 15 m“ ziehe ich zurück: er war ein Fehler meiner Sonde, nicht des Spiels. Die Debug-Wahl lief als Kette von `cond`-Zweigen, und TSL legt gemeinsame Zwischenwerte nur im ERSTEN Zweig an, der sie braucht (im erzeugten GLSL: `nodeVar16 = positionLocal + …` nur unter `if (modus == 30)`). Die anderen Zweige lasen diese Werte uninitialisiert. Die Sonde wählt jetzt zweigfrei (Summe mit Gewicht max(0, 1 − |modus − k|)).
- BERICHTIGUNG: das weiße Wasser unter WebGL2 war ein Rest meiner Sitzung (Stoff und Uniforms nach den Sonden-Läufen), nicht der Stoff. Die frische Werkbank am Ort `ufer` (WebGL2, Sommer, Uhr 0,52) zeigt den Fluss nah als 83 · 76 · 70 (Luma ≈ 77) über dem Grund, der ohne Wasser 108 · 93 · 75 zeigt — dunkler als der Grund, nicht weiß. Der Spiegel-Pass (`_spiegelPass` in `stamm/bild-sicht.js`) läuft nur unter WebGPU; dort (das Gerät des Briefs) ist die Pose ungesehen: WebGPU unter swiftshader stürzt hier im GPU-Prozess ab. Der Täter liegt also im WebGPU-Weg oder gar nicht in diesem Container — das echte Bild holt die gpu-probe.
- wasser-halter 1 fährt im Bündel heil-15 (140ea7f0), der main bleibt 639c9ddc; der Vorprüf-Kopf baut auf 639c9ddc und trägt die Zeile „Wachstum --grund“.
- Kopf 6: 10eafecacec23945a2ce9f8372c60344594562c3 auf Zweig fisch-folgt-plankton-wasser-bild-1, EIN Commit auf main 639c9ddc, Ruf `[gpu-probe: gate:wasser-leben:bild, bild:ufer@0.52] [ci voll]`. Die Linse B16 „WASSER HELLER ALS HIMMEL“ in `scripts/diag-wasser-leben.cjs` (gate:wasser-leben:bild, Messung in `scripts/lib/wasser-linse.cjs`): am Ort `ufer`, Sommer 12:30, Auge 1,7 m, drei Schüsse der EINEN Aufnahme (alles · ohne die Wasser-Flächen · zusätzlich ohne die Kuppel), Wasser = A ≠ B, Himmel = B ≠ D in den Spalten des Wassers; Urteil Luma 709 Wasser < Himmel, LEER unter 500 Pixeln je Maske. Werkbank WebGL2 am main: Wasser Luma 77,9 · Sättigung 0,161 (52 188 Pixel) gegen Himmel 125,9 · 0,089 (4 392 Pixel) → GRÜN unter WebGL; WebGPU Pose ungesehen (swiftshader stürzt im GPU-Prozess ab, das Tor lokal darum ohne Urteil). Lokal: format:check 0 · lint 0 · check:statik 0 · fachwerk- und daten-contract GRÜN · merge-tree gegen heil-15 140ea7f0 sauber, Wand-Selbsttest am Mischbaum GRÜN. Wachstum --grund: Prüf +2048 / Spiel +0 Atome · erlaubt 24000. Der Schnitt am Wasser folgt der WebGPU-Zahl der Probe.
- Probe Kopf 6 (omen-gtx1060, GRÜN): im Tor (Seite mit Holz kienspan, Sommer 12:30) B16 Wasser Luma 81 · Sättigung 0,2 gegen Himmel 104,9 · 0,312. Das Bild des Spiels `bild:ufer@0.52` (Holz des Geräts, die Bühne des Orts: Frühling) zeigt die Fläche weiß: die Abnahme nennt den Wasser-Satz mit Luma 212, am Bild Wasser nah Luma 224, Himmel oben Luma 82; das Schilf spiegelt dunkel. Am Gesetz (Null-Renderer, 10 m vor dem Auge): im Frühling beginnt das Eis bei −0,38 m und trägt ab 1,03 m, `_eisAt` gibt am Spiegel 21,96 m tragendes Eis; im Sommer beginnt es bei 88,86 m. Das Eis zeichnet `_wasserBlick` in `stamm/wasser-hydro.js` deckend mit dem Schnee der Boden-Palette — das Weiß am Ufer im Frühling ist das Eis des Gesetzes.
- Kopf 7: fa543eefe433e0aad585ba7b7521536ebd12524a auf Zweig fisch-folgt-plankton-wasser-bild-2, EIN Commit auf main 639c9ddc, Ruf `[gpu-probe: gate:wasser-leben:bild] [ci voll]`. B16 misst drei Lagen (kienspan Sommer · Holz des Geräts Sommer · Holz des Geräts Frühling) mit dem Eis des Gesetzes im Befund; eine Lage über tragendem Eis urteilt B16 nicht und steht beim Namen in der Zeile. Lokal check:statik 0 (die Wachstums-Wand nach dem Vertiefen von main und integ-probe), format:check 0, lint 0, fachwerk- und daten-contract GRÜN, merge-tree gegen heil-15 sauber. Wachstum --grund: Prüf +2614 / Spiel +0 Atome · erlaubt 24000. Offen: die Zahl am Holz des Geräts im Sommer entscheidet, ob am offenen Wasser ein Täter steht; das Eis im Frühling am Ufer ist eine Frage an die Trägheit des Wasserkörpers (`_eisLinien`: Beginn Frühling −0,38 m, Winter −1,1 m), nicht an den Wasser-Stoff.
- Probe Kopf 7 (omen-gtx1060, GRÜN, Lauf 46390570665): B16 am Ufer 12:30 — Holz kienspan Sommer Wasser Luma 81 · Sättigung 0,2 gegen Himmel 104,9 · 0,312; Holz des Geräts (voll) Sommer Wasser 100,3 · 0,239 gegen Himmel 119,4 · 0,292; Holz des Geräts Frühling über tragendem Eis (trägt ab 1,03 m) Luma 199,7 gegen Himmel 119,4. Im Sommer ist am offenen Wasser kein Täter; Kopf 7 fährt im Bündel heil-16 (68788267), nicht neu geschoben.
- Befund am Eis (leben.wasser.bild#1, im Gesetz gelesen, Kern `gelaende-core.js`): am Ufer (Spiegel 21,96 m, 25 m über dem Meer) hält das Gesetz des Schnees im Frühling (Phase 0,125) keinen Schnee — der Pegel `schneePegel` ist 0, die Linie `schneeLinie` steht 33,6 m über dem Meer (Welt-Höhe 31 m), der Boden ist grün. Das Eis zeichnet `_wasserBlick` in `stamm/wasser-hydro.js` aber immer mit `BODEN_FARBE.schnee` (Albedo 0,86): das weiße Wasser ist Eis, das Schnee trägt, den das Gesetz dort nicht hält. Das Eis selbst ist Gesetz (am Kern nachgerechnet: im Frühling 0,53 m Eis auf 0,6 m Säule, die Luft seit 23 Tagen über 0 °C — im Band nordischer Seen Mitte April).
- Schnitt dazu als Kandidat (lokal auf e6ac79b7, er erweitert B16 aus Kopf 7 und wird darum erst nach der Landung von heil-16 EIN Commit auf dem neuen main): die Boden-Palette bekommt das blanke Eis (Albedo 0,255 im Band des gemessenen Seeeises, Bolsenga 1969: klares Eis 0,10, Schnee-Eis 0,46); das Eis trägt Schnee nur im Band der Schneegrenze am Versatz der Welt (`_schneeGilt`, dieselbe Grenze wie der Boden); B16 schießt über Eis ein zweites Bild mit Schnee auf jedem Eis und nennt „B16 EIS TRÄGT DEN NEUSCHNEE“, wenn das Gesetz keinen Schnee hält und das Eis nicht unter 0,9 seines Neuschnees steht (Selbsttest: die 199,7 von fa543eef fällt beim Namen). Gemessen im WebGL-Werkbank (swiftshader, Holz kienspan) am Ufer Frühling 12:30: das Eis mit Neuschnee (vorher) Luma 141 → nach dem Gesetz (nachher) 86,5, der Himmel 125,8. Lokal grün: format:check, lint 0 Fehler, check:statik, fachwerk- und daten-contract, Selbsttest. Pose WebGPU ungesehen.
- Größenklassen (leben.wasser.netz#4, Steigung −0,939): Kopf 4 (78bcd043, enthält Kopf 3) ist im main — er fuhr im Bündel heil-8 (Abgabe 6a023349). Die Zusammenführung von 78bcd043 auf e6ac79b7 ergibt main Byte für Byte (der einzige Konflikt, die Zeile `chat.befehl.reise.ziel` in `stamm/daten.js`, trägt im main schon die neuere Fassung; der Satz des Spektrums steht im main). Kein Kopf nötig; die Station netz#4 steht in der Stations-Datei der Leiter leben im Zweig punkte-maschine.
- Kandidat Eis-Schnee (für heil-18, grün-reif): 66cb46155876693e78e0405796a018cb58c6f980 auf Zweig fisch-folgt-plankton-eis-schnee-1, EIN Commit auf heil-17 8c3f9673, `[skip ci]`, Probe-Ruf `[gpu-probe: gate:wasser-leben:bild, bild:ufer@0.52]`. Lokal grün auf 8c3f9673: format:check, lint 0 Fehler, check:statik, fachwerk- und daten-contract, Selbsttest, gate:betriebsgesetz (Wachstum --grund: Prüf +697 / Spiel +344 Atome · erlaubt 24344). Gemessen WebGL: Eis Luma 141 → 86,5 gegen Himmel 125,8. Pose WebGPU ungesehen.
- Beobachtung am Kern (nicht meine Sprosse, zur Zuordnung): `eisDicke` schmilzt von der ungekappten Dicke des Winters — eine Säule von 0,1 m hält ihre 0,1 m Eis am Ufer bis Phase 0,15 und ist erst bei 0,1875 frei (die Wolke der Säule kann nur 0,1 m frieren; von 0,1 m geschmolzen wäre sie um Phase 0,09 frei).
- MESS-WELLE, Familie mensch.sport (7 Fronten) — Stations-Kandidat bcb43728d390874d62f6a110470061f9667d399c auf Zweig pm-station-fisch-1, EIN Commit auf punkte-maschine b3016212, `[skip ci]`; Wand der punkte-maschine (Ruf `liste`) „Fehler 2“ wie an der Basis (26 s), k2-mensch-Selbsttest GRÜN (54 Stationen, 557 Mutanten, 0 falsch). Je Front:
  - geistspiel#2 — Leser geschnitten: die Spielstärke je Spieler aus den Partien des Kerns (`spielTischPartie`, je Tisch die Übung brett der zwei Gäste) nach Bradley & Terry, Elo-Mittel 1 400, ρ Elo ↔ Übung; am Gesetz von main 92425427 (40 Gäste, 100 Partien) Elo 923–1 702 · ρ 0,76; Übung gekappt ρ −0,02. Urteil: ROT am Umfang 4 von 10 Tischen, Täter `SPIEL_GESETZ.arten.brett.tische` (koerper-core.js). Lauf in der Stadt ungesehen.
  - regeln#2 — Befund „nicht gebaut“: `SPIEL_GESETZ.arten` (koerper-core.js `spielProgramm`) trägt lauf · ringen · hieb · brett, kein Ballspiel, kein Schiedsrichter.
  - mannschaft#2 — Befund „nicht gebaut“: dieselben Arten, jeder für sich — kein 5 gegen 5, kein Ball, kein Pass (koerper-core.js `spielProgramm`).
  - arena#2 — Befund „nicht gebaut“: der Zuschauer hält die Haltung joy (koerper-core.js `TAGES_GESETZ`) und die Stufe sprech (klang-core.js `MENGE`) den Akt lang; kein Tor in `spielGeschehen`.
  - koennen#3 — Befund „Umfang nicht erzeugbar“: 10⁴ im Wettkampf trägt die volle Stadt nicht; der Wettkampf ist der Lauf des Abends (koerper-core.js `spielProgramm`), kein Bestwert über die Teilnehmer.
  - medium#1 — Befund „nicht gebaut“: kein Ski, keine Kante (koerper-core.js `VERB_TAFEL`, `leibVerben`).
  - kunst#1 — Befund statt Leser: trennt der Leib Meister und Anfänger in weniger als 3 Künsten, ist das das Spiel (koerper-core.js `leibKunst` · `leibStandTun` · `leibTunWert` · `leibSatzProfil`), die Station urteilt „nicht“ mit der Messung.
- Eis-Schnee: heil-17 landet nicht (Post 13:39); der Kandidat 66cb4615 sitzt auf heil-17 — eine Fassung auf Kopf 7 folgt, damit das Bündel keine fremden Schritte erbt.
- Das Warten am Bild S2 (Post 13:39) — die Wurzel beim Namen: das Warten ist die ANKUNFT, nicht das Bild. Die sechs Augen der Probe leben.wasser (LR S2–S4, BI S2/S6/S7) blicken auf den Bach −269/−1127, 82–96 m von der Wiese, an der die Sitzung steht; der Werkbank-Dienst `/bild` (`scripts/werkbank.cjs`, `fern` → `umstellen`: Ring bei REGLER VOLL, dann die stehende Welt) trägt den Spieler hin, sobald die Kamera mehr als einen Chunk (43,2 m) neben ihm steht, und der Rumpf der Probe trug ihn vor jeder Leiter und am Ende zurück — vier Ankünfte, die erste im Ruf eines Auges ohne Frist. GTX 1060 (13:18): der Ruf stand 55,3 s, 51,8 s still; lebensraeume riss am Deckel 54 s und endete 63,4 s; die Probe riss am Deckel 116 s vor bild.
- Schnitt als Stations-Kandidat cec2ea266706ef6e5ae27d94a2657497681a2630 auf Zweig pm-station-fisch-2, EIN Commit auf punkte-maschine 8442753a (≥ 80a30215), `[skip ci]`: der Rumpf der Probe (`probeRumpf`, eine Quelle aller Perspektiven) stellt den Spieler mit dem `stand` einer Perspektive EINMAL vor der ersten Leiter an den Ort ihrer Augen (wasser: das trockene Ufer neben der Quelle des Bachs aus `__wasserOrte`, `scripts/lib/wasser-linse.cjs`), mit eigenem Deckel 30 s (GTX 46 s), der den Ruf abbricht; jedes Auge ohne Frist nimmt den Deckel seiner Leiter und bricht ab; kommt der Stand nicht an, reist kein Auge (der Grund steht im Ergebnis). Von dort stehen die Augen 1,4 / 18,9 / 25,7 m fern.
- Zeit je Schritt vorher ↔ nachher (Null-Renderer, Baum 92425427, dieselbe Probe): Stand — ↔ 82 m in 2,3 s · netz 9,4 ↔ 9,7 s · rhythmen 10,9 ↔ 11,3 s · lebensraeume 45,9 ↔ 46,3 s · bild 49,1 ↔ 49,1 s · Ankünfte 4 → 1 · Rückweg 83 m → keiner · Sprossen-Werte gleich. Deckel der Probe 75 → 105 s (GTX 116 → 162 s), jede Leiter ≤ 60 s unverändert. Selbsttest (i) DER STAND DER AUGEN GRÜN, zwei Mutanten ROT; der übrige Selbsttest ROT nur, wo die Basis ROT ist; Wand der punkte-maschine (Ruf `liste`) „Fehler 2“ wie die Basis. Urteil am Null-Renderer unverändert ROT („kein Fluss um die Mess-Wiese“). Offen: die Ankunft am Ufer an der GPU ist ungesehen — die Station fährt dort der Hand-Lauf.
- main steht seit eben auf c14ec95b (w28-mp-folge-2, Versions-Stufe) statt 92425427 — gemeldet, nicht angefasst.
- MESS-WELLE, Familie mensch.wirtschaft (2 Fronten) — Stations-Kandidat 89e2b7785c7f385ee0895b48b54aaa8f747436a4 auf Zweig pm-station-fisch-3, EIN Commit auf punkte-maschine 2c2eb552, `[skip ci]`; k2-mensch-Selbsttest GRÜN (544 Stationen, 5 421 Mutanten, 0 falsch), Wand der punkte-maschine (Ruf `liste`) „Fehler 2“ wie die Basis (24 s). Je Front:
  - stoffstrom#1 — Leser geschnitten: die Station schrieb „keine Kette Erz → Barren → Werkzeug“ wörtlich, ohne zu fragen; der Wirt trägt die Kette (`_stoffstromZensus`, stamm/siedlung-bewohner.js:1781). S1 misst am Messort dorf mit demselben Seiten-Leser wie energie#1 sieben Tage: Halde kleiner, Barren am Ofen, Werkzeug in den Händen, je Maß ein Täter. Lauf ungesehen (der Null-Harness baut an den Messorten kein Dorf).
  - markt#2 — Befund „nicht gebaut“ mit Messung: das alte Wort „weder Preis noch Bestand“ war stale (der Stand trägt seit S1 einen Bestand). Das Gesetz der Herstellung trägt 3 Waren (eisen, fleisch, kraut — koerper-core.js `BESTAND_GESETZ.herstellung`), kein Preis in Kern und Halter (Null-Renderer am Baum 92425427); der Kern nennt die Sprosse selbst als seine nächste Zeile (koerper-core.js:7270).
- MESS-WELLE, Familie mensch.netz (2 Fronten) — Stations-Kandidat d862f3fd786b44b6f9087f64a889e32548b14dd7 auf Zweig pm-station-fisch-4, EIN Commit auf punkte-maschine 2c2eb552, `[skip ci]`; k2-mensch-Selbsttest GRÜN (544 · 5 421 · 0 falsch), Wand „Fehler 2“ wie die Basis. massenverkehr#1 und stoffwechsel#1 — Befund „nicht gebaut“: kein Gesetz trägt Linie, Halt, Bahn oder Leitung (0 Treffer in stamm/ und den Kernen); beide Leitern trugen je eine Liste „leser“ — alle neun Sprossen fallen auf „nicht“ mit Datei und Zeile, die Wachen bleiben (steht ein Bau des Massenverkehrs oder eine Leitung, wirft die Station).
- MESS-WELLE, Familie mensch.kultur (2 Fronten) — Stations-Kandidat 8d7ac593db1c78a49822c53ec213c7dbc808a3d7 auf Zweig pm-station-fisch-5, EIN Commit auf punkte-maschine 12432e5b, `[skip ci]`; k2-mensch-Selbsttest GRÜN (544 · 5 423 · 0 falsch), Wand „Fehler 2“ wie die Basis (29 s). Je Front:
  - wissen#1 — Leser geschnitten an der Wurzel: der Zensus der Station fragte `Number.isFinite(plan.technik)`, das Gesetz trägt `technik: {stand, fehlt, vorkommen, epoche}` (fachwerk-core.js:6691) — „kein Technikstand je Ort“ stand an jedem Ort, der einen trug. S1 misst jetzt r zwischen Stand und Häusern × (1 + Orte binnen 3 km); Täter beim Namen, wenn r verfehlt: `technikStand(samen, region)` liest die Stoffe am Ort, weder Größe noch Vernetzung. Gegenprobe des Lesers: wachsender Stand r 0,8088, gleicher Stand r 0. Lauf an der Stadt ungesehen.
  - erzaehlkunst#1 — Befund „nicht gebaut“: keine Bühne, kein Stück; der Abend ist der Akt treff im Gasthaus (koerper-core.js:5182). In derselben Welle: erzaehlkunst S2, wissen S3 (kein Text-Träger) und wissen S4 (der Stand ist f(Saat, Region), kein Ereignis ändert ihn).
- MESS-WELLE, Familie mensch.geist (2 Fronten) — Stations-Kandidat 693ae52a90d9b3a1d95783fd9fe25f74c668f81c auf Zweig pm-station-fisch-6, EIN Commit auf punkte-maschine c6762d26, `[skip ci]`; k2-mensch-Selbsttest GRÜN (544 · 5 423 · 0 falsch), Wand „Fehler 2“ wie Basis; am Spiel ungesehen (keine GPU).
  - generationen#3 — Befund „nicht gebaut“: kein Gesetz von Geburt und Tod eines Bewohners. Das Alter ist f(Same, Epoche) (`_bewohnerJahre`, stamm/siedlung-bewohner.js:1250); `ALTER_GESETZ` (koerper-core.js:1725) trägt nur die Pyramide je Epoche. Geboren wird nur im Kreatur-Wurf, „Welt-Trauer“ gilt nur dem Spieler-Tod. Die alten Zitate :848 standen stale.
  - innenleben#2 — Befund „nicht gebaut“: kein Tod, also kein Verlust; `_bewohnerSoll` (stamm/siedlung-bewohner.js:3496) liest Plan, Weichen, Brand und Krankheit, nie eine Trauer.
- MESS-WELLE, Familie mensch.zeit (1 Front) — Stations-Kandidat 413188bbec139c7ca6cef7274f482491ffae64dc auf Zweig pm-station-fisch-7, EIN Commit auf punkte-maschine c6762d26, `[skip ci]`; Selbsttest GRÜN (544 · 5 423 · 0 falsch), Wand „Fehler 2“ wie Basis; am Spiel ungesehen (keine GPU).
  - kausal#3 — Befund „nicht gebaut“: die Akte eines Orts ist `{t, type: "gewalt"}` (stamm/siedlung-bewohner.js:2985), die letzten 16 (`WACHSTUM.aktenMax`, fachwerk-core.js:6353) — kein Glied, kein Vorgänger; `c.wachs` wird überschrieben (stamm/siedlung-ort.js:3359), kein Stand der Vergangenheit. Die Klasse fiel in derselben Welle: kausal S4, kausal S5 und erleben S4 (gleicher Befund), die alten Zitate :2169 standen stale.
- MESS-WELLE, Familie mensch.menge (1 Front) — Stations-Kandidat 75d7c2de6c25e579b3a2706118920c5b20c0a473 auf Zweig pm-station-fisch-8, EIN Commit auf punkte-maschine 22640bf0, `[skip ci]`; Selbsttest GRÜN (544 · 5 425 · 0 falsch), Wand „Fehler 2“ wie Basis; am Spiel ungesehen (keine GPU).
  - seuche#2 — Leser geschnitten: das Gesetz stand (koerper-core.js `SEUCHE_GESETZ`, `seucheAusbruch`; der Wirt `_bewohnerSeuche`, stamm/siedlung-bewohner.js:365), die Station schrieb „kein Erreger“ wörtlich. Jetzt fragt sie den Wirt für den laufenden Ausbruch: n = Fälle (Umfang 100), S-I-R und R0 im Band 2–3, dazu der Konsum (Kranke am Tag der Spitze gegen den Vortag). Kern-Probe in Node an einer synthetischen Stadt (400 Bewohner): 84 Fälle, R0 1,47, S-I-R ja, 5 ms — das Urteil fällt an stadt-voll.
- MESS-WELLE, Familie mensch.macht (1 Front) — Stations-Kandidat 2b9653d8462746cecd94c3a645b7dfbf4c484a0f auf Zweig pm-station-fisch-9, EIN Commit auf punkte-maschine 22640bf0, `[skip ci]`; Selbsttest GRÜN (544 · 5 425 · 0 falsch), Wand „Fehler 2“ wie Basis; am Spiel ungesehen (keine GPU).
  - grenze#2 — Befund „nicht gebaut“: das Reich ist ein Kreis Kern + k·√nH (`siedlungsReich`, fachwerk-core.js:5808, gelesen stamm/siedlung-ort.js:1617), der Stein steht am gewichteten Abstand zweier Orte (`grenzeAmWeg`) — keine Kostenfläche, kein Fluss und kein Kamm verlegt eine Grenze. Das alte Zitat :1609 stand stale.
- Die 18 Fronten der Familien mensch.* aus dem Post 12:47 stehen damit alle als Stations-Kandidaten (pm-station-fisch-1 und 3 bis 9): Leser geschnitten 4 (geistspiel#2, stoffstrom#1, wissen#1, seuche#2), Befund „nicht gebaut“ 14. Gebucht ist davon nichts, bis die Station am Gerät urteilt.
- Kandidat Eis-Schnee, Fassung auf Kopf 7 (für heil-18, grün-reif): 9ffceca054fc495504a0e2daf3d3c7d82135181a auf Zweig fisch-folgt-plankton-eis-schnee-2, EIN Commit auf Kopf 7 fa543eef (main-Basis 639c9ddc), `[skip ci]`, Probe-Ruf `[gpu-probe: gate:wasser-leben:bild] bild:ufer@0.52`. Derselbe Schnitt wie 66cb4615, ohne Konflikt gesetzt — das Bündel erbt keine Schritte von heil-17. Am Kopf: diag-wasser-leben `--selftest` GRÜN, prettier grün; WebGPU-Pose ungesehen. 66cb4615 (auf heil-17) ist damit abgelöst.
- ZWISCHENSTAND · Karte 2 gebucht 173 von 1 718. Welle MESS: die Leser der Familien mensch.* folgen je Familie (Zweig pm-station-fisch-<n>).
