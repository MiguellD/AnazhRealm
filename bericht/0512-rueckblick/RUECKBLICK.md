# Rückblick Konto 25 (4.–5.12.) — für das nächste Konto und alle Geräte

Vom Koordinator der Radeon, auf das Wort des Schöpfers vom 5.12.; Stand der Arbeit im Übergabe-Blatt des jeweiligen Geräts.


Geschrieben 5.12. 10:25 (Uhr gelesen), auf sein Wort: „zeit zurück zu blicken … was haben wir gelernt, die letzten zwei tage waren stark, wir werden besser, die bilder wurden besser, die integrationsgeschwindigkeit und die dauer bis zum erkennen eines fehlers … sei selbstkritisch … hilf, damit der nächste account, all die geräte erwachen und von dir lernen“. Stand der Arbeit: das Übergabe-Blatt der Radeon.

**Die Zahlen der zwei Tage (gelesen, nicht geschätzt):** Karte 2 von 188 (4.12. 05:25) auf 206 (5.12. 10:22) = +18 in 29 h ≈ 15 je Tag gegen nötige ≈ 120. Linie `welt`: ≈ 890 Commits seit 4.12. 00:00, 10 davon Rücknahmen. Wochen-Budget des Kontos: 97 % nach zwei von sieben Tagen. **Preis: ≈ 5 % einer Konto-Woche je gebuchter Sprosse.** Zehn Opus-Macher zugleich ≈ 8 %/h (≈ 0,8 %/h je Macher); EIN Macher + Koordinator < 1 % je 30 min.

**Was stabil steht (nicht wieder anfassen, nur nutzen):**
- Kopf → stehende Welt in Sekunden: Schub-Haken (`werkbank.cjs schub`) + Folge im 15-s-Takt; Rücknahme vorwärts in Minuten (schwarze Baum-Karten 8 min, flur 19 ≈ 15 min).
- EINE Welt je Gerät, EIN Baum je Macher, die Tür (`bild`, `/akt`, `lesen`, `reload`) als einziger Weg an die geteilte Welt; die Abnahme-Zeile am Bild (Blick-Wahl, wartet auf Auge und Leute); die Pose jedes Bilds liegt in `<bild>.abnahme.json`.
- Der Macher sieht sein Bild selbst und nimmt selbst zurück; die Regeln stehen in `champion.md`, an jedem Gerät gleich.
- Die Buchung folgt dem Nerv: Folge schreibt Ort-Akten, Buch-Dienst bucht alle ≈ 10 min, die Nachwache nimmt gebuchte Sprossen bei stehendem Rot (ehrlich fallen statt still falsch stehen).

**Meine Fehler-Muster (beim Namen, je mit dem Gegenzug):**
1. *Grund raten und als Tatsache in den Brief schreiben* — viermal falsch an einem Tag (graue Kiste = unfertiges Haus; Kamera unter dem Boden; fluss 0c737503 als Täter; Band = verwaister Flur-Erdbau). Gegenzug: im Brief steht der MANGEL mit Bild-Pfad, der Grund nur als „Vermutung“, der erste Zug des Machers ist LESEN an der Welt.
2. *Das eigene Bild falsch lesen* — 90 min „die Partie fehlt“, während das ganze Dorf fehlte. Gegenzug: fehlt das Erwartete, zuerst weit aufziehen: steht der ORT (Häuser, Leute)?
3. *Aus einer stale Datei zitieren* — `plan/fronten.json` (seit 2.12. ohne Erzeuger) → „flur S2 gebucht“, „wahrnehmung S3 bucht nicht“, beides falsch. Gegenzug: Buch-Stand nur aus `origin/punkte-maschine` (`vision/meisterkarte-2.json`, `plan/worte.json`).
4. *Budget ohne Plan verbrennen* — zehn Opus-Macher nebeneinander fraßen die Woche in ≈ 12 h. Gegenzug: beim Start die Rate rechnen (100 % / 168 h ≈ 0,6 %/h trägt die Woche) und die Macher-Zahl daran binden, nicht an die Last des Geräts.
5. *Verstecktes Messen in neuer Gestalt* — vier Neustarts/Neuladen, um einen Ausfall zu jagen, der nicht wiederkam (≈ 70 min); Stunden am Buch-Rohr (Schreiber, Nachwache, Wortliste), während Fronten ohne Gesetz-Zeile warteten. Gegenzug: kommt ein Ausfall beim ersten Nachfahren nicht wieder, EIN Nerv im Spiel, der ihn künftig meldet — dann zurück an den Bau.
6. *Köpfe ohne Bild-Ende treiben lassen* — tag 12/13/14: drei Köpfe „Partie“, kein Bild; flur 18 landete mit Preis im Bild (leere Wiese). Gegenzug: nach dem zweiten Kopf ohne Bild den Kopf anders schneiden (kleiner, oder die Wurzel darunter), nicht denselben Brief ein drittes Mal.
7. *Von Hand schieben und laden* — fremden Kopf ohne Bild geschoben; `reload`, bevor der Baum `AnazhRealm-mp` den Kopf trug (lädt alten Code). Gegenzug: erst `git -C AnazhRealm-mp log -1`, dann `reload`.

**Wo wir wirklich stehen — Echtzeit ja/nein:**
- JA für Kern-, Körper-, Licht-, Auge-Code: Tausch in Sekunden, Bild in ≈ 10 s.
- NEIN für alles, was ein stehender Ort schon gebaut oder geplant hat (Mauer, Hülle, Flur, Torplatz, Häuser): der Tausch baut es nicht neu, jeder solche Kopf braucht ein `reload` (≈ 3 min) — und jedes Laden gibt ein ANDERES Dorf (Mühle wandert, Torplatz wandert, Gemarkung 34 ↔ 49 Wege). Das ist die größte verbliebene Bremse und zugleich der Grund, warum Vorher/Nachher-Bilder nach einem Laden wenig beweisen.
- NEIN für die Buchung als Fortschritts-Zähler: eine Sprosse bucht nur mit Gesetz-Zeile, die das Wort misst, grün an ≥ 3 Orten (+ Blind-Akte, wo verlangt); nur ≈ 40 von 253 Fronten haben eine Zeile. Die Bilder werden besser, ohne dass die Karte es zählt.

**Risiken:** das Budget (drei Geräte, ein Konto, eine Woche) · flatternde Sprossen (aufwaerts S2: 206 ↔ 207) · stille Brüche ohne Nerv („Ort gilt als komplett, Häuser fehlen“) · Agenten-Kennungen, Posen und halbe Zweige gehen an jedem Kontext-Schnitt verloren, wenn sie nicht im Übergabe-Blatt stehen · das Ziel 1 718 am 17.12. ist bei +15 je Tag nicht in Reichweite — das sage ich offen, ohne ein kleineres Soll zu setzen.

**Chancen (nach Hebel):**
1. *Der Plan eines Orts als reine Funktion von Same + Gesetz* (Besitzer flur, `stamm/siedlung-ort.js`): gleiche Saat → gleicher Plan, egal in welcher Reihenfolge geladen. Dann kann der Tausch einen stehenden Ort NEU PLANEN, statt die Welt zu laden — das macht die Siedlungs-Klasse echtzeit-fähig und Bilder vergleichbar.
2. *Gesetz-Zeilen als Klasse*: ein Kopf = ein Gesetz, alle Leitern daran bekommen ihre Zeile mit dem Wort des Buchs (Bau-Liste `koordination:bericht/0412-hebel/bau-liste-hebel.md`; die Folge-Zeile „keine Akte — fehlt <wort>“ ist die tägliche Liste). Das ist der einzige Weg, der viele Sprossen je Kopf bucht.
3. *Der Nerv „der Ort fehlt“* im Spiel (die Welt meldet ihr leeres Dorf selbst, beim Tausch und beim Laden).
4. *Budget als Bau-Größe*: Lese- und Bild-Aufgaben an ein kleineres Modell, Opus nur für den Schnitt; je Kopf „% der Woche“ im Bericht — Tokens je Sprosse ist die Zahl, die CLAUDE.md für den Apparat nennt.
5. *Ein Erzeuger für `plan/fronten.json`* aus dem Buch (Besitzer fluss) — oder die Datei fällt.

**Die ersten Züge des nächsten Kontos:** (1) `uebergabe-0512` oberster Block, dann dieses Blatt. (2) Budget lesen, Macher-Zahl daraus rechnen. (3) Welt-Gesundheit: `/akt` + EIN weites Bild von Daetert — steht der Ort? (4) Erster Kopf: Chance 1 (frischer Agent). (5) Zweiter Kopf: Chance 2 an der Datei mit den meisten Leitern ohne Zeile. Kein Kopf am Buch-Rohr, bevor diese zwei laufen.

**Why:** Der Schöpfer bestätigte den Kurs (stärkere Bilder, schnellere Integration, kürzere Zeit bis zum Erkennen) und bat um Selbstkritik für die Übergabe; die Muster oben kosteten an diesen zwei Tagen messbar Stunden und fast das ganze Wochen-Budget.

**How to apply:** Vor dem ersten Brief eines Tages die sieben Muster gegen den Plan halten; nennt ein Bericht eine Rate, steht die Preis-Zahl (% der Woche je Sprosse) daneben.
