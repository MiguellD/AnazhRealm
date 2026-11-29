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

## 29.11. 09:35 UTC — die Täter-Zahl headless (Null-Renderer, Mess-Wiese −280,4/−1045,6, Sommer, 87 s Spiel-Zeit, main ff45017c)

- Gau-Hirsch (Faden): Jungtier 2 · dazwischen 0 · Alttier 23 (8 %) — die 2 sind Geburten der Laufzeit (Alter 30 s, 70 s), der Anfang trägt 0.
- Region (das liest die Station, `_bestandNah` → `F[k].tiere`): Bär 0 · 1 · 3, Fuchs 0 · 0 · 4 → **0 von 8 Jungtiere**.
  Täter 4: `stamm/kreatur-leben.js:2057` — die Gründer-Gruppe der Region steht mit `alterS = reif`, nie jünger.
- Leiber: Jungtier 1 · Alttier 18. Die Stationäre Rechnung der Lebenstafel (Kitz 0,59 · ab Jahr 0,76, Tod mit 8,6 a) trägt
  unter 0,86 a (Jungtier-Klasse) 26 % — der Anfang ist der Täter, die Setzzeit die Tiefe.
- main hereingeholt: db711ae0 (V18.546.470).

## 29.11. 10:15 UTC — der Schnitt steht im Arbeitsbaum (headless gemessen, 60 s Spiel-Zeit, Mess-Wiese)

- leben-core: `alterImBestand` (Gründung aus Setzzeit + Lebenstafel), `setzAnteil`/`setzTag` (Geburt in der Setzzeit), Gau-Beute und
  Wolf-Wurf-Tag lesen sie; tetrapoda `herde.setzzeit` je Gattung (Rotwild 20.5.–30.6. Clutton-Brock et al. 1982 …);
  Region-Gründer und Region-Geburt im Stamm lesen dasselbe Gesetz.
- tetrapoda `WUCHS_GESETZ` (Läufe m^0,26, Hirnschädel m^0,20 gegen die Isometrie m^⅓), Dial `reife` im Guss, drei Stufen je Gattung
  (`_wuchsStufe`), gegossen im Werk, die Gruppe wartet auf ihren Guss (`_wuchsBereit`).
- Zahl: Region Jungtier 0 → 2 von 9 · Gau-Hirsch 2 → 10 von 26 · Proportion klein/groß (Station) 0 % → 6,9 %.
- Offen: Linse (Familie diag-kreatur-leben), Station am eigenen Kopf, Goldens des Gaus.

Karte 2 gebucht 167 von 1 718 · Status ZWISCHENSTAND.
