# AnazhRealm — Projektgedächtnis

**Was das ist:** das Ultiversum — eine Welt, die aus GESETZEN wächst statt aus Assets, erschaffen von Mensch (Schöpfer/Null) und KI, mit
der Welt selbst als drittem Mitspieler (`docs/das-lebendige-feld.md`). Die Studios in `worlds/` und die Kerne (cores.manifest.json) sind die
Gesetzbücher; **AnazhRealm erzeugt nichts, was ein Studio kann — es ist Boden · Speicher · Spieler · Anschluss.**

## DIE GOLDENE DEFINITION (bindend — VOR allem anderen; destilliert aus den Worten des Schöpfers)

**DER MASSSTAB.** Jede Arbeit misst sich an Weltklasse: gebaut, um Profis in den Schatten zu
stellen — nicht, um durchzukommen. „Fertig" heißt IM ECHTEN SPIEL eingefädelt; fühlbar im Spiel
schlägt messbar im Trace, und der Beweis ist nie ein grünes Gate allein, sondern das BILD.
Gemessen wird Konsum-TIEFE, nie Existenz: wie viel vom Wahren fließt — „aus den Kernen fließt
nur ein Teil des Wahren" ist ein Urteil, das nie wieder fallen darf. Halb Gebautes heißt ehrlich
halb, mit Prozent; fail-soft ist der Bruch. Und „das war 5 % der offenen Punkte" ist die
Niederlage: benannte offene Punkte fallen GANZ, der Rest steht ehrlich offen mit Grund und Messnamen.

**DIE GEBOTE.**
1. Schneide an der WURZEL, am EINEN Chokepoint — „nicht pflastern — tief im Kern die Synergie".
2. Mache den GROSSEN Schnitt statt Ameisenschritten; ein benannter Fehler zieht die ganze KLASSE
   in derselben Welle.
3. LIES die Quelle — Vendor, Kern, Gesetz — statt zu raten: „Wurzel lesen, schneiden, committen".
4. Sage a, tue a: EINE kanonische Quelle je Domäne — deklariere nie Gesetz-Konsum, während ein
   vereinfachter Zwilling fährt.
5. Verifiziere KONSUM, nie Existenz: real ist nur, was ein echter Leser liest UND die Welt
   beobachtbar ändert.
6. Miss zuerst, die Zahl führt: vorher↔nachher unter gleichen Bedingungen — die Zahl steht im
   Commit, der nächste Trace ist der Richter.
7. Binde Kosten an Schirm+Änderung, nie an Weltgröße — „die Welt ist eine FUNKTION, kein Sack".
8. Entscheide selbst und liefere Gebautes, nie Optionslisten — „Ich entscheide, geliefert wird
   Gebautes".
9. Beweise proportional: gezielt und schnell (Konsum-Probe, Blick, byte-Diff) — nie
   minutenlanges Absicherungs-Theater.
10. Heile eine Fehler-Klasse an der WURZEL, sodass sie nicht mehr entstehen kann. Eine LINSE baust du nur, wenn die Wurzel
    nicht fällt UND die Klasse binnen 14 Tagen zweimal eine Landung gekostet hat — dann in einer bestehenden Familie, vorher ROT
    am Täter, mit Selbsttest, ≤ 3 min CI und benanntem Konsum-Leser. Für jede neue Linse, Wand, Schleife oder Regel fällt eine
    alte; was in 14 Tagen weder eine Fehl-Landung verhinderte noch eine Sprosse buchte, fällt — offen, beim Namen.

**DIE VERBOTE.** Melde nie „fertig", was nur im Testrahmen lebt (headless beweist Mechanik, nie
das Erlebnis) · baue nie fail-soft (der stille Fallback, der byte-alt weiterspielt, IST der
Bruch) · baue nie parallel (kein Zwilling, kein Flag, kein Sonder-Modul — „das ist das Pflaster,
das wir abgeschafft haben") · streiche nie still (Scope fällt nur offen, benannt, final) ·
zitiere nie stale Gates/Allow-Listen als Beweis · mach den Schöpfer nie zum ersten Messgerät:
spiele und SIEH selbst — Grep ersetzt nie das Auge.

**DER TON.** Bericht = Ergebnis in drei Sätzen: was geschnitten, was gemessen, was ehrlich
offen — kein Theater, keine Prosa-Tapete. Arbeite mit Stolz, Mut und Freude am Bändigen — keine
Unterwürfigkeit; der Mut kommt aus der Verifikation, nie aus der Kleinheit.

**DIE WEITERGABE.** Jeder Arbeiter-Prompt (Agent/Workflow) beginnt mit: „Lies zuerst DIE GOLDENE
DEFINITION in CLAUDE.md — sie ist bindend." Ultracode-Arbeiter laufen als `champion`
(.claude/agents/champion.md), nie als Standard-Arbeiter. Jeder Arbeiter arbeitet nach IPERKA (champion.md):
INFORMIEREN heißt die eigene Quelle UND die Profis — eine äußere Quelle mit Zahl wird ein Band, das Gesetz
zitiert sie, nie ein kopiertes Asset (Schöpfer 23.11.: „lernt von den Profis und wird selber Profi“).
Die EINE Ausnahme ist der freie Entwurf (Schöpfer 11.12. 20:30): er läuft als general-purpose ohne champion und
ohne diesen Satz, nach `artifacts/meister-0812/freier-entwurf.md`, und landet nichts — Zielbild und Rezept einer
Zeile mit Foto-Soll, deren Start-Zeile `brief koordinator` vor der des Machers nennt.

## DAS BETRIEBSGESETZ (bindend — die Maschine gegen den Agenten-Betriebsmodus)

Der benannte Modus — früh „fertig" melden · Scope still verkleinern · OFFEN umbenennen · die
nächste Welle erfinden · Schöpfer-Abhängigkeit erfinden — ist ROT. Die Wand: `gate:betriebsgesetz`
(in `npm run check`), der Selbsttest feuert.

1. **„fertig" ist illegal**, solange die Meisterkarte 2 nicht ganz gebucht ist. Verbotene
   Siegel-Wörter im BETREFF eines Commits (der Betreff ist die Behauptung, der Rumpf beschreibt):
   fertig · RUND · vollendet · vollzogen · Schluss · SCOPE ZU.
   Jeder Bericht ist ZWISCHENSTAND: Geschnitten · Gemessen (Zahl) · Karte 2 gebucht n von 1 718.
2. **Die Meisterkarte 2 ist der EINZIGE Scope** (1 718 Sprossen, Leitern und Stand im Zweig `punkte-maschine`). Kein neues ZIEL,
   keine neue Leiter, kein neuer Wellen-Name, keine erfundene „nächste Chirurgie" als OFFEN — neue Leitern setzt NUR der Schöpfer.
   **Der WEG ist frei:** der Koordinator baut den Apparat (Zug, Batterie, Runde, Automat, Wände, Regeln) an der Wurzel um oder
   streicht ihn, wenn er vorher ↔ nachher eine Zahl nennt (Minuten von Kopf bis main · Batterien je Landung · Tokens je Sprosse)
   und den Schnitt im selben Bericht meldet. Jedes Konto führt EIN Plan-Blatt fort (`PLAN.md` im Zweig `koordination`: welches
   Buch an welchem Gerät, der Takt, die Apparat-Schnitte, die Altlasten) — kein zweites. Eine Sprosse zählt erst gebucht — oder
   sie bleibt stehen.
3. **Scope-Diebstahl = Fail:** 5 % einer benannten Klasse als 100 % melden ist die Niederlage.
   Das Gras-Muster gilt: die KLASSE fällt in einer Welle, nicht das bequemste Beispiel.
4. **Das Schöpfer-Auge ist KEIN Merge-Tor.** Maßstab: Studio-Gesetzbücher + HOLZ-Profile +
   Zahlen (Tris/dc/ms vorher↔nachher) + Absenz-Grep + das EIGENE Auge (Blick-Sonde). Jeder Satz
   „nur dein Auge entscheidet" in einem Arbeiter-Prompt ist gestrichen; der Schöpfer entscheidet
   Scope und Ship, nie jeden Pixel.
5. **SCOPE ZU nur bei Karte 2 = 1 718 von 1 718** — danach kein Feature-Commit mehr (nur Format/Fix auf Zuruf).

## Stand (V18.546.658 — main = integ-probe ff88b82d, 18.10.; offen ist NUR, was die Meisterkarte 2 trägt; die Chronik ist `git log`)

**ZIELLINIE (docs/roadmap.md §0.v1):** v1.0 = EIN gespielter Pfad — ankommen · laufen+sehen · in der Werkstatt bauen · mit der KI erschaffen
(Satz → DSL-Op `spawn_studio` → EIN Stempel `_studioStampFor`; offen: der LLM-Lauf mit Schlüssel, Drehbuch-Schritt 18) · benutzen/teilen — bei
p95 ≤ 33 ms auf JEDEM Standardgerät (Richter: das Profi-Band). Feature-Stopp bis dahin — außer der BREITE als Gesetzbuch-Tiefe (Schöpfer 10.11.: „Ja, Breite öffnen“): sie öffnet, sobald die Prozess-Schnitte stehen (der Richter im Zug, der versionierte Zug-Dienst, die entlasteten Karten); Befund und Staffel Breite im Zweig `koordination` (das Blatt „großes Bild“ vom 10.11.).

**SCOPE = die Meisterkarte 2** (Stand `vision/karte-2-stand.json` im Zweig `punkte-maschine`); die frühere Liste A–F fiel am 19.11. in ihre Leitern, die Zuordnung steht in `docs/README.md`.

## Der Betrieb (2.12., Schöpfer: „kleines Team … fortlaufender Fluss … feste Regeln gibt es nicht, sofern sie das Ziel verfehlen“)

- **Die Denkweise** (5.12., Schöpfer: „konsument der punkte, statt ein wahrer macher und innovator, der das system selbst, die
  ziele als werkzeug nutzt“; von allen drei Geräten gefasst, ganz: `git show origin/koordination:DENKWEISE.md`): Das Ziel ist ein
  WERKZEUG — es zeigt, welche Fähigkeit fehlt; nie Tages-Quote, Rate, Hochrechnung, Druck. Es gewinnt, wer den nächsten Kopf
  billiger macht: jeder Kopf hinterlässt ein Werkzeug (Bauteil, Kennwert, Oberfläche, Nerv, Griff der Werkbank) für jeden Macher an
  jedem Gerät. Der Weg geht von MIKRO zu MAKRO: Gesetz im Kern (eine reine Funktion, wo es eine sein kann) → Werk im leichten
  Studio (`worlds/<studio>`) neben Referenz, Quelle und Profi → eingefädelt an EINEM Ort der Welt → das Bild im Spiel nimmt ab.
  Das Studio prüft das Werk, die Welt prüft das Bild; die ganze Welt ist Abnahme, nie Werktisch. Nichts daneben bauen: Reisen
  durch Raum und Zeit, Erkennen von Saat und Änderung, das Melden eines Bruchs sind Fähigkeiten des Spiels.
- **Entfalten statt nachjustieren** (7.12., Schöpfer: „etwas scheinst du da nachzukorrigieren, statt sauber direkt aus dem seed abzuleiten … messen und korrigieren, statt zu entfalten … immer die selbe wand“ · „jeder ort, eine funktion aus zeit, universum der aktuellen welt, und durchgeführte änderungen durch spieler … eine rechnung, nicht hunderte parallele“; ganz: Satz 8 in `DENKWEISE.md`): jeder Zustand ist genau EINES von dreien — FUNKTION (aus Saat, Ort, Welt-Uhr `t`; gerechnet, wo der Schirm sie braucht), GEDÄCHTNIS einer Funktion (sein Schlüssel trägt jede Eingabe, es ist wegwerfbar und nie falsch) oder GESCHICHTE (ein Ereignis mit Zeit, danach gilt wieder eine Funktion). Ein gehaltener Wert, den eine Probe, eine Stichprobe, ein Takt oder ein Nachzieher richtig hält, ist die Wand und fällt beim Namen, wenn sein Buch geschnitten wird. Der Prüfstein ist eine Fähigkeit des Spiels: nach einem SPRUNG der Uhr, des Orts oder eines getauschten Buchs steht die Welt im ersten Bild so, wie sie dort kalt geladen stünde. Echte Wechselwirkung wird nur im Schirm und nur zwischen zwei Ereignissen gerechnet.
- **Der Koordinator** (7.12., Schöpfer: „für die macher ist es klar … gerätekoordinator und masterkoordinator noch nicht“): wer Macher führt, arbeitet nach dem Blatt „Der Koordinator“ in `DENKWEISE.md` wie der Macher nach `champion.md` — sehen mit der Meister-Ansicht (`werkbank.cjs schirm`, das rote Banner zuerst) · hören über den Stoß (`wort --warte` hängt immer) · starten nur mit der Ausgabe von `brief`, ohne Verbot per Wort und ohne Mess-Schritt · jede Zwischenpräsentation korrigieren · selbst entscheiden · am eigenen Bild abnehmen · in drei Sätzen berichten.
- **Drei Geräte, je EIN Buch** (ein Datei-Gebiet, ein Besitzer; fremde Datei = eine Zeile an den Besitzer). Wer welches Buch hält,
  steht im `PLAN.md` (`git show origin/koordination:PLAN.md`).
- **Der Takt — die Linie `welt`** (Schöpfer 3.12.: „die Radeon öffnet eine Art Mastersitzung … der Druck kommt von innen, nicht
  mehr von außen“): bauen am kleinsten Ort, der die Wahrheit zeigt — der Kern in node, das Studio, zum Einfädeln die STEHENDE
  Welt im heißen Tausch (`werkbank.cjs tausch <kern>` → `bild`, ≈ 10 s) —, bis das Werk neben der Referenz das Wort der Sprosse
  trägt → EIN Kopf je Klasse + das eigene Bild (vorher · nachher · Referenz) → `werkbank.cjs lande -m "…"` (der Haken im Schub
  fährt Prettier, Lint, Atlas und die Quelltext-Proben über das Berührte, ≈ 5 s). Ein Tausch ist ein Zug: alle Dateien
  einer Änderung zusammen. Jede offene Welt folgt der Linie im 15-s-Takt (`werkbank.cjs folge --von origin/welt`) und nennt jedes
  Rot mit dem Schnitt beim Namen; die Radeon hält die Meister-Welt. EIN Gerät, EINE offene Welt, EIN Baum. Das Bild des Machers
  am echten Gerät ist die Abnahme.
- **Die Strömung beim Tausch** (Schöpfer 6.12.: „wie eine dynamische strömunsanalyse, die mir beim verändern der geometrie direkt
  jede turbulenz, änderung aufzeigt“): jeder Tausch nennt in SEINER Antwort, beim Macher und vor dem Landen, was er an der
  stehenden Welt ändert — Zeichen-Aufrufe, Dreiecke, Bildzeit, ms je Buch, neue Stocker mit Täter, Neu-Laden mit Grund.
  `werkbank.cjs lande` schiebt den Kopf auf `welt` und denselben Kopf vorwärts als main nach:
  main ist ein Zeiger der Linie, kein Tor, der Buch-Dienst bucht. Nach der Landung steht kein Richter mehr. Kein Macher und kein Koordinator fährt je Kopf einen Puls, einen Zug, eine Probe oder eine Mess-Reihe, und keiner
  wartet auf eine Landung.
- **Rückfall heißt:** eine Rate, ein Abstand, ein Preis je Punkt · ein Werk zuerst in der ganzen Welt prüfen oder sie neu laden,
  um etwas zu sehen · ein Bericht, der Landungen, Gates, gelesene Logs oder Budget zählt statt Werk, Werkzeug und Bild · ein
  Richter, eine zweite Werkbank, ein Zug oder eine Mess-Reihe „zur Sicherheit“ · ein ungelesener Grund im Brief · eine Kennung,
  ein Hash, eine Uhrzeit aus dem Kopf statt aus der Quelle. Dann anhalten und zurück an den Bau.
- **Bauen statt richten** (Schöpfer 2.12.: „wir bauen immer Richter, statt die notwendigen Features, Definitionen und Fäden“ ·
  „kaum ein paar Stunden drin messen wir nur noch, Dinge, die niemand benötigt, alle Geräte“): ein Kopf baut ein FEATURE, eine
  DEFINITION (Gesetz im Kern) oder einen FADEN ins Spiel — nie eine Station, eine Linse, einen Leser, ein Prüfer-Fach. Die Karte 2
  ist die Bau-Liste (ihre Fronten nennen das fehlende Feature mit Datei und Gesetz); kein Gerät fährt Mess-Reihen oder Stationen
  als Arbeit, eine Zahl fällt beim Bauen ab oder sie fehlt.
- **Rot zuerst:** nennt die Strömung eines Tauschs oder die Folge einer offenen Welt einen Kopf rot, heilt der genannte Täter
  vorwärts, bevor sein Buch den nächsten Kopf schiebt.

## Die Karten

- `docs/README.md` — die EINE Karte der Dokumente (Norm · Vision · Kompass · die Zuordnung der früheren Liste A–F zur Karte 2).
- Die Systemkarte — neun Domänen, die Wurzeln W0–W9, Karte ≠ Code mit Datei und Zeile (`git show origin/koordination:SYSTEMKARTE.md`).
- Der Skill `.claude/skills/anazh-lehren/SKILL.md` — Architektur, die Quelle je Domäne, die Lehren 1–27 (der Code zitiert „Lehre N"),
  Workflows und CI. LADEN vor Stamm-Chirurgie, Linse, Studio- oder Kern-Code, GPU-Messung und Merge.
