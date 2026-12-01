# Stand-Blatt markt-buch-1 — Markt und Waren als Gesetzbuch (`markt-core.js`)

Status: ZWISCHENSTAND · Karte 2 gebucht 176 von 1 718 · Basis main abb95ad5953307d60c442740d59257d74d3b62dc

## 1.12. — Täter-Zahl (gemessen in node an main abb95ad5, vor dem ersten Schnitt)

- `koerper-core.js:7281` `BESTAND_GESETZ.herstellung` trägt **3 Waren** (kraut, eisen, fleisch) — Soll 10 an einem Markt.
- Preis-Schlüssel im Kern `__koerperCore`: **0**; ein Stand-Halter (`koerper-core.js:7369` `bestandHalter("stand", …)`) trägt die
  Felder art · ware · h · n · cap · rate · fenster · her · ver — **kein Preis**, **eine Ware** je Stand.
- `stamm/siedlung-bewohner.js:1622` `_bestandAnlegen`: je Händler EIN Stand mit EINER Ware „der Reihe nach“ aus den Waren der Berufe —
  der Stand verteilt drei Waren über die Stände, kein Stand trägt mehr als eine.
- `stamm/bau-vorlagen.js:1197` `marktstand_dorf`: nur Gestalt (Tisch, Pfosten, Plane) — kein Bestand, kein Preis am Bauplan.
- Stände der Standard-Welt mit Preis: **0** (Station Radeon @ff161c95: 10 Stände, 3 Waren; GTX @e80f9c5d: 19 Stände) —
  Akten im Zweig `punkte-maschine` unter `vision/richter/mensch.wirtschaft.markt.2.*`.
- Zwischen ff161c95 und abb95ad5 fasste kein Commit `koerper-core.js` oder `stamm/bau-vorlagen.js` an (`git log` leer) — die Täter-Zeilen stehen.

## Plan (Chokepoint + was stirbt)

Chokepoint: `BESTAND_GESETZ.herstellung` + `_bestandAnlegen` — das Buch `markt-core.js` trägt Waren, Rezepte, Herstellung je Tag,
Bestand je Stand und Preis aus Knappheit; der Stand liest Bestand und Preis aus dem Buch. Stirbt: die Tafel `herstellung` mit drei
Waren als eigene Quelle in `koerper-core.js` und die „eine Ware der Reihe nach“ je Stand.

## Sprossen (beansprucht)

- `karte2.mensch.wirtschaft.markt#2` — offen, im Bau
- `karte2.mensch.wirtschaft.stoffstrom#2` — offen, danach
