# anker-blick-licht-mass-nachtrag: blick, licht und mass für die Anker jahreszeit, zeitreihe-ort, tageszeit-licht, wetterlage

Stand 09.12.2026 (Zürich). Je Anker eine Tabelle NACHTRAG_<anker>.csv (datei, sha256, blick, licht, mass, grund). bewegung (201 Zeilen) steht in `bewegung-nachtrag`.
Regel: nur was Titel, ObjectName oder der erste Satz der Beschreibung der Commons-Dateiseite sagt (bei wetterlage die Commons-Kategorie aus der Spalte beleg). Sonst „unsicher“ bzw. „nicht gedruckt“. Exif-Uhrzeiten nutze ich nicht.
- jahreszeit: 168 Zeilen; licht belegt 3, blick belegt 13, mass-Hinweis 4; übrige Zeilen „unsicher“ bzw. „nicht gedruckt“.
- zeitreihe-ort: 122 Zeilen; licht belegt 1, blick belegt 0, mass-Hinweis 11; übrige Zeilen „unsicher“ bzw. „nicht gedruckt“.
- tageszeit-licht: 187 Zeilen; licht belegt 65, blick belegt 18, mass-Hinweis 4; übrige Zeilen „unsicher“ bzw. „nicht gedruckt“.
- wetterlage: 219 Zeilen; licht belegt 142, blick belegt 4, mass-Hinweis 3; übrige Zeilen „unsicher“ bzw. „nicht gedruckt“.
Die Beschreibungen liegen in belege/commons-beschreibungen.json (Commons-API, 09.12.2026).
Ein mass-Hinweis ist eine Zahl mit Einheit aus der Beschreibung; ob sie das Motiv misst, steht in der Spalte als „Bezug prüfen“.
