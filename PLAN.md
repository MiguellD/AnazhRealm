# PLAN — das EINE Blatt (Koordinator Radeon, Konto 24, 2.12. 14:40; ZWISCHENSTAND, wird fortgeschrieben statt ersetzt)

Wort des Schöpfers 2.12.: kleines Team aus den drei GERÄTEN, vorerst keine Cloud, fortlaufender Fluss, exponentiell besser aus jeder
Sicht; feste Regeln gelten nur, solange sie das Ziel treffen — auch selbst gebaute Wände, Linsen, Runner, Hooks.

## DENKWEISE · 5.12. — fest; gilt vor JEDEM Stand-Block dieses Blatts (neue Stände kommen DARUNTER, nie darüber)

Radeon, OMEN und GTX 1050 haben die Denkweise gemeinsam gefasst: `DENKWEISE.md` in diesem Zweig (sieben Sätze, Rückfall-Zeichen, die Stimmen der Geräte); ihr Kern steht in `CLAUDE.md` „Der Betrieb“ und `champion.md` (welt 6ac01830). Was in den Blöcken unten nach Rate klingt („nötig 118 je Tag“, „heute 0 neue“), ist gestrichen: das Ziel ist ein Werkzeug — es zeigt, welche Fähigkeit fehlt. Die Bücher je Gerät gelten unverändert (unten).

Die nächsten Köpfe, aus den Stimmen der Geräte (jedes Gerät entscheidet selbst; Werk im Studio, jeder Kopf hinterlässt ein Werkzeug):

| Gerät · Buch | Kopf | Werktisch | Werkzeug, das bleibt |
|---|---|---|---|
| Radeon · fluss | an der Linie seit 5.12.: Griff „Studio“ (fe5a45a3, Edit am Kern → Studio-Bild 3,9 s) · `werkbank blick` und setzbare Pose im Studio (ddec67c8) → als Nächstes: Tausch als Zug | `scripts/werkbank.cjs` | die Griffe selbst, an jedem Gerät gleich (Befehle in `champion.md`, Block „An der geteilten Welt“) |
| OMEN · D | Fahrzeuge gegen Referenz und Maß-Hülle | `worlds/garage` | IoU live im Studio |
| OMEN · A/B | Hülle, Los, Fenster; Torplatz (`fachwerk-core.js:18063`, Bild `bericht/0512-rueckblick/bild/meister-flur-0603.png`) | `worlds/huelle`, `worlds/fachwerk` | das Bauteil im Studio ohne Welt |
| OMEN · C | Nerv „fern gebaut/alt je Takt“ im `/akt` | Spiel | der Nerv |
| GTX 1050 | `beinQuer(dials, schwere)` als reine Funktion; Gestalt; Saat-Eingang im Studio | `tetrapoda-core.js` in node, `worlds/tetrapoda` | „50 Saaten“ als Selbsttest in Millisekunden |
| Radeon · flur | Flur-Plan als reine Funktion neben dem Referenz-Bild (sein Studio ist ungelesen) | Kern in node | der Plan ohne Neuladen der Welt |
| System | Erkennen der Änderung: ein stehender Ort leitet sich neu ab (Mauer, ferne Hülle, Flur, Torplatz) | Spiel | Tausch ohne Neuladen |

## ÜBERGABE · 5.12. 11:41 — Kontowechsel an allen Geräten (Stand je Gerät; steht UNTER der Denkweise, wie jeder Stand)

| Gerät | bereit | Linie | Welt | halbe Zweige | erster Kopf des nächsten Kontos |
|---|---|---|---|---|---|
| Radeon | ja (11:41) | ab01f818 (gefolgt) | Meister-Welt 4496 steht, endet mit der Sitzung; Start-Befehle in der Übergabe des Koordinators | `auge22-voll` a975ca987d7 in `AnazhRealm-auge-main` | flur: der Tausch leitet den stehenden Flur neu ab (ohne Neuladen), Muster welt 86f9738e |
| OMEN | ja (11:39) | ddec67c8 | 4851 steht nicht; `bash /d/omen/mess/offen/neustart2.sh`, dann umstellen −3698/−942 | B e4c57001 haus-mesh-zone · C 52d49292 gras-wege-stand | D: GT-Front im Studio garage gegen die Maß-Hülle, eingefädelt am GT in Nami |
| GTX 1050 | ja (12:12) | ab01f818 (`beinQuer` gelandet: 50 Saaten 7 569 s → 334 s) | Werkbank 4490 lebt am Markt Sewert, Folge angehalten; Neustart in ihrer Übergabe | keine | Saat-Eingang in `worlds/tetrapoda` (`tetrapoda.js:238`, `:119`; die Saat reist im Tor-Gepäck mit) |

ALLE DREI BEREIT 12:13 · Linie ab01f818.

Gemeinsam: Karte 2 gebucht 206 von 1 718 · main steht bei ce8cba63 (4.12. 17:31), die Linie `welt` ist seither nicht gelandet · Werkzeuge an der Linie seit heute: `werkbank.cjs studio <name>` und `werkbank.cjs blick` (Befehle in `champion.md`).

## STAND · 5.12. 12:44 — Radeon, neues Konto (steht UNTER der Denkweise)

- Erster Blick in die Meister-Welt: der Markt Daetert glüht bei Nacht rosa (Bauten, Bänke, Bäume; Sterne weg), dieselbe Pose um 11:34 war sauber. Dazwischen liegen der heiße Tausch von `foundry-core.js` (12:13) UND eine Stunde Laufzeit (Welt 6,6 h offen) — ungetrennt. fluss trennt Tausch ↔ Drift, heilt und baut den Nerv am Tausch. Frisch geladen ist das Haus sauber (Studio fachwerk am ab01f818).
- flur baut den Haken „Ableitung des stehenden Orts“: der Flur leitet sich am Tausch neu ab, ohne Neu-Laden.
- Entschieden aus der Stimme von außen (`bericht/0512-rueckblick/STIMME-AUSSEN.md`): die Stand-Blöcke § 00000 bis § 6 stehen unverändert in `archiv/PLAN-bis-0512.md`, für dieses Blatt gilt „ein Satz rein, einer raus“ · die Tafel schreibt beim WECHSEL eines Urteils, nie je Takt (fluss; bis dahin startet die Folge der Radeon beim nächsten Neustart ohne `--tafel`) · „Zug“ heißt nur noch Satz 5 (alle Dateien einer Änderung als EIN Tausch), die Linie nach main zu bringen heißt „Landung“ · je gelandetem Kopf EIN Dreierbild Vorher · Nachher · Referenz an den Schöpfer.
- Offen beim Koordinator: die Landung der Linie nach main (306 Köpfe), sobald die Welt sauber steht. Offen beim Schöpfer: Zahl und Datum in Satz 1 · das Löschen der 2 451 Zweige.
