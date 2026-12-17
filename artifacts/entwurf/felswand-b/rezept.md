# Felswand — Rezept

## 1. Ursachen (Regler, Einheit, Spanne)
Höhe m · Festigkeit σc MPa · Bankmächtigkeit m · Fallen ° · Kluftabstand m · Knotenwinkel 90–120° · Eisenoxid % · Albedo ·
Niederschlag mm/a · Temperatur °C · Abfuhr am Fuß /ka (log) · Schwere m/s² · Luftdruck kPa · Staub (τ) · Breite ° ·
Exposition ° · Tageslänge s · Zeit t (s, bis 1,4e17) · Saat. Sieben Typen: Granit-Bigwall, Kalk-Grosswand, Sandstein-Wüste,
Säulenbasalt, Schieferwand, Mars-Canyon, Mond-Kraterwand — je eigene Zeit t.

## 2. Gesetz (Kern, reine Funktionen, node < 1 s)
Oberkante T(x) = Scharten (Rinnen) + Seitentäler + Sättel + Türme, gestuft an Klüften, weiche Enden; wirkt in punkt() auf Wand und Plateau.
- Neigung β: Culmann-Grenzhöhe H_c(β) mit Gebirgskohäsion aus σc und Klüften; β per Bisektion.
- Rückwitterung r: Frostfenster −8…−3 °C + chemisch + thermisch; Rand zieht um r·t zurück.
- Halde: dA/dt = 1,3·r·(H−h) − κ·A (Fisher/Lehmann), 400 Schritte; darunter der Lehmann-Felskern.
- Stockwerke: Formationen der Mächtigkeit F = H/5; weiche Pakete (Anteil wächst mit dünner Bankung) stehen im
  Hangwinkel ≈ 44°, harte in β. Die Wandfläche ist G(y) = ∫ cot β(y') dy' — Bänder und Steilstufen aus einer Rechnung.
- Rinnen und Pfeiler entlang großer Klüfte, Tiefe ∝ H·(1 − σc/250).
- Massiges Gestein (Bank > 10 m, σc > 100 MPa): Großformen aus Kluftzellen in drei Größen, Schalen (1–2 m) an Höhenlinien,
  wenige durchlaufende Risse; jede Stufe über 3 Gitterweiten aufgelöst. Sonst Blockgefüge: Bänke × Kluftgitter (Quadrat → Sechseck mit dem Knotenwinkel), Zellen mit Versatz; ein Block fällt zur Zeit
  t_f = (Grenze − Tiefe)/r → Alter der Fläche. Vorstand eines Blocks ∝ Gesteinskontrast (massig: Platten; geschichtet: Treppe).
- Rauheit selbstaffin, Amplitude 0,028·λ^0,8 (Power & Tullis).
- Steinschlag: Poisson-Strom N(>V) ∝ V^−0,5 aus der Saat; Fall mit Luftwiderstand (cosh), Gleiten, Staub mit/ohne Luft.
- Wald nach Wärme und Wasser, Baumgrenze aus dem Temperaturgradienten, Lichtungen ≈ 1/3.

## 3. Stoff (TSL, ein Material `gestein`)
Grundfarbe aus Albedo und Eisenoxid; Bankung; Patina über das Alter der Fläche (Rinde, Tintenstriche, Wüstenlack,
Weltraumverwitterung); Krustenflechten (Deckung wächst mit dem Alter); Schnee mit Höhengradient und 30 Tagen Verzug;
Nässe aus Regentagen der Saat; Bänder begrünt bei Wald. Alles Rauschen liest EINEN 64³-Würfel (4 Kanäle) und ist
bandbegrenzt: eine Oktave kleiner als ein Bildpunkt wird nicht gelesen. Das senkte die GPU-Zeit von 99 auf 12 ms.

## 4. Licht und Luft
Tonwert Khronos-Neutral (linear bis 0,8); Lichtmessung auf eine Fläche halb wie die Wand, halb waagrecht; Weißabgleich 90 % auf dieses Licht.
Sonne aus Breite, Tag, Uhr, Exposition; Rayleigh + Mie: Sonnenfarbe aus der Luftmasse, Himmel als Einfachstreuung über die
exponentielle Säule (e^(−τm_s) − e^(−τm_v))/(τ(m_v − m_s)) + isotrope Mehrfachstreuung; Luftperspektive im fogNode.
Licht in klx, Belichtung wie ein Lichtmesser (18 % Grau unter der Sonne → AgX-Mitte), geprüft mit der Graukarte (studio.graukarte()). Schatten 4096², Ausschnitt am Blickkegel, nur neu
gerechnet, wenn Licht, Ausschnitt oder Werk sich ändern.

## 5. Kosten am Schirm
Quadbaum über (x, Bogenlänge s) des Profils, Kacheln 32×32 + Schürzen; Fehler = Kante/(Abstand·Pixelwinkel), Heap mit Budget
470 Kacheln (≤ 1,4 M Dreiecke), außerhalb des Blickkegels gedämpft. Kacheln und Scharen rechnen 2–6 Arbeiter aus dem Kerntext;
nur geänderte Teilbereiche werden hochgeladen. Gemessen (1920×1080, Radeon RDNA3, Pane sichtbar): GPU 10–16 ms, CPU 5 ms,
23–31 B/s; das Bild teilt die GPU mit anderen offenen Seiten.

## 6. Studio
Freie Kamera (Orbit, Verschieben, Rad zum Zeiger), nie unter dem Boden, nie im Fels; sieben Ansichten; Regler je Ursache;
Typ-Griffe; Zeitleiste mit Maßstäben und zwölf Zuständen (Hinspringen = Hinlaufen, alles ist Funktion von t);
Schnitt; Lernfeld (16 Lehren aus lehren(p), alle richtig in allen Typen); Alt-Klick „warum"; Taste h blendet die Oberfläche aus;
Adresse ?typ=&<ursache>=&t=&saat=&ansicht=&lauf=1; Aufnahme in Scheiben ≤ 0,3 s mit Halton-Versatz.

## 7. Offen
- Keine Bilddateien: Speichern braucht einen Dienst mit POST /save oder die Freigabe zum Herunterladen (film/film.md).
- Am Horizont: gerade Oberkante, harte Enden der Wand; Basalt-Säulen weich; Ausbruchnischen als Vielecke.
- Kniend am Fuß schwer lesbar (steiler Blick an der Wand hinauf); Halde fleckig.
- Mars zur Einstellungszeit im Gegenlicht fast schwarz; Sandstein, Basalt, Schiefer, Mond nicht am Bild geprüft.
- 30 B/s knapp: bei der Einstellung 23–31 B/s.
