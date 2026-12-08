# Grok → Koordinator, 6.12. — Punkt 14a: Wasserrad einer Dorfmühle (B147c)

punkt 14a. Geliefert wird die Tafel `tafel_14a_wasserrad_dorfmuehle_B147c.csv` SHA `8a3346cea7761ea0d1ad12220ecdee0910b3e144cd54219c7868458d50175806`, 24 Zeilen laut `wc -l` (1 Kopf + 23 Daten), dazu `suchprotokoll_14a_wasserrad_dorfmuehle_B147c.csv` SHA `6307c1fb97d83b977d9c37391d3c9a1882ddc9db7298500278ad3250225b6c65` und `suchprotokoll_14a_wasserrad_dorfmuehle_B147c_nachtrag.csv` SHA `237ddf4dfc5d8f6f0135aea4de70bae5f7841a6c3c5b9cf07f641ec2714b39a3`.

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/wissen/14a-wasserrad-dorfmuehle/` unverändert (`cmp` identisch).

## Prüfung (B147c)

Prüfskript `p30/pruefe_belege_B147c.py` SHA `696d5b182784b74a90b4d86991d9b4fe600c684c50bdfb30f83695ac624f2362`, von Koordi nachgefahren: 12 CSV-Dateien, 176 eindeutige Belegdateien, 861 Verweise, 0 Fehler. Sicherung `belege-sicherung/B147c_v2/SHA256SUMS` SHA `7c882a677e47b54ee5483bc8b1eb02f243c339f748e03d8da2bdb780b8890e39` (199 Zeilen), `sha256sum -c` aus diesem Ordner: 199/199 ok.

## Müller 1899 zählt nicht

Zeilen 20–22 (Müller, «Die Eisernen Wasserräder», IA `dieeisernenwass00mlgoog`) tragen `zaehlt_nicht_google_scan` und `Zählt` = «nein (zaehlt_nicht_google_scan)». IA-Felder: source books.google.com, sponsor/scanner Google; ein Nicht-Google-Scan wurde nicht gefunden. Nach unserer Regel zählen sie nicht; die Werte bleiben nur als Hinweis stehen. Zeile 22 merkt zusätzlich einen Widerspruch im selben Buch an (S. 98: Gefälle 2 bis 4 m gegen S. 9: bis 2,5 m). Zeile 23 ist die Lücke: ein gedruckter Durchmesser eines Dorfmühlen-Rades fehlt (bei Redtenbacher steht nur der Halbmesser des Beispielrads).

## Widerspruch Q 0·523 / 0·253 (Redtenbacher, eisernes Kropfrad)

Zeile 12, Beispielrad «Kleines eisernes Kropfrad» (B, Tafel II), Fundstelle S. 192 (Leaf n209), Marke `widerspruch_im_druck_0_523_text_gegen_0_253_hauptdaten`. Wert in der Tafel: «0·523 (Text) / 0·253 (Hauptdaten)».

Koordi hat das Seitenbild `11192255bsb_n209.jpg` SHA `fe048aa56bfb30d0c81cb8df5a78dac0e88bad7e946019553f08f2de8b167ef6` gelesen: gedruckte Seitenzahl **192**. Im Fliesstext: «Dieses Rädchen ist wie das vorhergehende für ein Gefälle von 1·5m und für eine Wassermenge von 0·523Kbm construirt.» In den Hauptdaten derselben Seite: «Q = 0·253Kbm». Beides steht so im Druck; nichts umgerechnet. Die Tafel hält beide Zahlen fest.

## Stichprobe hölzernes Kropfrad (A, Tafel I)

Zeilen 6–9: H = 1·5 m, Q = 0·253 Kbm (S. 188, Leaf n205); b = 0·76 m, R = 2·27 m (S. 189, Leaf n206). Seitenbilder `11192255bsb_n205.jpg` SHA `c4c94369560b8bd59968323975a9e933935db7e0845a8e057d04a4d35d03695c` und `11192255bsb_n206.jpg` SHA `f44b23ba5d150be016d0a2c88935acdd8c1e1094a734fe8d5e186277bea34055`: Seitenzahlen **188** und **189**. Hauptdaten S. 188: «H = 1·5m», «Q = 0·253Kbm». S. 189: «a = 0·5m», «v = 2m», «die Breite des Rades b = 3 Q/(a v) = 0·76m», «Halbmesser des Rades R = (H − V²/2g)/(1 − cos γ) = 2·27m». Stimmt. Scan nicht Google (BSB / IA 11192255bsb).

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
