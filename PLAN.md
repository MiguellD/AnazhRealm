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

## STAND · 5.12. 14:37 — Radeon (steht UNTER der Denkweise; ersetzt den Block von 13:39)

- **Das Studio ist ein Slave der Hauptwerkbank** (Wort des Schöpfers 13:53; welt 9953bbf8, `scripts/werkbank.cjs`): ein eigenes Fenster im Browser der offenen Welt, folgt dem Baum des Machers von selbst. Einmal `werkbank.cjs studio <studio> reihe --tuer 447x --nach … --sichten … --neben <referenz> --mass …`, danach je Änderung Edit → `studio <studio> sieh --tuer 447x` → EIN Blatt (je Sicht Vorher · Nachher · Referenz, LAST · MASS, rot außerhalb des Bands). Gemessen: Speichern → Blatt 12,3 → 5,3–6,1 s, Griffe 7 → 3, eigene Browser je Macher 1 → 0. Offen: die Seite lädt je Zug neu · der Impuls zum Meister (`--welt`, jeder Zug per `/probe` in die Welt) ist in Bau (werk 3) · `/akt` nennt die Slaves noch nicht.
- **Ein Kopf ist eine REIHE großer Schnitte, gelandet EINMAL** (steht in `champion.md` an der Linie). Der Schub-Haken hält 0,4 s (welt 4ca2d981: nur Prettier · `node --check` · Lint · `diag-atlas --check`); die übrigen Glieder feuert der Nerv nach der Landung.
- **Macher laufen auf Opus, Fable nur der Koordinator** (sein Wort 14:08/14:15): `champion.md` trägt `model: opus` / `effort: high` im Kopf. Radeon, OMEN und GTX haben die Fable-Macher mit WIP und Übergabe beendet und auf Opus neu gestartet (GTX bestätigt 14:17).
- **Jedes Gerät FÜHRT Macher** (sein Wort 14:01): kein Koordinator baut selbst; Zeilen zwischen Geräten gehen an einen Koordinator (Gesetz, Ziel, Fund).
- Gelandet Radeon seit 13:39: flur 22 89cc7096 (halb: Fläche Daetert 450 546 → 495 676 m², Weg-Lücke p50 60 → 44 m, Soll ≈ 4 m steht offen — 43 fremde Wege schneiden das Land, nächster Schnitt `_wegenetzLegen`) · tag 17 c1c17110 (Gesicht halb; nahm den Bewohnern den Leib — mein Fehler: im Studio abgenommen, nie am Bewohner) → geheilt tag 19 424c48df (Würfe je 20 Takte 15 → 0) und af3512fe (der Tausch des Leib-Gesetzes gießt stehende Leiber neu, 12 → 0) · fluss 17 b18bf241 (ein Bau des Felds weicht einer wiederkehrenden Fläche nicht mehr still: WARN-Zeile und Bruch; ob er stehen bleibt, ist eine Gesetz-Frage) · main e98d17e5 (Fast-Forward 14:24), Linie a3ae075c.
- Laufend Radeon (Opus): tag 20 — das Gesicht als EINE Reihe am Slave (Kopflänge 160,6 → 197,3 mm, Maße im Band 180 → 200 von 200, Fläche statt Maske, Ohr), eine Landung am Ende, Nah-Bild am Bewohner · werk 3 — der Impuls zum Meister.
- OMEN: a3ae075c (vier Gattungen mit gelesener Stirn) · die Nami-Wurzel liegt in `stamm/siedlung-ort.js` `_wortOrtVerdraengt`; OMEN landet den Schnitt als eigenen Kopf (Zeile des Besitzers gegeben 14:37), der Beweis fährt an 4851; der Rad-Zweig bleibt bis dahin geparkt. GTX: Buch Tier, Haut ↔ Feld (`__tierHaut` foundry-core.js:10060), Wurzel gelesen, noch kein Schnitt.
- Offen Radeon beim Namen: 75 von 124 Bewohnern ohne Leib (Distanz oder Rest des Bruchs — ungelesen) · gehaltene Tiere gießen nicht neu (`mensch.leib.gesicht#1`) · b18bf241 im laufenden Takt nicht abgenommen (Bild fehlt) · Rot am Nerv: `diag-apparat` Klinge 9 (`scripts/kern-umzug.cjs`), `mensch.sport.geistspiel S2` · der Lauf am main ist nicht angesehen · geparkt: `takt1-leser` 5aa14098, `takt1-tafel` 0cb3fef8, `auge22-voll` a975ca98, `origin/gtx-rad-sicht-wip` 43de12b8.
- Karte 2 gebucht 206 von 1 718. Offen beim Schöpfer: Zahl und Datum in Satz 1 · das Löschen der 2 451 Zweige.
