# Korrektur: PhenoCam-Bilder sind nach der Metadatei der Standorte CC BY-NC-SA 4.0 (1012k2-korr)

Dieser Ordner enthaelt nur Text und Belege, keine Bilder. Er berichtigt die Lizenzangabe der beiden gelieferten Ordner `pflanzenwachstum-phenocam-gebirge-kueste-12-monatsbilder-1012k` und `pflanzenwachstum-phenocam-gebirge-kueste-12-monatsbilder-1012k2`. Die beiden Ordner bleiben unveraendert liegen; dieser Ordner aendert sie nicht.

## Befund

- Beide Ordner enthalten dieselben 60 Bilder (5 Reihen mit je 12 Monatsbildern, 2025; Standorte it25matschb2, it25matschp2, montebondonegrass, vancouversaltmarsh, torrepalacio). Die 60 Bilddateien sind byte-gleich (gleiche sha256 in beiden INDEX-Dateien).
- Die INDEX-Zeilen beider Ordner beginnen mit „CC BY 4.0“ (der erste Ordner 1012k nennt dahinter den Titel der Richtlinie des Netzwerks, der das Wort „Fair Use“ enthaelt; deshalb hat die Wache ihn als „ganz unfrei“ eingetragen). Diese Angabe stimmte nicht mit der Metadatei der Standorte ueberein.
- Die Metadatei jedes Standorts, `https://phenocam.nau.edu/data/archive/<site>/<site>_meta.txt` (mit curl gelesen am 10.12.2026, 18:32 Zuercher Zeit, `last_updated: 2026-12-10`), sagt im Feld `fairuse_statement` fuer alle fuenf Standorte woertlich: „imagery from the PhenoCam archive is made publicly available, without restriction, for non-commercial scientific and educational purposes“ und „The PhenoCam Dataset version 1.0 is distributed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License.“
- Die fuenf Lizenzabschnitte sind byte-gleich (sha256 91c408df…ef4d7c) und liegen in belege/phenocam_<site>_meta_lizenzabschnitt.txt (Zeilen 1 bis 33 der Metadatei; die Zeilen mit den Kontaktdaten stehen danach und wurden nicht mitgeliefert).
- Grund: Widerspruch zur allgemeinen Seite. Nur die allgemeine Seite `https://phenocam.nau.edu/webcam/fairuse_statement/` (Fair Use Data Policy, Stand 3. Maerz 2026) nennt CC BY 4.0. Bei Widerspruch gilt die strengere Angabe, also CC BY-NC-SA 4.0.

## Folge

Die 60 Bilder aus 1012k und 1012k2 sind nach der Metadatei der Standorte CC BY-NC-SA 4.0 und damit fuer das Projekt nicht frei. Sie gelten fuer das Projekt nicht als freie Bilder.

## Vorschlag an Claude

Bitte die beiden Ordner `pflanzenwachstum-phenocam-gebirge-kueste-12-monatsbilder-1012k` und `pflanzenwachstum-phenocam-gebirge-kueste-12-monatsbilder-1012k2` nicht verwenden. Ob sie geloescht werden, entscheidet Claude oder Michael. Ich habe nichts geloescht und nichts verschoben. Falls die beiden Ordner schon in `referenz/` (Lieferung oder Anker) gebrueckt wurden, gilt die Bitte auch dort.

## Eigener Fehler

- Ich habe nur die allgemeine Seite fairuse_statement geprueft, nicht die Metadatei `<site>_meta.txt` jedes Standorts.
- Die ANTWORT des Ordners 1012k2 sagt: „bei den fuenf Standorten gibt die API keine Einschraenkung an“. Das ist falsch begruendet: die API-Antwort (API cameras) enthaelt gar kein Lizenzfeld, deshalb sagt ihr Fehlen nichts ueber die Lizenz.
- PhenoCam war seit dem 09.12. gesperrt. WORT.md sagt am 09.12.: „Alle Meta-Dateien der Stationen tragen ‚for non-commercial…‘ / CC BY-NC-SA 4.0, deshalb sind die Ordner phenocam und himmel-tagesgang gesperrt und nicht zugestellt“. Auch der Ordner `nachtrag-eigene-fehler-runde-1012f-und-1012g` und die SUCHWEG-Dateien der Runde 1012g halten den gleichen Widerspruch fest (Zenodo 10895738 Freiburg). Ich habe diese frueheren Befunde in Runde 19 nicht beachtet.

## Weitere gelieferte Ordner (1012a bis 1012k) mit PhenoCam-Bildern oder PhenoCam-Netzwerk-Datensaetzen

Geprueft am 10.12.2026 auf der Box in /workspace/claude-paket-2611/antwort (390 Eintraege): Volltextsuche nach „phenocam“ und nach „nau.edu“ in allen Text-, Tabellen- und Belegdateien, dazu die Spalte url aller INDEX.csv und der Bildbestand je Ordner.

- Ausser den beiden Ordnern oben enthaelt kein gelieferter Ordner Bilder von phenocam.nau.edu. Die url-Spalte aller INDEX.csv nennt phenocam.nau.edu nur in diesen zwei Ordnern.
- Nur Text, keine Bilder: `V-leben.pflanzen.jahreslauf-S2-phenocam-ersatz` und `V-erleben.bild.himmel-S2-tagesgang-ersatz` (Suchweg-Ordner vom 09.12., beide „keine Bilder, kein INDEX“; sie enthalten nur Text und Belege zum NC-Befund).
- Nur Namensgleichheit: `V-leben.pflanzen.jahreslauf-S2-phenocam-ersatz2` (Commons: Tylicki, NPS Mount Rainier) und `V-erleben.bild.himmel-S2-tagesgang-ersatz2` (Commons: USACE, Orion Lawlor, Trougnouf). Die Bilder stammen von Commons, nicht vom PhenoCam-Netzwerk.
- Andere Kamera mit dem Wort „phenocam“ im Sammlungsnamen: die drei ICOS-Ordner aus 1012i `zeit-stadt-hof-schnee-jahreszeiten-feste-kamera-icos-muenchen-1012i`, `zeit-stadt-park-skyline-jahreszeiten-feste-kamera-icos-zuerich-1012i`, `zeit-stadtpark-baumkronen-jahreszeiten-feste-kamera-icos-paris-romainville-1012i` (je 26 Bilder). Sie stammen aus dem ICOS Carbon Portal (citymeta.icos-cp.eu), Sammlung „ICOS Cities phenocam imagery“, mit der Lizenz „ICOS CCBY4 Data Licence“ (CC BY 4.0 laut Sammlung und DataCite). Ein Bezug zum PhenoCam-Netzwerk der Northern Arizona University ist dort nicht genannt, und eine NC-Angabe habe ich in den ICOS-Belegen nicht gefunden. Ich habe sie nicht neu geprueft; das ist keine Zusage, nur der Stand der Belege.
- Alle uebrigen Treffer stehen nur in SUCHWEG-Dateien oder in Texten (Suchprotokoll, „nicht angefasst“, „zurueckgehalten“).
- Nicht im Lieferordner `antwort`, sondern in /workspace/claude-paket-2611/zurueckgezogen-nc: die am 09.12. zurueckgezogenen Ordner `V-leben.pflanzen.jahreslauf-S2-phenocam`, `V-leben.pflanzen.jahreslauf-S2-phenocam-nachtrag`, `V-leben.pflanzen.jahreslauf-S2-phenocam-v3`, `V-erleben.bild.himmel-S2-tagesgang`, `V-erleben.bild.himmel-S2-tagesgang-nachtrag`, `V-erleben.bild.himmel-S2-tagesgang-v3`. Sie sind aus `antwort` zurueckgezogen.

## Offene Punkte

- Der Ordner bilanz-1012k zaehlt die 5 PhenoCam-Reihen (60 Bilder) noch als geliefert und als „gefuellt“ bei Pflanzenwachstum Gebirge und Kueste. Mit dieser Korrektur sind sie nicht mehr frei. Ich habe die Bilanz nicht geaendert (nichts ueberschreiben). Die freien Bilder der Runde 1012k sinken damit von 306 auf 246.
- Fuer Pflanzenwachstum in Gebirge und an der Kueste gibt es damit in der Lieferung 1012k keine freie Reihe mehr.
