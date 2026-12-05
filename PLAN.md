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

## STAND · 5.12. 16:51 — Radeon (steht UNTER der Denkweise; ersetzt den Block von 14:37)

- **Wort des Schöpfers 16:44:** „wir dürfen mutiger und effizienter iterieren, oder? sehe noch nicht das die geräte nun aktiv in dem fenster arbeiten, gewollt? … wo müssen wir die letzten feinschliffe anlegen, damit das system … endlich stabil, wir die echtzeit entwicklung mit rückmeldung, koordination … erreichen?" — Antwort der Radeon: nicht gewollt. Wurzel: ein verdecktes Studio zeichnet nur auf einen Zug, also ist die Arbeit der Macher unsichtbar, solange die Welt vorn ist; und die Studios von OMEN und GTX leben in IHREN Welten, nicht im Meister.
- **Die Feinschliffe, in dieser Reihenfolge (jeder ein Kopf, kein neuer Apparat):** (1) die Leiste am Rand der Welt — je offenem Reiter eine Kachel mit letztem Blatt und Urteil, sichtbar während die Welt vorn ist (werk 5 baut; danach OMEN und GTX als Kacheln im EINEN Meister) · (2) der Zug in Sekunden (Körper-Kern heute 17–19 s; ein Studio-Start drückt die Welt 16 → 7 Bilder/s, geteilter Haupt-Faden) · (3) die Ankunft am Ort als Urteil über die ÄNDERUNG statt als Konstante der Zeile (fluss 19 baut: die neun `amOrt`-Kerne fließen dann durch den Impuls, eine reine Ofen-Änderung in `foundry-core.js` kostet keine 30–40 s Ankunft mehr) · (4) die Tür übergibt sich an den lebenden Browser (letzter Neustart-Grund) · (5) ein Macher überlebt einen API-Abbruch.
- **Das Studio ist ein Reiter IM Reiter „Werkstatt" der Welt** (sein Wort 15:24; welt 508e596b, `stamm/werkstatt-hud.js`): Befehle unverändert (`werkbank.cjs studio <studio> reihe|sieh|ende --tuer 447x`), Speichern → Blatt 4,3 s, Fenster neben der Welt 1 → 0; jeder Zug schickt die geänderten Bücher per Impuls in die Meister-Welt und nennt ihr Urteil (welt b496572b). **„Neustart" ist nie Abbruch-Regel und nie ein Weg** (sein Wort 15:33): wo einer nötig scheint, ist die fehlende Fähigkeit der Schnitt.
- **Der Porträt-Griff** (welt cd306860, für ALLE Geräte): `werkbank.cjs bild --portraet [bewohner|spieler] [--profil] [--nah m] [--wer <Vorname>] [--fov f]` — das Gesicht eines Menschen DER WELT aus 0,9 m. Erstes Bild-Paar: am Bewohner stehen im Profil ZWEI Gesichter übereinander (Netz + altes Gitter) — das Studio-Blatt zeigte es nicht. Lehre für jeden Kopf an einem Lebewesen: Abnahme ist das Porträt aus der Welt, und die Reihe im Studio trägt die Sicht, die den Fehler zeigen kann.
- Gelandet Radeon seit 14:37: werk 3 b496572b (Impuls) · tag 20 1bf8dd2d · tag 21 ff5b4987 · werk 4 508e596b (Reiter) · fluss 18 3433f501 (geänderte Bäcker lassen den Ofen von selbst fallen; an der GTX bewiesen) · tag 22 508291e9 (Gesicht als Netz mit Schleifen bei L0) · werk 5 cd306860 (Porträt). Linie cd306860, main e98d17e5.
- Laufend Radeon (vier Macher, Opus): werk 5 (Leiste, dann Tür-Übergabe) · tag 23 (EIN Gesicht je Bewohner auf jeder Stufe, Naht, Lidschlag am Netz) · flur 23 (Klima-Urteil der Gärtnerei an zwei Orten; `_wegenetzLegen`, Weg-Lücke p50 44 m, Soll ≈ 4 m) · fluss 19 (Ankunft nach Änderung; berührt in `scripts/werkbank.cjs` nur die Absage der Probe).
- Offen Radeon beim Namen: Haar als Latten · 75 von 124 Bewohnern ohne Leib (ungelesen) · stehende Tier-Leiber behalten nach einem Tausch von `koerper` den alten Guss · b18bf241 im laufenden Takt nicht abgenommen · Rot am Nerv: `diag-apparat` Klinge 9, `mensch.sport.geistspiel S2` · der Lauf am main ist nicht angesehen, main steht hinter der Linie · geparkt: `takt1-leser` 5aa14098, `takt1-tafel` 0cb3fef8, `auge22-voll` a975ca98, `origin/gtx-rad-sicht-wip` 43de12b8.
- Karte 2 gebucht 206 von 1 718. Offen beim Schöpfer: Zahl und Datum in Satz 1 · das Löschen der 2 451 Zweige.
