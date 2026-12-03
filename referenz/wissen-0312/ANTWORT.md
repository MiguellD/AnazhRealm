# Wissen 3.12.2026 (Alexandria, Teil C und Zahlen-Fragen)

Zielordner `/workspace/claude-paket-2611/antwort/wissen-2026-12-03/`. Vor dem Anlegen geprüft: `ls -d` meldete "No such file or directory", der Ordner existierte nicht. Nichts außerhalb dieses Ordners geschrieben, Bestand wissen/zip nicht berührt, Laptop nicht beschrieben, B137 nicht fortgesetzt. Arbeitsdateien lagen nur in /tmp/w auf der Box.

Tabellen (Semikolon): C9_laufendes_system.csv, C10_reflex_statt_pruef_lauf.csv, OMEN_a_kunststrasse.csv, OMEN_b_dorf_abstand.csv, Punkt5_gefaelle_treppe_netz.csv, sonne_alter.csv, punkt8_sonne_nicht_frei.csv, suchprotokoll.csv.

**C9 – am laufenden System bauen.** Teilweise belegt.
- Erlang: belegt (Apache-2.0). Zwei Fassungen je Modul (current/old); die dritte Fassung entfernt old und beendet die Prozesse darin. Wechsel nur per voll qualifiziertem Aufruf m:loop(). Dauer des Tauschs: nicht genannt.
- Pharo: Bild plus .changes, Mehrautoren-Weg über Git; keine Ordnungsregel im Bild genannt. Teilbeleg (CC BY-SA 3.0).
- Roblox: Live Scripting gleichzeitig im selben Script, Drafts-Modus mit Commit. Autosave 4 min (Abschnitt Save and publish) bzw. 5 min (Live Scripting) – die Quelle widerspricht sich. Falle: Autosaves anderer überschreiben ein Zurückdrehen. CC BY 4.0.
- Croquet: EINE Reihe (Reflektor stempelt, alle Replikas bekommen dieselben Ereignisse in derselben Reihenfolge); Heartbeat 20 Takte/s; Falle: Modell muss in sich abgeschlossen und deterministisch sein. Lizenz nur über das Paket (Apache-2.0), die Doku-Seite hat keine eigene Zeile: Lizenz offen, vorsichtig behandeln.
- Unreal und Figma: keine freie Quelle, nur Titel. Figma "letzter Schreiber je Eigenschaft, Server als Autorität" nur aus dem Gedächtnis, kein Beleg.
- Gemessene Dauer eines Tauschs: in keiner freien Quelle gefunden.

**C10 – Reflex statt Prüf-Lauf.** Belegt für drei Quellen.
- salsa (Apache-2.0 OR MIT): Eine getrackte Funktion merkt sich ihre Abhängigkeiten und die Revision ihrer letzten Änderung. Backdating: gleiches Ergebnis, Abhängige rechnen nicht neu. Durability: nur LOW geändert, HIGH-Zweige werden nicht abgelaufen. Eine Zahl für den Ruhezustand gibt es nicht.
- Build Systems à la Carte (CC BY 4.0): Minimalität und Early Cutoff (Shake, Bazel ja; Make, Excel nein). Einzige Zahl: Excel speichert ein Dirty-Bit je Zelle.
- Adapton: nur Rust-Doku (MPL-2.0), Zahl nicht gefunden; die Paper sind nicht frei, nur Titel.
- Reflexbogen: Wikipedia, CC BY-SA. Weg Rezeptor–Rückenmark–Muskel ohne Gehirn; Gegenspieler werden per Interneuron gehemmt (Glycin). Keine Zahl. OpenStax ist NC, nicht verwendet.

**OMEN (a) – Jahr und Kronenbreite der Kunststraße.** Belegt, sekundär über Wikipedia (CC BY-SA). Chaussee Berlin–Potsdam 1791–93: Steinbahn 5,10 m, Gesamtbreite 17,50 m (davon Sommerweg 3,70 m). Neu angelegter Abschnitt 11,3 m. Preußische Anweisung von 1814: 8,80 m. Pierer (1857): 24–30 Fuß, also 8–10 m. McAdam: 30 ft (9,14 m). Erste preußische Chaussee Magdeburg–Leipzig: Baubeginn 1788. Das Jahr des Teers wurde nicht gesucht.

**OMEN (b) – Abstand Dorf zur Fernstraße.** Nicht gefunden. Suchweg im Protokoll. Treffer gibt es nur für römische Siedlungen und aus nicht frei lizenzierten Quellen. Das Band 1000 m bleibt damit ungeprüft.

**Punkt 5 – Gefälle, Treppe, Wegenetz.**
- Gefälle: Entwurfsgrenze 6 % (Chaussee Berlin–Potsdam, nach Liman 1993) und 3–5 % (Pierer 1857). Das ist eine Entwurfsregel, kein Messwert für einen Karrenweg. Teilbeleg.
- Gasse zur Treppe: ab 20° Neigung Treppe, darunter Rampe. Umgerechnet 36 % (Rechnung von mir). Bequemste Treppe 17/29 cm (etwa 30°).
- Wegenetz je Ort in km: nicht gefunden. Die BFS-Tabelle Straßenlänge je Gemeinde ließ sich nicht abrufen (403 bzw. HTML statt Daten), ich habe es nicht umgangen.

**Punkt 8 – Sonne über das Alter.** Teilbeleg aus Wikipedia "Sun" (CC BY-SA), sonne_alter.csv.
- Beginn Hauptreihe: 0,677 L☉, 5620 K. Heute: 1 L☉, 5772 K.
- Spitze des Rote-Riesen-Asts: Radius 256 R☉, Leuchtkraft nur "mehr als 1000×".
- Spitze AGB: bis 5000 L☉, 179 R☉.
- Lücken sind leer gelassen, nichts interpoliert. Bahcall 2001, Schröder & Smith 2008 und Sackmann 1993 sind nicht frei: nur Titel. Ihre Zahlen stehen nicht im Bestand.

Gedächtnisaussagen sind in den Tabellen nur als solche markiert (Figma).
