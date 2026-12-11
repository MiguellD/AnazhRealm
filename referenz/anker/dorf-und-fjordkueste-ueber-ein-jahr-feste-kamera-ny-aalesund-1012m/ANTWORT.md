# Dorf und Fjordkueste ueber ein Jahr mit fester Kamera: Ny-Aalesund, Zeppelin-Observatorium (1012m)

22 Bilder derselben Kamera vom Zeppelin-Observatorium (475 m) ueber Ny-Aalesund und den Kongsfjorden auf Spitzbergen, aufgenommen im Jahr 2025 je um 12 Uhr UTC am 1. und 15. jedes Monats (Mai bis Oktober das klarste Bild aus bis zu 5 Tagen ab dem Sollwert; 1. Dezember habe ich weggelassen, weil das Bild nur Rauschen zeigt). Gezeigt wird der Jahreslauf: Polarnacht, erstes Licht im Februar, Schnee bis in den Juni, schneefreie Siedlung und Ufer von Juli bis Anfang Oktober, Neuschnee Mitte Oktober, Daemmerung im November. Das ist der Ersatz fuer die Dorf-Luecke ueber Monate und eine Kuestenreihe fuer Schnee im Jahreslauf ausserhalb des PhenoCam-Netzes.

## Rechtslage: Einzelangabe am Datensatz gelesen

| Quelle | Einzelangabe | Naechster Netz-Standort | Ergebnis |
|---|---|---|---|
| Norwegian Polar Institute, Zeppelin Webcamera Time Series (DOI 10.21334/npolar.2013.9fd6dae0) | Datensatzseite: This work is licensed under CC BY 4.0; DataCite rightsList cc-by-4.0 (belege/datacite_rechte.json); die einzelnen Anhaenge tragen kein eigenes Lizenzfeld (leer), also keine strengere Einschraenkung | vindeln2 (Schweden), 1650 km; nördlich von 70 Grad stehen im Netz nur barrow und NEON BARR (Alaska) | frei |

Die Pruefsumme jedes Bildes stimmt mit dem Wert, den der Dienst fuer den Anhang nennt (belege/anhang_metadaten_gewaehlt.json). Alle Bilder sind unveraenderte Originaldateien. Namensnennung: Pedersen, C. / Norwegian Polar Institute, Zeppelin Webcamera Time Series, https://doi.org/10.21334/NPOLAR.2013.9FD6DAE0.

## Sichtung je Bild
- 2025-01-15: Polarnacht, nur Lichter der Siedlung am Ufer, Fjord dunkel
- 2025-02-01: Polarnacht, ein heller Lichtpunkt der Siedlung, sonst dunkel
- 2025-02-15: erstes Daemmerlicht, rosa Horizont, Land schneebedeckt, Fjord offen
- 2025-03-01: Daemmerung mit Wolken, gelber Horizont, Land verschneit
- 2025-03-15: tiefe Sonne am Horizont, Dunst, Land verschneit
- 2025-04-01: Dunst, Land verschneit, Fjord grau
- 2025-04-15: blauer Himmel, Land verschneit, Fjordwasser dunkel, Schatten der Kameraseite
- 2025-05-03: blauer Himmel, Land verschneit
- 2025-05-19: blauer Himmel mit Schleierwolken, Land verschneit
- 2025-06-05: bedeckt, Land mit Schnee, erste dunkle Stellen
- 2025-06-19: Vordergrund schneefrei und dunkel, Bergkamm am Fjord noch mit Schnee
- 2025-07-02: Land schneefrei und braun, Fjord tuerkis, bedeckt
- 2025-07-16: schneefrei, blauer Himmel, Fjord blau
- 2025-08-04: schneefrei, blauer Himmel, Fjord blau
- 2025-08-18: Wolken, schneefrei, Berge am Fjordende
- 2025-09-03: schneefrei, bedeckt, Fjord grau
- 2025-09-19: schneefrei, Sonne, langer Schatten im Vordergrund
- 2025-10-02: Regentropfen auf der Scheibe, grau, schneefrei
- 2025-10-19: Neuschnee auf dem Land, Fjord offen, klare Luft
- 2025-11-01: blau-violette Daemmerung, Land verschneit
- 2025-11-15: dunkel, Lichter der Siedlung am Ufer
- 2025-12-15: Polarnacht, nur ein Lichtfleck der Siedlung

## Eigene Messung

ORB-Merkmale (OpenCV), mindestens 25 gemeinsame Merkmale, Versatz in Prozent von Bildbreite und Bildhoehe. Die Bilder mit Schnee lassen sich nur untereinander abgleichen, die schneefreien Sommerbilder nur untereinander. Gruppe der Schneebilder (alle 22 gegen ein Schneebild gerechnet): 10 von 22 abgleichbar, groesster Versatz 0,2 % waagrecht und 0,5 % senkrecht. Gruppe der Sommerbilder (19. Juni bis 2. Oktober, 8 Bilder): 7 von 8 abgleichbar, groesster Versatz 0,2 % waagrecht und 0,8 % senkrecht. Die Kamera ist also in jeder Gruppe fest. Dass die beiden Gruppen denselben Ausschnitt zeigen, kann ich nicht messen; im Auge sitzen Horizont und Ufer an derselben Stelle. Das ist eigene Messung (Rohwerte in belege/eigene_messung_orb.json).

## Grenzen, ehrlich benannt

- Die Siedlung ist klein: man sieht sie aus 475 m Hoehe im unteren Bilddrittel, keine Gebaeude im Detail. Es ist Dorf als Teil der Landschaft, nicht Strassenansicht.
- Von November bis Februar liegt der Mittag in der Polarnacht: die Bilder sind dunkel, grobkoernig und zeigen vor allem Lichter der Siedlung. Das ist echt, nicht ein Fehler der Auswahl.
- Mai bis Oktober habe ich je Termin das klarste Bild aus 5 Tagen gewaehlt (Laplace-Varianz, eigene Auswahl), damit Nebeltage nicht die ganze Reihe bestimmen; die tatsaechlichen Tage stehen im Dateinamen und in INDEX.csv. Am 2. Oktober sind Regentropfen auf der Scheibe.
- Ein Jahr, 22 Bilder von etwa 50 000 des Jahres. Der Dienst haelt Bilder seit 2000; weitere Jahre habe ich nicht gezogen.
- Kein See: der Fjord ist offenes Meer, die Reihe ersetzt also Kueste und Schnee, nicht den Kratersee oder den See aus der Antarktis.

## Was ich nicht uebernommen habe

Die Schneeschmelze-Kameras bei Ny-Aalesund (PANGAEA 846617 mit 846588, 846589, 846614, 846615, 846616; CC-BY-3.0, daily Bilder 2012 bis 2014) waeren frei. Die Bilddateien liegen auf hs.pangaea.de hinter einer Browser-Pruefseite (503, Please wait); die Box kommt nicht durch. Ich habe die Seite nicht umgangen. Die Vorschaubilder auf store.pangaea.de (13 KB) taugen nicht als Referenz.
