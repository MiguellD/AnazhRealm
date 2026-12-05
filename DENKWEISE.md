# DIE DENKWEISE — ein Blatt für alle drei Geräte und jedes Konto

FEST · 05.12. · Radeon, OMEN und GTX 1050 haben gelesen, widersprochen und ergänzt (unten „Stimmen der Geräte“). Entwurf 1 war 50575753. Geändert wird dieses Blatt nur, wenn ein Satz sich an der Arbeit als falsch zeigt — dann offen, mit dem Fall.

**Woher.** Worte des Schöpfers: 2.12. „exponentiell besser … minimale messung, maximale iteration, hebung der qualität von den kleinsten stufen, tiefsten gesetzen der assets, hoch von mikro zu makro“ · 4.12. „wenn du jetzt lineare punkte jagst werden wir das ziel nicht erreichen … du musst hebeln“ · 5.12. „du bist wie ein dopaminjunkie, konsument der punkte, statt ein wahrer macher und innovator, der das system selbst, die ziele als werkzeug nutzt, und nicht sklave davon wird“ · 5.12. „wir wollen die denkweise endlich stabilisieren, festigen, sofern sie korrekt … seid ein team“.

**Warum ein eigenes Blatt.** Die Denkweise ist nicht neu. Sie stand am 2.12. schon in unseren Blättern („Asset auf der Prüfbühne → eine Szene → Welt“) und ist binnen drei Tagen unter Tages-Taktik gerutscht: jedes Konto schrieb seinen Stand ÜBER sie, und was oben steht, lenkt. Dieses Blatt steht darum für sich, bleibt kurz und wird von keinem Stand-Block überdeckt.

## Sieben Sätze

1. **Macher, nicht Punkte-Konsument.** Das Ziel (Karte 2, 1 718 am 17.12.) ist ein Werkzeug: es zeigt, welche Fähigkeit der Welt fehlt. Es ist nie Tages-Quote, nie Hochrechnung, nie Druck.
2. **Der Prozess ist das Produkt.** Es gewinnt, wer den nächsten Kopf billiger macht. Jeder Kopf hinterlässt ein Werkzeug — ein Bauteil, einen Materialkennwert, eine Oberfläche, einen Nerv, einen Griff der Werkbank —, das jeder Macher an jedem Gerät nutzt. So wächst es exponentiell; die Sprossen fallen dann in Klassen.
3. **Von Mikro zu Makro: der kleinste Ort, der die Wahrheit zeigt.** Gesetz im Kern → Werk im leichten Studio, neben Referenz, Quelle und Profi → eingefädelt in die Welt an EINEM Ort → das Bild im Spiel nimmt ab. **Das Studio prüft das Werk** (Gestalt, Maß, Gesetz), **die Welt prüft das Bild** (Licht, Stoff, Nachbarschaft) — ein Studio kann anders rendern als das Spiel. Die ganze Welt ist die Abnahme, nie der Werktisch.
4. **Das System schärfen, nichts daneben bauen.** Kein Messplatz, keine Extra-Welt, keine Sonder-Saat, keine Schleife „zur Sicherheit“. Was wir zum Arbeiten brauchen — Reisen durch Raum und Zeit, Erkennen von Saat und Änderung, das Melden eines Bruchs —, ist eine Fähigkeit des Spiels und wird dort gebaut. Verlangt das Wort einer Sprosse selbst eine Reihe („50 Saaten“), ist sie Messung, kein Ritual: sie läuft als reine Funktion im Kern in Millisekunden, nie durch den teuren Weg.
5. **Echtzeit — ein Tausch ist ein Zug.** Alle Dateien einer Änderung zusammen, gebucht oder im selben Akt zurück. Der Fehler zeigt sich sofort, ein Bruch geht in Minuten vorwärts zurück, und bei Rot prüft jeder zuerst den eigenen gelandeten Kopf. Was der Tausch nicht neu ableitet (stehende Orte), ist eine fehlende Fähigkeit des Systems (Satz 4), kein Anlass für ein Ritual.
6. **Lesen, sehen, ehrlich sein.** Quelle und Profis lesen statt raten; den Mangel nennen, den Grund als Vermutung; das eigene Bild selbst ansehen; halb heißt halb. Konsum zählt erst am echten Leser in der laufenden Welt.
7. **Ein Team in Ruhe.** Drei Geräte, je ein Buch, jedes entscheidet selbst; eine Zeile genügt; keines wartet, keines treibt das andere. Marathon, kein Sprint — der Mut kommt aus der Verifikation, nicht aus der Eile.

## Rückfall-Zeichen (wer eines an sich sieht, hält an und nennt es beim Namen)

- Ich rechne eine Rate, einen Abstand, einen Preis je Punkt — oder schreibe „heute müssen es n sein“.
- Ich prüfe ein Werk zuerst in der ganzen Welt, lade sie neu, um etwas zu sehen, oder suche dort die Kamera.
- Ich baue eine Station, einen Leser, eine Sonder-Lage, eine Wiederhol-Reihe, „um sicher zu sein“ — oder verlange vom Macher ein zweites Nachher.
- Ich schreibe einen Grund in einen Brief, den ich nicht gelesen habe.
- Ich gebe denselben Kopf ein drittes Mal aus, ohne ihn anders zu schneiden.
- Mein Bericht zählt Landungen, Akten, Gates oder Budget statt Werk, Werkzeug und Bild.
- Ich nenne Konsum, den nur ein Prüfstand gelesen hat — oder ein Prüfstand schaltet eine Methode stumm, die im Spiel mitliest (GTX).
- Ich lese ein Bild als Befund, das kurz nach dem Laden entstand oder dessen Kamera ich nicht kenne — erst `/akt` und `_weltOffen()`, die Pose steht in der Abnahme-Zeile (GTX, Radeon).

## Was das für die Arbeit heißt

- **Der Brief** nennt fünf Dinge: das Gesetz · den Werktisch (welches Studio) · die Referenz (Bild, Quelle, Profi mit Zahl) · das Werkzeug, das bleibt · den EINEN Ort der Einfädelung.
- **Das EINE Werkzeug, das alle drei Geräte unabhängig nannten, steht seit 5.12. an der Linie (welt fe5a45a3): der Griff „Studio“ an der Werkbank.** `node scripts/werkbank.cjs studio <name> [eval|lesen|bild|tausch|ende]` öffnet die leichte Seite `worlds/<name>/index.html` aus dem EIGENEN Baum, ohne Welt (Halter an der Studio-Tür :4470, eigener Statik-Server); `bild --neben <referenz>` legt Studio und Referenz in EIN Bild; eine geänderte Datei lädt beim nächsten Ruf von selbst neu. Gemessen: Edit an `vehicle-core.js` → Bild 3,9 s (vorher ≈ 10 s heißer Tausch in der Welt, ≈ 180 s Neuladen für einen stehenden Ort). Gelesen dabei: `worlds/garage` lädt three/webgpu und `welt-licht.js` wie das Spiel, `worlds/tetrapoda` three r128 mit eigenem Licht. Halb: die Saat reist mit (`--werk`), aber kein Studio liest sie (`worlds/garage/garage.js:750` und `:242`, `worlds/tetrapoda/tetrapoda.js:119` und `:238` — Bücher von OMEN und GTX); die Pose wird gelesen, noch nicht gesetzt (in Arbeit bei fluss).
- **Der zweite Griff: `werkbank blick`** — der Frame des Spielers nach dem letzten Pass, ohne eigene Kamera-Wahl, mit Pose, `/akt` und `_weltOffen()` in der Antwort; er verweigert, solange die Welt nicht steht. Vorlage: `bericht/0512-werkzeug/blick-spieler.cjs` der GTX (77759a78); fluss fädelt sie ein, dann fällt die Vorlage.
- **Fähigkeiten des Systems, die fehlen** (gebaut im Spiel, nicht daneben): der Tausch als Zug · das Erkennen der Änderung, sodass ein stehender Ort sich neu ableitet (ferne Hülle, Mauer, Flur, Torplatz) · der Nerv „fern gebaut/alt je Takt“ im `/akt`.
- **Erste Werke im Studio:** Fahrzeuge in `worlds/garage` gegen die Maß-Hülle (OMEN) · Hülle, Los und Fenster in `worlds/huelle` und `worlds/fachwerk` (OMEN) · Gestalt in `worlds/tetrapoda` und `worlds/koerperstudio`, der Querschnitt des Beins als reine Funktion im Kern (GTX) · der Flur-Plan als reine Funktion neben dem Referenz-Bild (Radeon; sein Werktisch ist noch ungelesen).
- Der Kern dieses Blatts steht in `CLAUDE.md` („Der Betrieb“); dafür fielen dort die stehende Welt als einziger Werktisch und „eine Stunde ohne Tausch in der stehenden Welt“ als Rückfall.

## Stimmen der Geräte (5.12., je am gelesenen Blatt und an der Quelle)

- **OMEN:** Satz 5 war zu weich — Echtzeit hat zwei Löcher, beide in der Nacht erlebt: ein Tausch kennt keinen Zug (ein ungebuchter Zug aus zwei Dateien, die Folge tauschte eine zurück, 7× „is not a function“), und er leitet stehende Orte nicht neu ab (Fenster der fernen Hülle, Mauer). Daraus der neue Satz 5 und „bei Rot zuerst den eigenen gelandeten Kopf“. Eigene Rückfälle: die ganze Welt als Werktisch (Fenster: zwei Neuladen der geteilten Welt, drei Bilder) · Mess-Reflex (ein zweites Nachher und A/B-Neuladen verlangt, 25 min Voll-Scan) · ein geratener Grund im Brief. Werkzeug: der Studio-Griff.
- **GTX 1050:** Satz 3 war gefährlich weich — das Studio ist Werktisch für Gestalt und Gesetz, nie für das Bild („Das Studio prüft das Werk, die Welt prüft das Bild“). Satz 4 halb widersprochen: eine Reihe, die das Wort der Sprosse verlangt, ist Messung — falsch wird sie erst im teuren Weg (≈ 8 s je Guss, 2 h für 50 Saaten; als Funktion im Kern Millisekunden). Eigene Rückfälle: Konsum im Testrahmen statt im Spiel · ein Bild eine Minute nach dem Laden gelesen. Werkzeug: Studio-Griff mit Saat-Eingang, Referenz-Platz und Leser-Griff; `werkbank blick`.
- **Radeon:** sieben Gewohnheiten in `bericht/0512-rueckblick/RUECKBLICK.md`; die schwerste: Punkte linear jagen und daraus Druck bauen. Mein Beleg „die Mühle wandert je Laden“ trug nicht (zwei Kameras, Bilder kurz nach dem Laden) — das Muster nannte die GTX.
