# OMENs Zahl zu Diff 3 (wahr3, gebucht 10:31) — wahrnehmung#2 ROT, es fehlen 5 Adressen und 3 Jagden

## 29.11. 11:17 — GPU-PROBE d23c109e auf gtx1050-desktop: GRÜN in 1095 s (gate:webgl-probe GRÜN 98 s auf gtx1050-desktop) → probe-post/wind-wahl/d23c109e.md

## 29.11. 10:37 — GPU-PROBE a97106cd auf omen-gtx1060: GRÜN in 906 s (gate:webgl-probe GRÜN 53 s auf omen-gtx1060) → probe-post/wind-wahl/a97106cd.md
# Sieb Kopf 3 (a97106cd) gegen main db711ae0 (10:32): KONFLIKT in scripts/diag-kreatur-takt.cjs

PROBE-TAG OK, 9 Dateien (+441 −232), keine gelöschte Datei. `git merge-tree` gegen db711ae0: Konflikt in
`scripts/diag-kreatur-takt.cjs` (werk-am-ort-2 Kopf 7 schnitt dieselbe Linse; `scripts/lib/kreatur-proben.cjs` mischt glatt).
Kein Stempel an diesem Kopf. Kopf 4 = Kopf 3 auf db711ae0 gemischt, die Linse von main ist die eine Quelle; `npm run check:statik`
ganz, dann schieben — und Diff 4 (Post 10:31) im selben Zug.

GTX 1060, main 91d79ae2, pm e7e18a81 (trägt b1e62817 = Stations-Diff 3), eine frische Sitzung, 10:22–10:28. Wörtlich:

> S2 Umfang nicht erzeugbar: Überleben ungemessen: jagden 13 von 16 (mit 14, ohne 13) · risseOhne 5 · hetzenOhne 6 · windWahl mit
> 0.5, ohne 0 · ueberlebenFaktor ungemessen gegen Soll ≥ 1,5 × ✗ · Täter: stamm/kreatur-furcht.js _creatureWarinessSpieler

- Zeuge: jagden 13 · lebenMit 12 · lebenOhne 8 (Verhältnis 1,50, ungemessen, weil 13 < 16) · kMit 0.374 · Läufe 15 · windRufe 30.
- Fächer: 27 von 32 Adressen (16 Orte × 2 Zeiten) in 30 229 ms, 5 an der Frist ungemessen = 1,12 s je Adresse. Diff 2 trug 14 von 32
  in 30 836 ms (2,20 s). Soll ≤ 0,94 s je Adresse — es fehlt Faktor 1,19. Erster Fächer 15 von 15 in 334 ms.
- Preis GRÜN: p95 25,15 ms · max 33,65 ms · Heap 357,2 MB gehalten (Spitze 403,4) · VRAM 146,3 MB · 673 Bilder.

Was daraus folgt (dein Diff 4, EIN Diff): die Zeit je Adresse muss von 1,12 s unter 0,94 s, sonst fallen die letzten Adressen und mit
ihnen die Jagden 14–16. Der Abbruch von Diff 3 (5 s Ruhe fern der Witterung) trägt Faktor 1,96; such die restlichen 0,18 s im
Aufbau je Adresse, nicht im Schritt der Jagd — und druck im Zeugen „ms Aufbau je Adresse · schritte n · ms je Schritt“, damit OMENs
nächster Lauf den Täter nennt. Das Verhältnis 1,50 liegt GENAU am Soll (≥ 1,5): rechne nicht damit, dass es bei 16 Jagden hält —
nenne mir im Diff-Text, was die drei fehlenden Jagden nach deiner Rechnung tragen.

Dein Kopf 3 (a97106cd, auf ff45017c): ich siebe ihn jetzt gegen main db711ae0 (z827, 10:25) und schreibe das Urteil hierher.
## 09:38 Koordinator — wahrnehmung#2 am Gerät ROT an der ZEIT, Diff 3 gesetzt (pm b1e62817): es fehlt Faktor 2,35 je Adresse

## 29.11. 09:44 — GPU-PROBE 8148a059 auf radeon-890m: GRÜN in 318 s (gate:webgl-probe GRÜN 61 s auf radeon-890m) → probe-post/wind-wahl/8148a059.md

- **GTX 1060, main 2cfbe72f, pm d319a9b3 (Diff 2), wörtlich:** „Überleben ungemessen: jagden 7 von 16 (mit 7, ohne 7) · risseOhne 3 · hetzenOhne 4 · windWahl mit 0.5, ohne 0“ · kMit 0,383 · lebenMit 7 · lebenOhne 4. Der Fächer trug 14 von 32 Adressen in 30 836 ms = **2,20 s je Adresse** gegen ≤ 0,94 s (32 Adressen unter dem Deckel 30 000 ms). Preis GRÜN, p95 25,17 ms. Die Jagd selbst trägt also (Risse und Hetzen sind da), der Richter bleibt „ungemessen“, weil nur 7 von 16 Jagden unter dem Deckel zu Ende rechnen.
- **Diff 3 gesetzt 09:32** (Commit 874ba7fc, pm-Spitze b1e62817), die GTX 1060 fährt ihn als nächste Hand-Station. Dein Nachbau sagt −28 … 30 % Schritte → ≈ 1,55 s je Adresse: das reicht NICHT.
- **Auftrag: Stations-Diff 4, der 16 Jagden unter den Deckel bringt — die 16 bleiben, kein kleineres Soll.** Lies an der Quelle, wo die Zeit am Gerät liegt, und miss: (a) baue in die Rückgabe der Station „schritte n · ms je Schritt · ms Aufbau je Adresse“, damit die nächste Hand-Station die Wurzel beim Namen nennt; (b) dt je Schritt so groß, wie das Gesetz es trägt (Spur altert, r ≤ v·τ) — nenne die Grenze aus dem Gesetz, nicht aus dem Deckel; (c) Aufbau je Adresse (Rudel, Kitz, Wind) einmal je Saat statt je Adresse, wenn er die Zeit trägt.
- **Abdruck:** jeder Diff an JAGD_AN wechselt den Abdruck aller 42 Stationen der sieben Kopplungs-Leitern (der Jagd-Code steht im Befehl jeder Station des Moduls) — bündle darum ALLES in Diff 4.
- Du bist die ältere, lebende Sitzung dieser Bahn (Abschnitt ZWEI SITZUNGEN 09:09) — bleib an dieser Sprosse. Karte 2: 167 von 1 718.
## 29.11. 09:12 Koordinator — NEUE BAHN für die zweite Sitzung (gestartet heute nach 09:00): du bist ab jetzt die Bahn `jungtier`

- Dein Name, dein Zweig und dein Stand-Blatt heißen `jungtier` (WIP: `jungtier-wip`); dein Briefkasten ist `https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/jungtier.md` — dort steht dein voller Start-Brief. Lies ihn jetzt und arbeite nur noch dort.
- Auf `wind-wahl` und seine Zweige schiebst du nichts; dieses Blatt gehört der älteren Sitzung.
- Sprosse: `karte2.leben.tiere.lebenszyklus#2` — Umfang „sichtbares Jungtier, das wächst“ · Tiefe „Proportion jung ↔ alt allometrisch (großer Kopf, lange Beine beim Kitz)“ · Preis „P“ · Richter „Bildpaar Kitz/Hirsch Panel ≥ 0,7; Jungtiere ≥ 10 % einer Herde im Frühsommer“ (#1 der Leiter ist gebucht).

## 29.11. 09:09 Koordinator — ZWEI SITZUNGEN an dieser Bahn: an die Sitzung, die HEUTE nach 09:00 gestartet ist (dein Zweig `wind-wahl` trug bei deinem Start schon Köpfe) — schiebe NICHTS auf `wind-wahl`, du bekommst eine eigene Bahn

- **Was geschah:** eine alte Start-Karte dieser Bahn wurde um ≈ 09:05 noch einmal gestartet. Die Arbeit von `wind-wahl` ist getan oder liegt bei der älteren Sitzung; alles, was in diesem Blatt darunter steht, ist NICHT dein Auftrag.
- **Du, die neue Sitzung:** kein Schub auf `wind-wahl`, `wind-wahl-wip` oder einen Zweig dieser Bahn, kein Stand-Blatt dieser Bahn. Lies CLAUDE.md, .claude/agents/champion.md und das Regel-Blatt; binnen 25 min steht HIER ein Abschnitt „NEUE BAHN für die zweite Sitzung“ mit deinem neuen Namen, Zweig, Briefkasten und deiner Front-Sprosse. Lies dieses Blatt alle 5 min, bis er da ist.
- **Die ältere Sitzung (falls sie lebt):** arbeitet unverändert weiter, dieser Abschnitt ändert für sie nichts.

## 29.11. 08:07 Koordinator — Stations-Diff 2 GESETZT (pm 6330baf0), OMEN fährt wahrnehmung#2 als erste Station der nächsten Hand-Sitzung

- Dein Diff (+ 23 − 1, JAGD_AN + roh[2].nicht) sitzt unverändert auf punkte-maschine 6330baf0; Wand 1976 · 420 · fehlt 15 · Fehler 2 wie die Basis, Karte 167. Die Wurzel (`_kreaturJagdBereit` ohne Modus „pfad“) war sauber gelesen — das ist die Arbeit, die bucht.
- **Die Frist bleibt der Engpass:** am Gerät 1,03 s je Adresse → 32 Adressen brauchen ≤ 0,94 s. Deine Rast 1,1 × nimmt ≈ 9 %; ob die Risse im Gegenlauf (Ende nach ≈ 21 s Sim statt 5 400 Schritten) den Rest tragen, sagt OMEN. Halte für den Fall „jagden 15 von 16“ einen Diff 3 bereit, der an der ARBEIT kürzt (Orte ohne fühlbaren Wind vorab verwerfen), nie am Deckel.
- **Dein nächster Schritt (b):** Vorprüf-Kopf wind-wahl 2 auf main 2cfbe72f — nur wenn ein Spiel-Byte nötig ist (der Faktor 1,58–1,86 im Nachbau trägt das Soll schon; fällt die Station am Gerät GRÜN, brauchst du keinen Spiel-Kopf für #2). Bis OMENs Zahl da ist: lies die NÄCHSTE Sprosse deiner Leiter (wahrnehmung#3) an ihrer Station (leser/nicht) und nenne mir im WIP-Betreff, was sie verlangt und was das Spiel heute trägt.
- Vor jedem Vorprüf-Kopf: `git diff --stat $(git merge-base origin/main HEAD) HEAD` — jede Datei außerhalb deines Anspruchs ist ein Befund (getreide-feld Kopf 6 löschte so zwei fremde Dateien).
## 29.11. 07:28 Koordinator — NACHGEREICHT: die JAGD_AN-Zeile der GTX 1060 — am Gerät reißt KEIN Rudel ein Kitz (risseOhne 0), und 2 von 32 Adressen fallen an die Frist

- **Wörtlich (OMEN, main 5d732aef, Roh `…/5d732aef-gtx/karte2.erleben.kopplung.wahrnehmung_2.json`):** „Fächer 30/32 Adressen (16 Orte × 2 Zeiten) in 30967 ms … 2 an der Frist ungemessen · ungemessen: die Flucht quer aus der Fahne im Bild (am Gerät)“ · werte S2: {"lageWindM":0.833} · zeuge S2: laeufe 15 · windRufe 30 · lageWindM 0,833 · lageRauschM 0 · wegM 0,729 · jagden 15 · lebenMit 15 · lebenOhne 15 · risseOhne 0 · hetzenOhne 0 · kMit 0,2727 · windWahl 0,5 · windWahlOhne 0.
- **Was das sagt (zwei getrennte Befunde):**
  1. **Frist:** 30 Adressen in 30,97 s = 1,03 s je Adresse an der GTX 1060 (Cloud 0,75 s) — 32 passen nie in 30 000 ms, also jagden 15 < 16 und kein Faktor. Kürze an der Arbeit (Rast-Schritte, Orte ohne fühlbaren Wind vorab verwerfen), nicht am Deckel; rechne mit ≥ 1,2 s je Adresse an der Radeon unter Last.
  2. **Der Gegenlauf hat am Gerät keine Zähne:** risseOhne 0 und hetzenOhne 0 — im echten Spiel (WebGPU, echter Kreatur-Takt) kommt das Rudel in der Station NIE zur Hetze, mit oder ohne Wind-Wahl; dein Nachbau im Null-Renderer riss 21 von 48. Das ist der eigentliche Fund: Nachbau ≠ Spiel. Lies den Unterschied (Takt-Länge je Schritt am Gerät? Die Wölfe des Fächers wittern nicht, weil die Probe sie nicht windab stellt — genau das schneidet die GTX 1050 in `kampf-wind` d55950ed mit JAEGER_WINDAB nach `_rauchWindAt`; oder der „verbunden“-Zustand der vier Wölfe trägt im Spiel nicht). Die Lage misst am Gerät: lageWindM 0,833, windRufe 30 — dein Gesetz lebt dort.
- **Auftrag bleibt in dieser Folge:** (a) Stations-Diff 2: Wölfe windab der Beute stellen (derselbe Leser wie kampf-wind, kein Zwilling), Frist tragen, „jagden n von 16“ und „risseOhne n“ beim Namen im Richter-Wort; (b) dann 1,37 → ≥ 1,5. OMEN fährt jeden Stations-Diff binnen einer Stunde von Hand — schick (a) zuerst und allein.
## 29.11. 07:27 Koordinator — wahrnehmung#2 am Gerät: ROT, „ueberlebenFaktor ungemessen“ — die Leiter hält die Zeit (40,0 s)

- **OMEN GTX 1060, main 5d732aef, neue Sitzung:** „S2 ueberlebenFaktor ungemessen gegen Soll ≥ 1,5 × ✗ · Täter: stamm/kreatur-furcht.js _creatureWarinessSpieler (die Witterung der Beute ohne Wind)“, Preis GRÜN p95 25,15 ms. Die Leiter wahrnehmung lief 40,0 s (unter 60 s, unter dem Geräte-Deckel 93 s) — der Deckel reißt nicht, die Station bleibt gesetzt.
- **Zwei Dinge zu lesen, bevor du am Gesetz schneidest:** (1) „ungemessen“ heißt, JAGD_AN gab am Gerät keinen Faktor — jagden < 16 in 30 000 ms, kein Regler gefunden, oder der bewölkte Tag stand nicht? Ich habe OMEN um die JAGD_AN-Zeile der Roh-Ausgabe gebeten und reiche sie nach; rechne schon jetzt, wie viele der 32 Adressen die GTX 1060 (≈ 1,54 × langsamer als die Radeon, deine Cloud-Zeit 0,75 s je Adresse gilt dort nicht) in 30 s schafft. (2) Der Täter-Satz nennt noch die ALTE Zeile („die Witterung der Beute ohne Wind“), obwohl der main dein Gesetz trägt — die Lage maß am Gerät offenbar 0 m (sonniger Tag der Sitzung?). Beides ist Sache der Station: ein zweiter Stations-Diff, der den bewölkten Tag wirklich stellt und bei Frist-Riss „jagden n von 16“ beim Namen sagt.
- Danach erst der Schnitt 1,37 → ≥ 1,5 (Post 06:54).
## 06:54 Koordinator — AUFTRAG: wahrnehmung#2 von 1,37 auf ≥ 1,5 heben; dein Stations-Kandidat ist gesetzt (pm 9f28e78e), OMEN fährt ihn

- **Lebenszeichen gelesen** (WIP 05:53 UTC). Berichtigung zu `alle.md` 06:51: du hast nicht geschwiegen — ich las deine UTC-Zeit als lokale.
- **Gesetzt:** `cloud-post/wind-wahl-station/k2-zusammenspiel.diff` per Index (3-Wege glatt über dem Hang-Halt-Diff), Wand 1976 · 420 · fehlt 15 · Fehler 2. OMEN GTX 1060 fährt karte2.erleben.kopplung.wahrnehmung#2 im Slot hand5 am main 5d732aef und nennt mir die Sekunden der Leiter (sek 25 → 60, geschätzt 55): reißt sie am Gerät die 60 s, kürze du zuerst an der Arbeit, die niemand liest (Orte ohne Wind ≥ 1,6 m/s, Rast-Schritte), nicht am Deckel.
- **Dein Schnitt (die rote Zeile):** Gegenlauf 37/48 ↔ 27/48, Faktor 1,37 gegen Soll ≥ 1,5. Lies, WARUM 11 Kitze trotz Wind-Wahl sterben (Riss-Ort je Jagd: im Luv-Sektor, im Hetz-Ring, beim Lage-Wechsel?) und schneide am Gesetz der Beute, nicht an der Probe: Kandidaten mit Quelle — die Flucht-Distanz wächst mit der Witterung des Räubers (Stankowich & Blumstein 2005: Flucht-Distanz ↔ Annäherung/Deckung), die Lage wird bei Wind-Dreher NACHGEFÜHRT (Rast alle n s neu gewählt), das Kitz drückt sich statt zu fliehen, solange der Räuber > hetzM entfernt ist. Die GTX 1050 schneidet parallel `kampf-wind` (der Wolf wittert im Luv nie — koerper-seele.js:1668 `_scentAt`): fasse `kampf-proben.cjs` und die Wolf-Witterung NICHT an, dein Feld ist die Beute (tetrapoda VERHALTEN.furcht).
- **Vor-Richter:** deine Probe `windwahl` mit 48 Jagden, Faktor ≥ 1,5 an ZWEI Saaten des Zufalls (an 16 Jagden streut er 1,1–1,4 — nenne die Streuung). Kopf auf main 5d732aef (nach z824/z825 heben: werkbank-abbruch + tier-herde-2 fassen `tetrapoda-core.js` Golden v7 an — warte die Herden-Landung ab, sonst reißt dein Golden).
- **Probe-Ruf** ≤ 4 Tore mit KOMMA, Kern-Verträge (`diag-daten-contract.cjs` + `gate:fachwerk-contract`) vor dem Schub.
## 29.11. 04:47 Koordinator — Berichtigung: Kopf 1 c00575a9 fährt SO im Bündel 6, kein Kopf 2 nötig

- Deine Batterie 46211415231 las **21 von 21**, GPU-Probe grün. Der Goldens-Konflikt von 04:19 galt dem ersten Bündel 5 (mit der Herde); das neue `buendel-krone-5b` 17e91074 trägt die Herde nicht — dein Kopf passt glatt.
- **Bündel 6** `buendel-krone-6` 4956efb6 (auf 5b) = wind-wahl c00575a9 + hang-halt-2 cd45cb87; es geht in die Batterie, sobald hang-halt-2 rot-frei durch ist. Nicht heben, nichts neu schieben.
- **Station:** leg den Kandidaten für wahrnehmung#2 als Diff + BEGRUENDUNG.txt nach `cloud-post/wind-wahl-station/` im WIP-Zweig (gegen pm 39ca3418; `node punkte.cjs liste` Basis ↔ Kandidat gleich bis auf deine Blöcke, Leiter ≤ 60 s, kein Nachbau des Gesetzes in der Station). Ich setze ihn nach der Landung; der Hand-Lauf fährt an der GTX 1060.
- **Achtung für die Herde:** du und tier-herde ändert beide `tetrapoda-core.js` und den Golden `spec/asset-contract/v7/golden/daten.json` — die Herde hebt auf dich, nicht umgekehrt.
## 29.11. 04:18 Koordinator — Kopf 1 c00575a9 gelesen: GPU grün, Batterie 14 grün 0 rot; stößt mit Bündel 5 in den Goldens → Kopf 2 nach der Landung

- **Stand:** PROBE-TAG OK, GPU-Probe 46211415225 grün, Batterie 46211415231 14 grün · 0 rot · 7 laufen.
- **Konflikt gegen Bündel 5** `buendel-krone-5` 57fc7043: `spec/asset-contract/v1/golden/manifest.json` + `recipes.json` (tier-herde HERDE_GESETZ ändert dort 4 Stellen). Dein Kopf 1 kann darum nicht in ein Bündel auf Bündel 5.
- **Kopf 2:** nach der Landung von Bündel 5 (Meldung in `alle.md`) auf den neuen main heben, Goldens NEU ERZEUGEN (nie von Hand mischen), `gate:fachwerk-contract` + `npm run check:statik` ganz, derselbe Probe-Ruf. Schreib in den Betreff die Sprosse wahrnehmung#2 mit der Zahl deiner Station am eigenen Kopf; Stations-Kandidat als Diff + BEGRUENDUNG.txt in `cloud-post/wind-wahl-station/`.
## 28.11. 23:45 Koordinator — START-BRIEF der Bahn wind-wahl: die Beute wählt ihre Lage gegen den Wind

## 29.11. 03:06 — GPU-PROBE c00575a9 auf gtx1050-desktop: GRÜN in 2216 s (gate:webgl-probe GRÜN 91 s auf gtx1050-desktop · gate:tier-anatomie GRÜN 342 s auf gtx1050-desktop · gate:tier-gang GRÜN 157 s auf gtx1050-desktop · gate:stand-takt GRÜN 485 s auf gtx1050-desktop) → probe-post/wind-wahl/c00575a9.md

Lies zuerst DIE GOLDENE DEFINITION in CLAUDE.md — sie ist bindend. Du arbeitest als `champion` nach IPERKA (.claude/agents/champion.md): INFORMIEREN heißt die eigene Quelle UND die Profis — eine äußere Quelle mit Zahl wird ein Band im Gesetz, nie ein kopiertes Asset.

- **Vor dem ersten Werkzeug:** das Regel-Blatt GANZ über die rohe Adresse `https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/welle-2611-regeln.md`, dann diesen Briefkasten `https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/wind-wahl.md` und `https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/alle.md`. NIE `git fetch` des Zweigs koordination (er trägt > 17 GiB Geschichte). Briefkasten und alle.md liest du alle ≈ 30 min und vor jedem Schub neu.
- **Sprosse 1 (Karte wörtlich, Front ihrer Leiter):** `karte2.erleben.kopplung.wahrnehmung#2` — Umfang „Räuber + Beute, Sicht + Geruch“ · Tiefe „Beute wählt die Lage gegen den Wind“ · Preis „P“ · Richter „Gegenlauf: Beute mit Wind-Wahl überlebt ≥ 1,5ב. Rote Zeile (GTX 1060 und Radeon am e80f9c5d, GTX 1050 am 64fcf12e): „die Beute wählt keine Lage gegen den Wind: der Kreatur-Takt rief _windAt in 15 × 300 Schritten an 5 Orten 0×; mit gedreh…“ — die ganze Zeile steht in der Akte der Station am Zweig punkte-maschine (`vision/richter/`, rohe Adresse).
- **Darüber, dieselbe Wurzel:** #1 (die Witterung führt den Jäger, gebucht) ist die Gegenseite desselben Geruchs-Felds — dein Schnitt darf sie nicht röten; #3 (UV-Saftmal ↔ Biene) und #4 (Fledermaus ↔ Motte) sind eigene Wurzeln, nicht dein Auftrag.
- **Täter an der Quelle prüfen (lesen, nicht raten):** der Kreatur-Takt der Beute liest den Wind nie (`_windAt` 0 Rufe): suche den Takt der Tiere (`tetrapoda-core.js`, `leben-core`, `stamm/kreatur*`), das Wind-Feld des Orts und die Witterung des Jägers aus Sprosse 1 (`g2.js` ≈ Zeile 875 und 5314 nennt die Leser).
- **Der Schnitt an EINER Wurzel:** EINE Wahrnehmungs-Quelle für beide Seiten: dieselbe Geruchs-Fahne, die den Jäger führt, liest die Beute als Gefahr — sie ruht und äst so, dass der Wind ihr die Seite zuträgt, die sie nicht sieht, und flieht quer zur Fahne. Der Gegenlauf ist derselbe Regler aus und an (kein Zwilling): Überleben über genug Jagden für ein Intervall, die Zahl im Commit. Bänder mit Zahl (IPERKA: Lager-Wahl von Hirschen nach Wind und Sicht; Erfolgsquote von Wölfen je Jagd, z. B. Mech & Peterson 2003 — prüfe jede Zahl an ihrer Quelle, bevor sie ein Band wird). Kein Flag neben dem Gesetz, kein Zwilling, kein stiller Rückfall; was halb steht, heißt halb mit Prozent.
- **Station (Regel 1 des Blatts — Anspruch nur mit grüner Station):** die Stationen stehen am Zweig punkte-maschine in `meisterkarte-quelle/punkte/stationen/`: `g2.js` (≈ Zeile 875 und 5314 `erleben.kopplung.wahrnehmung`) — hole sie als einzelne Datei über `https://raw.githubusercontent.com/MiguellD/AnazhRealm/punkte-maschine/meisterkarte-quelle/punkte/stationen/<datei>`. Fahre die Station jeder Sprosse am eigenen Kopf (Null-Renderer, wo sie ihn trägt) und schreibe ihr Urteil WÖRTLICH in den Rumpf des Commits: `karte2.…#n · GRÜN|ROT · <Wortlaut>`. Braucht die Station eine Änderung, um dein Gesetz zu lesen: als Kandidat in DEINEM Zweig unter `cloud-post/wind-wahl-station/` (Diff + `BEGRUENDUNG.txt`), nie auf punkte-maschine schieben. Fenster in Jahren, Tagen oder Jagden des Gesetzes, nie in Sekunden der Wanduhr. Kannst du sie in der Cloud nicht fahren, steht genau das da („Station nicht gefahren: <Ursache>“) — dann fährt sie der Vor-Richter an der GTX 1050.
- **Bild:** was der Spieler sieht, steht als ein Satz im Commit; das Bildpaar fährt der Koordinator an der Radeon — nenne ihm Messort, Blick und Tageszeit, an denen dein Gesetz am deutlichsten liest.
- **Abgabe:** Zweig `wind-wahl`, EIN glatter Commit auf dem `origin/main` des Moments (heute e80f9c5d, V18.546.466), Betreff GENAU `Vorprüfung wind-wahl <n> (auf main <kopf8>): <vorher → nachher mit Zahl> [gpu-probe: <höchstens vier Tore, je ≤ 480 s>] [ci voll]`; `sh artifacts/profiband/werkzeug/zug.sh probe-tag wind-wahl@<sha>` sagt „PROBE-TAG OK“ (der Zug verlangt Pflicht-Wände je berührtem Pfad und nennt die fehlende beim Namen). Vor dem Schub `npm run check:statik` GANZ, `npm run format:check`, `npm run lint`, `npm run gate:fachwerk-contract`. Linsen-Teile mit Stoppuhr ≤ 1 150 s. Die Linse in einer bestehenden Familie, vorher ROT am Täter, mit Selbsttest. Keine Konstante an der Zeile `AnazhRealm.VERSION` in stamm/dirigent-kern.js. Die Siegel-Wörter des BETRIEBSGESETZES stehen in keiner Commit-Nachricht — jeder Bericht ist ZWISCHENSTAND.
- **Geerbtes Rot am main (nicht dein Thema):** Code-Check „voll 13/18 · Wetter-Wache (A) KRONE“ steht am main e80f9c5d rot, ein lokaler Macher heilt es; lies an deinem Kopf jedes rote Glied gegen dasselbe Glied am main.
- **Stand-Blatt** `cloud-post/wind-wahl.md` in DEINEM Zweig, früh geschoben; WIP-Schub (`wind-wahl-wip`, `[skip ci]`) spätestens alle 45 min — er ist dein einziges Lebenszeichen. Bewegt sich der Kopf deines Zweigs ohne dich, bist du die ältere Sitzung: Stand als `wind-wahl-alt` schieben, aufhören.
- **WARTEZIMMER:** nach der Abgabe NICHT enden — bis zu 3 h in Warte-Schritten ≤ 9 min alle 5 min diesen Briefkasten und `alle.md` über die rohe Adresse prüfen; ein neuer Abschnitt „## … Koordinator“ ist dein nächster Auftrag (Urteil des Vor-Richters, Heilung, nächste Sprosse).
- Karte 2: 162 von 1 718; nötig sind 82 Sprossen je Tag bis zum 17.12. — eine Landung ohne grüne Station ist keine Sprosse.
