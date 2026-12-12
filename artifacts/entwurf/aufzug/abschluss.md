# ABSCHLUSS · ANATOMIE·AUFZUG — Benchmark, drei Befunde, drei Heilungen

**Datum:** 2026-07-27 · **Auftrag:** „setzte die benchmark. Zeige was du kannst" → Freigabe „vollende es"
**Original:** `aufzug.html` md5 `049c84cf463a6fe9393e561c5be72598` (1594 Z., eingefroren als `aufzug_original.html`)
**Final:** `aufzug.html` md5 `f456dfb02c681fcd84a3154e5a25703c` (1607 Z. · Diff: 29 raus / 42 rein)

---

## Bilanz

| Instrument | Original | Final |
|---|---|---|
| Prüfstand (Kern-Gesetze) | 62/62 | **76/76** (+T19 sitzT, +T20 Fahrplan) |
| Baugate (DOM+Szene+Sim) | 59/59 | **60/60** (+B17 Tür · B16 von ≤220 ms auf **1–8 ms**) |
| Fuzz 120 Ep (Seed 0xF00D) | 1 Verstoß (Ep3 Orbit) | **0** bei **1 072 485** Invarianten-Prüfungen |
| Domänen-Sweep 60 000 Anlagen | 0 | 0 (1,5 Mio Einzelprüfungen) |
| Tiefensitz-Gittersuche 2 062 368 | **49 702 stille Brüche** | **0** |
| Stabilitätskarte (a×j), 273 Zellen | **68 im Grenzzyklus** | **0** |

Fuzz-Tiefe wuchs von 29 061 auf 182 859 Sim-Schritte — Fahrten *enden* jetzt, also kommt der Fuzzer weiter.

---

## Befund 1 · TIEFENSITZ — Kabine durch die Rückwand, Tafel grün

**Beweiskette:** Gittersuche über 2 062 368 Kandidaten → 49 702 Konfigurationen mit Wanddurchtritt bei 0×fail. Szenen-Beweis (Box3, `szene_werkzeug.mjs`): Patho-Anlage (sb 2,10 · st 1,20 · kabB 0,92 · kabT 1,47 · Q 460) → **425 mm** Durchtritt, Tafel 18 pass / 3 warn / 0 fail. Sichtbar: `render_patho_iso.png`, `render_patho_top.png`.

**Wurzel:** Ohne Durchlader kettete *keine* Lehre kabT an schachtT — die Spalt-Lehre tut das nur beim Durchlader.

**Heilung:** Lehre **`sitzT`** im KERN (nach `spalt`): Rückluft = (zKF − kabT) − Grenze, Grenze = GGW-Vorderkante `zG+ggwT/2` (hinten) bzw. Rückwand `−st/2` (seitlich/durch) — **dieselbe derive-Quelle, die auch baut.** Maß: ÷ 50-mm-Fahrspiel, Band [1,0 · 20,0].

**Messwerte:** Patho **−13,5× → fail**. Presets: Personenlift/Homelift 1,9 · Autoaufzug 2,4 · Panorama/Bettenlift 4,9 · Express 8,9 — alle pass. **Gate:** T19 (7 Prüfungen).

---

## Befund 2 · GRENZZYKLUS EINFAHRT — der Servo, der nie ankommt

**Beweiskette:** Fuzz Ep3 (Express a=1,33 j=0,42): Orbit um die Zieletage, y ±1 m, v ±0,9 m/s, Periode ~10 s, **ewig**. Stabilitätskarte: 68/273 Zellen; alle Presets im stabilen Bereich → 121 Gate-Prüfungen waren blind dafür.

**Falsifizierte Kandidaten (Erkenntnisweg):** (A) arrive-Korridor |v|<0,05+a²/24J · (B) Stillstands-Ruck Jl=12J in nah-Zone — **Karten identisch 68/273.** Der Zyklus lebt *außerhalb* der nah-Zone.

**Wurzeldiagnose:** v-Servo mit J-gedeckelter a-Slew: a-Umkehr dauert A/J (bis **3,17 s**) ≫ Anflugzeit; das arrive-Fenster (|v|<0,08) ist vom Orbit (Durchgangs-v ~0,9) unerreichbar. Die Ruckgrenze war nie der Engpass — die Architektur war es.

**Heilung:** **Fahrplan statt Servo.** `planFahrt` + `planEval` im KERN: Spitze wird auf den Weg *eingepasst* (Trapez-Formel — dieselbe, die `dispatch` schon kannte; Dreieck-Fallback ∛(D²J/4); Mikro-Hub sicher), 7 Segmente ±J, **geschlossene Auswertung — kein Drift, kein Überschwingen, kein Grenzzyklus möglich.** Jede Fahrt ist rest-to-rest (dispatch nur aus idle, Rückholung aus fangHalt mit v=0) — gemessen, nicht angenommen. Alte Servokette (vProf/bEff/nah/vCeil/vSoll/aT/Jl) **ersetzt, nicht überdeckt.**

**Messwerte:** T20: Plan-T ≡ B16-Theorie < 1e-6 (Trapez & Dreieck) · Endzustand exakt (1e-16 m) · Orbit-Zelle landet in **6,62 s**, monoton, vmax 1,15 = eingepasste Dreieck-Spitze · Mikro-Hub 8 mm exakt. B16: |Δ| **1 / 8 / 4 ms**. Karte **0/273**. Kurvenbild: `einfahrt_ab.png` — rot orbitiert 60 s, blau sitzt nach 6,6 s bündig.

---

## Befund 3 · TÜR-LOCH — Überlast im Flug öffnet die Tür

**Beweiskette:** Nach Schnitt 2 fand der Fuzzer (neue Trajektorien → neue Pfade) Ep18: *Tür öffnet während FAHRE.* Repro am **Original** (`repro_tuer.mjs`): Fahrt läuft, Zuladung im Flug auf 120 %, Etagenruf → **door01 = 0,30 bei state=fahre.** Vorbestehend — durch die neue Determinstik erst sichtbar geworden.

**Wurzel:** Überlast-Zweig in `callFloor` öffnete die Tür ohne state-Wache.

**Heilung:** Tür-Service an `lift.state==='idle'` gebunden — Überlastprüfung gehört in den Stand. **Gate:** B17 (wartet ehrlich bis `fahre`, dann Überlast+Ruf, Tür muss zu bleiben). Geheilt: door01 = 0,00.

---

## Instrumenten-Ehrlichkeit — meine drei Messfehler, vom Werkzeug gefangen

1. **T19 v1** griff auf erinnerte statt gelesene evalLehren-Struktur zu (`l.id` statt `x.L.id`) → Crash, sofort korrigiert.
2. **Repro/B17 v1** wartete nicht auf `fahre` — maß den Türöffner im Stand (legitim) und meldete falsch. Korrektur: step-until-fahre.
3. **Fuzzer-I2** kannte die Nachregulierung nicht: y=−0,000 bei idle ist das *Gesetz* (Antrieb taucht um die statische Seildehnung, hält die Schwelle bündig). Schranke jetzt aus derselben Quelle: `dip = (zuladung·nennlast·0,0012)/seilRate + 5 mm` — keine Bauchzahl.

---

## Diff-Inventar (Anker)

**aufzug.html** (5 Schnitte): ① `sitzT`-Lehre nach `spalt` · ② `planFahrt`/`planEval` vor `derive()` · ③ lift-Init `plan:null,tPlan:0` + Nullung in dispatch/arrive/beginFang/Teleport (Z.1467) · ④ Servo-Block in `updateLift` durch Fahrplan ersetzt (Marker-Splice, GEMESSEN-Kommentar im Code) · ⑤ `callFloor`-Überlast-Wache.
**pruefstand_aufzug.mjs:** Exporte +`planFahrt,planEval` · T19 · T20.
**baugate_aufzug.mjs:** Tafel-Zählung 21→22 · API +`door01` · B17.
**fuzz_fahrt.mjs:** I2-Schranke gesetzesbasiert.

## Werkzeugkasten (alle sofort lauffähig, Datei als argv wo sinnvoll)

`pruefstand_aufzug.mjs` · `baugate_aufzug.mjs` · `fuzz_fahrt.mjs [n]` · `domsweep_aufzug.mjs [n]` · `tiefensitz_probe.mjs` · `stabkarte.mjs <datei>` · `szene_werkzeug.mjs` · `raster_aufzug.py` · `kurven_trace.mjs <datei> <csv> [s]` · `repro_tuer.mjs <datei>`

## Grenzen — offen und ehrlich

- Werkstatt-Slider-Fuzzing (Parameteränderung *während* der Fahrt im UI) ungetestet; Plan-Semantik: Snapshot bei Fahrtbeginn, wie beim echten Umrichter.
- GGW↔Kabinen-Kreuzung dynamisch nicht gefahren (sitzT prüft statisch die Geometrie).
- Rasterizer flat-lambert, keine Schatten — für Geometrie-Beweise gebaut, nicht für Schönheit.
- Gegenprobe-Protokollnotiz: In der finalen Batterie liefen Karte/Fuzz aus `_orig/` wegen ESM-Realpath doppelt gegen den geheilten Stand; die Original-Basislinien (68/273 · Ep3-Orbit) stammen aus direkten Läufen gegen `aufzug_original.html` und sind im Transcript dokumentiert.
