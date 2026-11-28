# Stand-Blatt plankton-gesetz (Cloud-Bahn) — ZWISCHENSTAND

Basis: origin/main e80f9c5d (V18.546.466). Sprossen: karte2.leben.wasser.netz#2 · karte2.leben.wasser.rhythmen#2.

## Täter an der Quelle (gelesen, Datei:Zeile)
- Trübe: der EINE Leser `_wasserMedium` (stamm/wasser-hydro.js:818) → gelaende-core `gewaesserOptik` (gelaende-core.js:1064) kennt je Art
  EINE Klarheit (see: Secchi-Band 2–16 m, Anker 6/√(2·16) = 1,06/m) — keine Zeit, kein Ort: c(550) des Sees 0,47 in jeder Jahreszeit
  (Akte GTX 1060 f63a69ef: „fruehling 0.47, sommer 0.47, herbst 0.47, winter 0.47“).
- Streuschicht: tetrapoda-core FISCH_GESETZ (tetrapoda-core.js:2963) + stamm/kreatur-fauna.js `_fischTiefeY` (:605) lesen Bett und
  Spiegel, nie die Uhr; Fische stehen nur im fließenden Wasser (minMs 0,05 m/s) — im Meer kein Tier der Schicht.
- Station: k2-leben.js netz#2 („bluete“) schreibt immer `nicht` und nie `phaseAbwMonate`; rhythmen#2 („tag“) misst am Bach (Säule < 1 m)
  und schreibt immer `nicht` — beide brauchen einen Kandidaten unter cloud-post/plankton-gesetz-station/.

## Nächster Schritt
Das Plankton-Gesetz als Funktion von Ort und Zeit im Kern (Licht × Nährstoff × Durchmischung → Chl; Licht am Tag → Tiefe der
Streuschicht), Leser `gewaesserOptik`/`_wasserMedium` (Trübe und Farbe) und die Fische; dann Station am Null-Renderer.

Karte 2 gebucht 162 von 1 718 · Status ZWISCHENSTAND
