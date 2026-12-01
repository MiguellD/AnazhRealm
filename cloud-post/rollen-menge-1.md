# Stand-Blatt rollen-menge-1 — ZWISCHENSTAND

Basis main c14ec95b995856778d3237dc3ad7c2e94dfad066 · Leitern mensch.macht.krieg#2 · mensch.zukunft.leib#1 · mensch.wirtschaft.beruf#2 · mensch.leib.ausdruck#2 (26 offene Sprossen).

## Täter-Zahl (vor dem Schnitt, 1.12. 09:20 UTC)

Gemessen: die Akten der Stationen am c14ec95b (GTX 1060, Zweig `punkte-maschine` vision/richter/) — die Cloud bootet stadt-voll nicht in 15 min (Kreatur-Linse bewohner allein 1 013 s); gezählt am Code, wer die Felder schreibt, die die Leser lesen:

| Leiter | Leser der Station (Zweig `punkte-maschine`) | Zahl c14ec95b | Täter (Datei:Zeile) |
|---|---|---|---|
| krieg#2 | KRIEG: `b.waffe` je Bewohner, Soll ≥ 10 mit Spieler | 6 von 1 357 bewaffnet | stamm/siedlung-bewohner.js:421 `_bewohnerLauf` „waffe“ — nur `LEBENSLAUF.wache.rollen` (waechter, nachtwaechter) trägt eine Waffe |
| zukunft.leib#1 | zensusZukunft: `b.prothese \|\| b.ersatzglied` | 0 von 1 357 | kein Schreiber (git grep `b.prothese =` / `b.ersatzglied =` über stamm/ und koerper-core.js: 0 Treffer); die Station urteilt jede Sprosse fest `K.nicht` (k2-mensch-zukunft.js:358) |
| wirtschaft.beruf#2 | BERUF: verschiedene `b.gemuet.haltung` am Werk um 10 Uhr, Soll ≥ 10 | 7 | koerper-core.js:5544 `TAGES_GESETZ.haltung.arbeit = "pwalk"` für JEDE Rolle — `tagesHaltung` (koerper-core.js:5730) liest den Akt, nie den Beruf |
| leib.ausdruck#2 | ZENSUS: `b.last \|\| b.traegt \|\| b.wunde \|\| b.verletzt \|\| b.narbe`, Soll > 0 von 100 nahen | 0 von 1 357 | kein Schreiber (git grep: 0 Treffer) — Last und Wunde sind kein Zustand des Bewohners |

Station ↔ Spiel: alle vier Zahlen liegen im SPIEL (die Felder hat kein Schreiber). Dazu der Befund an der Station: über der Front urteilen krieg#3–#9, beruf#3–#7, ausdruck#3–#6 und zukunft.leib#1–#7 fest mit `K.nicht` — sie können durch kein Spiel grün lesen, ohne einen Stations-Kandidaten.

## Der Schnitt (geplant)

Der Lebenslauf (`_bewohnerLauf`, die Getter `BEWOHNER_SATZ`) ist der EINE Ort, an dem ein Bewohner seine Felder als Funktion seines Samens erhält. Dort wird der Leib eine Funktion von (Rolle, Alter, Last, Verletzung): Waffe je Wehr-Pflicht, Handlung je Beruf, Last und Wunde als Zustand mit Gang-Folge, das Ersatzglied als Folge einer alten Wunde. Neue Domäne → eigenes Modul (siedlung-bewohner.js steht bei 5 999 von 6 000).

Karte 2 gebucht 174 von 1 718 · Status ZWISCHENSTAND.
