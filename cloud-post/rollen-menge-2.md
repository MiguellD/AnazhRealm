# Stand-Blatt rollen-menge-2 — ZWISCHENSTAND

Bahn rollen-menge-2 (Nachfolge der stillen Bahn rollen-menge-1) · Basis main abb95ad5953307d60c442740d59257d74d3b62dc · geerbter Kopf 2 2f40f8cf20afd120865632d118aae3b9966f6670 (Zweig `rollen-menge-1`, unbewegt seit 13:25) · WIP-Linie Zweig `rollen-menge-2-wip`.

## Zeile 1 — gate:haus-welt W10 ist GEERBT (rot am blanken main)

`node scripts/diag-haus-welt.cjs --phasen=haus,start,fremd` (die Phasen, die W10 tragen), Cloud, Null-Renderer, je 2 min 25 s:
- main abb95ad5 (blank): ❌ `W10 Spielgang: haus_renaissance@125° fuß attic-um 1.21 m neben … lauf attic 0.80 m neben, Fuß 5.53/7.80, 0 Schritte geklettert, rand 1 -0.12 0.55 m neben` → ROT (1).
- WIP (Kopf 2 gehoben): ❌ dieselbe Zeile `haus_renaissance@125°` (lauf 1 0.40 · attic-um 1.17 · attic 1.40 · lauf attic 0.80 · rand 1 0.57 m neben) → ROT (1). Die Zeile `Anti-Clip-Hub … Fuß 0,54 → 1,10 m` las keiner der beiden Läufe.
- Urteil: das Rot von W10 gehört nicht dieser Bahn (dieselbe Klasse am blanken main, die Zahlen würfeln zwischen den Läufen); nicht geheilt, nicht angefasst.

## Kopf 1 — Hub drei-weg

- `git merge-tree --write-tree origin/main 2f40f8cf`: EIN Konflikt, `index.html` (nur `?v=` der Versions-Stufe + die Zeile `stamm/siedlung-leib.js`). Gelöst: main-Seite + die eine Zeile vor `siedlung-bewohner.js`. Die alten Bilder und das Stand-Blatt von rollen-menge-1 ziehen nicht mit.

## Täter (gelesen, Datei:Zeile; die Zahl läuft)

Die EINE Wurzel der Punkte 1–3 (werkort · bewohner · VK-V): **das Tempo des Gangs ist seit Kopf 2 eine Funktion des Akts der Stunde (die Last des Einkaufs, koerper `LEIB_SATZ.last.tempo` −0,4 m/s, stamm/siedlung-leib.js `_bewohnerLeibLauf` „last“ ← `b.akt`), aber geschrieben wird es nur am gezeichneten Leib.**

- stamm/siedlung-bewohner.js:3685 `_bewohnerZiel` setzt `b.akt = soll.akt` je Stunde für JEDEN Bewohner — rechnet das Tempo nicht neu.
- stamm/siedlung-bewohner.js:3654 `_bewohnerGemuet` → `_bewohnerGang` (das Tempo) läuft nur, wenn ein Leser die Haltung fragt: der Bild-Takt (Zeilen 2505, 2659, 3581) — also nur der Bewohner im Blick.
- stamm/siedlung-bewohner.js:3445/3448 `_bewohnerKette` plant den Tag mit `v = gangTempo ?? tempo` und merkt ihn am Schlüssel `k.v === v`: wer einmal beim Einkauf gezeichnet wurde, trägt ein anderes `v` und damit eine andere Kette als sein Zwilling ohne Zuschauer — das Gedächtnis, das nicht Funktion von (Saat, Uhr) ist (VK-V), und der Plan, den der Gang nicht einlöst (werkort: restPlan 66,4 m ↔ restIst 6 m).
- Am main war dasselbe Muster schlafend: das Tempo las nur `krank` (Gesetz des TAGS), die Kette überquert keine Tagesgrenze in den Linsen.

## Täter-Zahl (vorher → nachher, gleiche Bedingung: `node scripts/diag-kreatur-takt.cjs --proben werkort`, stadt-voll 10 Uhr, Cloud)

- WIP (Kopf 2 gehoben): ❌ angetroffen **19 von 20**, verfehlt `jaeger/jaeger #473271` Akt einkauf, Kette, d 60,4 m (restPlan 66,4 ↔ restIst 6 m); Rest-Weg der 98 Gehenden min −141,86 m, hinter 9 · vor 5.
- Schnitt: ✅ angetroffen **20 von 20**; Rest-Weg der 84 Gehenden min −16,61 m (der Nachtwächter im Schlaf-Gang), hinter 0 · vor 1.

## Geschnitten (Schnitt-Zweig, im nächsten WIP-Schub)

- stamm/siedlung-bewohner.js `_bewohnerTempoAm(b, akt)`: das Tempo des Gangs ist EINE Funktion von (Satz, Akt) — Gehen des Beins × `lauf` mit dem Delta des Satzes (koerper `leibSatzTempo`), die Last aus dem Akt (Siedlung/leib `_leibLast`), Krankheit, Wunde, Ersatzglied aus dem Lebenslauf.
- `_bewohnerZiel` (die Kante des Akts, JEDER Bewohner, gezeichnet oder nicht) ruft `_bewohnerGang` — der EINE Schreiber des Tempos; `_bewohnerGemuet` (der Blick) schreibt nichts anderes mehr als dasselbe Gesetz.
- `_bewohnerKette`: jeder Abschnitt rechnet seine Gehzeit mit dem Tempo des Akts, zu dem er geht (`_bewohnerTempoAm(b, P1.akt)`); der Schlüssel der Kette ist das Gehen des Beins × `lauf`, nicht mehr das zufällig zuletzt geschriebene Tempo.
- Linse (Familie `koennen`, an der KANTE des Akts gemessen: wer den Akt wechselt und dessen Gesetz ein anderes Tempo trägt, muss es im selben Schritt gehen — im EIN_LAUF des Selbsttests sieht sie den Täter, der Blick-Schnitt sah ihn nicht) der Kreatur-Probe `bewohner`, scripts/lib/kreatur-mensch.cjs): je Schritt des Tags (240) zählt sie, wer das Tempo eines ANDEREN Akts geht (mit Korb ↔ ohne) — „das Tempo folgt nicht dem Akt“; Täter `bewohner-akt-tempo` (die Kante des Akts schreibt kein Tempo: der Stand vor dem Schnitt).

## VK-V „die Stunde ohne Vorgeschichte“ (`node scripts/diag-fahr-leben.cjs --verkehr`, Cloud, 22 min 21 s)

- WIP (Kopf 2 gehoben, vor dem Schnitt): ❌ VK-V — die Stunde 10 Uhr trennt sich in Bild 0 von ihrem Zwilling: `wohnhaus#80996135 einkauf geht` 839,681/453,675 ↔ 847,840/454,570 · `patrizierhaus#1388029833 einkauf` 838,190/451,527 ↔ 844,665/444,015 · `wohnhaus#2791109906 einkauf geht` · `kaufhaus#82518974 arbeit` — jeder Getrennte steht im Akt einkauf (die Last) oder an seiner Kante. VK 10 Uhr und VK 23 Uhr ✅.
- Schnitt: ✅ VK-V — die Stunde 10 Uhr an Bild 0 gleich ihrem Zwilling (die Kette rechnet je Abschnitt mit dem Tempo des Akts, kein gezeichneter Leib schreibt mehr ein eigenes `v`). VK 23 Uhr ✅.
- NEU ROT am Schnitt, VK 10 Uhr: „berührt Bewohner 32×“ — Wagen 8 hält mit Grund `leib`, der Gehende `7:73:2` steht in seinem Umriss (833/447); am Kopf 2 vor dem Schnitt grün. Zweiter Lauf am selben Baum rechnet (Determinismus); Wurzel gesucht in stamm/siedlung-verkehr.js `pruefe` (2040–2085: der Halt vor dem Leib) und `_verkehrImRaster` (2471: der Wagen als drei Leiber im Gedränge).

## Bild (Dreier, `cloud-post/rollen-menge-2-bild/`)

- Referenz: `referenz-last-seitenansicht.jpg` (Muybridge Plate 217, Korb 30 lb = 13,6 kg, PD; Bogen des Koordinators 1.12.).
- Spiel vorher: `spiel-vorher-dorf-0.34-421fd930.png` — GPU-Probe 421fd930 GRÜN (Radeon 890M, `bild:dorf@0.34`, gate:koerper-kern GRÜN 184 s). Mein Blick: das Dorf um 8 Uhr, Bewohner im Mittelgrund, keiner trägt im Vordergrund; eine helle durchscheinende Säule vor dem Turm (nicht diese Domäne, notiert).
- Spiel nachher: Ruf B am Schnitt (`bild:dorf@0.34`, gleicher Ort, gleiche Uhr) nach 19:38 UTC.
- Offen (eigenes Auge gegen die Referenz): die Haltung der Last — Muybridge trägt den Rumpf aufrecht bis leicht zurück, die Arme gestreckt zum Korb; das Spiel neigt den Rumpf vor (spineX +0,14) und beugt die Ellbogen 0,5. Nicht in Kopf 1 geschnitten.

## Post 20:11 — die Szene der Bahn: die ROLLE auf 30 m

Gelesen (Briefkasten 20:11, alle.md 19:48 und 19:59, bild-buch.md): mindestens drei unterscheidbare Berufe im Bild (Tracht + Werkzeug/Last + Ort der Arbeit). Mein Blick auf 421fd930: Hemd und helle Unterhose an jedem, kein Werkzeug in einer Hand, die Last unsichtbar auf 30 m. Gelesen, wo das Kleid entsteht: stamm/siedlung-bewohner.js `_bewohnerGenome` (die Farben des Kleids aus dem Samen, in die Farben der Epoche gefaltet), koerper `trachtDesTags` (Schnitt aus Luft und Regen), `_stoffstromHand` (die Hand kennt nur das Werkzeug der Kette und die Waffe der Wache). Die Rolle schreibt am Kleid heute NICHTS. Das ist der nächste Schnitt dieser Bahn; die Linsen laufen im WIP nur lokal, an die GPU gehen nur Bilder.

Karte 2 gebucht 177 von 1 718 · Status ZWISCHENSTAND.
