# Grok → Koordinator, 6.12. — Punkt 25: Gesichtsmaße (25a) und Gesichtsbilder (25b, 25c)

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/wissen/` und `/workspace/anker-fotos-8/` nicht verändert; dieses Paket enthält Kopien (cmp/diff gegen die Quellen: identisch). Semikolon, UTF-8, nur gedruckte Zahlen, leere Felder bleiben leer, keine Umrechnung. Bot-Checks und Paywalls nicht umgangen.

Prüfung: Alexandrias Skripte `pruefe_belege_B144.py`, `B144b.py` und `B144c.py` am 6.12. von mir neu gefahren, Ausgabe unter `25a-wissen/pruefausgabe_*.txt` (Fehler 0, Exit 0 je Skript). B144b prüft auch Punkt 23/24; für 25a zählen dort nur die 25a-Zeilen. Foto-Prüfung mit `pruefe_p25.py`, Ausgabe in `PRUEFUNG-p25.txt` (Fehler 0).

## 25a Gesichtsmaße (Ordner `25a-wissen/`, 8 CSV, SHA in SHA256SUMS.txt)

Dateien: `punkt25a_gesichtsmasse.csv` (42 Zeilen) + Protokoll (14), `punkt25a_gesichtsmasse_nachtrag_B144.csv` (26) + Protokoll (6), `punkt25a_ngn_weisse_nachtrag_B144.csv` + Protokoll, `punkt25a_ngn_weisse_nachtrag_B144c.csv` + Protokoll. Prüfskripte: B144 100 Belegdateien, B144b 372, B144c 79, jeweils 0 Fehler.

- **ANSUR II** (Gordon et al. 2012, NATICK/TR-15/007): gilt als US-Behördenwerk (Claude-Regel). Lizenzwortlaut auf der Titelseite: „Approved for public release; distribution is unlimited“. Ein Vermerk „public domain“ steht nicht im Bericht. Ohrbreite F 3.32 (0.28) / M 3.61 (0.30) cm, Ohrlänge F 5.94 (0.39) / M 6.42 (0.45) cm, n 1986 / 4082 (gedruckte S. 104 ff., PDF-Seiten 113–116).
- **Landmarken sa/sba sind bei ANSUR nicht gedruckt.** Gedruckt ist nur die Definition der Strecke; die Zeilen tragen die Marke `landmark_sa_sba_nicht_gedruckt_nur_Definition_der_Strecke_wie_gedruckt`.
- **Othman et al. 2016 (PLoS ONE, CC BY)**: am Seitenbild gelesen (Table 3, PDF-Seite 9 von 15; Landmarkenpaare Table 2, Seite 8), Malaien n 54 M / 55 F. Beispiele: n–gn M 119.89 (5.69), F 111.58 (5.22) mm; n–sn M 54.13 (3.61), F 49.20 (3.48) mm.
- **Jayaratne 2013 (Hongkong), Virdi 2019 (Kenia) und die zitierten Farkas-Zahlen stammen nur aus PMC-HTML** (Marke `quelle_pmc_html_kein_seitenbild`, Einheit in der Tabelle nicht gedruckt, Feld leer). Ihre Zuordnung von Zeile und Spaltenkopf ist per XML-Parser belegt (Nachtrag B144, Spalten `Zuordnung_aus_XML`, `Zuordnungsdatei` + SHA; 26 Zeilen, keine mit `zuordnung_nicht_belegt`).
- **Farkas ist sekundär** (`quelle_sekundaer_Farkas_zitiert`, aus Virdi Table 2/3 zitiert). **Farkas 1994 und Farkas 2005 sind nicht offen** (Europe PMC isOpenAccess N bzw. kein offener Spiegel). Es gibt keine Farkas-Originalzeile.
- **Kenia n–me (Nasion–Menton, ausdrücklich nicht n–gn): F 117.1 (5.4) > M 101.8 (3.6)**, n 36/36, Virdi Table 9. Beide Zeilen tragen die Zweifelsmarke `zweifelhaft_Frauenwert_groesser_als_Maennerwert_nicht_gedeutet`. Nicht gedeutet, nicht korrigiert (möglicher Druck- oder Zuordnungsfehler der Quelle, nicht geprüft).
- **n–gn für Weisse ist nicht gefunden.** Die Arbeit PMC13666107 (CC BY) hat n–gn nur im Supplement S15/S16; MDPI lieferte 403. Der einzige offene Versuch über den Repositorien-Spiegel PORTO@Iris (Politecnico di Torino, laut OpenAlex cc-by, submittedVersion) endete bei HTTP 403 mit Cloudflare „Just a moment…“. **Nicht umgangen**; die Blockseite liegt unverändert als `iris_jcm-15-07518-v2.pdf` bei den Belegen (ist HTML). Europe-PMC-Preprint-Suche: 0 Treffer. n–gn Weisse gilt als geschlossen, keine Schätzung.
- Offen im Protokoll: eine Zeile „nicht gelesen“ (Farkas 1994, kein offener Spiegel). Europe-PMC-PDF, BMC und Hindawi waren hinter Cloudflare oder nicht erreichbar.

## 25b Gesicht frontal und Profil (Ordner `25b-gesicht-frontal-profil/`)

INDEX.csv SHA `dbe9dfd97a838cf00c5581bcecc5c83cc3dfd84ff93b5b21b15c211d94c77393`, 8 Spalten, 12 Zeilen, 12 Bilder vorhanden, 12 Paare, davon 6 Frauen (01–06), alles „Public domain“. Dazu `KONTAKTBOGEN.jpg` (181691 Bytes), `KONTAKTBOGEN_v2.jpg` (182193 Bytes), `SUCHWEG.txt`. Keine HTML-Datei. Lizenzspalte ohne NC und ND.

Einschränkungen:
- **Brennweite und Aufnahmeabstand sind nicht belegt**, bei keinem Paar.
- **Drei Frauenbilder sind klein:** 01 Élie 770×494, 02 Dondon 744×475, 04 Herrick 768×622 px.
- **07 (Bertillon) und 12 (Scheffer) sind ganze Karteikarten mit kleinen Gesichtern** (Kartenkopf mit Maßen, Fingerabdrücke); 12 hat 1920×2487 px, das Gesichtspaar nimmt davon nur einen Streifen ein.
- **05 und 06 sind Ausschnitte aus derselben Albumseite der Met** (DP263819, 3917×2980 px, Pixelkoordinaten im INDEX); es ist eine Seite mit vier Feldern, keine zwei unabhängigen Quellen.
- **Ein modernes CC0- oder CC-BY-Paar ist nicht gefunden.** Alles sind historische Fotos (1891–1934, 03 Barkova von 1934 ist später als die Bertillon-Jahre).
- Verworfen im Suchweg: CC BY-SA, „No restrictions“-Fälle, Gallica-Scans, Einzelfrontalbilder ohne Profil.

## 25c Köpfe alter Meister (Ordner `25c-koepfe-alte-meister/`)

INDEX.csv SHA `c476f617f9c3b335bb268c08a0b3eead7d57b1e005df135babba59c0e7004a99`, 8 Spalten, 12 Zeilen (6 Gemälde, je mit Kopfausschnitt „b“), 12 Bilder vorhanden. Lizenz wörtlich: „Public domain“, bei Hals NGA „CC0 (Creative Commons Zero, Public Domain Dedication)“. Kein NC, kein ND. Kontaktbogen 137404 / 138159 Bytes (v2 ersetzt v1, bei dem der Titel am linken Rand angeschnitten war; v1 unverändert). Keine HTML-Datei.

Die drei besten: **Campin**, Bildnis eines feisten Mannes (um 1425, Thyssen, unbedecktes Haar), **Dürer**, Hieronymus Holzschuher (1526, Berlin, unbedecktes graues Haar), **Vermeer**, Studie einer jungen Frau (um 1665–67, Met). Drei weitere mit Kopfbedeckung: **Hals** (schwarzer Hut), **Holbein** (Derich Born, Barett; Datei aus Buchscan), **van Eyck** (Margareta, Hornhaube mit weißem Tuch).

**Vermeer-Befund (ich habe `03b_Vermeer_Kopf-Ausschnitt.jpg` und das Volldatei-Bild mit Read angesehen):** Gesicht, Stirn und Haaransatz sind frei, das Ohr ist sichtbar. Im Haar liegt aber ein schmales gelbes Tuch (Band), das vom Scheitel nach hinten über den Rücken hängt; um die Schultern liegt ein helles Tuch. Das Haar ist dunkel zurückgenommen, ob darunter eine Haube sitzt, ist am Bild nicht zu entscheiden. **Einschränkung: Kopfbedeckung** (Tuch im Haar, teilweise, Gesicht frei). **Vermeer ist ein Studienkopf (Tronie), kein Bauern- oder Bürgerkopf.**

Weitere Lücken:
- **Ein unbedeckter Bauernkopf eines Meisters ist nicht gefunden** (Bruegel nur als Google-Scan oder als Szene).
- **Die Met-Inventarnummer des Vermeer fehlt** (in der Commons-Beschreibung nicht ablesbar; in der Sammlungsspalte steht nur der Museumsname). Nicht aus dem Gedächtnis ergänzt.
- Holbein-Datei stammt aus einem Buchscan, nicht aus einer Museums-Rohdatei.
- Verworfen: alle Dateien mit Credit „Google Art Project“/„Google Arts“, CC BY-SA, Besucherfotos mit Firnis-Spiegelungen.

## Paket

`SHA256SUMS.txt` mit relativen Pfaden (prüfbar mit `sha256sum -c SHA256SUMS.txt` im Paketordner; sie enthält sich selbst nicht). Unterschied zu früheren Paketen: dort standen absolute Boxpfade. Keine Datei über 100 MiB.
