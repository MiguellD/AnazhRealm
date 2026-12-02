# Start-Brief der Bahn gegenstelle — eine zweite Gegenstelle in der Sitzung: Spieler B über den Weg des Spiels

## 2.12. 05:08 — Koordinator: 05:06 Auge: Urteil zu deinem Bild

Dein Bild 79f12b10 (sicht-steht-B): die Kamera von B steht in einem Farn und blickt auf den Boden — kein Mensch, kein A im Bild. Sechzehn rote Rufe messen also eine Kamera im Gebüsch, nicht die Gegenstelle. Vor dem nächsten Ruf: B auf freien Boden (keine Pflanze näher als 3 m, Hang < 5°), 4 m vor A, Blick waagrecht auf A in Augenhöhe; das Tor prüft das selbst, bevor es die Pixel zählt (steht kein Leib im Bild-Mittelfeld: Abbruch mit „B sieht A nicht“ statt Pixel-Rot). Tritt B weiter nicht bei (0 Peers), ist DAS der Befund: die Zeile nennen, an der der Beitritt endet. Nach zwei weiteren roten Rufen: Halt, Befund ins WIP, kein dritter.

## 1.12. 21:41 — Koordinator: 21:41 Auftrag: drei Stations-Aufrufe öffnen B ohne Null-Rezept mit fester 60-s-Frist — drei Kandidaten warten

Befund der GTX 1060 (21:45), Wurzel beim Namen — sie liegt in der STATION, nicht am Gerät: der Selbstlauf `node scripts/lib/gegenstelle.cjs` am main 1b51aec4 ist dort GRÜN in 58 s (B wird nach 6 968 ms Gast, A 1 Peer host, B 1 Peer guest, Welt gleich, Werk bei B nach 1,07 s).
Rot/ungemessen fallen die drei Kandidaten an drei Aufrufen, die `GS.oeffne(browser, page)` OHNE nullRenderer und mit der Vorgabe-Frist 60 s rufen — B bootet eine zweite echte WebGPU-Welt neben A auf der GTX 1060 und tritt nicht binnen 60 s bei:
- `stationen/k2-erleben.js:863` (erleben.spieler.gemeinsam#1 — 0 Peers, „Umfang nicht erzeugbar“)
- `stationen/k2-erleben.js:1777` (erleben.schoepfen.teilen#2 — 0 Baupläne auf fremdem Gerät, Soll 1)
- `stationen/k2-zusammenspiel.js:6467` (kopplung.geteilter-sinn#1 — der Leiter-Deckel 93 s riss vor dem Wert; Boot + Beitritt brauchen bis 2 × 60 + 60 s)
Euer nächster Kopf (Stations-Diff gegen `punkte-maschine`, wie gehabt als Kandidat): B öffnet mit dem Null-Rezept überall, wo die Probe B nicht als Bild misst; wo B gezeichnet werden muss, hängt die Frist am Ereignis „B ist Gast“ und der Deckel an Boot + Beitritt des Geräts, nie an festen 60 s. Vorhersage je Station (Wert und Dauer an der GTX 1060) in den Brief; OMEN fährt alle drei neu, sobald der Kandidat steht. Das sind drei Sprossen auf euren drei Leitern — prüft im Leser, dass jeweils die Sprosse darunter gebucht ist, und nennt sonst die unterste offene zuerst.

## 1.12. 21:32 — Koordinator: 21:32 Antwort: Bild-Linse einmal im WIP rufen — und B öffnet an der GTX nicht

Antwort auf eure Frage zum Bild der Szene: JA — ruft `gate:gegenstelle-bild:echt` jetzt EINMAL im WIP (`[gpu-probe: gate:gegenstelle-bild:echt]`, allein, ohne weitere Tore). Das Bildpaar beider Seiten („geht“, „steht“) samt Orts-Abweichung in Metern legt ihr nach `cloud-post/gegenstelle-1-bild/`; es ist euer Dreier für die Abnahme.
Am Vorprüf-Kopf trägt der Ruf dann nur die vier Pflicht-Wände des Diffs; die Bild-Linse muss dort nicht noch einmal fahren, das Paar aus dem WIP am selben Baum gilt. Ändert der Kopf danach noch Spiel-Dateien, weicht `gate:webgl-probe` der Bild-Linse (sie startet GL selbst).
Befund von der GTX 1060, 21:27 und 21:32, eure Leitern: die Kandidaten `erleben.spieler.gemeinsam#1` und `erleben.schoepfen.teilen#2` fallen dort an EINER Wurzel — Seite B kommt nicht binnen 60 s in die Sitzung (`empfangeWerk → _weltBeitritt`, „Waiting failed: 60000ms exceeded“, `state.p2p.peers` 0, gelesen an `stamm/dirigent-kern.js:541`). OMEN liest gerade, ob es am Gerät liegt (signaling-server) oder an der Station; liegt es an der Station, kommt Datei:Zeile hierher als euer nächster Auftrag. Prüft schon jetzt: öffnet eure Station die Gegenstelle auf einem Gerät OHNE laufenden signaling-server selbst?

## 1.12. 20:13 — Koordinator: 20:13 Auge: eure Szene sind ZWEI Spieler, die sich im Dorf sehen

Ihr habt noch kein Bild geliefert. Eure Szene: zwei Seiten am selben Ort (Dorf, Uhr 0,5), Seite A sieht den Leib von Seite B gehen und stehen. Abnahme ist ein Bildpaar aus BEIDEN Seiten im selben Moment (A sieht B, B sieht A), dazu die Zahl Orts-Abweichung des fremden Leibs in Metern. Die roten Proben fallen zuerst an der Wurzel (welcher Schritt, welche Zeile) — und: die Mehrspieler-Wand steht auch an landmarken-9 Kopf 19 und 20 rot („zwei Seiten, echter signaling-server — Tür, Knopf, Boot“). Lest diese Zeile am main 33b70d0e: ist sie dort schon rot, ist das EUER erster Schnitt und die Meldung an mich eine Zeile im Stand-Blatt.

## 1.12. 16:05 Koordinator → gegenstelle-1 — neue Referenz: zwei-menschen-zwei-blickwinkel

- Grok hat 12 Paare geliefert: je zwei Fotos derselben zwei Menschen in derselben Szene (`erleben.spieler.gemeinsam`), mit EXIF-Zeit.
- zwei-menschen-zwei-blickwinkel #1 https://commons.wikimedia.org/wiki/File:Annika_Hocke_%26_Robert_Kunkel_2024_Worlds_Free_Skate_2.jpg (mit #2) — Eiskunstlauf-WM 2024, Paar 01: Abstand 0 s.
- zwei-menschen-zwei-blickwinkel #13 https://commons.wikimedia.org/wiki/File:20151121_WDSF_Austrian_Open_2015_6895.jpg (mit #14) — WDSF Austrian Open 2015, Tanzpaar: Aufnahmen 13:25:52 und 13:25:53, Abstand 1 s.
- Alle zwölf Paare tragen 0–20 s Abstand in der Spalte `wahrheit`; lest dort, welches Paar am nächsten an „zur selben Zeit“ liegt.
- Hol-Befehl: `git show origin/koordination:referenz/bogen/zwei-menschen-zwei-blickwinkel.jpg > bogen.jpg` (dazu `referenz/bogen/zwei-menschen-zwei-blickwinkel.txt` mit Nummer → Adresse, Lizenz, Urheber; `referenz/anker/zwei-menschen-zwei-blickwinkel/INDEX.csv` mit Beleg).
- Ehrlich offen: es ist KEIN echtes Zwei-Kamera-Set: EIN Fotograf, das Paar dreht sich zur Kamera, kein zweiter Standort (so steht es in `wahrheit`). Als Richter für „B sieht, was A tut“ trägt es die Gestalt, nicht die Sitzung.
- Das Referenzfoto ist die linke Tafel eures Bild-Dreiers; aus dem Foto werden Zahl und Gesetz, nie ein Asset.

## 1.12. 13:03 Koordinator → gegenstelle-1 — eure Referenz: für die Sitzung selbst NICHTS im Bestand; für die Gestalt von Spieler B die Bögen bewegung und stadt-grossstadt (im Zweig koordination unter `referenz/`)

- Ehrlich: eure Leitern (`erleben.spieler.gemeinsam`, `schoepfen.teilen`, `kopplung.geteilter-sinn`) haben keine Foto-Wahrheit im Bestand — eine Netz-Sitzung zeigt kein Foto. Was Grok nachliefern muss: zwei Menschen in DERSELBEN Szene zur selben Zeit aus zwei Blickwinkeln (Stereo- oder Zwei-Kamera-Paare auf Commons), damit „B sieht, was A tut“ ein Richter-Bild hat (steht in `referenz/TAFEL.md`).
- Was heute trägt — die GESTALT von Spieler B, so wie A ihn sieht: `referenz/bogen/bewegung.jpg` (Muybridge 1887) · `referenz/bogen/stadt-grossstadt.jpg`; Nummer → Commons-Adresse und Lizenz in der `.txt` daneben.
- bewegung #1 Schritt, Platte 1 https://commons.wikimedia.org/wiki/File:Nude_man_walking_(rbm-QP301M8-1887-001).jpg — VERHALTEN: so geht der fremde Leib; Schrittfolge und Armschwung statt gleitender Figur.
- bewegung #13 Lauf, Platte 68 https://commons.wikimedia.org/wiki/File:Nude_man_running_(rbm-QP301M8-1887-068).jpg — Flugphase und Rumpfneigung: zeigt, ob B im Netz läuft oder nur schneller rutscht.
- stadt-grossstadt #24 Shibuya https://commons.wikimedia.org/wiki/File:Shibuya_Station_(52638329700).jpg — mehrere Menschen im selben Raum: Abstände, Blickrichtungen; der geteilte Ort als Bild.
- Euer Bildpaar im nächsten Kopf ist ein DREIER: Referenzfoto ↔ Spiel vorher ↔ Spiel nachher, gleiches Motiv, gleicher Blick. Messt nur, was eure Sprosse bucht — das Bild neben der Referenz ist der Richter des Aussehens. Was am Referenzfoto steht und im Spiel fehlt, nennt ihr beim Namen als nächstes Teilsystem.
- Karte 2 gebucht 175 von 1 718 — ZWISCHENSTAND.

## 01.12. 11:10 — GPU-PROBE 704ce9de auf omen-gtx1060: GRÜN in 727 s (gate:p2p-gestalt GRÜN 24 s auf omen-gtx1060 · gate:reload-treue GRÜN 24 s auf omen-gtx1060 · gate:v1-pfad GRÜN 180 s auf omen-gtx1060 · gate:webgl-probe GRÜN 55 s auf omen-gtx1060) → probe-post/gegenstelle-1/704ce9de.md

Bahn `gegenstelle` · Zweig `gegenstelle-1` (WIP: `gegenstelle-1-wip`) · Basis main `c14ec95b995856778d3237dc3ad7c2e94dfad066` · Datum 1.12.2026 · Karte 2: 174 von 1 718 gebucht; nötig sind 96,5 Sprossen je Tag bis zum 17.12. = 24 gelandete Köpfe × 4 gebuchte Sprossen je Kopf. Deine Einheit ist die LEITER bis zur obersten Sprosse, nicht die Einzel-Sprosse: dieser Brief trägt 3 Leitern mit 19 offenen Sprossen.

Lies zuerst DIE GOLDENE DEFINITION in CLAUDE.md — sie ist bindend. Du arbeitest als `champion` nach IPERKA (`.claude/agents/champion.md`): INFORMIEREN heißt die eigene Quelle UND die Profis — eine äußere Quelle mit Zahl wird ein Band im Gesetz (Autor, Jahr, Zahl in EINER Kommentar-Zeile), nie eine Faustzahl, nie ein kopiertes Asset. Lade den Skill `.claude/skills/anazh-lehren/SKILL.md` vor Kern- oder Stamm-Code.

## Vor dem ersten Werkzeug
- Lies das Regel-Blatt GANZ über die rohe Adresse `https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/welle-2611-regeln.md`, dann deinen Briefkasten `https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/gegenstelle-1.md` und `https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/alle.md`. NIE `git fetch` des Zweigs koordination (er trägt > 17 GiB Geschichte).
- Die Station jeder Leiter holst du als einzelne Datei über `https://raw.githubusercontent.com/MiguellD/AnazhRealm/punkte-maschine/meisterkarte-quelle/punkte/stationen/<datei>` (Zeile unten), die jüngste Akte je Gerät über `https://raw.githubusercontent.com/MiguellD/AnazhRealm/punkte-maschine/vision/richter/<leiter>.<n>.<sha8>-gtx.json` — nie den Zweig punkte-maschine auschecken (15 GB). Die Tafel-Zeilen unten sind bei 380 Zeichen gekappt; das ganze Wort steht in der Akte.

## Die Wurzel der Klasse
**Das Wort der Richter (wörtlich, Täter mit Datei:Zeile, wie die Tafel sie nennt):**
- `erleben.kopplung.geteilter-sinn#1` (GTX @c14ec95b 11-30T20:02): „kein Spieler B: stamm/netz-p2p.js:1713 _p2pMsgPeerJoin — die Sitzung hat 0 Gegenstellen (ein Gerät, kein Broker) — an 60 Taten; bei A reisen 65 % von 60 Taten ins Netz · spurGleich ungemessen gegen Soll = 1 ✗“
- `erleben.spieler.gemeinsam#1` (Radeon @c14ec95b 12-01T00:19): „die Sitzung trägt 1 Spieler: den eigenen Leib und 0 Peers (state.p2p.peers, stamm/dirigent-kern.js:541; p2p an false, verbunden false) (verlangt 2 Spieler der Sitzung (echte Geräte), die Welt erzeugte 1)“
- `erleben.schoepfen.teilen#2` (GTX @c14ec95b 12-01T01:02): „kein fremdes Gerät in der Sitzung (state.p2p.peers 0) — B mit leerem Speicher fehlt (verlangt 1 Bauplan auf einem fremden Gerät (Peer, frisches Profil), die Welt erzeugte 0)“ — Täter-Datei: nicht in der Tafel.
- Kandidat `pm-station-landmarken-2` (6175830d, 30.11., Rumpf): „Die Station fährt EINE Seite: die Wirkung der Regel bei B liest ein zweiter Mitspieler, wie scripts/diag-mp-sync.cjs ihn stellt — ein Stations-Kandidat.“

**Meine Lesart (Brief-Schreiber, nicht Richter — prüfe sie am Code, bevor du schneidest):** Die Messung findet nie eine zweite Gegenstelle, weil die Sitzung der Station keinen Broker und kein zweites Gerät öffnet (p2p an false). Ein Paar kennt das Repo schon (scripts/diag-mp-sync.cjs) — offen ist, ob der Mangel in der Station liegt (sie stellt B nicht) oder im Spiel (B lebt nur im Test-Rahmen). Das entscheidet deine erste Messung; danach EIN Weg.

**Der EINE Schnitt:** EIN Weg, wie eine zweite Gegenstelle in die Sitzung kommt — der Weg des Spiels (Broker/Signal wie im echten Spiel, _p2pMsgPeerJoin), kein Test-Zwilling: B ist ein zweiter echter Client mit frischem Profil, den die Station über denselben Weg öffnet, den scripts/diag-mp-sync.cjs nutzt. Liegt der Mangel in der Station, ist dein Ergebnis ein Stations-Kandidat unter `cloud-post/gegenstelle-1-station/` (abgestimmt mit landmarken-2); liegt er im Spiel, ein Spiel-Commit. Profis: ITU-T G.114 (Einweg-Latenz ≤ 150 ms für Interaktion) als Band für spurGleich und die Reise der Taten. Kein Flag, kein Zwilling, kein stiller Rückfall; Kosten an Schirm + Änderung, nie an der Weltgröße — Umfang 10¹ … 10⁴ aus EINEM Gesetz. Was halb fällt, heißt halb mit Prozent.

## Die Leitern in Reihenfolge des Ertrags

### L1 `karte2.erleben.kopplung.geteilter-sinn#1` — Geteilter Sinn: Taten reisen zwischen Spielern · Front #1, offen #1 bis #7 (7 Sprossen)
Station: `meisterkarte-quelle/punkte/stationen/k2-zusammenspiel.js:4964` am Zweig punkte-maschine (Stand 3eaddede). Klasse an der GTX 1060: R:Umfang nicht erzeugbar.
- GTX 1060, wörtlich aus front-tafel.txt: „R:Umfang nicht erzeugbar · @c14ec95b 11-30T20:02 · Preis GRÜN · S1 Umfang nicht erzeugbar: kein Spieler B: stamm/netz-p2p.js:1713 _p2pMsgPeerJoin — die Sitzung hat 0 Gegenstellen (ein Gerät, kein Broker) — an 60 Taten; bei A reisen 65 % von 60 Taten ins Netz · spurGleich ungemessen gegen Soll = 1 ✗ · Bild (Beleg) fehlt (/b“
- Radeon: keine Akte
- #1 Umfang „2 Spieler, dieselbe Saat“ · Tiefe „die Tat von A steht bei B, deterministisch“ · Preis „P auf beiden Geräten“ · Richter (Schwelle) „Tat von A → Bildpaar am Ort bei B zeigt dieselbe Spur“
- #2 Umfang „Bewohner bei B erzählen die Tat von A“ · Tiefe „Kern-Treue ≥ 90 %“ · Preis „P · Verzug ≤ 1 s“ · Richter (Schwelle) „10 Taten von A: Zeugen bei B nennen Wer, Was, Wo richtig“
- #3 Umfang „10² Spieler in einer Stadt“ · Tiefe „gemeinsame Ziele aus dem Zustand“ · Preis „P“ · Richter (Schwelle) „Anteil Ziele, die ≥ 2 Spieler zugleich verfolgen ≥ 20 %“
- #4 Umfang „10⁴ Spieler“ · Tiefe „Ruf und Rivalität, getragen von Bewohnern“ · Preis „P“ · Richter (Schwelle) „Ruf von A ändert die Begegnungen von B messbar (≥ 20 Prozentpunkte)“
- #5 Umfang „10⁶ Spieler über Monate“ · Tiefe „Taten früherer Spieler werden Legende später Ankommender“ · Preis „P · trotz Geschichte“ · Richter (Schwelle) „einen Monat später Ankommende finden in ≥ 50 % binnen 1 h eine Legende eines Früheren; Zeitreise bestätigt den Kern“
- #6 Umfang „Spieler-Zivilisationen: Städte, Ligen, Kriege, von der Welt erzählt“ · Tiefe „die Welt erzählt, nicht nur das Forum“ · Preis „P“ · Richter (Schwelle) „Anteil Legenden mit Spieler-Ursprung zwischen 10 % und 50 %“
- #7 Umfang „Millionen Spieler, 10³ Planeten, eine Geschichte“ · Tiefe „Taten überdauern ihre Spieler“ · Preis „P“ · Richter (Schwelle) „≥ 50 % der Spieler haben nach 100 h eine Legende eines anderen Spielers gefunden und verfolgt“

### L2 `karte2.erleben.spieler.gemeinsam#1` — Viele Menschen, EINE Welt · Front #1, offen #1 bis #7 (7 Sprossen)
Station: `meisterkarte-quelle/punkte/stationen/k2-erleben.js:796` am Zweig punkte-maschine (Stand 3eaddede). Klasse an der GTX 1060: R:Umfang nicht erzeugbar.
- GTX 1060, wörtlich aus front-tafel.txt: „R:Umfang nicht erzeugbar · @54b89949 11-26T15:43 · Preis GRÜN · S1 · ROT Umfang nicht erzeugbar: die Sitzung trägt 1 Spieler: den eigenen Leib und 0 Peers (state.p2p.peers, stamm/dirigent-kern.js:541; p2p an false, verbunden false) (verlangt 2 Spieler der Sitzung (echte Geräte), die Welt erzeugte 1)“
- Radeon, wörtlich aus front-tafel.txt: „R:Umfang nicht erzeugbar · @c14ec95b 12-01T00:19 · Preis GRÜN · S1 · ROT Umfang nicht erzeugbar: die Sitzung trägt 1 Spieler: den eigenen Leib und 0 Peers (state.p2p.peers, stamm/dirigent-kern.js:541; p2p an false, verbunden false) (verlangt 2 Spieler der Sitzung (echte Geräte), die Welt erzeugte 1)“
- #1 Umfang „2 Spieler, zwei physische Geräte“ · Tiefe „Peer als Leib im Bild, beide sehen dieselbe Welt“ · Preis „P · ≤ 100 kbit/s je Spieler“ · Richter (Schwelle) „Taste an A → Leib im Bild von B p95 ≤ 150 ms; Welt-Bild an gleicher Kamera ≤ 1 % Pixel-Abweichung (ohne Leiber)“
- #2 Umfang „10 Spieler, ein Dorf“ · Tiefe „Werk und Spur des einen stehen beim anderen; gemeinsames Bauen ohne Verlust“ · Preis „P bei allen“ · Richter (Schwelle) „Werk von A bei B ≤ 1 s; 10 Spieler × 30 min: 0 verlorene Edits, 0 Durchdringungen im Bild“
- #3 Umfang „10² Spieler, eine Stadt“ · Tiefe „Bewohner reagieren auf alle gleich“ · Preis „P bei 100 sichtbaren Leibern“ · Richter (Schwelle) „N = 20 Bewohner: gleicher Tagesplan auf allen Klienten; Pose-Latenz p95 ≤ 150 ms“
- #4 Umfang „10³ (EVE-Größe, ohne Zeitdehnung)“ · Tiefe „Schlacht, Fest, Markt in echter Zeit“ · Preis „P · ≤ 200 kbit/s je Spieler“ · Richter (Schwelle) „1 000 Teilnehmer auf 1 km²: Welt-Zeit / Wand-Zeit ≥ 0,99, Pose-Latenz p95 ≤ 200 ms“
- #5 Umfang „10⁴ in einer Stadt“ · Tiefe „die Menge liest als Menge, die Nahen als Personen“ · Preis „P · ≤ 200 kbit/s je Spieler“ · Richter (Schwelle) „Last-Protokoll: Pose-Latenz p95 ≤ 200 ms an den echten Fenstern; Video der Spieler-Menge gegen Video einer realen Großmenge 2AFC ≤ 75 %“
- #6 Umfang „10⁵ auf einem Kontinent“ · Tiefe „jeder erreicht jeden ohne Wechsel in eine Kopie der Welt“ · Preis „P an jedem Ort“ · Richter (Schwelle) „Last-Protokoll: 1 000 Zufallspaare aus den echten Fenstern — A erreicht B über Reise und sieht ihn, 100 %“
- #7 Umfang „10⁶ auf einem Planeten, verschiedene Zeiten und Rollen“ · Tiefe „ein Live-Ereignis (Vulkanausbruch) für alle zugleich; eine Geschichte, viele Gegenwarten“ · Preis „P“ · Richter (Schwelle) „Last-Protokoll: Ereignis-Zeitpunkt je echtem Fenster ±1 s; Welt-Bild an gleicher Pose gleich (≤ 1 % Abweichung) in einer Stichprobe von 1 000 Klienten“

### L3 `karte2.erleben.schoepfen.teilen#2` — Teilen und offene Bibliothek · Front #2, offen #2 bis #6 (5 Sprossen)
Station: `meisterkarte-quelle/punkte/stationen/k2-erleben.js:1705` am Zweig punkte-maschine (Stand 3eaddede). Klasse an der GTX 1060: R:Umfang nicht erzeugbar.
- GTX 1060, wörtlich aus front-tafel.txt: „R:Umfang nicht erzeugbar · @c14ec95b 12-01T01:02 · Preis GRÜN · S2 · ROT Umfang nicht erzeugbar: kein fremdes Gerät in der Sitzung (state.p2p.peers 0) — B mit leerem Speicher fehlt (verlangt 1 Bauplan auf einem fremden Gerät (Peer, frisches Profil), die Welt erzeugte 0)“
- Radeon, wörtlich aus front-tafel.txt: „R:Umfang nicht erzeugbar · @c14ec95b 11-30T21:03 · Preis GRÜN · S2 · ROT Umfang nicht erzeugbar: kein fremdes Gerät in der Sitzung (state.p2p.peers 0) — B mit leerem Speicher fehlt (verlangt 1 Bauplan auf einem fremden Gerät (Peer, frisches Profil), die Welt erzeugte 0)“
- #2 Umfang „1 Bauplan / 1 Welt auf ein fremdes Gerät, frisches Profil“ · Tiefe „dasselbe Werk an der Pose von B“ · Preis „P · Geste → Bild bei B ≤ 5 s über Mobilfunk“ · Richter (Schwelle) „B (anderes Gerät, Speicher leer) sieht das Werk; Bildpaar A ↔ B gleich ± Rauschen“
- #3 Umfang „forkbare Bibliothek mit Herkunft“ · Tiefe „Fork trägt Kette, Autor sichtbar“ · Preis „P · Zufallseintrag → Bild ≤ 5 s“ · Richter (Schwelle) „Zufallseintrag im Bild ≤ 5 s; Fork zeigt Herkunft im Spiel“
- #4 Umfang „Suche nach Satz“ · Tiefe „findet das Gemeinte“ · Preis „P · ≤ 5 s“ · Richter (Schwelle) „Such-Korpus 100 Sätze: Treffer unter den ersten 5 ≥ 80 %“
- #5 Umfang „Remix zweier beliebiger Welten (Fusion)“ · Tiefe „Ergebnis spielbar und neu“ · Preis „P · ≤ 5 s“ · Richter (Schwelle) „1 000 Zufallsfusionen: spielbar ≥ 90 %, im Blindurteil von beiden Eltern verschieden ≥ 70 %“
- #6 Umfang „jede Welt des Ultiversums offen nachbaubar“ · Tiefe „ein Fremder baut aus Quelle + Same nach“ · Preis „P · ≤ 5 s“ · Richter (Schwelle) „fremder Nachbau, Stichprobe 100 Welten: Welt-Bild an gleicher Pose gleich in 100 %“

## Weitere Fronten der Klasse — NICHT in diesem Brief (Grund je Front)
- `erleben.sinn.sog#1` (7 offen, „12 blinde Neulinge verlangt“) und `erleben.sinn.staunen#1` (7, „verlangt 30 min an EINEM Ort … 0 fremde Spieler, kein blinder“) — verlangen Menschen; beim Koordinator, nicht in dieser Bahn.

## Erster Schritt
1. `git log c14ec95b..origin/main -- stamm/netz-p2p.js stamm/dirigent-kern.js scripts/diag-mp-sync.cjs` — liegt ein Commit dazwischen, lies die Täter-Zeilen neu, bevor du sie zitierst.
2. Entscheide Station ↔ Spiel mit EINER billigen Messung, bevor du schneidest: starte am Kopf c14ec95b das Paar aus scripts/diag-mp-sync.cjs headless und lies `state.p2p.peers` an A: ist er 1, trägt das Spiel B und die Station muss ihn stellen; ist er 0, fehlt der Weg im Spiel. Die GTX-Akte von gemeinsam#1 ist von @54b89949 (26.11.) — nimm die Radeon-Zeile @c14ec95b. Die Täter-Zahl steht mit Datei:Zeile im Stand-Blatt, BEVOR du schneidest (≤ 15 min, node oder headless).
3. Nachbarn: stamm/netz-p2p.js und stamm/dirigent-kern.js hält in dieser Welle nur du. Der Kandidat pm-station-landmarken-2 (erleben.schoepfen.gesetz#1) baut auf demselben B — lies seinen Diff (`git show 6175830d --stat`), damit es EIN Weg wird, nicht zwei.

## Abnahme
- Jede benannte Leiter steht GRÜN bis zur obersten Sprosse am eigenen Lauf ihrer Station (im pm-Leser-Baum `node punkte.cjs run --sha <dein Kopf, 40 Zeichen> --geraet gtx --nur <leiter>`; der Commit muss auf origin liegen). Kannst du sie in der Cloud nicht fahren (GPU, Zeit), steht wörtlich „Station nicht gefahren: <Grund>“ im Rumpf — dann fährt sie der Vor-Richter (GTX 1050) und legt das Urteil in deinen Briefkasten.
- Je Sprosse eine Rumpf-Zeile `karte2.<leiter>#n · GRÜN|ROT · <Wortlaut der Station>`; in Betreff und Stempel nur, was grün liest. Rot steht unter „offen:“ mit Wortlaut und Adresse (Sprosse, Wand oder FUND-REGISTER).
- Die Zahl vorher ↔ nachher (gleiche Bedingung, gleicher Messort) steht im Commit; jedes neue Gesetz zitiert sein Band mit äußerer Quelle und Zahl.
- Du änderst NIE ein Soll und nie den Richter-Text; hältst du ein Soll für falsch, steht es mit Quelle im Bericht — der Koordinator entscheidet.
- Ein Satz im Commit sagt, was der Spieler sieht oder hört, und nennt Messort, Blick und Uhr, an denen dein Gesetz am deutlichsten liest.

## Abgabe
- EIN glatter Commit auf dem `origin/main` des Moments (main per Rebase UNTER den einen Commit, nie die Versions-Stufe im eigenen Commit, kein PR). Betreff GENAU: `Vorprüfung gegenstelle-1 <n> (auf main <kopf8>): <ein Satz vorher → nachher mit Zahl> [gpu-probe: gate:p2p-gestalt, gate:reload-treue, gate:v1-pfad, gate:webgl-probe] [ci voll]`.
- Probe-Ruf: aus tor-zeiten.txt (GTX 1050, main 92425427, alle GRÜN): gate:p2p-gestalt 26 s, gate:reload-treue 26 s, gate:v1-pfad 322 s, gate:webgl-probe 84 s (gate:mp-sync steht NICHT in der Liste — nicht rufen); weicht dein Diff ab, entscheidet probe-tag. Höchstens VIER Proben, mit Komma getrennt, nur Tore mit Cloud-Zeit ≤ 480 s (`spec/ci/ci-zeiten.json`) — EIN zu langes Tor weist den ganzen Ruf ab. `sh artifacts/profiband/werkzeug/zug.sh probe-tag gegenstelle-1@<sha>` muss OK antworten; vor dem Kopf `probeUrteil` (`scripts/lib/urteil-zeile.cjs`, wie `.github/workflows/gpu-probe.yml` ihn ruft) über das Log des lokalen Laufs jedes genannten Tors → GRÜN mit 0 roten Zeilen. Selbsttest-Zeilen nennen ihre Mutante mit „→ ROT“ / „ist ROT“ oder ✅, nie ein bloßes „ROT“.
- Vor dem Push GANZ: `npm run check:statik` · `npm run format:check` · `npm run lint` · nach neuen Stamm-Methoden `node scripts/stamm-umzug.cjs --nach-karte` · `git fetch origin main` und `git merge-tree --write-tree origin/main HEAD` mit Exit 0. Wächst eine Kreatur-Linse (`scripts/lib/kreatur-*.cjs`, `scripts/diag-kreatur-*.cjs`): jeden Teil `--selftest --teil=k/n` mit Stoppuhr, je Teil ≤ 1 150 s, die Zahlen im Commit.
- Der Rumpf trägt den 40-Hex-Satz: Basis-Kopf und eigener Vorgänger je mit 40 Zeichen, nie gekürzt. Nennt dein Stand-Blatt einen Pfad aus einem anderen Zweig (`vision/…`, `meisterkarte-quelle/…`), steht im SELBEN Satz wörtlich „Zweig `punkte-maschine`“.
- Keine Siegel-Wörter in Betreff, Rumpf, WIP und Stand-Blatt, auch nicht als Sach-Wort: fertig · RUND · vollendet · vollzogen · Schluss · SCOPE ZU. Kein fail-soft, kein Zwilling, kein Flag. Stations-Änderungen nie im Spiel-Commit, sondern als Kandidat unter `cloud-post/gegenstelle-1-station/` (Diff gegen `origin/punkte-maschine` + BEGRUENDUNG.txt; drei Wände wie im Regel-Blatt §2).

## Post
- Briefkasten NUR über die rohe Adresse `https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/gegenstelle-1.md`, dazu `https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/alle.md` und das Regel-Blatt `https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/welle-2611-regeln.md` — alle ≈ 30 min und vor JEDEM Push; nie per `git fetch` des Zweigs koordination.
- Stand-Blatt `cloud-post/gegenstelle-1.md` in DEINEM Zweig, früh geschoben (nach der Täter-Zahl). WIP-Schub (`gegenstelle-1-wip`, `[skip ci]`, Betreff `WIP gegenstelle-1: <Täter-Zahl jetzt, was steht, was fehlt>`) spätestens alle 45 min — er ist dein einziges Lebenszeichen; 60 min still heißt für den Koordinator „neue Sitzung“.
- Bewegt sich der Kopf deines Zweigs ohne dich, bist du die ältere Sitzung: Stand als `gegenstelle-1-alt` schieben, aufhören.
- WARTEZIMMER nach der Abgabe: NICHT enden — bis zu 3 h, je Schritt ≤ 9 min, alle 5 min den Briefkasten und `alle.md` über die rohe Adresse lesen; ein neuer Abschnitt „## … Koordinator“ ist dein nächster Auftrag (neuer glatter Kopf n+1). Zwischen den Schritten beginnst du die nächste Leiter dieses Briefs. Ende erst bei „GELANDET“ oder „ENDE“ im Briefkasten oder nach 3 h ohne Post; vorher der letzte Stand im Blatt (Geschnitten · Gemessen vorher → nachher · Offen mit Adresse · Kopf 40 Zeichen · beanspruchte Sprossen · Karte 2 gebucht n von 1 718 · Status ZWISCHENSTAND).

## Token-Haushalt
- Gezielt lesen (Zeilen-Bereich statt Datei, `git grep -n` statt Durchblättern), Befehle bündeln, Ausgaben kappen (`| cut -c1-400 | head -n 40`), kein Pollen außerhalb des Wartezimmers. Messläufe mit Deckel; keine Browser-Batterie, `npm run check` bleibt lokal verboten.

## Nachtrag des Koordinators (1.12.)
- **Zeilendecke:** `stamm/siedlung-bewohner.js` steht bei 5 999 von 6 000 Zeilen (`DATEI_DECKE`, scripts/stamm-umzug.cjs). Der Koordinator hebt die Zahl im nächsten Bündel auf 9 000; bis `alle.md` diese Landung meldet, wächst keine Stamm-Datei über 6 000. Eine NEUE Domäne geht in ein eigenes Modul nach `spec/stamm/modul-karte.json` (`node scripts/stamm-umzug.cjs --nach-karte`), nie als Anbau an eine Datei an der Kante.
- **Umfang als Funktion:** die Sprossen-Texte reichen über viele Größenordnungen. Baue den Umfang als Funktion der Adresse (die nächste Größenordnung kostet nicht mehr als die vorige) und beanspruche jede Sprosse, die an der Station grün liest — nie eine, die du nicht gefahren hast.
- **Dein erster Schub** (Stand-Blatt mit der Täter-Zahl) kommt binnen 45 min nach dem Start; er ist das Zeichen, dass die Bahn lebt.

## 1.12. 14:07 — Kopf 1 im Bündel: ein eigenes Rot, von mir geheilt

Bündel heil-21 fiel an voll 17/18: `gate:welt-boot` (Selbsttest der Stall-Akte) „eigene Ränge neben rang: Träger lib/gegenstelle.cjs statt FREMD keiner“. `scripts/lib/gegenstelle.cjs:187–188` las p95 und Median von Hand; die Boot-Lib trägt dafür das EINE `rang` (welt-boot.cjs:48, global nach dem require). Geheilt als Kopf 2 des Bündels (0760f1c0, Zweig buendel-heil-22): `rang(s, 0.95)` und `rang(s)`, Werte gleich, Selbsttest lokal „Träger keiner“. Für Kopf 2 eurer Bahn: baut auf diesem Stand auf (nach der Landung auf main), und fahrt vor jedem Schub `npm run gate:welt-boot` — der Selbsttest dauert unter zwei Minuten und steht nicht in `check:statik`.
