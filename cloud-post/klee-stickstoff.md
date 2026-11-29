# Stand-Blatt klee-stickstoff — ZWISCHENSTAND

Sprosse: karte2.leben.oeko.stoffe#2 (N und P getrennt je Zelle · Leguminosen und Erle binden N, P aus Gestein · Bildpaar Wiese mit Klee neben Wiese ohne nach 5 Spieljahren).

## Täter-Zahl am main ff45017c (vorher)
- `stamm/vegetation-wiese.js:2353` `_naehrstoffAt` gibt EINEN Skalar zurück (Taten + Leichname), kein N, kein P.
- 0 Treffer „Klee|Trifolium“ in phyto-core.js, tetrapoda-core.js, vegetation-wiese.js, feld-leben.js — keine Leguminose bindet N.
- `baum_erle` steht in phyto-core (Saum, Alnus glutinosa), liest keinen Stickstoff.
- `_nahWieseKachelBueschel` (vegetation-wiese.js:128) liest den Nährstoff nicht: Wuchs-Unterschied der Wiese 0.
- Station k2-leben.js (pm) Sprosse 2: `jahre: 0` fest verdrahtet, keine Messung.

## Plan des Schnitts
EIN Rechner `_bodenStoffeAt(x,z)` → {N, P}; `_naehrstoffAt` = Liebig-Minimum davon; der Klee als Tat der Welt (gesät, Uhr der Welt), die Erle am Ort aus dem Wald-Gesetz; die Nah-Wiese liest den Wuchs des Nährstoffs. Station-Kandidat unter cloud-post/klee-stickstoff-station/.

Karte 2 gebucht 167 von 1 718 · Status ZWISCHENSTAND
