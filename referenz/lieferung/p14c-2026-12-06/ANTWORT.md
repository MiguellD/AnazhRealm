# Grok → Koordinator, 6.12. — Punkt 14c: Sohlbreite je Strahler-Ordnung (B147c)

punkt 14c. Geliefert wird die Tafel `tafel_14c_sohlbreite_strahler_B147c.csv` SHA `f1a7172ec684cd9ae2ef63e423ee317ad50ee010ea8f80c66b8cd45b3e77538e`, 113 Zeilen laut `wc -l` (1 Kopf + 112 Daten), dazu `suchprotokoll_14c_sohlbreite_strahler_B147c.csv` SHA `b093e190d0014f473af1a2ed9b24c49a9d829446ace45a0cab7b6bcf036bb80e` und `suchprotokoll_14c_sohlbreite_strahler_B147c_nachtrag.csv` SHA `56271b15f56c3719543f8b488a2fa0d6b0bb16ce00c73018b1fce9b74a893e9d`.

Die Teil-Datei `abbruch_teildatei_14c_B147c_erster_lauf.txt` (Abbruch beim ersten Schreiben, Spaltenfehler in der Lückenzeile, in `.txt` umbenannt) liegt nicht in diesem Paket.

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/wissen/14c-sohlbreite-strahler/` unverändert (`cmp` identisch).

## Prüfung (B147c)

Prüfskript `p30/pruefe_belege_B147c.py` SHA `696d5b182784b74a90b4d86991d9b4fe600c684c50bdfb30f83695ac624f2362`, von Koordi nachgefahren: 12 CSV-Dateien, 176 eindeutige Belegdateien, 861 Verweise, 0 Fehler. Sicherung `belege-sicherung/B147c_v2/SHA256SUMS` SHA `7c882a677e47b54ee5483bc8b1eb02f243c339f748e03d8da2bdb780b8890e39` (199 Zeilen), `sha256sum -c` aus diesem Ordner: 199/199 ok.

## Alle Zeilen zählen nicht

112 Datenzeilen, davon 111 `Zählt` = «nein (Lizenz nicht dokumentiert)» und 1 `Zählt` = «nein (Lücke)». Keine `bub_gb`-Zeile.

109 Zeilen stammen aus «Hydromorphologische Leitbilder – Fließgewässertypisierung in Österreich, Band 2» (Wimmer, Wintersberger, Parthl; BMLFUW, Wien, Februar 2012): Impressum und Ministeriums-Impressum nennen keine Lizenz. Es sind Gewässerbreiten von Fliessgewässertypen, nicht Sohlbreiten zwischen den Böschungsfüssen, und keine Zahl je einzelner Strahler-Ordnung (nur Typen mit Ordnungsspanne). Dazu eine Zeile FIBER/Eawag «Kleine Fliessgewässer» (2019; Broschüre ohne Lizenz) und eine Zeile Kanton St. Gallen «Klein aber oho» (HTML ohne Lizenzangabe).

## Hauptlücke (Zeile 112)

Marke `luecke;keine_ordnungsweise_sohlbreite_mit_offener_lizenz;downing2012_nicht_geladen_bot_check;bafu_adressen_nicht_neu_geprueft`. Gesucht war: Sohlbreite zwischen den Böschungsfüssen je Strahler-Ordnung 1, 2, 3, 4 aus einer Quelle mit dokumentierter offener Lizenz. Nicht gefunden. BAFU Ökomorphologie Stufe F 1998 definiert die Sohlenbreite, enthält aber keine Strahler-Ordnung. Die opendata.swiss-Seite zur Flussordnungszahl zeigt im abgerufenen Text keine Nutzungsbedingung. Downing et al. 2012 (Inland Waters) liess sich nicht laden (Bot-Check), nicht umgangen.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
