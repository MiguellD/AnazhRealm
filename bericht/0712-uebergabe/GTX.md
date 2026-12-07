# Übergabe 7.12. · GTX 1050 (DESKTOP-23QVBVH, ≈ 03:10)

Linie `welt` = 7602d8ef („leute: der Weg im Stoff zurück“). Welt 4490 erwacht seit 02:57 neu (Rücktausch 4bab813f → 7602d8ef). Deckel des Schöpfers: EIN Macher an der 1050, bis er ihn hebt. Es läuft werk2 (lande-Nerv), noch nicht gelandet. Karte 2 gebucht 206 von 1 718.

## Was nur in meinem Gedächtnis lag und ins System gehört

1. **Teil-Klon ist ein Täter.** GTX (`C:/mess/m924`) und Radeon sind `blob:none`, OMEN ist voll. Jede Existenz-Frage an einen Commit holte still die ganze Geschichte (72 822 Objekte, ≥ 20 min, je Stoß ein Pack). Geheilt im Code: werk1 8bb63caf (`gitDa`, `GIT_NO_LAZY_FETCH=1`, Linse `existenzOhneSperre` in `lande`, 13 → 0 Stellen).
2. **Pflege des Lagers nur von Hand.** In m924 gilt seit 02:37 `maintenance.auto false` + `gc.auto 0`: ohne Sperre ruft jeder Fetch `git maintenance run --auto`, das unter Windows trotz `--detach` den Rufer hält (Wächter stand 02:23–02:37) und die 1050 auslastet (Bild-p95 bis 9,7 s). Einmal je Gerät: tmp_pack > 1 h löschen · `maintenance.lock` nur ohne laufende Pflege löschen · EIN `git repack --geometric=2 -d --write-midx`, Priorität Idle, nie zwei zugleich (GTX 02:41, Radeon 3 158 → 15 Packs).
3. **Werkbank-Handgriffe, die nirgends stehen:** nie `timeout`/kill um `node scripts/werkbank.cjs …` (ein getöteter `lande` riss am 6.12. die App am OMEN mit) · eine stale `artifacts/werkbank/tuer-4490-letzte.json` lässt die Folge Extra-Türen starten (Browser-Zahl prüfen) · der Wächter braucht `--autor`; Folge und Wächter starten sich bei eigener Code-Landung selbst neu, ein zweiter Wächter endet selbst · in `--fuenf`-Zeilen kein Wort „ROT“ — die Urteils-Wache von `brief` hält es für ein Urteil (Exit 1).
4. **Abnahme = eigener heißer Tausch + stehendes Bild, dann `lande`** (Schöpfer 01:13: „nicht in die alten Gewohnheiten, messen oder ausweichen“). Nie ein Koordinator-Reload, nie eine Linse oder Node als Abnahme. werk2 baut genau diese Wand in `lande`.

## Start der Tür 4490 (sauber, alles losgelöst per `Start-Process -WindowStyle Hidden`, aus `C:\mess\himmel2`)

1. `git status --porcelain` leer · `git fetch` · `git merge --ff-only origin/welt` (kein `npm ci`).
2. save-server :4312 (`node save-server.js`).
3. Tür: `node scripts/werkbank.cjs start --echt --seite http://localhost:4312 --port 4490 --ort dorf --serie gtx`.
4. Folge: `node scripts/werkbank.cjs folge --von origin/welt --port 4490 --takt 15 --lebt --tafel C:/mess/pm-leser --geraet gtx`.
5. Wächter: `node scripts/werkbank.cjs buch --wache --port 4490 --broker ws://192.168.1.122:4313 --autor koordinator`.
6. Danach: genau eine Tür, ein puppeteer-Chrome ohne `type=`. Lesen nur passiv über `/akt` und `/schirm`.

## Offen an der 1050 (mit Halter)

| Punkt | Halter | Stand |
|---|---|---|
| „Generator is already running at `_dorfErwachen`“: ein Tausch weckt das Dorf, während es noch erwacht → Dorf leer (0 dc), Rücktausch lädt neu | bewohner 21 (Radeon) | sein erster Schnitt |
| Ringmuster auf dem Kopfstein | FUND 39d31ee3ac (bild-kosten) | ohne Halter, Pose 0 / 90,8 / 0 |
| Nachtbild nach himmel2 5d20d731 (px je Stern), alte Linse für scanSternBlende nicht benannt | Buch Himmel (GTX) | offen |
| TypeError `knotenSohle` (gelaende-core.js:835) in `segmentNeu` | ohne Halter | offen |
| tafel-akte `cat-file -e ref:pfad` holt ganze Blobs → `rev-parse --verify ref:pfad` | Buch werk | nächster Kopf |
| `gitDa` kostet 2 s je Ruf auch im gepflegten Lager (Refs 2 451 oder Prozess-Start) — eine Frage, ein Prozess | Buch werk | offen |
| `brief --baum` nennt „TRÄGT DIE ARBEIT von …“ bei sauberem Baum | Buch werk | offen |
| Buch mit fehlenden gerufenen Namen darf `lande` nicht passieren (38ff10d8, 177 Zeilen) | werk2, sonst nächster werk-Kopf | angefragt |
| Radeons Brief-Regeln in die Ausgabe von `brief` | Buch werk | nächster Kopf |
| GitHub-Runner (`C:\actions-runner`) lauscht auf der 1050 | gemeinsam mit Radeon | ungeklärt |
| Hauptbaum `C:\AnazhRealm`: gestagte alte champion.md-Regel vom 4.12. (steht in neuer Form auf der Linie) | GTX | verwerfen beim nächsten Wechsel |

## Halbe Zweige (nicht löschen)

`gtx-rad-sicht-wip` 43de12b8 (Rad auf Sicht-Boden, Fahrzeuge = OMEN) · `mp-folge-3-kopf2` 0efb8805 (Wetter-Wort als Schreib-Akt) · `wip-haus-labor-welt` 844087c1 · `grossstadt-ferne-3` 493613ce · `ankunft-ruhe-1` 4c748168 — keiner davon in `welt`.

## NOTBREMSE 03:09 (Haushalt 98 %) — gesichert

| Macher | Baum · Zweig | Kopf | Stand | offen |
|---|---|---|---|---|
| werk1 | `C:\mess\himmel7` · werk1 | 8bb63caf3e | GELANDET auf welt | Auge des Wächters < 50 ms (gitDa 2 s je Ruf) |
| werk2 | `C:\mess\himmel7` · werk2 → origin `werk2-wip` 34c941df (über 5a4241fb) | 5a4241fb7811d | ungelandet, Selbsttests grün, Mutanten fallen; `lande --trocken` hält am eigenen Kopf („kein Bild nach dem Kopf“, 2 von 2 Dateien) | (1) `blick` an 4490 — fiel, die Welt lud; (2) `wort --an fluss47@MiguellD`; (3) `lande`; dann `bild` ins Abnahme-Buch und „gerufene Namen eines Buchs“ als nächster werk-Kopf |

Gemessen von werk2: 403 Köpfe in 24 h an welt ohne Beleg von Tausch + Bild; fremde `index.lock` → Schloss mit Pfad · Alter · Baum · git-Prozessen; `brief --fuenf` weist die 3 Fälle ab.

## Erster Kopf des nächsten Kontos (GTX)

Landet werk2 nicht vorher: werk2 zu Ende (`lande` nimmt nur getauschte Blobs mit Bild danach, nennt fremde `index.lock` beim Namen). Danach EIN werk-Kopf: `brief` trägt die Betriebs-Regeln selbst (Radeons fünf, OMENs sieben), weist Abnahme-Zeilen mit Reload/Linse/Node ab und heilt die falsche „TRÄGT DIE ARBEIT“-Zeile — kein Koordinator schreibt sie je wieder von Hand.
