# Bau-Liste Hebel (Stand origin/punkte-maschine + origin/welt, gelesen 4.12.) — nur Lesen
Felder: fronten.json: l=Leiter, front=nächste Sprosse, bisOben=Sprossen offen bis Leiter-Ende, wert=Soll+Zahl+Täter, ursache; worte.json: sprossen[leiter,n].woerter[wort,richtung,soll,einheit], .blind[] (Blind-Teil), kein Feld "Täter-Datei" (aus Text von `wert` gezogen: „Gesetz …“, sonst „Täter: …“, sonst erste Datei).
Zeile = Aufruf `_sprosse("<leiter>", n, …)` in stamm/*.js von origin/welt (46 Literal-Aufrufe + 5 über Variable L/T.leiter, von Hand aufgelöst).

## Tabelle A — ohne Blind-Teil, Gesetz-Zeile fehlt (132 Leitern; Datei = Täter laut Front; bisOben = Sprossen darüber, die an der Leiter hängen)
| # | Datei | Leitern | bisOben | Leitern mit Sprosse · Wort |
|--|--|--|--|--|
| 1 | koerper-core.js | 8 | 47 | leib.gesicht S1: Wort ohne Maß; sport.regeln S2: richtige_pfiffe_pct ≥ 90 %; sport.koerper S2: fuss_gleiten_cm ≤ 2 Erd-cm; sport.koennen S3: Wort ohne Maß; sport.mannschaft S2: passquote_ballbesitzkette_amateur_statistik_abw_pct ≤ 20 %; sport.medium S1: schwung_radius_tempo_kantwinkel_abw_pct ≤ 15 % (+2); wirtschaft.stoffstrom S2: hinein_abw_pct ≤ 10 %; wirtschaft.markt S2: Wort ohne Maß |
| 2 | tetrapoda-core.js | 7 | 42 | tiere.bewegung S2: strouhal_min ≥ 0.2 (+2); tiere.verhalten S2: Wort ohne Maß; tiere.wanderung S3: streifgebiet_verhaeltnis_min ≥ 0.5 (+1); oeko.netz S2: wird_ende_wieder_angetroffen_pct ≥ 80 % (+2); evolution.stammbaum S1: Wort ohne Maß; evolution.zivilisation S2: gruppe_raeuber_rho > 0 (+1); sinne.signale S2: Wort ohne Maß |
| 3 | siedlung-bewohner.js | 6 | 34 | sport.arena S2: lautstaerke_spitze_s ≤ 0.5 s; macht.megastadt S1: Wort ohne Maß; zeit.kausal S3: kette ≥ 5 (+2); spieler.rolle S2: Wort ohne Maß; kopplung.leben S2: Wort ohne Maß; kopplung.ereignis S2: Wort ohne Maß |
| 4 | gelaende-core.js | 5 | 31 | relief.grossform S2: saaten_tragen_kennzahlen_sichtbaren_pct ≥ 80 %; wasser.kreislauf S2: Wort ohne Maß; wetter.klimazonen S2: erd_hoehe_ihrer_breite_abw_pct ≤ 20 %; evolution.fossil S1: Wort ohne Maß; massstab.spanne S2: Wort ohne Maß |
| 5 | welt-licht.js | 3 | 20 | kosmos.sterne S1: Wort ohne Maß; kosmos.ereignisse S1: stunde_dunklen_himmel_min ≥ 5 (+2); bild.himmel S1: himmels_leuchtdichte_gemessenen_klarhimmel_abw_ev ≤ 0.3 EV |
| 6 | voxel-worker.js | 3 | 16 | pflanzen.biome S4: biom_passt_lokalen_klima_pct ≥ 90 % (+1); evolution.fremde-physik S1: saaten_je_g ≥ 50 (+1); kopplung.ereignis-spur S1: findet_asche_erwarteten_alter_pct ≥ 95 % |
| 7 | bild-himmel.js | 3 | 15 | wasser.gezeiten S2: spring_nipp_takt_abw_pct ≤ 2 %; kosmos.sternhimmel S2: Wort ohne Maß; kopplung.bahn-klima S4: bluehzeit_verschiebt_sich_breitengrad_abw_d ≤ 1 d (+1) |
| 8 | werkbank.cjs | 3 | 14 | wasser.stroemung S2: laengs_quer ≥ 1.5 (+1); wasser.netz S5: r ≥ 0.7 (+1); spieler.hand S1: erstes_bild_wirkung_p_ms ≤ 50 ms (+1) |
| 9 | siedlung-verkehr.js | 2 | 14 | netz.massenverkehr S1: Wort ohne Maß; klang.landschaft S2: Wort ohne Maß |
| 10 | wasser-hydro.js | 2 | 13 | wasser.seegang S1: spiegeltreue ≥ 0.6; kopplung.stoerung S3: Wort ohne Maß |
| 11 | kreatur-leben.js | 2 | 12 | evolution.muster S1: Wort ohne Maß; kopplung.evolution-planet S1: Wort ohne Maß |
| 12 | koerper-leib.js | 2 | 11 | evolution.bauplan S1: bewegungs_anteil_pct ≥ 95 %; fahrzeug.maschine S2: arbeiten_quelle_pct ≥ 90 % |
| 13 | g6.js | 2 | 11 | preis.bytes S2: Wort ohne Maß; preis.ausdauer S2: spielgang_weg_m ≥ 1000 Erd-m (+1) |
| 14 | klang.js | 2 | 11 | kopplung.ein-ereignis S2: Wort ohne Maß; kopplung.epoche-ganz S1: Wort ohne Maß |
| 15 | dienst.js | 1 | 9 | schoepfen.satz S1: eingefrorener_korpus ≥ 40 (+4) |
Rest: 23 weitere Dateien mit 23 Leitern (je 1).
Ohne genannte Datei (Front nennt keinen Täter): UMFANG 24 · ROT:Täter 10 · ROT:ohne Täter 9 · R11 6 · UNGEMESSEN:keine Akte 3 · KORPUS 2 · UNGEMESSEN:A:Abbruch 2 · ROT:ohne Täter|geteilt 1 · GRÜN:ein Gerät/Preis FEHLT 1

## Tabelle B — ohne Blind-Teil, Gesetz-Zeile da (sofort buchbar, sobald die Zeile grün feuert)
| Leiter | S | Wort · Soll | Front-Urteil |
|--|--|--|--|
| planet.geologie.inneres | 1 | Wort ohne Maß | LESER |
| planet.geologie.einschlag | 1 | einfache_krater_tiefe_durchmesser_abw_pct ≤ 20 % · profil_reale_krater_pct ≤ 15 % | ROT:Täter |
| planet.wetter.extreme | 4 | index_regen_entfernt_r ≥ 0.3 | UMFANG |
| planet.zeit.klimageschichte | 1 | schneegrenze_abw_pct ≤ 30 % · um_delta_h_strandneigung_abw_pct ≤ 25 % | ROT:Täter |
| leben.tiere.arten | 1 | arten_bild ≥ 5 · klassen_maske_px ≥ 200 px | ROT:Täter |
| leben.wasser.rhythmen | 4 | ueber_zeit_feld_zeitreihen_abw_pct ≤ 50 % | UNGEMESSEN:A:Frist |
| mensch.sport.geistspiel | 2 | elo_min ≥ 800 · elo_max ≤ 2000 · rang_uebung_rho ≥ 0.6 | ROT:Täter |
| mensch.geist.tag | 2 | akte_stunde_atus_profil_pct ≤ 20 % | ROT:Täter |
| mensch.menge.bevoelkerung | 2 | stichproben_personen_abw_m ≤ 2 Erd-m | ROT:Täter |
| mensch.menge.dichte | 3 | v_rho_abw_pct ≤ 15 % · v_rho_weidmann_kurve_min ≥ 0.5 · v_rho_weidmann_kurve_max ≤ 4 | ROT:Täter |
| mensch.menge.rhythmus | 3 | pendeldistanz_zensus_ks ≤ 0.15 · saaten_ks_gehalten_anteil ≥ 0.8 | UMFANG |
| mensch.netz.stoffwechsel | 1 | Leitung getrennt ≥ 1 · abhängige Lichter dunkel s ≤ 1 · Rest brennt Anteil ≥ 1 | LESER |
| mensch.fahrzeug.medium | 3 | wende_min_grad ≥ 80 ° · wende_max_grad ≤ 100 ° · hoehe_wind > 0 · rollperiode_abw_pct ≤ 15 % | UMFANG |
| mensch.fahrzeug.form | 3 | Wort ohne Maß | UMFANG |
| mensch.fahrzeug.gestalt | 1 | erkannt_pct ≥ 90 % | ROT:ohne Täter |
| mensch.nahrung.tier | 2 | jagden_je_tag ≥ 1 · wildbestand_netto_aenderung < 0 | UMFANG |
| mensch.wirtschaft.technik | 2 | plausible_pfadfolgen ≥ 5 · erfindungsjahre_streuen_pct ≥ 10 % | UMFANG |
| mensch.macht.recht | 1 | regelbruch_sicht_antwort ≥ 0.8 | ROT:Täter |
| mensch.kultur.verstaendigung | 1 | antworten_pct ≥ 90 % · gruss_form_trennbar_pct ≥ 80 % | ROT:Täter |
| mensch.kultur.erzaehlkunst | 1 | Wort ohne Maß | LESER |
| mensch.zeit.palimpsest | 2 | ueberdeckung_slot ≥ 0.9 | ROT:Täter |
| erleben.bild.nacht | 2 | quellen_50m_bodenfleck_1ev_anteil ≥ 0.9 · gassen_fotosatz_delta_ev_median ≤ 0.5 EV | ROT:Täter |
| erleben.bild.kamera | 1 | luecke menschen % ≤ 2 · luecke wagen % ≤ 2 · luecke haeuser % ≤ 2 · luecke baeume % ≤ 2 · luecke wasser % ≤ 2 · luecke ware % ≤ 2 · standbilder ≥ 20 · standbilder mit anderem licht ≤ 0 · unscharfe standbilder ≤ 0 | UMFANG |
| same.physik.koerper | 1 | ruhe_s ≤ 2 s · zittern_cm ≤ 1 Erd-cm · spalt_boden_bild_cm ≤ 5 Erd-cm | ROT:Täter |
| same.gedaechtnis.alter | 1 | delta_albedo_30d ≥ 0.02 · nord_wetterseite_delta_e_ab ≥ 2.3 | UNGEMESSEN:A:Frist |
| mensch.kopplung.sport | 1 | anteil_spiel_min_pct ≥ 5 % · anteil_spiel_max_pct ≤ 15 % | ROT:Täter |
| mensch.kopplung.kreislauf | 1 | mahl_feld_pct ≥ 90 % | ROT:Täter |
| erleben.kopplung.wahrnehmung | 3 | saftmal_bestaeubung_pct ≥ 30 % · bienenbestaeubte_blueten_saftmal_bienenspektrum ≥ 0.6 | UMFANG |
| same.kopplung.aufwaerts | 2 | rodung_bevoelkerung_r ≥ 0.6 · bildpaar_10km_delta_e_tat ≥ 5 ΔE · bildpaar_10km_delta_e_sonst_max ≤ 1 ΔE | UNGEMESSEN:A:Frist |
| same.kopplung.kohaerenz | 1 | wasserlaeufe_bergab_senke_meer_pct ≥ 95 % | UNGEMESSEN:A:Frist |

## Tabelle C — mit Blind-Teil im Wort der Front-Sprosse (Zahl je Bereich)
erleben.kopplung 3 · leben.kopplung 1 · planet.kopplung 4 · same.gedaechtnis 1 · erleben.klang 2 · erleben.sinn 5 · erleben.schoepfen 2 · erleben.sinne 2 · erleben.spieler 1 · mensch.zukunft 2 · same.entfaltung 2 · same.physik 2 · mensch.nahrung 5 · leben.evolution 3 · leben.oeko 3 · mensch.bau 3 · mensch.geist 3 · mensch.kultur 3 · mensch.leib 3 · mensch.stadt 3 · mensch.zeit 3 · same.kopplung 3 · leben.tiere 1 · leben.wasser 1 · mensch.sport 1 · leben.pflanzen 4 · planet.kosmos 2 · planet.zeit 1 · planet.wetter 4 · planet.relief 2 · planet.wasser 2 · planet.geologie 3
Davon mit Zeile schon da: 4. Verdacht (2 ohne blind, Text trägt blind/2AFC/Jury/Bildpaar/Panel): same.gedaechtnis.alter S1, same.kopplung.aufwaerts S2

## Nicht gelesen: Front-Sprosse fehlt in worte.json (Stände verschieden): planet.geologie.platten S1; mensch.leib.stoff S1; mensch.stadt.vertikal S2; mensch.netz.gestalt S1; mensch.macht.grenze S2; mensch.kultur.glaube S1; erleben.sinne.feld S1; planet.kopplung.land-meer-luft S1; planet.kopplung.gegenwart S3; mensch.kopplung.antwort S2; mensch.kopplung.kultur S1