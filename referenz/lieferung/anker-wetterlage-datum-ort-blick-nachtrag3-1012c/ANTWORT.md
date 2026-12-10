# Nachtrag 3 zu referenz/anker/wetterlage: Ort, Datum, Blick (1012c)

Basis: ERGAENZUNG.csv aus anker-wetterlage-datum-ort-nachtrag2-0912y (219 Zeilen, davon 60 ohne Ort und 8 ohne Datum) und NACHTRAG_wetterlage.csv (blick).
Neue Bilder sind keine dabei, nur Text. Die Tabelle tafel_anker-wetterlage-nachtrag3.csv hat 71 Zeilen mit den Spalten feld, bisher, neu, quelle, auszug und sicherheit.

## Ort (4 von 60 offenen)
- 007: Oregon, USA (Beschreibung „radiation fog in Oregon“)
- 121: Schofield Barracks, Hawaii (Beschreibung)
- 132: Arktis, nur eingeschränkt (Beschreibung „Arctic haze layer … photographed by DC8“)
- 147: USA, Nationalpark ohne Namen, nur eingeschränkt (nur Kategorien, Quelle „check needed“)

Die übrigen 56 bleiben offen. Gründe:
- Unsplash: Die Wayback-Seiten haben kein Ortsfeld, die aktuelle Unsplash-Schnittstelle antwortet mit 403 und wurde nicht umgangen.
- Flickr 014, 017 und 086: Dort steht nur der Wohnort des Nutzers, nicht der Aufnahmeort.
- 500px 080, 126, 180 und 190: Im Archiv sind location und latitude null.
- Kein Bild hat GPS- oder SDC-Ortsangaben auf Commons.

## Datum (4 von 8 offenen, dazu 1 Ereignisdatum)
- 008: 2009-02-12 09:48:27 (EXIF)
- 030: 2015-09-05 15:19:41 (EXIF)
- 193: 2005-03-26 15:58:52 (EXIF; der Dateiname 260305 stützt das)
- 005: spätestens 2014-03-14, nur eingeschränkt (Veröffentlichung auf Unsplash laut Wayback)
- 171: Das gezeigte Ereignis ist laut Beschreibung „The Great Blizzard of 1888“; 2014-07-24 ist das Upload-Datum.

Offen bleiben:
- 018: stocksnap, kein Datum
- 095: „20/10/24“, mehrdeutig
- 151: Nationaal Archief „ongedateerd“. Das Schwesterbild liegt in der Kategorie „1947 photographs of London“, das ist aber nur ein Hinweis.
- 198: NOAA nssl0001, ohne Datum

## Aufnahmedatum aus EXIF statt Veröffentlichung (41 Zeilen, feld datum_aufnahme_exif)
Meist sind es Unsplash-Bilder, bei denen das bisherige Datum die Veröffentlichung war. Wo bisher nur ein Jahr stand, präzisiert das EXIF-Datum dieses Jahr.

## Zweifel (9 Zeilen)
- EXIF jünger als das Bilddatum, also wohl Scan oder Bearbeitung: 040 (1972), 160 (1942), 162 (1911)
- EXIF-Werte, die nach Grundwert oder Nullwert aussehen: 094 (1980-01-01), 147 (1899-12-30)
- 091: EXIF 2022 liegt nach dem bisherigen Datum 2018.
- 134: EXIF 2016-01-01
- Keine Wetterfotos: 093 (PD-algorithm, also algorithmisch erzeugt) und 140 (Verkehrszeichen). Wir empfehlen, beide aus dem Anker zu nehmen; die Entscheidung liegt bei Claude.
- 098: Das EXIF-Datum ist 0000:00:00, deshalb nicht verwendet.

## Blick (12 Zeilen)
Bisher hatten 4 Zeilen einen Blick (027, 032, 155, 156).

Neu belegt:
- 066: Hang abwärts
- 132: aus der DC8
- 153 und 179: Satellit
- 165, 172 und 175: GOES-16
- 084: Panorama

Nur eingeschränkt:
- 052, 054 und 055: „Many of Mr. Lear's lightning photographs are taken from the roof of his home“, also nicht für das einzelne Bild belegt
- 168: an Bord einer C-130

Die übrigen rund 200 Zeilen bleiben „Standpunkt nicht beschrieben“.

Die Belegauszüge liegen in belege/auszuege.json. Zahlen stehen so, wie sie gedruckt sind, ohne eigene Rechnung.
