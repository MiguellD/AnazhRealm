# Rezept: das Vulkan-Studio (Akt 2)

`index.html` ist das Studio, `akt1.html` die Titelszene aus Akt 1 (dient nur noch als Eichmaß).
Der Kern steht zwischen `// KERN-ANFANG` und `// KERN-ENDE` im `<script id="kern">`. Dieselbe Quelle läuft in der Seite, im Worker (`build`) und in node.
Getestet wurde er in node mit `new Function(text + ';return KERN;')`.

## Die Kette (ein Gesetz für alle Typen)
`PARAMETER → derive(p) → feld(p,x,z) → build(p,naehe,nurWerk) → zeichne(bau,T) → bewege(gruppe,p) → lehren(p)`

- **Zähigkeit:** Arrhenius-artig aus SiO2 und T, dazu Kristall- und Blasenanteil. Der Strom ist zäher als die Schmelze.
- **Explosivität:** X = sig((logη−1,5)·1,2)·sig((Gas−1,2)·3) + 0,6·sstep(0,05; 0,4; Wasser). Aus X folgen die Formgewichte Lava/Kegel/Dom/Maar.
- **Gestalt:** Profil (1−s^a)^b mit Plateau ρ0 = 0,4·wKegel (Wood 1980), Hang θ = mix(θLava, 30°+…, X).
  - Höhe H = ∛(V·tan²θ/(π·k)) aus V = Wuchs·Alter.
  - Höchstens 10 km·(9,81/g)^0,8.
  - Erosion τ = 60 ka·(Luft/0,65)^−2.
- **Krater und Senken:** Krater, Caldera (Einsturz bei großem Ausbruchsvolumen), Maar R = 0,75·∛V (Lorenz 1986). Die Kammertiefe skaliert mit SiO2 und √(9,81/g).
- **Säule:** Mastin et al. 2009, H = 2,0·Q^0,241. Im Vakuum ballistisch, H = v²/2g mit Schirm-Paraboloid z = H−r²/4H (Pele).
- **Strom:**
  - Länge nach Graetz 300 (Pinkerton & Wilson 1994).
  - Dicke und Geschwindigkeit nach Jeffreys, mit Chezy als Deckel.
  - Front(t) = L·(1−e^(−u·t·1,6/L)).
  - Bett im steilsten Abstieg mit Trägheit.
  - Kruste reißt an Nulllinien des Scherfelds, Platten ~3 m, Planck-Glut.
  - Abkühlen nach dem Ausbruch mit T ~ 1/√t.
- **Ereignisse:** Poisson in 60-s-Eimern aus der Saat (Explosionen, Blitze, Bomben). Daraus folgt: Springen = Laufen.

## Regler (Name · Einheit · Bereich · Quelle stehen im Kern, die Lernen-Spalte zeigt sie an)
- **Magma:** SiO2, Temperatur, Gas.
- **Förderung:** Rate (log), Dauer (log), Langzeit-Wuchs (log).
- **Zeit:** Alter des Bergs (log, 1 a … 1 Ga), dazu die Zeitleiste.
- **Umwelt:** äußeres Wasser, Schwere, Luftdruck, Höhenwind, Windrichtung.
- **Ort und Licht:** Ortszeit, Breite, Kulisse Fuego, Saat.

## Typen = benannte Reglerstellungen (`TYPEN` im Kern)
Fuego (Strato, Kulisse) · Mauna Loa (Schild) · Parícutin (Schlackenkegel) · Santiaguito (Dom) · Ukinrek (Maar) ·
Crater Lake (Caldera nach Plinius) · Olympus Mons (Mars: g 3,71, Luft 0,006) · Pele (Io: g 1,796, Vakuum).
`lehren(p)` prüft je Typ Soll gegen Ist mit Quelle; in node stimmen alle Prüfungen für alle acht Typen.

## Zeit
Die Zeitleiste hat Maßstäbe: Sekunden, Stunden, Tage, Jahre (Ausbruch → Erkalten) und Zeitalter (Alter 10^(u·9)).
Jeder Zustand ist eine Funktion von (p, t). Der Sprung auf t ist dasselbe Bild wie das Hinlaufen.

## Ansichten
titel (Titelbild, Start) · ganzes · krater · flanke · front · brocken (Augenhöhe 0,25 m) · schnitt.
Der Schnitt halbiert Berg und Boden bei x = 0. Die Wand zeigt Schichten, Schlot und Kammer.
Freie Kamera:
- Ziehen = kreisen, rechts ziehen = schieben.
- Rad = Zoom zum Punkt.
- Klick = „warum?" an dieser Stelle.
Der ganze Zustand steht in der Adresse (typ, alle Regler, ansicht, schnitt, mass, cam …).

## Kosten (gemessen, sichtbares Edge-Fenster, 1920×1080, Radeon dieses Geräts)
- **Erstes Bild Akt 1 (vor dem Bau gemessen):** GPU-Arbeit je Auftrag
  - Szene max 107 ms
  - Volumen-Streifen max 260 ms
  - Sammeln 1 ms, Bloom 0,7 ms, Film 1,2 ms

  Die Wandzeit von 7,4 s (Szene) und 12,5 s (Volumen) ist das Kompilieren der Pipelines auf der CPU, keine GPU-Arbeit.
- **Studio:** Kreisen, Zoomen, Regler ziehen und Zeit laufen halten 91–110 Bilder/s, p95 9–16 ms.
  - Beim Ziehen baut der Worker mit Dichte 256, sonst 512 Strahlen je Umlauf; der Bau kostet 0,5–2 s im Hintergrund.
  - Das Volumen rechnet interaktiv mit halber Auflösung und 48 Schritten.
- **Aufnahme:** 16 Szenen-Kacheln und 256 Volumenstreifen.
  - Der teuerste Streifen meldet laut GPU-Zeitstempel bis 0,47–0,59 s. Das ist der erste Auftrag nach dem Kompilieren; die Zeitstempel trennen das nicht sauber.
  - Die Regel „≤ 0,3 s je Auftrag“ ist darum NICHT bewiesen (siehe Offen).
- **Kosten folgen dem Schirm:**
  - Boden als Polarnetz um das Auge, die Zellgröße wächst mit dem Abstand.
  - Steine in zwei LOD-Stufen, Gras nur nah.
  - Volumen nur in der Hülle, das Rauschen nur dort, wo Kopf oder Stiel Gewicht haben.

## Übergabe / Offen
1. **Aufnahme:** Lief die flüssige Messung (Stempel) VOR dem vollen Bild, oder war sub = 8, fehlte dem Bild die ganze Volumen-Ebene (Fahne und Wolkenmeer). Jetzt misst der Stempel nach dem Bild, und sub = 2 ist Standard. Die Wurzel (welcher Zustand die Ebene leert) ist nicht gefunden.
2. **Volumenstreifen:** der teuerste Streifen ist nicht sicher unter 0,3 s. Nötig sind ein sauberer GPU-Zeitstempel je Auftrag ohne den Kompilier-Auftrag und adaptive Streifen.
3. **Mars und Io:** der Boden bleibt zu dunkel; Licht und Albedo fehlen für Körper ohne Luft. Die Io-Fahne als Schirm ist richtig geformt, wirkt aber zu hell und körnig.
4. **Strom:** die Ränder sind treppig, weil die Breite in Stufen wechselt; der Damm (Levee) ist zu flach.
5. **Kegel:** die Flanke ist glatt; Rinnen und Barrancos fehlen auf der Fuego-Flanke (bei Schild und Dom sind sie da).
6. **Fuego-Schnitt:** aus 14 km Abstand ist er im Dunst blass.
