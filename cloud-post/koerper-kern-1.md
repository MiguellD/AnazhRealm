# Stand-Blatt koerper-kern-1 — der Tag des Menschen (koerper-core.js tagesPlan · TAGES_GESETZ · tagesBindung)

Basis main c14ec95b995856778d3237dc3ad7c2e94dfad066 · Leitern karte2.mensch.geist.tag#2, karte2.mensch.nahrung.tier#2,
karte2.mensch.kopplung.kreislauf#1, karte2.mensch.kopplung.sport#1 · Status ZWISCHENSTAND

## Täter-Zahl (1.12. 09:15, node, Kopf c14ec95b, 1 000 Samen × 7 Tage × 96 Viertelstunden je Rolle)

- koerper-core.js:6518 `tagesPlan(same, rolle, stunde, orte, nass, krank)` kennt keinen Tag: derselbe Akt wie am ersten Tag in
  1,0000 der Personen-Viertelstunden (wohnhaus, kind, schmiede, gasthaus) — kein Wochenende, kein Ruhetag, kein Fest.
- Belegte ATUS-Hauptkategorien (Lexikon der Station mensch.geist.tag, Seite TAG_TAGE, Zweig `punkte-maschine`): wohnhaus 4 von 17,
  kind 3, schmiede 4, gasthaus 3 (Akte schlaf · morgen · einkauf · arbeit · mittag · besuch · abend; das Kind spiel statt arbeit).
- Stunden je Tag, wohnhaus (Erwachsener): arbeit 8,52 an JEDEM der 7 Tage · schlaf 7,57 · abend 4,33 · morgen 1,65 ·
  mittag 0,75 · besuch 0,74 · einkauf 0,44 — kein Haushalt, keine Pflege, kein Sport, kein Glaube, kein Ehrenamt.
- Spiel-Anteil (sport#1, Soll 5–15 %): Erwachsene 0,0000; Kind 0,2755 (nur 9–16 Uhr im Werk, TAGES_GESETZ.rollen.kind :5490).
- Befund an der Station geist.tag S2: sie gibt GRÜN strukturell nicht her, solange ihr Lexikon nur 6 Akte kennt (alles andere
  „?akt“) und die eingefrorene ATUS-Referenz fehlt (alle 17 belegt → Abweichung null → ROT). Der Spiel-Schnitt muss 17 Kategorien
  tragen; die Station braucht Lexikon + Referenz als Kandidat unter cloud-post/koerper-kern-1-station/.

## Schnitt (WIP 2, 1.12.)

koerper-core.js: TAGES_GESETZ.woche · renteJ · frei (Band ATUS 2023 Table A-1/Table 2, BLS) und `_tagesFrei` — der Tag der Welt
reist in der Stunde (`tagesPlan`: 24 × Tag + Uhr), `tagesKette`/`tagesGaenge` tragen ihn; der Wirt reicht `_weltTag` und
`orte.rente` (stamm/siedlung-bewohner.js ohne neue Zeile, 5 999 von 6 000).

Gemessen (node, gleiche Bedingung wie die Täter-Zahl, 1 000 Samen × 7 Tage × 96 Viertelstunden):
- gleich am Vortag wohnhaus 1,0000 → 0,8471 · schmiede 1,0000 → 0,8255 · kind 1,0000 → 0,9733 · gasthaus 0,9989 (Posten).
- Arbeit je Wochentag wohnhaus [8,52 ×7] → [8,52 ×5, 0, 0]; im Ruhestand (≥ 70 J) 0.
- belegte Kategorien wohnhaus 4 → 8 von 17 (neu 02 Haushalt, 13 Sport, 14 Andacht, 07 im Lexikon).
- Spiel am Abend (17,5–21 Uhr, Station-Raster): wohnhaus 0 → 8,2 % · schmiede 0 → 6,8 % · Ruhestand 10,6 % · Kind 9,3 %;
  Sport je Tag 0,32 h (ATUS 0,31).
- Linsen: gate:mensch-zuege 0,95/0,92 wie an der Basis · gate:koerper-kern GRÜN 18 s.

## Schnitt (WIP 3, 1.12.)

koerper-core.js: TAGES_GESETZ.frei trägt jetzt zehn Zeilen je ATUS-Hauptkategorie (14 Andacht · 13 Sport · 11 Abendbrot · 15
Ehrenamt · 04 Hilfe · 08 Dienste · 16 Post · 03 Pflege · 09 Hausdienste · 02 Haushalt; Anteil · Stunden aus Table A-1/Tafel 2),
TAGES_GESETZ.atus ist das Lexikon Akt → Hauptkategorie (Leser: der Stations-Kandidat geist.tag#2). Die Fenster liegen
hintereinander; die gereihten (`ab` null) am Werktag vom Ende des Abends rückwärts (Pflicht nimmt Muße daheim, nicht den Treff).
Ohne seinen Ort (`orte[wo]`) übt keiner eine Tätigkeit aus.

Gemessen (node, Dorf-Mischung 80 % wohnhaus · 10 % schmiede · 10 % gasthaus, je 600 Samen × 7 Tage × 96 Viertelstunden, jeder
7. im Ruhestand; Referenz ATUS 2023 Table A-1 je Kopf ohne Weg):
- Σ|Δ| über 17 Kategorien main 11,63 → WIP 2 9,61 → WIP 3 8,78 h je Tag · belegt 5 → 8 → 13 von 17.
- je Kategorie jetzt (Dorf ↔ ATUS): 01 9,14↔9,84 · 02 0,70↔1,89 · 03 0,09↔0,42 · 04 0,02↔0,12 · 05 5,99↔3,32 · 07 0,44↔0,31 ·
  11 0,84↔1,11 · 12 6,34↔4,63 · 13 0,29↔0,31 · 14 0,11↔0,11 · 15 0,03↔0,10 · 16 0,01↔0,16 · 09 0,01↔0,01 · leer: 06 · 08 · 10 · 18.
- Linsen: gate:mensch-zuege 0,95/0,92 (wie Basis) · gate:koerper-kern GRÜN.

Befund (Messname geist.tag#2 `05` · `02`): die Erwerbsquote (BLS CPS 2023 60,3 %) als Gesetz drückt 05 auf 4,72 h und hebt 02 —
aber gate:mensch-zuege liest den Zug am Tag 0 mit vollem Werk: 0,95/0,92 → 0,90/0,82, 17 Rollen-Züge unter 0,6. Die Pflichten am
Werktag-Abend ebenso (→ 0,90/0,79). Beides steht OFFEN im Gesetz (Kommentar an `frei`), nicht still gestrichen.

## Stations-Kandidaten (WIP 4, 1.12.) — `cloud-post/koerper-kern-1-station/`, Diff gegen Zweig `punkte-maschine` ef4303a4

- geist.tag#2: der Leser liest die Kette des Wirts über sieben Tage der Welt-Uhr (`_weltUhrNimm`; der Regler bewegt `_weltTag`
  nicht — an der Basis waren sieben Proben-Tage EIN Welt-Tag), Lexikon aus dem Kern (`TAGES_GESETZ.atus`), Referenz ATUS 2023 A-1.
- tier#2: der Fächer vergibt die Rollen mit Tat wie der Wirt (`tagesJagdWahl`): Jäger je Saat 0 → 4, Jäger-Stunden je Tag 0 →
  25,9 (node, echte Kerne); das Wild liest die warme Welt (`_bestandArt` vor ↔ nach 7 Tagen, `S.jagd`).
- Wand `liste` der Punkte-Maschine (Zweig `punkte-maschine`): Fehler 2 (nur gelaende.K2) wie an der Basis. Station nicht gefahren: keine GPU in der Cloud.

## Schnitt (Kopf 1, 1.12.) — die Grundgesamtheit

Die Tafel `frei` ist das Band der Menschen ab 15 J (ATUS zählt keinen Jüngeren): das Kind (Rolle mit Spiel) lebt nach seinem Gesetz
(`rollen.kind`), ohne die freie Zeit der Erwachsenen. Gemessen am Dorf der Linse Züge (100 Samen × 7 Tage × 8 Abend-Stunden wie
die Station sport#1): Spiel am Abend Kind 0,078 → 0,015 · Erwachsene 0,063 · Anteil im Spiel 6,9 % → 4,5–5,3 % (je Kinder-Anteil
38,6 % ↔ 20 %). Linsen: gate:mensch-zuege 0,95/0,92 · gate:koerper-kern GRÜN.

## Abgabe (Vorprüf-Kopf 1, 1.12.)

Kopf `koerper-kern-1` f83ae58816636190a972d3d98ef285d0d8c0f8e8 auf main c14ec95b995856778d3237dc3ad7c2e94dfad066: check:statik rc 0 ·
format:check rc 0 · lint rc 0 · die vier Linsen des Betreffs GRÜN · Wachstum --grund Prüf +0 / Spiel +1905 Atome. Gegen den Kopf
des Bündels heil-19 (13b049ea8a80230b5784e72f2772ad5b148597fd) `git merge-tree --write-tree` Exit 0, kein Konflikt.

## Schnitt (WIP 7, 1.12.) — kreislauf#1: das Mahl bindet die Scheune des Hofs

`tagesBindung` bindet `kost`, die Scheune des Hofs auf dem Weg von der Tür (pendler-anschluss); der Wirt liest sie in
`_scheuneAnlegen` — sein Zwilling (der Hof nach der Luftlinie der Tür, neben dem Gesetz) fällt (stamm/siedlung-bewohner.js
5 999 → 5 996 Zeilen). Gemessen headless am Dorf der Probe (Same 7, nH 8, Mittag des nächsten Tags der Welt-Uhr): gebunden
20 von 20 (vorher 0), Mahl bis Feld 0 % → 0 % — der Hof trägt keinen Acker-Bauern (0 Werke) und 26 von 40 Adressen sind um
12/12:30 nicht beim Mahl. Der Leser mit Gegenlauf steht als Kandidat (`koerper-kern-1-station/mensch-kopplung-kreislauf-1.diff`).
Linsen: gate:mensch-zuege 0,95/0,92 · gate:koerper-kern GRÜN.

## Kopf 2 — das Buch des Tages (Post des Koordinators 1.12. 11:02, Gesetzbuch-Modus)

Gewählt wie vorgeschlagen: das Buch des Tages (mensch.geist.tag#2–#8, Zeitbudget je Epoche, Kultur und Tageslänge) als eigener
Gesetz-Kern mit Prüfbühne und EINEM Anschluss; der vereinfachte Zwilling (die Tafel `frei` im Tag des Körper-Kerns) fällt im
selben Kopf. Danach die Nahrung vom Tier (nahrung.tier#2–#5).

WIP 8 — das Buch steht: `tageslauf-core.js` (`__tageslaufCore`, §9-Gesetzkern, `cores.manifest.json`, studio-vertrag §9 erklärt,
index.html lädt es vor koerper-core). Gegenwart je ATUS-Hauptkategorie und Tag-Art aus ATUS 2025 Table A-2A (Anteil · Stunden je
Ausübendem, 17 Kategorien, der Weg 1,01 · 0,98 h), die Arbeit je Jahr und Region aus Huberman–Minns 2007 Table 1–3 (Deutschland →
mitteleuropa, Schweiz → alpin, Italien → mediterran, 1870–2000) und Voth 2001 Table 5 (England 1760–1830), die Werktage der Woche
aus ILO C001 (6) und C047 (5), der Ruhetag (Woche + Feste aus den freien Tagen), 12 als Rest des Tags. Prüfbühne
`node worlds/tageslauf/probe.cjs --bild <svg>`: GRÜN — 15 Kategorien × 2 Tag-Arten = ATUS je Kopf (± 0,02 h), 5 Jahre der Reihe und
Voth 1800 exakt, 5 Regionen × 10 Jahre je 24 h; das Bild: Arbeit je Kopf über die Woche mitteleuropa 4,96 h (1870) → 2,90 h (2000),
Muße 2,88 → 4,66 h. gate:studio-vertrag GRÜN (tageslauf 0 Verletzungen, 7 Funktionen). Konsum im Spiel: 0 — der Anschluss
(`orte.tag` → koerper `_tagesFrei`, der Zwilling `frei`/`woche` fällt) ist der nächste Schritt.
EIN SATZ AN DEN KOORDINATOR: geist.tag#2 misst die Stadt eines Jahrs zwischen 880 und 1935 gegen ATUS 2023 (USA) — mit dem Buch
trägt jede Stadt die Arbeit ihres Jahrs (mitteleuropa 1870: 4,96 h je Kopf ↔ ATUS 3,32); grün liest die Sprosse nur an einer
Referenz der Epoche (wie S5) oder einer Stadt der Gegenwart.

WIP 9 — der Anschluss und der Abschied: der Wirt reicht jedem Bewohner die Tafel seiner Siedlung (`_bewohnerListe`:
`AnazhRealm.Gesetz("tageslauf:tafel")(plan.jahr, plan.region)` → `orte.tag`, `GESETZ_KERNE.tageslauf`); koerper `_tagesFrei` liest
daraus den Ruhetag (`ruhetag`) und je Tätigkeit Anteil und Stunden (`kat`); ohne Tafel bricht der Tag beim Namen. Abschied: in
`TAGES_GESETZ` fallen `woche.tage`/`woche.ruhe` und jede Zahl `anteil`/`h` der Tafel `frei` (Absenz:
in der Tafel `TAGES_GESETZ.frei` 0 Felder `anteil`/`h` — vorher 10 + 10; sie trägt nur noch Kategorie, Stunde, Akt, Ort). Konsum IM SPIEL
(Dorf der Probe, Same 7, nH 8 → Jahr 1238, mediterran, 15 Menschen ab 15 J, 7 Tage der Welt-Uhr, `_bewohnerKette` je
Viertelstunde, ohne Weg): Tafel am Bewohner — → „1238 mediterran"; die Woche 5 + 2 → 6 + 1 (ILO C001), Werk je Kopf und Tag
7,93 → 8,72 h; 02 Haushalt 0,41 → 1,07 h · 03 Pflege 0,08 → 0,32 · 16 Post 0 → 0,10 · 08 Dienste 0 → 0,06; belegt 11 → 13 von 17;
Σ|Δ| gegen ATUS 2023 10,22 → 9,89 h. Vom Buch fließen 10 der 17 Zeilen (02 03 04 08 09 11 13 14 15 16) und der Ruhetag; nicht
`arbeit.tagH` (die Länge des Werks trägt die Rolle), 05 als Anteil (OFFEN `erwerb`: ATUS 2025 Table 4, 80,5 % der Erwerbstätigen
am Werktag), 06 (kein Akt, OFFEN `bildung`). Linsen: gate:koerper-kern GRÜN (+ Selbsttest), gate:sippen-wirt GRÜN, gate:webgl-probe
GRÜN, gate:studio-vertrag GRÜN, Prüfbühne GRÜN; gate:mensch-zuege ROT 0,95/0,92 → 0,90/0,79.
EIN SATZ AN DEN KOORDINATOR (fester Apparat): gate:mensch-zuege liest den Zug am Abend des Tags 0 ohne Pflicht (Soll 0,95/0,92) —
mit den Pflichten des Werktags aus dem Buch (ATUS 2025 A-2A; Erwerbstätige tragen sie ebenso, Table 8B: Haushalt 1,62–1,71 h je
Tag) nehmen Haushalt und Pflege dem Geselligen Stunden des Treffs, die Linse liest 0,90/0,79 — sie misst den Zug in der Muße.

## Kopf 2: das Wege-Band der Stadt (der Tag trägt 4–10 Wege)

- Geschnitten (koerper-core.js): DER TAG TRÄGT WENIGSTENS wegeMin WEGE (`tagesKette`, TAGES_GESETZ.wegeMin 4, mensch.K3) — bleibt
  die Kette eines Gesunden darunter und isst er am Werk, isst er am Tisch daheim (`orte.mittagTisch`); AM FREIEN TAG ISST KEINER
  AM WERK (`_tagesTag`); DAS FENSTER SPALTET DEN TREFF NICHT (`_tagesFrei`: ein Fenster mit fester Stunde beginnt frühestens mit
  dem Ende des Treffs); WER DEN TREFF VERLIESS, KEHRT NICHT ZURÜCK (`tagesPlan`); DER ABEND ENDET DAHEIM (die gereihten Pflichten
  außer Haus vor denen im Haus).
- Gemessen: diag-kreatur-takt bewohner Stadt Wege 2–11 → 4–10 (Strecke min 150 m), Dorf 4–10 (139 m), GRÜN; die drei Täter:
  der häusliche Händler (Heim → Stand → Heim, 2), der Wächter (der Treff fiel am Schluss des Tags, 3), das Patrizierhaus (Treff ·
  Andacht · Sport · Treff · heim, 11). node 400 Samen × 7 Tage, Tage unter 4 Wegen: Wächter 516 → 0, Händler 230 → 0,
  Nachtfahrer 321 → 0, wohnhaus 71 → 1, schmiede 78 → 0 (Kopf 1: 133 · 30 · 38 · 81 · 87); über 10: wohnhaus 6 → 1 (Kopf 1: 1).
- Der Zug behält seinen Abend (`_tagesFrei` treffBis): der Gesellige die Stunde seiner späteren Ruhe dazu (zuege `ruheNachH`), der
  Häusliche den geteilten Abend des Ausgeglichenen daheim — gate:mensch-zuege ROT 0,90/0,79 (Kopf 1, die Pflichten des Buchs
  nahmen dem Geselligen den Treff, dem Häuslichen die Muße) → GRÜN 0,95/0,91 (main c14ec95b 0,95/0,92); die Linse reicht dem Kern
  ihres Täters das Buch des Tages mit (sein Selbsttest brach am Kopf 1 beim Namen `_tagesFrei`).

- DER GANG FRISST DAS MAHL NICHT (`tagesKette`): daheim isst nur, wessen Gang Werk ↔ Heim im Fenster des Mittags die Zeit am
  Tisch nicht übersteigt (4 · Gang ≤ 1 h) — gemessen an seinen Orten, nie an der Stelle, an der die Runde ihn hält (koerper-kern
  R6 0). Täter beim Namen durch Teilung der WIP-Köpfe an der Fahr-Linse (`diag-fahr-leben --verkehr --stunde 10`): WIP 12 und 14
  stehen, WIP 15 bricht (Wagen 12 und 14 ohne Fahrer am Steuer) — der Fahrer von Wagen 14 saß 5 min am Tisch und ging 1,8 h hin
  und zurück, seine Kette kippte mit dem geladenen Wege-Netz zwischen Tisch und Werk. Nachher VK-V GRÜN (main ff161c95 + Kopf 2).
- DIE ROLLE HÄLT DAS MITTAG (`tagesKette`): der Tisch daheim gilt nur der Brotzeit des Zugs, nie der Rolle mit dem Mittag am
  Werk (Fahrer, Händler, Wache — derselbe Satz wie der Tisch des Heimwerkers in `_tagesWendenOrt`). Täter beim Namen an der
  vollen Fahr-Linse (`gate:fahr-leben`, 10 Uhr, 600 s): der Fahrer von Wagen 13 fuhr um 11:42 heim, parkte, ging an den Tisch,
  der Wagen stand bis nach 12:42, Wagen 6 lief auf 0,04 m an ihn heran — VK ROT (am Steuer 20 von 21, fahrend je Minute 0 m)
  → GRÜN (10 und 23 Uhr; main abb95ad5 ohne Kopf GRÜN). node 400 Samen × 7 Tage: Fahrer · Nachtfahrer · Händler · Wache
  0 von 2 800 Tagen unter 4 Wegen, vor und nach dem Schnitt gleich.
- DER BESUCH KOMMT ZU IHM (`tagesKette`, zuege `empfaengt` wie der Häusliche in `tagesBindung`): wessen Tag auch mit dem Tisch
  unter wegeMin Wegen bliebe, empfängt den Besuch des Abends daheim und geht dann zum Treff. Täter beim Namen an der Linse
  bewohner nach dem Schnitt der Rolle (Kette ausgegeben an der Stadt der Sonde): der Wächter #91693 ging nach 14 h Schicht
  (Runden 6–20 Uhr, Mittag am Posten) 1,45 h zum Besuch und heim, der Treff fiel am Schluss des Tags — Stadt Wege 3–10, ROT →
  Stadt 4–10 (Strecke min 152 m) · Dorf 4–10 (126 m) · Wiederkehr 0 von 1 424 über ±2 m, GRÜN. node 400 Samen × 7 Tage (0,4 h
  je Gang): Wache · Nachtwache · Fahrer · Händler · Wirt 0 von 2 800 Tagen unter 4 Wegen, wohnhaus 1 (gleich vor dem Schnitt).
- Die Wände des Kopfs: der Mischer des Buchs liest den EINEN Generator (samen-core `samenHash` + `mulberry32`, byte-gleich: 0
  Abweichungen in 142 860 Zügen; Ein-Schreiber-Wand tageslauf-core:199), die Erklärung §9 nennt `RUHESTAND` · `ruhestandJ`,
  die Kern-Linse reicht dem Mutanten das geladene Buch statt eines zweiten Quelltexts (Quelltext-Wand).
- Gemessen auf main ff161c95 + Kopf 2 und gleich auf main abb95ad5 + Kopf 2 (Endfassung; check:statik GRÜN, VK-V GRÜN): bewohner Stadt Wege 4–10, Strecke min 152 m · Dorf 4–10, 126 m · Wiederkehr
  0 von 1 424 über ±2 m; werkort angetroffen 20 von 20, am Punkt 80 von 81; seuche 217 von 217 daheim (R0 2,04); VK-V GRÜN;
  gate:mensch-zuege 0,95/0,91; gate:koerper-kern GRÜN (Selbsttest 83 Täter); node 400 Samen × 7 Tage bei 0,15–0,4 h je Gang:
  Wächter · Händler · Fahrer 0 Tage unter 4 Wegen (bei 1 h je Gang isst der Ferne am Werk: Wächter 1 407 von 2 800 Tagen unter 4,
  das Gesetz, kein Rest).
- Die eigenen Linsen auf main abb95ad5 + Kopf 2: gate:kreatur-leben · gate:settlement (N5.7) · gate:fachwerk-contract (cv:6) ·
  gate:sippen-wirt (458 Stufen) GRÜN, gate:welt-boot GRÜN.
- vor-schub (Tafel 1.12. 13:40, 17 Befehle für diesen Diff): 15 grün; zwei rot, beide gleich rot auf main abb95ad5 OHNE Kopf —
  gate:chunk-satz (URTEIL AWAIT nach 316 s, kein Stempel, Selbsttest grün) und gate:gelaende-realismus (⛔ kosten der Spalte
  25–27 noise2D gegen das Budget 52,9; gelaende-core, nicht im Diff).

- Die Richter-Zahl des Buchs IM SPIEL (Dorf Same 7, nH 8, 7 Tage der Welt-Uhr, je Bewohner ab 15 J die Kette des Wirts je
  Viertelstunde → ATUS-Hauptkategorie, gegen ATUS 2023 je Kopf): Σ|Δ| 12,2 → 9,5 h, belegte Hauptkategorien 5 → 13 von 16,
  größte Abweichung 1,86 → 1,58 (05 Arbeit: 9,5 → 8,55 h je Kopf ↔ 3,32) — das Soll der Station geist.tag#2 (≤ 0,2) bleibt offen:
  das Dorf des Jahrs 1238 arbeitet am Werktag 9,2 h, die Erwerbsquote der Gegenwart (60,3 %) trägt es nicht (Messname: die Tafel
  der Epoche, `tageslauf-core` OFFEN.epochenTafel).

## Bild-Dreier (`cloud-post/koerper-kern-1-bild/`)

- Referenz (Bild-Buch 1.12. 19:59, Szene Stadtplatz zur Uhr 0,8, Bögen `bewegung` · `umzug-prozession-menge` · `leib-last-gang`):
  `referenz-basel-cortege-gasse.png`, Feld 17 des Bogens `referenz/bogen/umzug-prozession-menge.jpg` (Zweig `koordination`;
  Sparrow, Cortège 2024 Basler Fasnacht, CC0) — Augenhöhe, die Gasse voller Menschen: die meisten gehen, zu zweit und zu dritt,
  Arme am Leib, jeder in anderer Kleidung. Die frühere Referenz (Prag, Haltestelle) fiel: sie zeigte nicht die Szene des Buchs.
- Vorher/nachher: `bild:stadt-voll@0.8` der echten GPU — vorher am WIP-Kopf b6c45ebc (Baum von main abb95ad5, radeon-890m),
  nachher am WIP-Kopf 747b7495 (main abb95ad5 + Kopf 2 samt dem Mittag der Rolle, gtx1050, ABNAHME GRÜN, bewohner 5,9 % des
  Bilds); davor 5927f2b5 ohne den Schnitt der Rolle (3,1 % der Pixel anders, dieselben Leiber); die Bilder aus
  `probe-post/koerper-kern-1-wip/` (Zweig `koordination`).
- Das Auge des Koordinators am Vorher (Post 1.12. 19:50): Schaufensterpuppen — Arme abgespreizt, niemand geht, keine Gruppe,
  der Stand ein Quader ohne Ware. Mein Auge am Nachher 747b7495: dasselbe Bild — rund 35 Leiber stehen je einzeln 3–6 m
  auseinander, gehend 0 · in Gruppen 0 · am Stand 0 (hinter dem Stand mit Körben vorn links steht keiner). Kopf 2 schneidet die
  Funktion des Tags (wann wer wo), nicht das Bild — KEIN Stempel aus diesem Dreier (Bild-Buch Regel 1); das sichtbare Leben ist
  der Auftrag des nächsten Kopfs. Die Rufe f9072164 · 2d649e77 · 26f66d68 · 0386d5f5 weckten kein Gerät: ihre Message trug die
  Marke des Überspringens.

## Kopf 3 — das sichtbare Leben am Stadtplatz (WIP 10, Post des Koordinators 1.12. 20:28)

- DIE BÜHNE SAH DEN SPRUNG DER UHR NICHT (die Wurzel von „dieselben 8 Menschen an DENSELBEN Stellen", Dorf 0,34 ↔ 0,5, und
  von 0 gehend am Stadtplatz): der `bild:`-Ruf stellt die Uhr (`_uhrSetzen`), die Bewohner sahen den Sprung erst im nächsten
  Takt, `_weltOffen` nannte die Leute ruhig, und die Bühne schoss ohne Takt — das Bild zeigte die Leute zur Stunde des
  Umstellens. Geschnitten: EINE Frage `_bewohnerSprung` (siedlung-bewohner), gelesen vom Takt der Köpfe UND vom Offenen der
  Welt (dirigent-takt `_weltOffen`: jeder Leib einer Siedlung im Ring, deren Uhr gesprungen ist, ist offen, bis er ankam).
  Gemessen (node, stadt-voll, Uhr auf 19,2): der Sprung offen VOR dem ersten Takt: nein → ja; 169 Takte Ankunft.
- WER UNTERWEGS ANKOMMT, KOMMT GEHEND AN (`_bewohnerAnkunft`): der Gang seit seiner Wende über denselben Gang-Schritt wie im
  Takt (`_bewohnerGangSchritt`) — bis hier Phase 0 und Gewicht 0 für jeden Ankommenden: wer ging, stand im Bild. Gemessen:
  von 628 draußen 216 auf einem Weg; ihre Phasen streuen (1,91 · 2,19 · 5,61 · 2,69 · 0,48 · …), vorher alle 0.
- DIE RUNDE AM PLATZ (`kreisStand`, Band `BEWOHNER.kreis`: Moussaïd u. a. 2010 bis 70 % in Gruppen, Kendon 1990 F-Formation,
  Hall 1966 persönliche Distanz): der Platz-Stand öffnet eine Runde von 2–4 oder tritt in eine offene, Blick zur Mitte; die
  Prüfung der Stände und die Linse `standRaum` lesen den Raum der Runde (zwei Kapseln) statt `raumM`.
  (WIP 11) Das Band der Gruppe ist EIN Gesetz im Körper-Buch (`koerper-core` `GRUPPE_GESETZ` · `gruppeGroesse`; Anteile der
  Menschen: allein 0,30 · zu zweit 0,40 · zu dritt 0,20 · zu viert 0,10), gelesen von der Runde am Platz UND vom Ring um das Spiel
  des Abends (`spielProgramm`: bis hier je `standM` gleich gereiht, jetzt Gruppen von 1–4, zwischen zwei Gruppen eine Lücke).
  Die Stelle in der Runde hält `raumM` zu jedem Fremden (`fremdFrei`) — die Linse bewohner war ROT (Stände gestapelt: Stadt 11 ·
  Dorf 1, Durchdringung an der Laterne #601948), jetzt GRÜN; koerper-kern GRÜN mit dem gereihten Ring.
  Gemessen (node, main 1b51aec4, die Kamera des Messorts stadt-voll, Uhr 19,25, Niesel, 8 Spiel-s nach der Ankunft): im Bild
  23 · gehend 8 · Gruppen mit Blick zueinander 3 (je zu zweit; vorher 2), Runden am Platz 8, davon 6 beisammen. Das Bild der GPU
  ist der Richter (Ruf c00cc067).
- DER ZUG FRAGT DIE UHR WIE DIE SIEDLUNG (`_zugTakt`): sein eigener Zwilling der Sprung-Frage (`dU`/`wu` neben `sprungH`) fällt,
  der Zug liest `_bewohnerSprung(Z, stunde)` und trägt seine Uhr wie die Siedlung (`uhrStunde` · `weltUhrSprung`).
- DER WEG DES ZUGS IST DAS PFLASTER (Post 21:10, Bild leser-mensch-1 c80c815944: die Säule quer über die Wiese neben der
  gepflasterten Straße). Gemessen (node, main 1b51aec4, Fest-Tag 6, Uhr 17,3 wie die Szene des Bilds, nach der Ankunft aller):
  jeder Leib steht an seinem Platz (Median 0,32 m) — die Säule IST die Route; sie nahm den kürzesten Weg über das ganze Netz
  von der fernsten Tür, über die Gassen r67 · r72 (Belag Erde, `wegQuerschnitt` „gasse"; im Bild der GPU liegt dort Rasen, die
  Laternen säumen die gepflasterten Straßen daneben). Geschnitten: fachwerk `wegeNetz` trägt je Knoten den gezeichneten Belag
  seines Wegs (derselbe `wegQuerschnitt` wie der Maler der Wege-Karte), der Zug (`_zugAnlegen`) geht nur Kanten mit beiden Knoten
  auf `ZUG.belag` (menge-core, „pflaster"), ohne Naht, vom Knoten am Platz bis zum fernsten Punkt des Pflasters; `startKandidaten`
  fällt. **Zahl: Leiber im Zug auf Erde 749 von 1 213 → 0 von 1 235, auf Pflaster 464 → 1 235.** Die Route ist 255 m statt 490 m
  (die Spitze steht um 17,4 am Platz). OFFEN: das Bild des Zugs von oben UND auf Augenhöhe — der Probe-Ruf kennt nur
  `bild:<ort>@<uhr>` (ein gewöhnlicher Tag, die Kamera der Orts-Tafel) und `gate:`; die Linse des Zug-Bilds (auf dem Zweig
  leser-mensch-1) steht nicht auf main. Landet es, ruft mein Kopf es; Messname `zug-bild nah · tief` und der Belag unter der Säule.
  DIE LINSE (Gebot 10, Familie Kreatur-Takt): die Probe `zug` (scripts/lib/kreatur-mensch.cjs, `node scripts/diag-kreatur-takt.cjs
  --proben zug`, 171 s) stellt die volle Stadt auf den Fest-Tag zur Uhr des Bilds, jeder kommt an, und zählt je Gerufenem den
  gezeichneten Belag unter seinem Fuß (`_wegeBelagAt`) — GRÜN 1 235 von 1 235 auf Pflaster; ihr Täter `zug-erde` (das Netz ohne
  Belag: die Route über jede Kante, auch die Gassen aus Erde) fällt ROT beim Namen — „der Zug geht neben dem Pflaster: 307 von
  1 232 Leibern auf {"erde":307} (der erste: kaufhaus #379989 bei 848.1/441.5 auf erde)" (Selbsttest `--selftest --proben zug` GRÜN).
- Der Händler hinter dem Stand um 19,2 Uhr: das Gesetz (`TAGES_GESETZ.rollen.haendler` werk 7–18,5) schließt den Stand vor der
  Szene; ohne Band mit Zahl (die Feierabend-Glocke im Sommer) rücke ich die Stunde nicht — OFFEN, Messname „am Stand n" im Bild.
- ABGRENZUNG 22:45 gelesen (der Gang gehört dieser Bahn; Arm-Ruhe, Zuwenden, „Ruhende sammeln sich am Anlass" baut
  leib-ruhe-1). Damit kein Zwilling entsteht: das Gesetz der Gruppe liegt seit WIP 11 (75e0d4b8) in DIESEM Zweig —
  `koerper-core` `GRUPPE_GESETZ` · `gruppeGroesse` (außerhalb der Pose-Funktionen des Rigs; Anteile allein 0,30 · zu zweit 0,40 ·
  zu dritt 0,20 · zu viert 0,10), gelesen von der Runde am Platz (`kreisStand`) und vom Ring des Abends (`spielProgramm`). Es landet
  mit meinem Kopf; leib-ruhe-1 baut das Zuwenden am Anlass auf DIESES Gesetz statt daneben. Will der Koordinator die Gruppe bei
  leib-ruhe-1, nehme ich sie benannt aus meinem Kopf (Runde → `raumM` wie vor WIP 10). Mein Kopf kommt erst mit drei sichtbaren
  Merkmalen im Nachher (Regel 22:43): gehend ≥ 8 · ≥ 3 Gruppen · der Zug auf dem Pflaster — das Bild von c00cc067 urteilt.
- MEIN AUGE AM BILD 75e0d4b8 (stadt-voll 0,8, echte GPU, `probe-post/koerper-kern-1-wip/75e0d4b8-stadt-voll-0.8.png`): NICHT
  näher am Gang. ≈ 17 Leiber nah, davon 1–2 in Schrittstellung (beide hinten); die Runde vorn (zwei in Rot) steht Schulter an
  Schulter zum Auge statt einander zu — wer binnen `begegnungM` 3 m am Spieler steht, wendet sich ihm zu (`_bewohnerKopf`);
  die Einzelnen schauen zur Mitte des Platzes, und dort steht die Kamera. Eine Kundin am violetten Stand greift nach der Ware.
  (Die Blick-Fragen gehören seit 22:45 leib-ruhe-1 — hier nur benannt, nicht geschnitten.)
  DIE ZAHL DES GANGS AN DER UHR DES BILDS (node, main 1b51aec4, mengebild-Bühne auf 19,2, je Leib im Bild Weg · Tempo · Abstand
  zum Auge): im Bild 23, auf einem Weg 7 — davon 6 in 28–66 m (klein im Bild, auf den Straßen hinter dem Platz), 1 nah (der Ringer
  auf dem Weg ins Feld); nah (< 20 m) 12: 6 Zuschauer im Ring des Abend-Spiels, 2 am Werk, 2 in Runden, 1 eben angekommen
  (8,5 m gegangen), 1 gehend. Der Platz ist ZIEL, kein DURCHGANG: kein Weg des Abends kreuzt ihn nah am Auge. Messname
  „gehend nah < 20 m" (jetzt 1 von 12). Der Schnitt dafür
  liegt im Weg der Menge (welche Wege den Platz queren) — nach dem Bild von c00cc067, nicht davor.
- MEIN AUGE AM BILD c00cc067 (echte GPU, `probe-post/koerper-kern-1-wip/`; der Dreier `cloud-post/koerper-kern-1-bild/`):
  STADTPLATZ 0,8 — NÄHER: ≈ 9 Leiber nah, 4 in Schrittstellung (vorher 0 von ≈ 35); am grün-weißen Stand die Händlerin HINTER der
  Theke, ein Kunde davor (vorher 0); vier Kleider-Farben, drei Körperbauten, der Stand trägt Ware. OFFEN: 0 Runden mit Blick
  zueinander (die Runde vorn wendet sich dem Spieler zu; das Zuwenden baut leib-ruhe-1), gehend nah < 20 m 1 von 12 (node 19,2).
  DORF 0,34 → 0,5 — NÄHER: von 4 nahen Leuten sind 2 fort (> 5 m), 2 stehen, ein Kind kam an; vorher (421fd930 · a4b46692) standen
  dieselben 4 an denselben Stellen (0 von 4). Zahl der Post 20:11: **0 von 4 → 2 von 4 nah über 5 m versetzt.**
- Ab der Regel 22:43 EIN `bild:` je WIP-Ruf, sonst `[skip ci]` (der Ruf c00cc067 trug drei, 21:36, vor der Regel).
- GESAMMELT, NICHT GESCHOBEN (Post 23:48/23:52): der Kopf steht im WIP 4cbd1b7 auf main cc9b0ed3 (check:statik · format:check · lint
  rc=0, Dreier und ANSPRUCH im Baum) und kommt erst nach „W10 heil“.
- DER NÄCHSTE SCHRITT DER SZENE (gehend nah < 20 m, jetzt 1 von 12): der Abend am Platz als GANG ÜBER DEN PLATZ — derselbe Bau wie
  der Gang über den Markt (`tagesKette`, `orte.einkaufRunde`: Punkte am Platz, je Punkt ein Abschnitt), gelesen für den Treff am
  Platz statt EINES Stands für abendTreffH. OFFEN, weil das Band fehlt: der Anteil der Anwesenden eines Platzes am Abend, die gehen
  statt verweilen (Gehl & Svarre 2013 „How to Study Public Life“, Zählung Gehen ↔ Verweilen je Stunde; Vancouver „Places for People
  Downtown“, Seattle „Public Spaces Public Life“ — beide PDFs verweigern den Abruf aus der Cloud, 403). Ohne Zahl kein Gesetz;
  Messname „gehend nah < 20 m" und der Anteil gehend am Platz um 19,2.

## Offen (mit Adresse; Karte 2 gebucht 181 von 1 718 — keine Sprosse dieser Bahn beansprucht)

- Der nächste Kopf (Aufteilung des Koordinators 1.12. 20:01): DAS SICHTBARE LEBEN am Stadtplatz zur Uhr 0,8 — wer geht, wer zu
  zweit/dritt steht, wer hinter und wer vor dem Stand steht (Tagesplan sichtbar). Messname: von den Leibern im Bild
  `bild:stadt-voll@0.8` gehend n · in Gruppen n · am Stand n (vorher 0 · 0 · 0); dazu im Dorf der Anteil der Bewohner, deren Ort
  sich zwischen Uhr 0,34 und 0,5 um > 5 m ändert (Post 20:11, vorher 0 von 8). Die Ruhe-Haltung (Arme, Standbein, Rig) baut
  leib-ruhe-1 — die Haltungs-/Pose-Funktionen des Rigs in `koerper-core.js` fasst diese Bahn nicht an; Rolle und Beruf hinter
  dem Stand hält rollen-menge-2.

- karte2.mensch.geist.tag#2 ROT (erwartet): größte Abweichung je Hauptkategorie 1,0 (06 Bildung leer), dann 05 Arbeit 5,99 ↔
  3,32 h (0,80), 12 Muße 6,34 ↔ 4,63 h (0,37) gegen Soll ≤ 0,2 — Täter koerper-core.js TAGES_GESETZ: die Erwerbsquote (BLS 60,3 %)
  und die Pflichten am Werktag liegen an gate:mensch-zuege (0,95/0,92 → 0,90/0,82 bzw. 0,90/0,79: die Linse liest den Zug am Tag 0
  mit vollem Werk); der Leser steht als Kandidat (`koerper-kern-1-station/mensch-geist-tag-2.diff`).
- karte2.mensch.kopplung.sport#1 ROT (erwartet): der Zeuge „Wahl folgt dem Alter" — Abstand Kind ↔ Erwachsene 0,048 (Soll > 0,05),
  Anteil 4,5–5,3 % am Rand des Bands 5–15 %. Täter: das Kind hat kein Gesetz des Abends; sein Band (Hofferth & Sandberg 2001,
  PSID-CDS 1997, Kinder 3–12: Schule 29 h 22 min, Spiel 12 h 58 min je Woche) setzt die Schule in die Stunden 9–16, die
  gate:mensch-zuege als „Kinder spielen um 10 Uhr am Platz" richtet — ZUR ENTSCHEIDUNG DES KOORDINATORS.
- karte2.mensch.nahrung.tier#2 ROT an der Station (fest „nicht erzeugbar"): der Leser-Kandidat zählt Jäger je Saat 0 → 4
  (`mensch-nahrung-tier-2.diff`); wildDelta liest erst die warme Welt (Station nicht gefahren: keine GPU).
- karte2.mensch.kopplung.kreislauf#1 ROT: der Weg Mahl → Halter mit Feld-Ware → Bissen am Bewohner ist nicht gebaut (koerper
  `bestandGib` füllt Halter, kein Bewohner nimmt einen Bissen); die Station setzt `gegen: false`.
- geist.tag#3–8, tier#3–7, kreislauf#2–6, sport#2–6: die Stationen urteilen fest „Umfang nicht erzeugbar" (10⁴–10⁹ Bewohner,
  Herde/Haustier/Fischerei/Wanderhirten, Bilanz je Gut/Stoff, Stadion, 64–200 Saaten, 100 Welten) — offen an den Stationen,
  Zweig `punkte-maschine`, die Stationen mensch.geist · mensch.nahrung · das Zusammenspiel unter meisterkarte-quelle/punkte/stationen/.

Status: ZWISCHENSTAND.
