# Bau-Liste 4.12. 20:05 — nächste offene Sprossen nach Klasse (Macher „zeile“ und „saat“, an origin/welt 87bb0f05 gelesen; ZWISCHENSTAND)

Befund: in den freien Dateien fehlte nur bei EINER nächsten Sprosse allein die Gesetz-Zeile (same.gedaechtnis.alter S1, gelandet 1e9dc2b3 + 87bb0f05, liest ROT: `nord_wetterseite_delta_e_ab` ohne Zahl, weil Nord- und Wetterseite an dieser Saat zusammenfallen). Der Engpass der Buchung ist das fehlende FEATURE, nicht die Zeile.

## Klasse (a) — die Welt rechnet die Größe schon, es fehlt nur die Zeile (im Buch des Besitzers)
- mensch.sport.geistspiel S2 (`elo_min`, `elo_max`, `rang_uebung_rho`) → stamm/siedlung-bewohner.js `_spielProgramm` (tag)
- mensch.menge.dichte S3 (`v_rho_abw_pct`, gemessen 0,122) → menge-core.js `tempo`, Leser in siedlung-bewohner.js (tag)
- mensch.macht.recht S1 (`regelbruch_sicht_antwort`) → siedlung-bewohner.js `_bewohnerZeuge` (tag)
- mensch.kopplung.kreislauf S1 (`mahl_feld_pct`, 0 %) → koerper-core.js `tagesBindung`, Leser in siedlung-bewohner.js (tag)
- mensch.kultur.diffusion S1 (`grenzstreifen_pct` 0, `abseits_pct` 0,029) → fachwerk-core.js `REGION_HIST` (OMEN A)
- mensch.zeit.palimpsest S2 (`ueberdeckung_slot` 0,733; Zeile steht seit a86ef003, kein Eintrag in SPROSSE_RICHTER) → fachwerk-core.js (OMEN A / tag)
- leben.tiere.lebenszyklus S2 (`jungtiere_pct`) → tetrapoda-core.js (GTX / OMEN D)
- mensch.fahrzeug.lenker S1 (`kollisionen`, `zeitluecke`, `stillstaende`) → stamm/siedlung-verkehr.js (form)

## Klasse (b) — das Feature fehlt (Leiter · Wort · was fehlt · Datei), größter Hebel zuerst
1. Mehrere Saaten in einer Sitzung (Kern-Lauf im Faden) — trägt same.kopplung.kaskade S3, erleben.sinne.gesehen S4, erleben.spieler.wegfindung S1, leben.evolution.*, planet.relief.grossform S2 → voxel-worker.js, planet-core.js
2. Bild-Größen aus dem Ausgabe-Bild — erleben.bild.auge S1, erleben.bild.flaeche S1 (`albedo_bild_abw`), erleben.bild.himmel S1, erleben.bild.ferne S1, planet.wasser.seegang S1, planet.wasser.stroemung S2, planet.kosmos.himmelsmechanik S1 (`sprung_ev`), leben.oeko.partner S1, same.massstab.nahe S1, erleben.kopplung.bild S1 → Familie Bild-Posten der Folge (scripts/werkbank.cjs `/bild`)
3. planet.wetter.wolken S1 · `versatz_pct` · Zug des Schattens aus der Karte → stamm/bild-himmel.js `_wolkenKarteTakt`
4. planet.wasser.gezeiten S2 · `spring_nipp_takt_abw_pct` · Mondlauf (moonDir = −sunDir) → stamm/bild-himmel.js:1150
5. planet.kopplung.bahn-klima S4 · `bluehzeit_verschiebt_sich_breitengrad_abw_d` → stamm/bild-himmel.js `_saisonPraesenz`, phyto-core.js
6. planet.wetter.klimazonen S2 · `erd_hoehe_ihrer_breite_abw_pct` · Schneegrenze 242 m statt 2 900 m, Baumgrenze 228 m statt 2 100 m → gelaende-core.js `schnee`, phyto-core.js `forestWaldgrenze`
7. planet.kopplung.stadtklima S2 · `kern` · Wärmeinsel → stamm/bild-himmel.js, gelaende-core.js `temperaturAus`
8. planet.kopplung.wetter-welt S4 · `anteil_freien_sturm_pct` · Bewohner lesen das Wetter nicht → stamm/siedlung-bewohner.js
9. mensch.kultur.glaube S2 · `ausrichtung_grad` · Ostung des Kultbaus → fachwerk-core.js
10. erleben.sinne.feld S2 · `fehler_km`, `feld_fehler_x` · Zugvogel-Navigation → stamm/kreatur-*.js
11. planet.kosmos.ereignisse S1 · Meteore → welt-licht.js `kosmosZeit`
12. planet.kosmos.galaxien S1 · Nachbargalaxie → welt-licht.js:1616
13. planet.kosmos.eigengesetz S1 · Fall-, Wurf-, Pendel-Leser → stamm/koerper-bewegung.js
14. leben.oeko.stoffe S3 · `c_vorrat_*` · Biomasse, Boden-Kohlenstoff → phyto-core.js
15. leben.oeko.netz S2 · Arten 4 → 10 → tetrapoda-core.js `LEBENSRAUM_GESETZ`
16. leben.tiere.wanderung S3 · Streifgebiet über 7 Tage → tetrapoda-core.js
17. mensch.sport.regeln S2, .mannschaft S2, .arena S2, .medium S1 · Ballspiel, Mannschaft, Jubel, Ski → koerper-core.js:5135
18. mensch.menge.seuche S3, .kollektiv S4 · Stadt mit 10⁴–10⁵ Bewohnern → fachwerk-core.js
19. mensch.wirtschaft.handel S2, .energie S3, .beruf S2, .stoffstrom S2 → koerper-core.js `BESTAND`, fachwerk-core.js
20. mensch.macht.wehrbau S4, .krieg S2, .stand S1 → fachwerk-core.js, stamm/kampf.js
21. mensch.kultur.schrift S2, .wissen S2 · Grabsteine mit Schrift, Schule → fachwerk-core.js `BAU_NUTZUNG`
22. mensch.zeit.kausal S3 · Kausalkette der Akte → stamm/siedlung-bewohner.js:2169
23. mensch.zukunft.technik S1, .maschinenwesen S1, .leib S1 → vehicle-core.js, koerper-core.js
24. erleben.schoepfen.satz S1 · LLM-Lauf mit Schlüssel → stamm/dienst.js:93; erleben.schoepfen.schutz S2 · Korpus 7 → 100 → spec/abnahme
25. erleben.spieler.gemeinsam S1 (zweiter Spieler, stamm/netz-p2p.js) · .zeit S2 (Zeitlupe, stamm/feld-dsl.js) · .nichtleib S1 (stamm/koerper-seele.js) · .hand S1 (Latenz)
26. erleben.sinne.geruch S2 → stamm/koerper-seele.js:1614
27. erleben.kopplung.klang S1 · Dachstoff am Ohr → stamm/klang.js:408
28. same.physik.fluid S2 (stamm/wasser-zellen.js) · same.physik.verformung S2 (stamm/koerper-fahrt.js)
29. same.kopplung.gewalt S1 (Brand von selbst) · planet.kopplung.ereignis-spur S1 → stamm/feld-brand.js
30. planet.relief.wandel S1 · Wasser gräbt → stamm/gelaende-chunks.js:3021
31. planet.geologie.gebirge S1 · Verformung in Kollisionszonen → planet-core.js
32. same.preis.speicher S1, same.preis.ausdauer S2 · Heap und VRAM über 5 min
Dazu von „saat“ (kein Wort im Baum): planet.kopplung.gegenwart S4 (Rias, Strandterrassen) · planet.kopplung.kaskade S1 (Rutschung sperrt Straße) · leben.evolution.zivilisation S2 (`gruppe_raeuber_rho`) · leben.evolution.fremde-physik S1 · erleben.kopplung.emergenz S1 (Wölfe → Hirsche → Jungwuchs) · same.kopplung.kaskade S3 (Dammbruch) · same.kopplung.terraform S1 · mensch.nahrung.tier S2 (`wildbestand_netto_aenderung`) · nur Blind-Prüfer: planet.relief.formschatz S1, mensch.leib.tracht S1, erleben.sinn.legenden S1.

Rot in der lebenden Welt mit Zahl (4.12. 19:41–20:00): same.kopplung.aufwaerts S2 (`rodung_bevoelkerung_r` −0,52 bis −0,78, Soll ≥ 0,6; Besitzer „wald“) · mensch.nahrung.erdbau S3 Ferne 4,9–6,5 % (≥ 80; „flur 2“) · mensch.nahrung.jenseits S1 50 % am Ort 573,−290 (Jahresmittel −3,9 °C; OMEN B) · mensch.geist.tag S2 42,68 (≤ 20; „tag 3“) · `leute 47` steht (Bewohner ohne Stand; „tag 3“).
