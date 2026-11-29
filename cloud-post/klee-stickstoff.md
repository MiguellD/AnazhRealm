# Stand-Blatt klee-stickstoff — ZWISCHENSTAND

Sprosse: karte2.leben.oeko.stoffe#2 (N und P getrennt je Zelle · Leguminosen und Erle binden N, P aus Gestein · Bildpaar Wiese mit Klee neben Wiese ohne nach 5 Spieljahren).

## Täter-Zahl am main ff45017c (vorher)
- `stamm/vegetation-wiese.js:2353` `_naehrstoffAt` gibt EINEN Skalar zurück (Taten + Leichname), kein N, kein P.
- 0 Treffer „Klee|Trifolium“ in phyto-core.js, tetrapoda-core.js, vegetation-wiese.js, feld-leben.js — keine Leguminose bindet N.
- `baum_erle` steht in phyto-core (Saum, Alnus glutinosa), liest keinen Stickstoff.
- `_nahWieseKachelBueschel` (vegetation-wiese.js:128) liest den Nährstoff nicht: Wuchs-Unterschied der Wiese 0.
- Station leben.oeko.stoffe (Zweig punkte-maschine) Sprosse 2: `jahre: 0` fest verdrahtet, keine Messung.

## Plan des Schnitts
EIN Rechner `_bodenStoffeAt(x,z)` → {N, P}; `_naehrstoffAt` = Liebig-Minimum davon; der Klee als Tat der Welt (gesät, Uhr der Welt), die Erle am Ort aus dem Wald-Gesetz; die Nah-Wiese liest den Wuchs des Nährstoffs. Station-Kandidat unter cloud-post/klee-stickstoff-station/.

## Gemessen (Werkbank, Mess-Wiese −280/−1046, Null-Renderer)
- Station-1-Orte (8): N 1 · P 1,4 · Nährstoff 1 · Erle 0 — Sprosse #1 unberührt (Nährstoff bit-gleich 1).
- Gegenlauf derselben Zelle, 8 Paare: Wuchs-Unterschied +0,0000 bei der Saat → +0,0500 nach 5 Spieljahren; N 1,000 → 2,462, P 1,40 begrenzt dann.
- Geschlossene Wiese: 484 Büschel, Höhe 1,06 → 1,48; offene Zellen dichter (217 → 308).
- diag-daten-contract GRÜN (v7, kein Golden gewandert).
- Linse: gate:stand-takt, Narbe-Seite, Marken K1-KLEE und MUTANTE-K1 (die Brand-Seite fährt keine CI und steht am main nicht: 1 814 Takte ohne Ruhe). Vorher am main ff45017c ROT: „K1-KLEE: … N 1 → 1, P null, Wuchs 0.75 → 0.75, Halm 1.045 → 1.045“. Nachher GRÜN: N 1 → 2,463, P 1,4, Wuchs 0,75 → 0,788, Halm 1,045 → 1,462, Mutante N 1 / W 0,75. Selbsttest mit 4 Tätern GRÜN; das Tor 260 s, probeUrteil GRÜN.

## Kopf 3 — zwei eigene Glieder der Batterie von Kopf 2
- Kreatur-Linse `zerfall`: die Erle-Zelle am Ufer trägt N ≥ 1,4 und stand am P-Deckel, der Leichnam gab nur N zurück — Hunger-Tod
  Nährstoff 1,4 → 1,4. Schnitt in `bodenStoffe`: der Puls der Taten und Leichname trägt Biomasse und verschiebt N UND P um
  denselben Betrag (Einheit beider Kanäle: die Aufnahme der Wiese bei N:P 10). Nachher 1,417 → 1,600, Gau je Kopf 0,0217 → 0,0304.
- Kampf Q11 Sichel: die Nah-Wiese las den Puls jeder Ernte (−0,02 je Büschel, 3 h) als stehende Masse; nach dem Nachwachsen fehlten
  Nachbar-Büschel. Schnitt: die stehende Narbe liest `_wieseNaehrAt` = min(Nstand, Pstand) desselben Rechners (eigener Grund +
  Fixierer), der Wuchs der Narbe weiter den Puls (`_naehrstoffAt`).

## Bild (für den Koordinator an der Radeon)
Messort wiese (−280/−1046), Ego mit Blick +x entlang der Zellgrenze z = −1040 (Klee-Zelle z ∈ [−1056, −1040] links, ohne rechts), Mittag.
Der Cloud-Render (swiftshader) stürzte im GPU-Prozess ab — Bildpaar in der Cloud NICHT gesehen.

## Ehrlich offen
- P hat kein Bodenalter (Walker & Syers 1976 zitiert, nicht gerechnet): in der Heimat konstant 1,4.
- Klee ist nicht als eigene Pflanze gezeichnet — sichtbar ist der Wuchs der Wiese (Höhe/Dichte), nicht das Kleeblatt.
- Die Station-Leiter im Karten-Baum nicht gefahren (punkte-maschine holen > 300 s); die Seiten-Funktion lief als Kopie.

Karte 2 gebucht 167 von 1 718 · Status ZWISCHENSTAND
