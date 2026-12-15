# Rezept — der Fluss

## 1 Was den Fluss zum Fluss macht
Wasser, das bergab fließt und dabei sein Bett genau so breit, tief und gewunden schneidet, wie Abfluss, Gefälle, Korn und Uferfestigkeit es im Gleichgewicht verlangen — und das Bett wandert mit der Zeit und hinterlässt seine Geschichte in der Aue.

## 2 Gesetze (nach Anteil am Bild)
1. Bordvolle Geometrie · `derive`: B̃ = 4,63 Q̂^0,0667, H̃ = 0,382 Q̂^−0,0004, Q̂ = Q/(√(gRD)·D²) · Parker et al. 2007 (JGR 112, F04005) · Feld des Bodens · Bett · 0 Dreiecke, < 1 ms (einmal je Zustand).
2. Lauf und Wanderung · `simSchritt`/`simLauf`: ∂n/∂t = E·u_b(s), u_b aus Krümmung, stromauf gewichtet (Ω = −1, Γ = 2,5), Abschnürung bei Abstand < w · Ikeda-Parker-Sawai 1981, Howard & Knutson 1984; Rate 1–5 % w/a (Hickin & Nanson 1984) · Bewegung über t · Lauf · Worker 190–600 ms je Sprung.
3. Wasser-Optik · Wasser-Material in `zeichne`: L = Fresnel(Schlick, n=1,33)·Himmel + (1−F)·Bett·e^(−a·2h), a(650/550/450) = 0,35/0,06/0,015 m⁻¹ + CDOM + Schwebstoff · Pope & Fry 1997 · Stoff und Licht · Wasser · ≈ 4 ms (Spiegel-Durchgang halbe Auflösung inklusive).
4. Fließ-Wellen · `bewege` + Wasser-Material: zwei Phasen einer Fließkarte, Versatz u·t, Wechsel 0,5 Periode · Vlachos 2010 (Portal 2) · Bewegung über t · Wasser · ≈ 1 ms.
5. Kies als Körper · `formKiesel`, Lage aus `feld` (D50, Rundung, Imbrikation 15–30° stromauf) · Sternberg D = D0·e^(−αx); Imbrikation Bluck 1987 · Körper · Kies · 1,5–3 M Dreiecke instanziert, ≈ 6 ms.
6. Muster · `derive`: verflochten bei S > 0,013 Q^−0,44 (Leopold & Wolman 1957) bzw. ω > 900 D50^0,42 W/m² (van den Berg 1995); Stufe-Becken S > 0,03, L = 0,31 S^−1,19 (Chin 1999) · Feld des Bodens · Bett · 0.
7. Auwald nach Alter der Fläche · `alterBei` + `feld` (F_WALD): Weide ab ≈ 5·ruhe a, Hartholz ab ≈ 60·ruhe a, ruhe = 1 + 3·grob + min(3, ω/60) · Corenblit 2007 · Körper · Aue · 0,2–1 M Dreiecke, ≈ 8 ms (größter Posten).
8. Querprofil · `profil`: Prallhang steil (Abbruch), Gleithang Bank mit Gefälle ∝ Krümmung · Leopold & Wolman 1960 · Feld des Bodens · Bett · 0.
9. Himmel · Studio (nicht Kern): Rayleigh ∝ Druck/g, Aerosol mit Einfachstreu-Albedo je Kanal, Zwei-Strom-Transmission 1/(1+0,75(1−g)τm) · Bohren & Clothiaux 2006 · Stoff und Licht · Himmel · < 1 ms.
10. Weißwasser · Wasser-Material: Schaum bei Fr > 0,8 und h/D84 < 3 · Grant 1997 · Stoff und Licht · Wasser · in 3.
11. Sedimentfarbe und Schichten · `sedimentFarbe`, `schicht` · Stoff und Licht · Bett · in 5.
12. Abfluss über t · `hydro`/`pegel`: Jahresgang + Gumbel-Hochwasser, h ∝ Q^0,4 · Leopold & Maddock 1953 · Bewegung über t · Wasser · 0.

## 3 Ursachen und Typen als Stellungen
Q 0,05–200 000 m³/s (Quellbach bis Amazonas, GRDC) — Breite ∝ Q^0,4..0,5 — hängt in der Welt am Einzugsgebiet (Hack L = 1,4 A^0,6) und Niederschlag. · S 2·10⁻⁵–0,15 — Muster, Geschwindigkeit, Weißwasser — am Relief (Hangneigung der Welt). · D50 5·10⁻⁵–0,5 m — Kies/Sand, Bänke — am Gestein stromauf und Abrieb. · M Schluff-Ton 1–60 % — Windung P = 0,94 M^0,25 (Schumm 1963) — am Boden der Aue. · Bewuchs 0–1, Zufuhr 0,1–3, Talbreite 1,2–100 w, Schwebstoff 1–40 000 mg/L, DOC 0–40 mg/L, Eisen 0–1, Meer 0–0,6 — je an Klima, Gletscher, Moor, Küste. · g 1,35–9,81, ρ_f 450–1000, ρ_s 900–3000, Druck, Dunst, Sonne, Tag, Jahr, Breite — am Himmelskörper.
Typen: Kaskade · Stufen-Becken · Furt-Kolk-Kies (Einstellung) · Verflochten (Gletscher) · Mäander (Tiefland) · Anastomosierend · Schwarzwasser · Felsschlucht · Lössstrom · Delta · Mars (Jezero, 3,7 Ga) · Titan (Vid Flumina). Vorkommen: Gebirge > 1 % Gefälle (Alpen, Rocky Mts.) · Vorland 0,1–1 % · Tiefland < 0,01 % · Küsten · Mars-Noachium · Titan Polarregion.
Zeit: Sekunden Wellen/Kaustik → Stunden Sonne → Tage Hochwasser (Q bis 1,8 Qbf) → Jahre Bänke, Wanderung 1–5 % w/a → Jahrhunderte Abschnürung, Altwasser, Auwald → Jahrtausende Mäandergürtel, Rollrinnen.

## 4 Kosten (AMD RDNA3, Studio-Tab im verborgenen Pane, GPU geteilt; 1920×1080, Zeitstempel-Abfrage)
Einstellung je Typ, ms GPU / M Dreiecke / Aufrufe: Furt-Kolk 29,6/7,5/21 · Quellbach 22,2/1,3/16 · Stufen 25,0/2,7/16 · Verflochten 28,7/5,6/12 · Mäander 12,9/2,0/16 · Anastomos. 28,6/1,6/12 · Schwarzwasser 10,5/1,6/12 · Felsschlucht 27,5/3,6/16 · Löss 9,6/1,5/8 · Delta 11,9/2,1/10 · Mars 21,0/6,5/14 · Titan 23,2/4,9/12 → alle ≥ 30 fps im Rechnen der GPU.
Andere Ansichten: Drohne 35–55 ms (7–14 M Dreiecke) · Schnitt 31,5 · Nah 36,1 · Ganz 29,0 → Drohne und Nah unter 30 fps.
Aufnahme: 3840×2160 in EINEM Durchgang ≈ 120 ms GPU (Kacheln erst darüber), gesamt mit Auslesen 650 ms. Film: 1280×720, 21 fps in Echtzeit-Aufnahme (Pane verborgen).

## 5 Was noch falsch ist
Bild: Auwald eine einförmige Kronenwand (keine Weiden-Säume, keine Pappel-Silhouetten); Talwände der Gebirgsbäche glatte Schwamm-Fläche; schwarzes Band an steilen Ufern (Anastomos., Schwarzwasser); Gegenlicht überstrahlt Tieflandtypen; Titan-Himmel zu rot; harte Gebietskante in „Ganz“; „Quer“ zeigt die Schnittfläche nicht; Ufer-Ansicht steht in Büschen.
Bewegung: Wasserlinie springt beim Dolly (Bett-Gitter wechselt mit der Nähe); Hochwasser ohne Treibgut und Walzen.
Gesetz (lehren, 144 von 171 wahr): Furt-Kolk Shields 0,90 statt 1,2–2; Leopold-Wolman sagt dort „verflochten“; Schumm-Windung 2,44 statt 1,47 (Mäander 3,27 statt 2,20; Schwarzwasser 3,98 statt 1,99); Stufen/Quellbach Fr 1,6 und Wanderrate 0,001 statt 0,01; Anastomos. Rouse 4,0 (zu grob für Schweb); Felsschlucht λ/w 0 und r_c/w 17 (Fels-Lauf wird nicht gewunden gerechnet); Löss Muster verflochten statt gewunden; Mars Shields 3,55; Titan λ/w 17.

## 6 Der Kern in einer Zeile
`node -e "const K=require('./kern.cjs'); const p=K.mitTyp('Furt-Kolk-Kiesfluss',K.standard()); const d=K.derive(p); console.log(d.w,d.h, K.lehren(p).filter(l=>l.wahr).length)"` → `53.9 1.69 12` (KERN-Block aus index.html, zwischen `// KERN-ANFANG` und `// KERN-ENDE`) → lehren(p) meldet je Typ 10–15 von 12–15 wahr, gesamt 144 von 171.

## 7 Übergabe
Die Welt ruft: `feld(p, x, z, t) → {y, wl, kies, sand, wald, fels, …}` · `build(p, {naehe, auge}) → Schichten (Float32-Puffer, Instanzen)` · `zeichne(T, schichten) → three-Meshes mit TSL-Material` · `bewege(werk, p, t)` (Uniforms: Zeit, Pegel, Sonne, Laub).
Nur Studio-Kulisse: Himmel, Dunst, Spiegel-Durchgang, Kulisse-Ring, Tafel, Aufnahme, Film.
Wo der Fluss von selbst steht: wo der Abfluss eines Einzugsgebiets > 0,05 m³/s erreicht (A ≳ 1 km² bei 500 mm/a Abfluss) und Gefälle > 2·10⁻⁵; Q aus Niederschlag × Fläche, S aus dem Relief, D50 aus dem Gestein stromauf, M und Bewuchs aus Boden und Klima, g/Druck aus dem Himmelskörper, t aus der Welt-Uhr.
Bruchstelle beim Einfädeln: der Lauf ist eine Simulation über t (`simLauf`) in einem eigenen Gebiet — die Welt muss ihn als GEDÄCHTNIS einer Funktion (Schlüssel Saat+Ursachen+t) halten und die Talform am Gebietsrand an ihr eigenes Relief nähen; dort bricht heute die harte Kante.
