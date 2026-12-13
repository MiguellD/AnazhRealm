# Vulkan — die Pāhoehoe-Zehe (Kīlauea, Dämmerung)

**1. Was macht Vulkan zu Vulkan?** Gestein, das als Schmelze aus der Erde tritt und sich an der Luft schneller eine Haut aus Glas zieht, als es fließt — jede Form ist der Streit zwischen dieser wachsenden, reißenden, glühenden Haut und der Schmelze darunter.

**2. Die Gesetze, nach Anteil am Bild**
1. **Haut-Alter → Glut** (trägt das ganze Bild) · `glutTabelle` = `oberflaechenTemp` ∘ `glut`, im Stoff `glutStrahlung`: Ts aus k(Tb−Ts)/C(t) = εσ(Ts⁴−Ta⁴) + h(Ts−Ta), dann L = 683·ε·∫B(λ,Ts)·x̄ȳz̄ dλ → lineares sRGB in cd/m² · Hon et al. 1994 (Kruste unter 1070 °C), Planck, CIE-1931 als Wyman-Sloan-Shirley-2013-Fit · Zehe 32 s: Ts = 631 °C; 1 s: 72 cd/m²; 1070 °C: 1122 cd/m² · 512 Texel, 1 Textur-Lesen je Bildpunkt.
2. **Krustenwachstum** · `krusteDicke`: C = 0,0779 m·√(t/h) · Hon et al. 1994 (das Motiv) · treibt Freibord, Plattengröße, Hautbilanz · 0 ms (Kern).
3. **Haut reißt unter Dehnung** · `lobusBau` (Schicht Haut): e = ε̇(1+3·Stirn)·τ(1−e^(−t/τ)); Fugenanteil φ = (e−e₀)/(1+e); Fuge altert von der Spreizungsmitte nach außen; Platten L = κ·C(t), κ = 5 · Flächenerhalt, Bai & Pollard 2000 (Bruchabstand ∝ Schichtdicke) · Zehe: Platten 3,7 cm, Fugen 34 % (Soll 29 %) · ≈ 0,55 M Dreiecke Zehe.
4. **Freibord** · `lobusBau`: Höhe = (1−ρk/ρ)·C(Alter) — dicke Platten stehen über den frischen Fugen · Archimedes · 2,1 mm an der Zehe, Gestalt in Geometrie.
5. **Lobenhöhe aus der Fließgrenze** · `hulmeHoehe`, `lobusProfil`: h(d) = √(2τd/(ρg)) · Hulme 1974 · Zehe 0,29 m bei τ = 1700 Pa; steile, überhängende Stirn (Überhang 8,5 cm).
6. **Haut wandert von der Stirn zur Krone** · `lobusBau`: Alter = Ruhe + Bogenlänge/v_haut, Aufbrüche am Fuß · Hon 1994 (mm/s–cm/s) · die glühende Stirnbinde.
7. **Licht der Glut** · `lichtquellen`: I = Σ L·dA (cd), gebündelt je 0,45 m, nach Nähe zum Bild gewichtet · 5 Punktlichter, ≈ 7 ms.
8. **Seillava** · `lobusBau`: Bogenfalten λ ∝ √C, nur in einem Band entlang der Mittellinie · Fink & Fletcher 1978.
9. **Bruchstücke** · `bruchGroesse`: N(>r) ∝ r^−2,5 · Turcotte 1986 · 2 600 Instanzen, 1 Zug.
10. **Glas der Haut** · `glasHaut`, `glasRauheit`, `kornNormal`, `blasenFenster`: Sideromelan-Schwarz → Braungrau, Rauheit 0,2 → 0,52 mit lg t; Poren zeigen jüngere Haut · Mikkelsen-Bump aus 3 geteilten Rauschfeldern.
11. **Himmelssicht** · `himmelSicht`: Horizontwinkel über einem 1,2-cm-Höhenraster aller Schichten, 10 Richtungen.

**3. Die Formen**
Arten: Pāhoehoe (glatt, Seil, Zehen, Schollen, Tumuli), ʻAʻā (Brocken, hohe Viskosität/Scherung), Blocklava (Andesit), Kissenlava (unter Wasser), Lavaseen, Karbonatit-Ströme (Ol Doinyo Lengai, 550 °C, schwarz statt glühend); andere Welten: Io (Tvashtar, Loki — Silikat 1200–1600 °C bei g = 1,80, T_luft −143 °C), Venus (Pfannkuchen-Dome, 464 °C Luft), Mars (Tharsis-Lobenfelder), Mond (Mare-Basalte), Kryovulkane (Enceladus, Wasser statt Fels).
Parameter (Bereich · Quelle · was er im Bild ändert · woran er hängt · Szene):
- T_eruption 1100–1200 °C · Helz & Thornber 1987 · Farbe der Fugen · Ort (Magma) · 1145
- C_k 0,07–0,085 m/√h · Hon 1994 · Dunkeln, Plattengröße · Gesetz · 0,0779
- alter_zehe 1–600 s · Hon 1994 · glühend ↔ grau · Zeit (Sekunden) · 32 s
- alter_eltern 60 s–1 d · Mutterlobus dunkel/silbern · Zeit (Minuten) · 1500 s; alter_feld 1 h–10⁴ a · Zeit (Tage–Jahrtausende) · 4 d
- v_haut 0,002–0,05 m/s · Hon 1994 · Breite der Stirnbinde · Zeit, Förderrate · 0,02
- dehnrate 0,002–0,05 /s, dehn_tau 10–600 s, dehn_riss 0,02–0,2 · (Annahme) · Fugenanteil · Zeit · 0,012 / 40 s / 0,05
- tau_y 10²–10⁵ Pa · Hulme 1974, Moore 1987 · Zehendicke · Ort, Abkühlung · 1700
- g 1,62–9,81 m/s² · Planeten · Zehendicke ∝ g^−½ (Io 2,33×) · Ort (Planet) · 9,81
- rho 1000–2800, rho_kruste_rel 0,5–0,95 · Cashman & Kauahikaua 1997 · Höhe, Freibord · Entgasung · 2000 / 0,72
- k_kruste 0,4–1,6, emissivitaet 0,85–0,98, h_konv 5–100 · Keszthelyi 1995, Flynn 1992 · Abkühltempo · Ort, Wind · 0,9 / 0,95 / 30
- platte_zu_kruste 1–8 · Bai & Pollard 2000 · Plattengröße · — · 5; seil_lambda/amp · Fink & Fletcher 1978 · Seile · 8,5 cm / 6 mm
- hang 0–8° · Rowland & Walker 1990 · Gefälle · Ort · 1,5°; himmel_lux 10⁻³–10⁵ · CIE · Tag ↔ Nacht · Tageszeit, Klima · 12 lx (bürgerliche Dämmerung)
- zehe_breite/laenge 0,1–3 m · Hon 1994, Self 1998 · Saat · 0,98 × 1,4 m; bruch_D 2–3 · Turcotte 1986 · 2,5; saat 1994
Vorkommen: Basaltische Pāhoehoe an Hotspots und Riften (Hawaiʻi, Island, Galápagos, Réunion, Afar), Puʻu ʻŌʻō 1983–2018 ≈ 4,4 km³; die großen Flutbasalte (Dekkan 66 Ma, Columbia River 16 Ma) sind aufgeblähte Pāhoehoe-Loben. Zeitmaßstäbe: Sekunden — Haut erstarrt, reißt, Stirn rückt vor; Minuten — Zehe bläht sich, glüht aus (Draper 525 °C); Stunden — Kruste 8 cm, Seile frieren ein; Jahre — Glas oxidiert braun, Flechten (Stereocaulon) nach ~10 a; Jahrtausende — Boden, Wald; Jahrmillionen — Schild wächst und sinkt.

**4. Kosten** (Gerät: AMD-GPU unter Chrome/WebGPU, geteilt mit einer laufenden Welt; 1920 × 1080, MSAA 4×): 3,06 M Dreiecke, 4 Züge (Welt, Bruchstücke, Himmel, Umgebung einmalig), **38 ms GPU je Bild** (Zeitstempel-Abfrage, Median 10 Bilder; vorher 155 ms, Schnitt: Worley-Rauschen raus, 3 geteilte Rauschfelder). Bau im Kern 8–10 s JS (einmalig).

**5. Was noch nicht stimmt**
- Die Fugen der Zehe sind zu gleich breit und zu hell gesäumt — das Foto zeigt mehr breit glühende Fläche mit dunklen Schollen (die junge Haut reißt dort flockiger).
- Der linke junge Lobus ist bei 6 px/Kante körnig-flackrig; das Korn der Fugen liegt unter der Netzauflösung.
- Alte Loben sind zu rund und zu glatt (Gummi-Anmutung); es fehlen Tumuli, Aufbläh-Klüfte und der silbrige Interferenzglanz frischen Glases.
- Oben links zeigt sich der ferne Horizont als graues Band; die fernen Ausbrüche sind grob.
- Kein Hitzeflimmern, kein Dampf, keine Glut-Streuung in der Luft. 38 ms > 33 ms.

**6. Der Kern in einer Zeile**
`node -e "const s=require('fs').readFileSync('index.html','utf8');const K=new Function(s.slice(s.indexOf('// KERN-ANFANG'),s.indexOf('// KERN-ENDE'))+';return {werte,derive,build,lehren}')();console.log(K.lehren(K.werte()))"` → `lehren(p)` meldet **14 von 14 wahr** (Hon-Kruste, √t, Hautbilanz, Draper ×2, Planck-Integral = σT⁴/π, Wien 2,04 µm, Zehendicke, Io-Skalierung, Hulme-Krone der gebauten Zehe, Fugenanteil, Dreiecke ∝ Pixel², Bruch-D, Plattengröße).
