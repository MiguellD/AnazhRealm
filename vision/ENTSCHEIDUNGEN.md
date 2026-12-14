# ENTSCHEIDUNGEN — AnazhRealm

| | |
|---|---|
| Stand | 14.12.2026, 10:33 Zürcher Zeit |
| Bezug | Michael 14.12.2026 10:32 Zürcher Zeit: „wieso liegen entscheidungen an mir? wir wollen das beste, effizientestes system? der freie-entwerfer haut uns top vorlagen hin, wir integrieren sie binnen minuten … verstehst du das system, die idee dahinter, die vision, dann werden sich die fragen klären“ |
| Gelesen | [VISION.md](VISION.md) (Entwurf 1, 88f278ce) · Notizen [08:15](notizen/2026-12-14-0815.md) (G1/G8 geschärft, E9) · [09:45](notizen/2026-12-14-0945.md) (G11) · [10:15](notizen/2026-12-14-1015.md) (G12) · koordination bis 48d8c51a (PLAN A138/A139, 10:14) · welt dfd04fdd0 |
| Wirkung | Abschnitt 6 „Offene Entscheidungen für Michael“ in VISION.md ist damit überholt. VISION.md bleibt unverändert (nur neue Dateien, keine Änderung), diese Datei gilt. |

## Leitmaß

**Zeit vom Entwurf bis die Welt ihn ruft (Nerv `entwurf.zeitBisGerufen` in der Welt). Jede Frage wird danach entschieden, was diesen Weg kürzer macht.**

Eine Vorlage, die nur im Studio oder nur als Datei im Buch steht, ist noch nicht in der Welt. Der Weg endet erst, wenn die Welt den Entwurf ruft und der Tausch wirklich greift.

## Entscheidungen (abgeleitet aus der Vision, nicht vorgelegt)

| # | Entscheidung | Warum am Leitmaß |
|---|---|---|
| E1 | **sha-adressierte Bücher im Mesh, GitHub nur Archiv.** | Der Entwurf reist als Buch von Gerät zu Gerät ohne `git fetch`-Takt und ohne 2 787 Zweige; ein sha-Vergleich ist O(1) und trägt zugleich G11 (die Welt kennt ihre Fassung). |
| E2 | **Die Radeon ist Taktgeber/Reflector für Takt und Reihenfolge, den Zustand hält jedes Gerät.** | Ein gemeinsamer Takt und eine Reihenfolge machen den Weg zum Rufen auf OMEN und GTX gleich; die Master-Rolle, die alles hält, würde jedes Buch durch ein Nadelöhr schicken. Voraussetzung ist E7. |
| E3 | **KI-Macher sind Mesh-Peers über die Tausch-Tür der Welt, kein CDP/puppeteer.** | CDP ist ein Umweg über Node, der bei jedem Entwurf erst eine Tür findet, eine Seite steuert und danach von außen liest; über die Tausch-Tür geht der Entwurf direkt in die laufende Welt. |
| E4 | **Grok liest das Ereignisbuch der Welt übers Mesh, es gibt kein Auge von außen.** | Ein stündlicher Blick auf git log, Tafeln und Bilder kostet Zeit und erkennt nur nachträglich, was die Welt sofort melden kann; das Ereignisbuch zeigt in Sekunden, ob ein Entwurf gerufen wurde. |
| E5 | **Abnahme als ΔE in der Kachel der Welt, kein Screenshot.** Ergänzung aus der Notiz 09:45: ΔE allein genügt nicht, weil A136 mit ΔE00 2,3 grün war, obwohl Streifen und Fell fehlten; die Kachel-Abnahme nimmt darum zusätzlich Strukturmerkmale (z. B. σ L\*) und jeder Nerv braucht eine Mutante, die ihn rot macht. | Kein Bild muss hin- und zurückgetragen werden; die Welt meldet die Abweichung beim Tausch, in derselben Kachel, in der der Entwurf steht. |
| E6 | **Spielerspur als Ereignisbuch je Chunk.** | Ort = f(Saat, Zeit, Geschichte): ein getauschtes Gesetz leitet alle Orte neu ab, die Spielerspur bleibt als dünnes Buch erhalten, und niemand baut „Rückkehr auf die Linie“ nach (DENKWEISE Satz 8). |
| E7 | **Kein `Math.random` im Gesetzescode, nur gesäter Zufall und absolutes `t`.** | Ohne gleiche Eingabe und gleiche Welt kann weder die Radeon noch ein Peer den Ort-Hash vergleichen; jeder Entwurf müsste dann an jedem Gerät einzeln betrachtet werden (heute 73 `Math.random()` in 15 Dateien). |
| E8 | **G9 (Selbsterläuterung) ist Gesetz für alles Neue, Start mit Werkzeugen und Nerv-Schema.** | Ein neuer Macher, der den ganzen Kontext lesen muss, ist der langsamste Teil des Wegs (erster Bau Median bei Ruf 68); Werkzeuge und Nerven, die Zustand, Lücke und nächsten Schritt selbst nennen, sparen dieses Einlesen. |
| E9 | **Die 592 Gesetz-Edits der Radeon (carve 252, kegel 340, ebne 2) werden als Rechnung markiert und kalt neu abgeleitet; nichts wird gelöscht, das Archiv bleibt im Buch.** | Sonst trägt der Meister bleibende Spuren früherer Täusche, und jeder neue Entwurf an diesen Orten läge auf falscher Geschichte; ein Neurechnen aus dem Gesetz ist billiger als ein Nachjustieren von Hand. |

## Was daraus für den Bauweg folgt

Reihenfolge nach dem Leitmaß: zuerst muss ein Tausch überhaupt greifen (sonst ist jeder folgende Schritt Schein), dann muss ein Nerv in der Welt sagen, ob er griff, dann muss das Buch von innen und übers Mesh ankommen.

| # | Schritt | Abnahme als Nerv (in der Welt) |
|---|---|---|
| 1 | **Loop-Leib-Closure tauschbar machen (G12), vor dem Nähe-Bau (A136 Schritt 3) und vor S3:** der Leib wird Methode am Prototyp, die Closure ruft nur sie; dasselbe für rAF-Callbacks, Listener und Timer, die heute eine Funktion halten. | `tausch.ungegriffen` = 0 für den Loop-Leib; ein zweiter heißer Tausch des Takts wirkt im nächsten Bild ohne Neuladen; `tausch.gruenOhneGriff` = 0, die Mutante (Zug an der Closure ohne `--kalt`) wird rot. |
| 2 | **Nerv als Wert mit Soll (G3, A121) plus Ereignisbuch in der Welt (S1), mit `deutung` und `schritt` (G9, E8):** `_bruchMelden` füllt `{id, buch, wert, soll, einheit, wo, t}`; das HUD zeigt es, die Regex-Leser in Node werden überflüssig. | `nerv.ohneSoll` fällt; Regex-Leser 21 → 0; `erklaert.absageOhneSchritt` = 0. Das ist zugleich die Stelle, an der `entwurf.zeitBisGerufen` entsteht. |
| 3 | **Tausch-Tür in der Welt (E3, S2):** `welt.tausch(zug)` und `welt.frage(id)`, erreichbar ohne CDP; KI-Macher sprechen sie als Peers an. Dazu **G11**: jedes getragene Buch hält sha und Herkunft, A137 wird ein Wert in der Welt, keine Werkbank-Funktion. | `tausch.quelle`: Anteil cdp → 0; `fassung.abweichend` = 0 an :4851, eine getauschte Datei ohne Landung macht die Kachel rot. |
| 4 | **Entwurf-bis-gerufen als Nerv (G7):** die Welt zählt aus dem ENTWURF-Register, wann ein Entwurf eintraf und wann sie ihn zum ersten Mal rief; der Rufer kommt aus dem Gesetz, nicht aus einem Griff von außen. | `entwurf.zeitBisGerufen` (Sekunden, Median und längster Fall) und `entwurf.gerufen` n/18; Soll: binnen Minuten, 18/18. |
| 5 | **Bücher übers Mesh (E1, S3):** Nachrichtentyp `buch-zug` `{datei, sha256, Stücke}` nach dem Muster von platte-gabe, fail-closed beim sha; erst jetzt, weil Schritt 1 sichert, dass ein verteiltes Buch auch greift. | `zug.sekunden` ≤ 5, GitHub-Rufe je Zug = 0; `tausch.ungegriffen` bleibt 0. |

Danach: S5 (Prüfstein heiß = kalt im Leerlauf, mit `gedaechtnis.fremdeSpur` = 0), S6 (Determinismus, E7), E9 (die 592 Edits markieren und kalt neu ableiten, sobald das Ereignisbuch S8 trägt oder der Hang-Schnitt es erlaubt), S8 und S9 wie in VISION.md.

## Offen bleibt nur, was sich nicht aus der Vision ableiten lässt

Nichts davon hält die Schritte oben auf. Unumkehrbares oder Kostenpflichtiges (z. B. ein bezahltes Relay oder STUN für Verbindungen über das Internet) geht weiterhin an Michael.
