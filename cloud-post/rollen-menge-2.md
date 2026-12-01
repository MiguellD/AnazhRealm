# Stand-Blatt rollen-menge-2 — ZWISCHENSTAND

Bahn rollen-menge-2 (Nachfolge der stillen Bahn rollen-menge-1) · Basis main abb95ad5953307d60c442740d59257d74d3b62dc · geerbter Kopf 2 2f40f8cf20afd120865632d118aae3b9966f6670 (Zweig `rollen-menge-1`, unbewegt seit 13:25) · WIP-Linie Zweig `rollen-menge-2-wip`.

## Zeile 1 — wem gehört das Rot von gate:haus-welt W10

Läuft: `node scripts/diag-haus-welt.cjs --phasen=haus,start,fremd` am blanken main abb95ad5 (Phasen, die W10 tragen). Urteil folgt im nächsten Schub.

## Kopf 1 — Hub drei-weg

- `git merge-tree --write-tree origin/main 2f40f8cf`: EIN Konflikt, `index.html` (nur `?v=` der Versions-Stufe + die Zeile `stamm/siedlung-leib.js`). Gelöst: main-Seite + die eine Zeile vor `siedlung-bewohner.js`. Die alten Bilder und das Stand-Blatt von rollen-menge-1 ziehen nicht mit.

## Täter (gelesen, Datei:Zeile; die Zahl läuft)

Die EINE Wurzel der Punkte 1–3 (werkort · bewohner · VK-V): **das Tempo des Gangs ist seit Kopf 2 eine Funktion des Akts der Stunde (die Last des Einkaufs, koerper `LEIB_SATZ.last.tempo` −0,4 m/s, stamm/siedlung-leib.js `_bewohnerLeibLauf` „last“ ← `b.akt`), aber geschrieben wird es nur am gezeichneten Leib.**

- stamm/siedlung-bewohner.js:3685 `_bewohnerZiel` setzt `b.akt = soll.akt` je Stunde für JEDEN Bewohner — rechnet das Tempo nicht neu.
- stamm/siedlung-bewohner.js:3654 `_bewohnerGemuet` → `_bewohnerGang` (das Tempo) läuft nur, wenn ein Leser die Haltung fragt: der Bild-Takt (Zeilen 2505, 2659, 3581) — also nur der Bewohner im Blick.
- stamm/siedlung-bewohner.js:3445/3448 `_bewohnerKette` plant den Tag mit `v = gangTempo ?? tempo` und merkt ihn am Schlüssel `k.v === v`: wer einmal beim Einkauf gezeichnet wurde, trägt ein anderes `v` und damit eine andere Kette als sein Zwilling ohne Zuschauer — das Gedächtnis, das nicht Funktion von (Saat, Uhr) ist (VK-V), und der Plan, den der Gang nicht einlöst (werkort: restPlan 66,4 m ↔ restIst 6 m).
- Am main war dasselbe Muster schlafend: das Tempo las nur `krank` (Gesetz des TAGS), die Kette überquert keine Tagesgrenze in den Linsen.

Schnitt (nach der Zahl): das Tempo des Gangs je Abschnitt ist eine Funktion des Satzes zur Uhr — EIN Schreiber an der Kante des Akts (`_bewohnerZiel`), die Kette liest dasselbe Gesetz je Abschnitt; kein Leser des Bilds schreibt mehr Tempo.

Karte 2 gebucht 177 von 1 718 · Status ZWISCHENSTAND.
