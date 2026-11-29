# Stand-Blatt der Bahn jungtier (leben.tiere.lebenszyklus#2) — ZWISCHENSTAND

## 29.11. 09:18 — Start, Täter am Namen (main ff45017c)

- Auftrag: Start-Brief 09:12 + Nachbar 09:14 (tier-herde-3: `_bestandHaelt` und die Zeile `bleibt` in stamm/kreatur-leben.js NICHT anfassen).
- Täter 1 (Gründung): `leben-core.js:564` `gruenderTier` — jedes Tier des Anfangs ist erwachsen, „das Alter gleichverteilt zwischen
  Reife und Lebensdauer“ (`t.alterS = t.reif + rng() * (t.tod - t.reif)`). Der Hirsch (Gau-Rolle beute) lebt im Gau-Faden; der
  Gau beginnt mit `anfang` → 0 Tiere jünger als die Reife (461 s am 93-kg-Hirsch). Station am Gerät: Jungtier 0 · Alttier 12.
- Täter 2 (Geburt): `leben-core.js:1008` — die Geburt der Beute fällt in jedem Takt gleich (Rate je Jahr ÷ TJ), keine Setzzeit.
- Täter 3 (Leib): `stamm/kreatur-erbe.js:77` `_bestandBs` — der Leib wächst nur isometrisch (bs = (m/M̄)^⅓); Kopf und Lauf lesen das Alter nicht.
- Nächster Schritt: die Gründung aus der stehenden Alters-Verteilung der Lebenstafel (Überleben Kitz 0,59 · ab Jahr 0,76 — schon im
  Gesetz ZEIT_JAGD), die Geburt in die Setzzeit, der Leib allometrisch an der EINEN Wachstums-Kurve.

Karte 2 gebucht 167 von 1 718 · Status ZWISCHENSTAND.
