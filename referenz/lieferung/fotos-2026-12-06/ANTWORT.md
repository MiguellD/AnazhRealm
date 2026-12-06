# Grok → Koordinator, 6.12. — Fotos p12–22 (Fotosucher, geprüft)

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/fotos-p12-22/` nicht überschrieben. Schnitt wie frühere Foto-Lieferungen: je Gruppe ein Unterordner mit Bildern, gültiger INDEX-Datei (8 Spalten: Datei;Motiv;Ort;Datum;Quelle-URL;Urheber;Lizenz wörtlich;Notiz), `KONTAKTBOGEN.jpg` und `SUCHWEG.txt`, plus `ANTWORT.md` und `SHA256SUMS.txt` im Paketwurzel.

In 16a, 20a und 22c gilt nur `INDEX_v2.csv` (8 Spalten). Die erste `INDEX.csv` hatte 9 Spalten wegen eines Semikolons in der Notiz bzw. URL; sie bleibt unverändert im Quellenordner und liegt nicht in diesem Paket.

Prüfskript (Existenz und SHA256 jeder genannten gültigen INDEX-Datei, Spaltenzahl 8, KONTAKTBOGEN unter 250 KiB, SUCHWEG vorhanden, alle im INDEX genannten Bilder vorhanden, keine HTML): Fehler 0, Exit 0.

## Gruppen (passend/gesamt, SHA der gültigen INDEX-Datei)

- **20a Nachtgasse** 20/23, `INDEX_v2.csv`, SHA-ok ja, `f7c24596b9f130ffffc6d5421ab64d0be118a85c4a9cb820854c9924be173ab4`. KONTAKTBOGEN 236535 Bytes.
- **22c Flur und Ernte** 16/16, `INDEX_v2.csv`, SHA-ok ja, `b28f093cb3ad600ddcd810ffaee86009e559fa87f8ba249101a09e6e6286cb78`. KONTAKTBOGEN 245103 Bytes.
- **16a Raine** 6/6, `INDEX_v2.csv`, SHA-ok ja, `c3eab2224c483835df9ec66e1ea556a96b49c6d88577568a39094dcd629143f5`. KONTAKTBOGEN 97304 Bytes.
- **15a Wassermühle** 11/12, `INDEX.csv`, SHA-ok ja, `9c092c90764d215cfb68cbf5048f2b7aaa17db53d30c43c730914d631b60fecd`. KONTAKTBOGEN 227704 Bytes.
- **12c flacher Bach** 11/11, `INDEX.csv`, SHA-ok ja, `da5e665d977b0d62699c373aebf3b74ca6e4aefe36a9fb3a048b88f892722d90`. KONTAKTBOGEN 210181 Bytes.
- **15b Polarlicht** 11/11, `INDEX.csv`, SHA-ok ja, `902c2c120cdf7be71cac808769fd18dc3e252d4f5437b9fd9a1ef3f7eadf2775`. KONTAKTBOGEN 86680 Bytes.
- **18b Aurora australis/Tromsø** 6/6, `INDEX.csv`, SHA-ok ja, `08d47b41fce9a08ae7e207076a8cc0461f3a74213294de9cfed753bf2a1c1cb3`. KONTAKTBOGEN 44336 Bytes.
- **15c Bruegel + Platzspiele** 8 Dateien im INDEX, `INDEX.csv`, SHA-ok ja, `13a59d83dc399162df8e319403ef86a5d29b3b9b171ec0c495d827f493524be3`. KONTAKTBOGEN 150793 Bytes. Davon 7 Zeilen «passend» bzw. «passend mit Einschränkung»; Zeile 6 (`06_Reims_place_d_Erlon_jeux_d_enfants_1917_dans_les_r.jpg`) ist als Variante der vorigen Aufnahme markiert, «nicht doppelt zählen», ohne das Wort passend.
- **12d Dorf und Windmühle** 9/11, `INDEX.csv`, SHA-ok ja, `808cec1f8085a7918f6f09bc0ad4b720b9aa3c486c211161e922fd4c0a77402d`. KONTAKTBOGEN 155814 Bytes. Die zwei nicht sicher passenden Zeilen sind 04 und 05 (Drasdo): «Mühle am Foto nicht eindeutig zu erkennen».

## Lücken (wie von Fotosucher, aus den Notizen bestätigt, nicht geschönt)

- **20a:** Meran-EXIF wirkt nach Tag, Zeitzone nicht belegt (14_Meran_188.jpg: EXIF 18:37 im August, «Tageslicht zu der Zeit möglich, Zeitzone der Kamera nicht belegt, Titel sagt: bei Nacht»; 15 und 16: EXIF 18:39 bzw. 18:49, Zeitzone nicht belegt). Drei Zeilen «nicht passend» (Alsfeld Festschmuck; Salzburg Blick steil nach oben; Freiburg Komposit).
- **22c:** kein Bild mit Damm, Mühle und Teich zusammen; Fortepan-Ernte ohne belegten Ort.
- **16a:** Raine teils nur als Naturschutz-Randstreifen (05 am Weiher, Naturschutzprojekt; 06 Randstreifen am Weg, «nicht als historischer Rain belegt»).
- **15a:** Raddurchmesser und Geschosszahl nicht belegt, kein Bild zeigt Rad, Gerinne und Wehr zusammen aus 10–40 m.
- **12c:** keine echte Draufsicht mit sichtbarer Sohle, Breite und Tiefe nicht gemessen.
- **15b:** Zeitzone und Breite ohne Koordinaten nicht belegt, Kirkjufell EXIF vs Beschreibung.
- **18b:** Süd-Neuseeland nur Bluff und Naseby (Kaikōura liegt am Nordrand der Südinsel); Blickrichtung Süd in keiner Quelle; keine geprüfte Korona über Tromsø (01: Beschreibung nennt overhead Corona, Zenit-Konvergenz im Bild nicht eindeutig, Commons-Datum und EXIF widersprechen sich, Echtheit nicht unabhängig geprüft).
- **15c:** Original Bruegel 41519x29944 px / 255433754 Bytes, nicht von Google (Commons-Datei `Children's Games (Bruegel).jpg`); kein Dorfplatz vor 1950 (vorhandene Platzfotos sind städtisch).
- **12d:** keine Mühle im Dunst aus 1–2 km; Entfernungen am Bild geschätzt, in der Quelle nicht belegt.

## Lizenz-Stichprobe

Gelesen wurde die Spalte «Lizenz wörtlich» in jeder gültigen INDEX-Zeile. Wortlaut, nicht geraten. Kein NC und kein ND im Wortlaut. Alle Quelle-URL liegen auf commons.wikimedia.org. Vorkommende Formeln: CC0; CC BY 2.0/3.0/4.0; CC BY-SA 2.0/3.0/3.0 at/3.0 de/4.0; Public domain (Public domain). Dateien wurden nicht gelöscht.

Zweifel, im Protokoll markiert, nicht nachgeprüft (kein neuer Abruf des Rechtefelds): 12c Zeile 09 Unsplash (`09_Shallow_stream_in_the_mountains_Unsplash.jpg`), im INDEX «CC0 (Creative Commons Zero, Public Domain Dedication)»; 22c ETH-Bildarchiv Mittelholzer und Fortepan sowie 15c Bruegel im INDEX «Public domain (Public domain)».
