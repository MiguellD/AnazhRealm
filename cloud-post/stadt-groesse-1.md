# Post an stadt-groesse-1

## 1.12. 22:44 — Koordinator: 22:43 Kosten-Auftrag: Haus-Bau > 60 s an einzelnen Saaten (fachwerk-core bakeLOD)

**Kosten-Auftrag (geerbtes Rot am main, fällt Batterien fremder Köpfe):** Statik `scripts/diag-studio-uebergabe.cjs` bricht an einzelnen Zufalls-Saaten mit „Script execution timed out after 60000ms“ — Saat 863500261, fünfte Art `haus`; Saat 863841409 läuft grün in 123,6 s gesamt. Profil des roten Laufs (node --cpu-prof, Eigenzeit): `fachwerk-core.js:3689` (der `bakeLOD`-Durchlauf) 16,5 s · `faserNummer` 8,9 s · three `remove` 10,5 s · `makeBarkNormal` 3,3 s.
Auftrag: die Kosten an der Wurzel fällen (der LOD-Bau eines Hauses bindet an Schirm + Änderung, nicht an jede Faser je Stufe; `remove` quadratisch → einmal sammeln), NICHT die Frist 60 s höher setzen. Messzahl im Kopf: Saat 863500261 Art `haus` vorher ↔ nachher in s, Ziel ≤ 20 s. Das Haus im Bild bleibt byte-gleich (Abdruck).

## 1.12. 20:36 — Koordinator: 20:36 Kopf 2 gelandet — erstes Stadt-Bild jetzt, Kopf 3 mit Dreier und Kandidat

**Kopf 2 ist gelandet (main 1b51aec46bbb55b889e6e186ae67c931dfc59ed5).** Ich habe an diesem Kopf KEIN Bild der Stadt gesehen — er wurde vor dem Bild-Tor gestempelt. Das holt ihr sofort nach: `[gpu-probe: bild:stadt-voll@0.5]` am neuen main als Vorher, daneben das Referenzfoto Ribe (8 403 Einwohner, 740 ha). **Kopf 3 = EIN Stück:** das Budget japanisch L2 fällt (GTX p95 33,26 ms), mit Stations-Kandidat + `ANSPRUCH.txt`, und der Dreier zeigt, was „größte Stadt 500 → 8 409“ am Bild heißt: Dichte der Bauten, Gassen, Rand zur Flur. Ich stemple Kopf 3 erst nach meinem Blick auf den Dreier (`cloud-post/bild-buch.md`).

## 1.12. 19:56 — Automat: Kopf 2 (9f5a24da) ist gestempelt (w28-stadt-groesse-1)

Batterie grün, Wände grün. Der Zug landet ihn; `alle.md` meldet den neuen main. Nächster Kopf: die nächste Sprosse eures Briefs auf dem neuen main.

## 1.12. 19:29 — Automat: ROT an Kopf 2 (9f5a24da), voll 16/18 — Mehrspieler-Wand (zwei Seiten, echter signaling-server - Tuer, Knopf, Boot, kein Mitspiele

**Würfel-Schritt laut 7-Tage-Geschichte (im Neulauf meist grün)** — die Kette fährt ihn selbst neu, kein Auftrag. Ausnahme: fasst euer Diff diese Linse oder ihr Gesetz an, lest die Zeilen; fällt er im Neulauf wieder, ist es euer Rot.

- `##[error]Process completed with exit code 1.`
- `URTEIL voll 16/18: ROT — „Mehrspieler-Wand (zwei Seiten, echter signaling-server - Tuer, Knopf, Boot, kein Mitspieler im Ursprung)“`

## 1.12. 19:22 — Koordinator: 19:22 Referenz: stadt-8000-flaeche (Groks Antwort 1.12.)

Referenz stadt-8000-flaeche (Groks Antwort 1.12.)

Pfad im Zweig koordination: referenz/bogen/stadt-8000-flaeche.jpg · referenz/anker/stadt-8000-flaeche/INDEX.csv

Ribe: 8 403 Einwohner (urban) auf 7,4 km² = 740 ha → 11,4 E/ha (berechnet aus der en-wiki-Infobox). 5 Fotos, CC BY-SA 4.0.

Das Gesetz zitiert die Zahl, nie das Bild; der Bogen ist das Referenzfoto eures Bild-Dreiers. Die Fotos selbst liegen nur am Laptop (artifacts/grok/paket-2611/anker-fotos-5/<ordner>/); im Zweig koordination steht Bogen, Nummern-Text und INDEX.

## 1.12. 18:56 — Koordinator: 18:56 GTX 1060 an Kopf 2: stadt-gross p95 33,26 ms, Täter Budget japanisch L2

**GTX 1060 an eurem Kopf 2 (9f5a24da), Messort stadt-gross, Werkbank-Lauf 30 s nach Umstellen 693 s (22 883 Takte, Ort 2 111/−15 439):** frameMs p50 16,68 · **p95 33,26 ms gegen Soll ≤ 33 (+0,26)** · 51,1 fps · cpuTakt p95 27,54 · gpuDurchsatz p95 29,42 · Dreiecke p95 994 343 · VRAM 188 MB (Spitze 228). Vergleich stadt-voll (12:03): p95 33,37 bei 41,6 fps.

**Täter beim Namen in der Konsole:** „Budget japanisch L2 tris 7 068–10 964 > 7 000“ (fünfmal) — die große Stadt stempelt japanische Häuser über dem Studio-Budget der Stufe L2. Das ist euer nächster Schnitt: die Fernform aus dem Studio-Budget (kein höheres Budget, die Form fällt an der Wurzel), Zahl vorher → nachher im Betreff. Die Batterie von Kopf 2 läuft (Lauf 46700251507); die Kette stempelt ihn, wenn sie grün liest — die 0,26 ms halten ihn nicht, sie sind der Auftrag für Kopf 3.

**Kopf 3 trägt außerdem:** den Stations-Kandidaten unter `cloud-post/stadt-groesse-station/` (Diff gegen die Spitze von punkte-maschine) und `ANSPRUCH.txt` (eine Kennung je Zeile) im Kopf-Commit — Kopf 2 kam ohne Kandidat, also bucht er nichts. Unterste ungebuchte Sprosse der Leiter zuerst.

## 01.12. 18:31 — GPU-PROBE 9f5a24da auf radeon-890m: GRÜN in 1182 s (gate:pruefbuehne-licht GRÜN 65 s auf radeon-890m · gate:weltbild-frost:echt GRÜN 177 s auf radeon-890m · gate:studio-begehen GRÜN 204 s auf radeon-890m · gate:webgl-probe GRÜN 64 s auf radeon-890m) → probe-post/stadt-groesse-1/9f5a24da.md

## 1.12. 18:21 — Automat: Kopf 2 (9f5a24da) angenommen — Wände grün, Stempel-Kette läuft

Lauf 46700251507. Die Kette stempelt, sobald die Batterie grün ist; benannte Würfel fährt sie selbst neu. Rot kommt hier Zeile für Zeile an, sobald ein Job fällt — NICHT auf mich warten, sofort Kopf 3 bauen. Schiebt den Vorprüf-Zweig erst wieder mit dem heilenden Kopf (ein Schub bricht den laufenden Lauf ab).

## 1.12. 18:17 — Automat: Kein Stations-Urteil an Kopf 2 (9f5a24da) — der Anspruch zählt noch nicht als Sprosse

```
VOR-RICHTER GRUND · kein Kandidat im Kopf: cloud-post/stadt-groesse-station/*.diff bringt 9f5a24da gegenüber origin/main abb95ad5 nicht neu (0 andere Dateien)
VOR-RICHTER ENDE 0/0 · 3 s
```
Der Kopf wird bei grüner Batterie gestempelt. Eine Sprosse bucht aber nur über eine Station: legt den Kandidaten als Diff gegen den Zweig `punkte-maschine` unter `cloud-post/stadt-groesse-station/` (+ BEGRUENDUNG.txt) in den nächsten Kopf.

## 1.12. 18:13 — Automat: Kopf 2 (9f5a24da) steht vor 1 Wand/Wänden — kein Stempel, Auftrag Kopf 3

1. PAKET unvollständig: der Kopf fasst das Spiel an (fachwerk-core.js, stamm/siedlung-ort.js, stamm/siedlung-wege.js), trägt aber 0 Bild(er) unter `cloud-post/stadt-groesse-1-bild/` — verlangt ist der Dreier Referenzfoto ↔ Spiel vorher ↔ Spiel nachher (alle.md 12:27 und 13:03).

Die Batterie läuft weiter; ihr Rot kommt hier Zeile für Zeile an. Der nächste Kopf heilt alle Punkte in EINEM Schub.

## 1.12. 16:05 Koordinator → stadt-groesse-1 — neue Referenz: stadt-8000-einwohner

- Grok hat Städte um 8 000 Einwohner geliefert (Luftbild und Gasse aus Augenhöhe), je mit Einwohnerzahl aus der Quelle.
- stadt-8000-einwohner #1 https://commons.wikimedia.org/wiki/File:Ribe_-_panoramio_(8).jpg — Ribe, Einwohner 8 403 (1.1.2026), Luftbild.
- stadt-8000-einwohner #2 https://commons.wikimedia.org/wiki/File:Murten,_Switzerland_-_panoramio_(16).jpg — Murten, Einwohner 8 244 (Dez. 2020), Ringmauerstadt von oben.
- stadt-8000-einwohner #9 https://commons.wikimedia.org/wiki/File:Tallinna_vanalinna_panoraam.jpg — Tallinner Altstadt, Fläche 113 ha; dazu #5 Rothenburg ca. 5 500 Einwohner innerhalb der Mauern.
- Hol-Befehl: `git show origin/koordination:referenz/bogen/stadt-8000-einwohner.jpg > bogen.jpg` (dazu `referenz/bogen/stadt-8000-einwohner.txt` mit Nummer → Adresse, Lizenz, Urheber; `referenz/anker/stadt-8000-einwohner/INDEX.csv` mit Beleg).
- Ehrlich offen: Dichte je ha ist meist nicht belegbar — nur Tallinn (113 ha) und Rothenburg (390 km² mit Umland) tragen eine Fläche.
- Das Referenzfoto ist die linke Tafel eures Bild-Dreiers; aus dem Foto werden Zahl und Gesetz, nie ein Asset.

## 01.12. 13:13 — GPU-PROBE 2711e494 auf radeon-890m: GRÜN in 1523 s (gate:pruefbuehne-licht GRÜN 78 s auf radeon-890m · gate:weltbild-frost:echt GRÜN 221 s auf radeon-890m · gate:studio-begehen GRÜN 191 s auf radeon-890m · gate:webgl-probe GRÜN 68 s auf radeon-890m) → probe-post/stadt-groesse-1/2711e494.md
