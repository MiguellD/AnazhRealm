# Stand-Blatt rollen-menge-1 — ZWISCHENSTAND

Basis main c14ec95b995856778d3237dc3ad7c2e94dfad066 · Vorprüf-Kopf 1 = 763824ba6a93df61d0e27907c4d5e38e57810d4a (Zweig `rollen-menge-1`, Vorgänger WIP 1fcd75a7a7e92805049990ea7176139c26d4b484) · beanspruchte Sprossen: keine grün am Code (beruf#2 und ausdruck#2 urteilen am Auge, `K.auge`) · Leitern mensch.macht.krieg#2 · mensch.zukunft.leib#1 · mensch.wirtschaft.beruf#2 · mensch.leib.ausdruck#2 (26 offene Sprossen).

## An den Koordinator (1.12., heil-20)

- **Kopf 1 (763824ba) ist an gate:mensch-anatomie ROT** (6 Zeilen haltung.band, „pwalk/spannen“ und „pwalk/ausrufen“, Kind max 28,1° > 25°) — das Tor stand nicht im Probe-Ruf des Briefs. **Heiler:** cce3df22341c5ba6c36dfbc5b51fe0eb6eddc7de, ein Commit als Kind von 763824ba (im Zweig `rollen-menge-1-wip`): gate:mensch-anatomie GRÜN, gate:koerper-kern GRÜN (Selbsttest zweiundachtzig). Er trägt dazu die Standzeit je Bein (zukunft.leib#1) und L9 mit Täter werkSpreizt. buchbar 0 Sprossen — darum WIP, kein Vorprüf-Kopf.
- Kopf 2 im Gesetzbuch-Modus: das Buch des Gefechts (mensch.macht.krieg#2–#9) als Gesetz-Kern, auf dem Heiler.

## Täter-Zahl (vor dem Schnitt, 1.12. 09:00 UTC)

Gemessen: die Akten der Stationen am c14ec95b (GTX 1060, Zweig `punkte-maschine`, vision/richter/) — die Cloud bootet stadt-voll nicht in 15 min (Kreatur-Linse bewohner allein 1 013 s); gezählt am Code, wer die Felder schreibt, die die Leser lesen:

| Leiter | Leser der Station | Zahl c14ec95b | Täter (Datei:Zeile) |
|---|---|---|---|
| krieg#2 | KRIEG im Zweig `punkte-maschine` (meisterkarte-quelle/punkte/stationen/k2-mensch-macht.js): `b.waffe` je Bewohner, Soll ≥ 10 mit Spieler | 6 von 1 357 bewaffnet | stamm/siedlung-bewohner.js:421 `_bewohnerLauf` „waffe“ — nur `LEBENSLAUF.wache.rollen` trägt eine Waffe |
| zukunft.leib#1 | zensusZukunft im Zweig `punkte-maschine` (meisterkarte-quelle/punkte/stationen/k2-mensch-zukunft.js): `b.prothese \|\| b.ersatzglied` | 0 von 1 357 | kein Schreiber; die Station urteilt jede Sprosse fest `K.nicht` (Zweig `punkte-maschine`, meisterkarte-quelle/punkte/stationen/k2-mensch-zukunft.js:358) |
| wirtschaft.beruf#2 | BERUF im Zweig `punkte-maschine` (meisterkarte-quelle/punkte/stationen/k2-mensch-wirtschaft.js): verschiedene `b.gemuet.haltung` am Werk um 10 Uhr, Soll ≥ 10 | 7 | koerper-core.js:5544 `TAGES_GESETZ.haltung.arbeit = "pwalk"` für JEDE Rolle — `tagesHaltung` las den Akt, nie den Beruf |
| leib.ausdruck#2 | ZENSUS im Zweig `punkte-maschine` (meisterkarte-quelle/punkte/stationen/k2-mensch-leib.js): `b.last \|\| b.traegt \|\| b.wunde \|\| b.verletzt \|\| b.narbe`, Soll > 0 von 100 nahen | 0 von 1 357 | kein Schreiber — Last und Wunde waren kein Zustand des Bewohners |

## Geschnitten

- Der Lebenslauf schreibt den Leib: neues Modul `stamm/siedlung-leib.js` (Siedlung/leib, `_bewohnerLeibLauf`, `LEIB_LAUF`) — die Felder `last` (der Korb beim Einkauf, 8 kg), `wunde` (verheilter Bruch: Hof 19,4 %, Werk 5,1 % — Judd & Roberts 1999; ein Drittel am Bein), `ersatzglied` (1 von 190 Erwachsenen — Ziegler-Graham 2008) rechnen beim Lesen wie Name und Krankheit; die Waffe zog mit (Band unverändert `LEBENSLAUF.wache`).
- Der Kern liest den Zustand (koerper `LEIB_SATZ`): die Bänder des Gangs 2 → 5 (gesund · krank · Last · Hinken · Ersatzglied), Tempo und Pose je Band, der ferne Satz backt je Band seinen Gang (`leibSatzVonBand`, stamm/siedlung-menge.js `_bewohnerGangPose`).
- Die Hand am Werk liest den BERUF (`satz.beruf`, nie das Haus, in dem er wohnt): 16 Wörter der Handlung über 22 Berufe (Hammer, Kneten, Sägen, Schreiben, Hacken …), Namen des Satzes 25 → 110, jeder mit seiner Zeile.
- Linse in der Familie `satzUrteil` (scripts/diag-koerper-kern.cjs): L8 der Leib trägt seinen Zustand, L9 die Hand am Werk; Täter „ohneZustand“ → ROT an L8, „werkGleich“ → ROT an L9.

## Gemessen (vorher → nachher)

- Namen am Werk über die Berufe der Handlung (L9, `_bewohnerGemuet` um „arbeit“): 1 → 16 Namen, 16 Profile; an der Station c14ec95b 7 Haltungen.
- GPU-Probe am Vorprüf-Kopf 1 (763824ba, gtx1050-desktop, 1.12. 10:55): GRÜN in 815 s — gate:koerper-kern 349 s · gate:mensch-zuege 54 s · gate:sippen-wirt 145 s · gate:webgl-probe 111 s.
- Lebenslauf über 6 000 Sätze (L8): Wunde Hof 0 → 23,0 % (n 300, Band 19,4 ± 6,9 %), Werk 0 → 5,1 %, Ersatzglied 0 → 0,53 % (Band 0,53 %), Last 0 → 1 200 von 1 200 Einkäufen; 1 286 von 1 286 Leibern mit Zustand gehen in ihrem Band, langsamer und in ihrem Namen.
- Tempo bei 1,30 m/s gesund: krank 1,11 · Last 0,90 · Hinken 1,14 · Ersatzglied 1,20 m/s.

## Offen (mit Adresse)

- ROT am Vorprüf-Kopf 1 (763824ba), gefunden im Wartezimmer: gate:mensch-anatomie (nicht im Probe-Ruf des Briefs) mit 6 Zeilen haltung.band — „pwalk/spannen“ (4 Stufen) und „pwalk/ausrufen“ (Lehrling, Geselle), Kind 20973:10:1 max 25,2–28,1° > 25° (die A-Haltung). Täter: koerper-core.js LEIB_SATZ.werk `ausrufen` (armR 0,9 rad) und `spannen` (armL 1,1 · armR 1,0) — seit die Berufe `markt` und `revier` sie tragen, stehen sie in der Menge. Schnitt auf dem WIP (Zweig `rollen-menge-1-wip`): die Hand am Mund, die Sehne vor dem Rumpf; er fährt mit dem nächsten Vorprüf-Kopf.
- krieg#2 „Flucht statt Tod im Band; menschlich ≥ 60 %“: offen — der Hieb ist ein Zweikampf bis 2 Treffer (koerper-core.js `SPIEL_GESETZ.arten.hieb`), es gibt kein Gefecht mit zehn Kämpfern, keine Moral, keine Flucht des Geschlagenen; bewaffnet bleiben 6 Wachen (stamm/siedlung-leib.js `_bewohnerLeibLauf` „waffe“). krieg#3–#9 urteilen fest `K.nicht` (Zweig `punkte-maschine`, meisterkarte-quelle/punkte/stationen/k2-mensch-macht.js:893–899).
- zukunft.leib#1 „Gang-Kennzahlen gegen Prothesen-Träger im Band“: der Umfang steht (Ersatzglied 0,53 %), die Maße lesen ROT — Schritt bei 1,12 m/s 0,679 m (0,744 L) gegen 0,594 m (Adamczyk & Kuo 2015, IEEE TNSRE 23:776, n 11 unilateral transtibial) und Standzeit beidseitig 60 % gegen 67,0 ↔ 64,0 %; Täter tetrapoda-core.js `gangSchritt` (EIN Tastgrad für beide Seiten) · stamm/koerper-leib.js `_gaitGesetz` (der Satz erreicht den Schritt nicht). Die Station urteilt #1–#7 fest `K.nicht` (Zweig `punkte-maschine`, meisterkarte-quelle/punkte/stationen/k2-mensch-zukunft.js:350–358) — kein Kandidat gestellt, weil er ROT läse.
- beruf#3–#7 und ausdruck#3–#6 urteilen fest `K.nicht` (Zweig `punkte-maschine`, meisterkarte-quelle/punkte/stationen/k2-mensch-wirtschaft.js und meisterkarte-quelle/punkte/stationen/k2-mensch-leib.js).
- Die Wunde am Arm (zwei Drittel der Wunden) trägt keine Pose (ANGENOMMEN: der verheilte Bruch des Arms ist im Gang unsichtbar).
- Station nicht gefahren: keine GPU und kein stadt-voll in der Cloud — beruf#2 und ausdruck#2 urteilen am Auge (`K.auge`), der Vor-Richter fährt sie.

Karte 2 gebucht 174 von 1 718 · Status ZWISCHENSTAND.
