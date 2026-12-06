# Pruefung Punkt 6, Sonne am Himmel — Koordi

3.12.2026. Gepruefte Fassung: punkt6_sonne_v2.csv, 16 Datenzeilen, 10 Spalten, CRLF, SHA256 745759a7b1f86279ddc5be4d5215a56e3afdd0fa9a53036603b970778cfff3d0.
Erste Datei unveraendert daneben: punkt6_sonne.csv, 12 Datenzeilen, SHA256 eb7caed4b7ebfa04342435343ef74b296f64460ad062f4941a0294da6e56172d.
v2 beginnt byte-gleich mit der ersten Datei. Angehaengt sind die Datenzeilen 13-16.

## Randverdunkelung, am Seitenbild

Meyers Konversations-Lexikon, 4. Aufl., Bd. 15, gedruckte S. 31, Kopfzeile "Sonneberg — Sonnenberg.", linke Spalte, Abschnitt Temperatur, Fortsetzung Sonne:
"Licht- und Waermestrahlung sind infolge der Absorption in der Sonnenatmosphaere am Rand geringer als in der Mitte der Sonnenscheibe. Secchi fand die Waermestrahlung am Rand nur halb so gross als in der Mitte, auch am Aequator bedeutender als an den Polen."
Gemessen ist die Waermestrahlung. Keine Wellenlaenge. Das Zahlenfeld von Zeile 1 ist leer; "halb so gross" steht als Wort in der Aussage. Nicht als Verhaeltnis Rand/Mitte gerechnet.

NASA TM 87080, Jefferies 1985, PDF-Seite 5 = gedruckte S. 3, Abschnitt Solar Limb Darkening:
"The center of the sun is about 50 percent brighter than the edge of the sun."
Bezug ist die Mitte, die heller ist als der Rand. Nicht umgerechnet in Rand geteilt durch Mitte.
Dieselbe Seite, Gl. (1): I = Io (1. - 0.342 d^2.4). d in Radien vom Zentrum, 0 <= d <= 1. Io ist die Intensitaet im Zentrum. Koeffizient 0.342, nicht ausgewertet. Keine Wellenlaenge.

## Hof 1, 2 und 5 Grad relativ zur Scheibe

Leer. Zeilen 4-6.

Bartman 1982, Fig. 31, gedruckte S. 131 (PDF-Seite 33): nur Kurvenbild, Achse Watts/m2-steradian gegen theta (deg). Beschriftete Winkelmarken .2, .3, .5, 2, 3. Keine gedruckte Zahl fuer die Helligkeit bei 1, 2 oder 5 Grad. Die Kurve ist nicht abgelesen.

Bartman, gedruckte S. 106 (PDF-Seite 8):
"with the circumsolar radiation equal to 1 percent of the direct normal measured value"
"with the circumsolar radiation equal to 25.6 percent of the direct normal value"
Fig. 31 gedruckt: C/(C+S) = 1.0% (Argonne 77/11/12) und C/(C+S) = 25.6% (Albuquerque 77/05/24). Daneben NI = 989 W/m2 und NI = 611 W/m2, EFF RADIUS/TRUE = 1.0320 und .9952, SLOPE = 1.72 und 2.44.
Das ist ein Anteil der circumsolaren Strahlung an der direkten Normalstrahlung, nicht die Helligkeit des Hofs im Abstand 1, 2 oder 5 Grad relativ zur Scheibe. Zeilen 7 und 8: teilbeleg.

Ritter und Voss 1999, PDF-Seite 4:
"Direct solar radiation is on the order of a million times the intensity of the solar aureole."
Kein Winkel. Das Zahlenfeld von Zeile 9 ist 1000000; die Quelle sagt "on the order of a million times". Nicht als genaue Million lesen, nicht den Abstaenden 1, 2 oder 5 Grad zuordnen. teilbeleg.

## Albedo einer Haufenwolke

Nicht gefunden. Zeile 10 leer. Eine IMD-Zahl steht nur im Suchprotokoll, Lizenz nicht offen, nicht eingetragen.

## Winkelgroesse, am Seitenbild

Meyers Bd. 15, gedruckte S. 28, Kopfzeile "Sonne (Entfernung, Parallaxe, Groesse, Oberflaeche).", linke Spalte:
"wie sich schon aus den zwischen 32′ 36″ und 31′ 32″ schwankenden Werten des scheinbaren Halbmessers der S. ergibt."
Das Wort ist Halbmesser.

Dieselbe Seite, rechte Spalte, Abschnitt "[Scheinbare und wahre Groesse.]":
"In mittlerer Entfernung erscheint der Sonnenhalbmesser unter einem Winkel von 16′ 1,8″ oder 961,8″".
Das Wort ist Sonnenhalbmesser. Beide Stellen der Seite sagen Halbmesser. Nicht ausgeglichen, nicht verdoppelt.

Der folgende Satz: "daraus berechnet sich der wahre Durchmesser der S. = 961,8 / 8,85 = 108,556 Erddurchmessern = 1,387,600 km". Lineares Mass, nicht als Winkel eingetragen.

Ritter und Voss 1999:
- PDF-Seite 5: "The solar disk itself only subtends a half-angle of 1/4 degree at the instrument." Gedruckt ist half-angle. Nicht verdoppelt.
- PDF-Seite 6: "the finite extent of the solar disk (0.5 degrees)". Ohne das Wort Halbmesser oder Durchmesser.
- PDF-Seite 14: "Since the sun subtends approximately 0.5 degrees (as viewed from earth)". Mit approximately.

Die Spielwerte 1,2 Grad und 0,53 Grad sind nicht als Beleg eingetragen.

## Fotos

Die Bestellung 13:31 nennt zu Punkt 6 auch Fotos: sichtbare Scheibe durch duennen Dunst, mit Hof; Haufenwolken am Mittag. Diese Zahlen-Datei enthaelt keine Fotos.

## Form

Kein Rand/Mitte-Verhaeltnis gerechnet. Kein Halbmesser verdoppelt. Keine Bogenminuten in Grad umgerechnet. Punkt 4 und Punkt 5 unveraendert.
