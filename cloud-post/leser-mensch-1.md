# Stand-Blatt leser-mensch-1 — Klasse „Leser fehlt“, Kapitel same + mensch-Rest

Bahn `leser-mensch` · Zweig `leser-mensch-1` (WIP `leser-mensch-1-wip`) · Basis main `c14ec95b995856778d3237dc3ad7c2e94dfad066` ·
Stationen am Zweig `punkte-maschine` `3eaddede9ea24e9e277fd987c022aa4b0f3c0dc8` (einzeln über die rohe Adresse geholt).
`git log c14ec95b..origin/main` ist leer (main = Basis) — die Täter-Zeilen gelten wie zitiert.

## Täter-Zahl je Leiter (vor dem Schnitt, 1.12. 09:1x UTC, node + grep am Kopf c14ec95b)

| Leiter | Täter-Zahl | Täter (Datei:Zeile) |
|---|---|---|
| `same.entfaltung.reise#1` | **0 Bilder** der Bahn tragen eine Lücken-Zahl; `lueckeKacheln` hat 2 Leser, beide in der Kalt-Boot-Bühne (scripts/diag-boot-stage.cjs:577 Ankunft K2, :901 Selbsttest), 0 in der Bahn von /lauf | scripts/lib/zerlege-linse.cjs:488 (Bahn 4 m/s, Kette des Orts) · Maß scripts/diag-boot-stage.cjs:117 |
| `same.preis.bytes#2` | **0 von 16** Studios (worlds/) im Kalt-Boot mitgeschnitten; netzMitschnitt hängt an 4 Kalt-Boots, alle `index.html` am Spawn (roh je Boot 31,98 MB an der Radeon fe885d9d laut g6.js-Kommentar — Soll S2 ≤ 20 MB roh) | Zweig `punkte-maschine` meisterkarte-quelle/punkte/stationen/g6.js:1268 netzMitschnitt, :1419 ANKUNFT_VIER |
| `same.preis.zugang#2` | **0 Sitzungs-Leser** für ΔE unter Machado; die Messung lebt nur in der headless-Station spielgang.K4#2 | Zweig `punkte-maschine` meisterkarte-quelle/punkte/stationen/g5.js:3570 zugangFarbe · scripts/diag-klang-zensus.cjs:359 |
| `mensch.menge.kollektiv#3` | **1 357 Bewohner der Stadt, 0 im Zug** (GTX 1060 @c14ec95b 11-30T16:44, gemessen 1357); der Plan der Stunde kennt sechs Akte, keinen gemeinsamen — die SACHE fehlt, ein Leser allein bucht nichts | koerper-core.js:5326 (TAGES_GESETZ / Ziel-Kette) |

## Entscheid (Station ↔ Spiel)

- reise#1, bytes#2, zugang#2: das Maß steht im Spiel bzw. in den Werkzeugen (lueckeKacheln, netzMitschnitt, zugangFarbe) — Schnitt = Leser
  als Stations-Kandidat unter `cloud-post/leser-mensch-1-station/` (Diff gegen den Zweig `punkte-maschine`).
- kollektiv#3: zuerst die Sache im Spiel (ein gemeinsamer Akt: Zug mit Ziel, Ruf, Kordon), dann der Leser.

## Geschnitten · Gemessen · Offen

- Geschnitten (Kandidat `cloud-post/leser-mensch-1-station/station.diff`, Zwischenstand, wendet glatt auf punkte-maschine 3eaddede):
  - bytes#2: der erste Studio-Besuch fährt im Lauf ANKUNFT_VIER nach dem letzten Kalt-Boot (das nächste Tor zu worlds/ über
    `enterPortal`, zweiter netzMitschnitt bis ready + Netz-Ruhe, Heimkehr `exitPortal`); Urteil g6 Staffel 2 `bytesZweiUrteil`
    (Boot + Studio ≤ 20 MB roh), 12 Mutanten im Selbsttest richtig; Leiter `bestehend: [1, 2]` wie same.preis.ankunft.
  - zugang#2: der Leser misst in der Sitzung (ΔE min unter Machado am Ausgabe-Bild, Kosten aus vier Strom-Zellen A B A B,
    Klang-Ereignisse ohne Zeile aus `_klangZensus`) — Lauf in der Cloud unter Xvfb steht aus. Heilung 2.12. (OMEN ROT „kein
    Zensus der Klang-Welt (symphony.umwelt)“): der S2-Leser schaltet Klang und Untertitel über die Knöpfe des Spielers ein, fährt 3 s
    `/lauf` und liest dann `_klangZensus`; zurück im `finally` (BEGRUENDUNG.txt, station.diff k2-same 666d6c6..26fe63b).
  - reise#1/#2: der Schnitt im Spiel-Baum (scripts/, kein Probe-Ruf) — `/lauf` mit `luecke` (scripts/lib/zerlege-linse.cjs): die Bahn
    (und die Fahrt) schießt je 0,5 s das Bild des Spielers, nach dem Fenster dieselbe Pose in Ruhe, je Paar `lueckeKacheln`; die
    Lücke und ihr Soll `LUECKE_SOLL` 2 % leben jetzt als EINE Quelle in zerlege-linse (diag-boot-stage importiert sie, die Seite trägt
    `__lueckeKacheln`); die Station liest `bahnLuecke` (S1 Gang-Bahn 8 s, S2 Fahrt 6 s, Leiter sek 25 → 58). Blick am Werkbank-Fenster
    (Xvfb, swiftshader): Bahn und Fahrt schießen, ruhen, urteilen (0,02 % bzw. 0,65 % Lücke); der Takt unter swiftshader schafft
    0,5 m je Fenster — die Zahl der Bahn trägt nur eine GPU.
- kollektiv#3 (Gesetzbuch-Modus): die SACHE im Spiel — der Zug der Stadt. Das Gesetz lebt als Buch `menge-core.js` (`__mengeCore`,
  studio-vertrag §9: Fest-Kalender `fenster`, Tempo `tempo` nach Weidmann 1993, Aufstellung `form`/`platzImZug` bei 1,5 P/m² — Fruin
  1971 Stufe E —, Spitze `kopf`, Stelle `stelle`, Kordon `posten`/`halbBreite`, Gleichschritt `gleichschritt`, Bänder `LEHREN`,
  `selbsttest` in gate:studio-vertrag samt Mutant v0 2,34 ROT am Band tempo); der EINE Anschluss im Stamm ist `stamm/siedlung-zug.js`
  (Siedlung/zug über `Gesetz("menge:…")`, Ruf über `_bewohnerLaut`, Untertitel `zug`); Absenz: die Stamm-Konstante des Zugs und
  das Stamm-Tempo 0 Treffer (das Gesetz lebt nur im Buch).
  Leser: die Seite ZUG im Kandidaten (die Station mensch.menge.kollektiv, S3 jetzt `K.zahl`, 4 Mutanten). Gemessen an den LEIBERN (Werkbank,
  Xvfb swiftshader, stadt-voll, 29 s): vorher 1 357 Bewohner, 0 im Zug → nachher 1 213 von 1 213 Gerufenen im Zug, Kopf 0,85 m/s
  (Soll 0,5–1), Länge 270,04 m × Dichte 4,4/m, Abweichung 0,02 (Soll ≤ 0,1), Kordon 50 von 56 am Posten, Ruf 1 — GRÜN erwartet.
- Cloud-Grenze: headless bricht jeder Schuss an „A valid external Instance reference no longer exists“ (onSubmittedWorkDone,
  swiftshader); die zugang-Station kam am 1. Lauf bis S2 und brach dort am selben Satz (UNGEMESSEN) — Station nicht gefahren.
- Gemessen (Cloud, swiftshader, c14ec95b): bytes#2 vorher 0 von 16 Studios mitgeschnitten → Kalt-Boot 26,07 MB + Studio fluid
  1,00 MB = 27,07 MB roh (Soll ≤ 20) — ROT erwartet; Täter die doppelten Kerne 6,34 MB (Seiten-`<script>` + Faden der Quelle,
  gelaende-chunks.js:224).
- Wand „liste“ der Punkte-Maschine mit dem Kandidaten: genau 2 ROT (gelaende.K2#1/#2 Wand HAKEN), Fehler 2.
- Offen: reise#3–#8 (Umfang: kein Fahrzeug ≥ 120 km/h, kein Flug, kein Mond) · bytes#3–#7 · zugang#3–#7 · kollektiv#4–#7 (die Welt
  trägt keine Stadt von 10⁵ und mehr) · eine eigene Prüfbühne der Menge unter worlds mit Bild (heute prüft der Selbsttest im Gate das Buch) · das Bild
  des Zugs: swiftshader verliert die WebGPU-Instanz bei jeder Puffer-Lesung (Ausgabe-Aufnahme wie bild) — der Blick braucht eine GPU.
- Kopf 2 (auf main ff161c95, 1.12. 12:3x–13:xx UTC):
  - Das Bild läuft: swiftshader stürzt den GPU-Prozess am Start (WebGPU präsentiert schwarz); der EINE forceWebGL-Hook (wie
    gate:webgl-probe) fährt den echten Renderer auf WebGL2 im Xvfb-Fenster, Schuss vom X-Schirm. Dreier unter
    `cloud-post/leser-mensch-1-bild/` (Referenz Shibuya CC BY 2.0 Dick Thomas Johnson, Bogen stadt-grossstadt #24 im Zweig
    `koordination` ↔ vorher ↔ nachher, stadt-voll, Fest-Tag 17:21, Spieler 762/445,5 Blick 740/443): vorher drei einzelne Gänger,
    nachher die Spitze des Zugs in Reihen zu viert (18 Leiber der Nah-Wahl). Was das Foto trägt und das Spiel nicht, ist in
    BLICK.txt benannt (Dichte dahinter: der Satz der Gestalt zeichnet unter WebGL2 nichts · Schilder/Fahnen · Kleidung · Zuschauer).
  - Richter kollektiv#3 aus dem eigenen Stations-Lauf (Kandidat, Zweig `punkte-maschine` 3eaddede als Basis, gtx-Hülle, swiftshader):
    vorher ff161c95 ROT „an Umfang 0 < 1000 Menschen im Zug — 1357 Bewohner der Stadt, 0 im Zug“ → nachher ea43926e Umfang 1213,
    Kopf 0,85 m/s, Abweichung 0,02 (alle drei Maße im Band), Richter ROT allein an der Wand GPU (swiftshader, R2), Preis FEHLT.
  - Schnitt im Leser: eine Welt ohne Zug war UNGEMESSEN (Fehler „die Welt trägt keinen Zug“) — jetzt gemessen 0 im Zug, ROT am Umfang
    mit dem Täter. Selbsttest des Kandidaten: 0 ROT-Proben (Basis 5); die Kopfzeile „BEFEHL TRÄGT“ ROT wie an der Basis (Windows-Zeile).
  - Eigene Linsen und Probe-Tore am Baum des Kopfs 2 (lokal, nacheinander, ohne Parallel-Last): gate:settlement GRÜN
    (760 s; das C3-ROT des Kopfs 1 war Last) · gate:fachwerk-contract GRÜN (132 s) · gate:kreatur-leben GRÜN (45 s) ·
    gate:studio-begehen GRÜN (240 s) · gate:pruefbuehne-licht ROT „S0 Himmel … Dämmerung das 1.08-Fache“ + „S0 BILD Nacht Luma 44,4
    (Gesetz 45,92)“ — am main ff161c95 byte-gleich ROT (swiftshader, vorbestehend, nicht vom Kopf) · gate:weltbild-frost:echt ROT
    „DIE WELT HÄNGT: das erste Weltbild nach 3601 Takten“ (die Wand verlangt eine echte GPU; unter swiftshader trägt WebGPU nicht, R2 —
    am main nicht gegengemessen).
  - vor-schub (Tafel 14:44, alle 16 Befehle gefahren statt Halt am ersten Rot): 14 von 16 grün — gate:chunk-satz (Protokoll-Zeitlimit
    nach 316 s) und gate:takt (T18 „die Rückkehr zeigt denselben Bestand“, anders 53) fallen am main ff161c95 gleich ROT
    (Umgebung swiftshader, vorbestehend); gate:welt-boot GRÜN (81 s). check:statik, format:check, lint GRÜN.
  - GPU-Probe am Kopf 2 e3fba094 (radeon-890m, Post 15:55): gate:pruefbuehne-licht, gate:weltbild-frost:echt, gate:studio-begehen
    GRÜN — die lokalen ROT waren die Umgebung swiftshader.
- Nach Kopf 2 (1.12. 15:xx–17:xx UTC): Kopf 1 ist mit dem Bündel heil-22 in main abb95ad5 gelandet; der WIP trägt main abb95ad5.
  - Linse `gate:zug-bild` (scripts/diag-zug-bild.cjs): das Bild des Zugs auf der echten GPU — Fest-Tag 17:18, Kamera auf der
    Route 5 m vor dem Kopf, Blick 25 m zurück; dieselbe Pose am Tag danach ohne Zug; je Leib im Blickfeld, ob sein Kasten im Bild
    anders ist (|ΔRGB| > 24 auf ≥ 15 % der Pixel). Bänder nah ≤ 8 m (Nah-Wahl) und tief 8–40 m (der Satz der Gestalt), Soll je
    ≥ 80 %. Lokal (swiftshader, WebGL2-Rückfall) steht die Szene: Fest-Tag 6, 17,32 Uhr, 1 213 gerufen, 163 Leiber ≤ 40 m im
    Blickfeld; der Schuss liest die Tiefe über einen Compute-Pass, den der Rückfall nicht trägt — das Urteil trägt die GPU-Probe.
    Selbsttest in check:statik, Tor-Klasse AUSSEHEN (spec/ci/tor-klassen.json). Die Welt-Uhr geht über `_weltUhrNimm` vor.
  - Probe ee6f3ed0 (GTX 1050, 753 s): ROT nah 2 von 16, tief 6 von 147 — die Linse nennt den Täter: beide Bilder dieselbe leere
    Gasse, denn `werkbank bild` ohne `--uhr` stellt die Bühne auf Mittag (`buehne`, scripts/lib/ausgabe-aufnahme.cjs:369). Gegenprobe
    lokal am Zensus (ohne Bild): Bühne zur Marsch-Stunde 17,3 h → 163 → 175 Leiber ≤ 40 m, der Zug gilt; Bühne Mittag → 175 → 41,
    der Zug gilt nicht. Schnitt: der Schuss trägt die Stunde der Szene aus der EINEN Konstante `UHR_H`.
  - gate:wasser-leben (vor-schub) ROT „K10 LEER (wagen 8 Proben, nass 0)“ — am main abb95ad5 byte-gleich ROT (vorbestehend).
  - Anspruch des Kopfs 3 (`cloud-post/leser-mensch-1-station/ANSPRUCH.txt`): karte2.mensch.menge.kollektiv#3 (Auftrag 17:36; reise#1/#2
    nicht beansprucht — ihre Lücken-Zahl trägt nur eine GPU).
  - Kandidat neu gegen die Spitze 6cc03e10 im Zweig `punkte-maschine` geschnitten (Konflikt meisterkarte-quelle/punkte/stationen/k2-same.js, zwei Stellen in
    same.preis.zugang, je Stelle entschieden in BEGRUENDUNG.txt: sek 45 mit klang im pfad; EIN S2-Leser, der mit kosten_ms).
    `meisterkarte-quelle/punkte/punkte.cjs liste` (Zweig `punkte-maschine`) lädt 1976 Stationen (fehlt 15 · Fehler 2 wie ohne Kandidat, kein „doppelt“); `run --trocken --nur` radeon:
    kollektiv#3 45 s · reise#1 58 s · reise#2 58 s · zugang#2 45 s · bytes#2 330 s — jede Station lädt.
  - Probe 3d7ea013 (Radeon): ROT nah 2 von 16, tief 0 von 147 — die Bilder tragen die Stunde jetzt (der Zug steht im Bild,
    links auf der Seitengasse), aber die Pose verfehlt ihn: die Route biegt, und auf Augenhöhe vor der Spitze deckt die erste
    Reihe die Tiefe, der Blick läuft ins Gegenlicht der Abendsonne. Schnitt: die Kamera blickt von oben (18 m) auf die Mitte der
    Leiber der ersten 30 m des Zugs (ihre Fußpunkte, nie die Route), 14 m zur Sonne hin versetzt (Sonne im Rücken, wie die
    Referenz Rose Parade 2013 die Kapelle von oben und der Seite zeigt); die Bänder folgen der Wahl des Leibs selbst (`b.nah`)
    statt einer Meter-Grenze. Lokal (swiftshader) bricht `werkbank umstellen --ort stadt-voll` heute zweimal gleich an
    `weltStehtNach` (scripts/lib/welt-boot.cjs:1560) vor der Szene — die Pose prüft der Probe-Ruf auf der GPU, die in
    ee6f3ed0 und 3d7ea013 die Szene trug.
  - Probe b2c863e5 (Radeon, 352 s): das BILD zeigt den Zug von oben — eine geschlossene Säule in Reihen quer über die Wiese,
    am Tag danach dieselbe Pose leer (51 254 geänderte Pixel, die Säule um 610/376 px). Die Linse urteilte ROT tief 10 von 128,
    nah 0 von 0: ihre Boxen lagen neben der Säule — die Kamera zielte mit der Bildmitte 480/270 auf die Mitte der Leiber, die die
    Linse VOR dem Schuss las; die Bühne des Bilds taktet, bis die Welt steht, und der Zug marschiert in diesen Takten. Schnitt
    (bec758c): die Boxen kommen NACH dem Schuss, und die Linse druckt die Mitte der Boxen gegen die Mitte der geänderten Pixel
    (der Täter beim Namen, wenn sie wieder auseinanderliegen). CI b2c863e5 ROT an der Zitat-Wand (zwei Datei-Namen des Zweigs
    `punkte-maschine` ohne Pfad) — geheilt, gate:betriebsgesetz lokal GRÜN.
  - OFFEN beim Namen: die Linse läuft in dieser Wolke nicht in node — `werkbank umstellen --ort stadt-voll` hängt unter
    swiftshader (WebGPU: „DIE WELT HÄNGT: das erste Weltbild fehlt“ nach 16 648 Takten; WebGL2-Rückfall: umstellen über 900 s).
    Die Regel 19:48 (kein `gate:` im WIP, Linsen lokal) und `bild:<ort>` (ohne Fest-Tag, ohne Zug) lassen ihr Urteil darum erst
    im Probe-Ruf des Vorprüf-Kopfs zu. Der Kopf 3 trägt sie darum im Probe-Ruf (Regel 19:48, Punkt 2: an die echte GPU EINMAL, im Ruf des Vorprüf-Kopfs).
- Kopf 3 (1.12. abends UTC): auf main 1b51aec4 gemischt (wuerfel-1, stadt-groesse-1; glatt). Der Kandidat gilt unverändert an der
  Spitze 1b644833 im Zweig `punkte-maschine` (die vier Stations-Dateien tragen dieselben Blobs wie an 6cc03e10). Bild: der Dreier
  Rose Parade 2013 ↔ ohne Zug ↔ mit Zug aus den GPU-Schüssen der Probe b2c863e5 (cloud-post/leser-mensch-1-bild/BLICK.txt, mit
  dem, was das Foto trägt und das Spiel nicht: Perspektive, Weg über die Wiese, Tracht und Gerät, Schritt, Zuschauer).
- Kopf 4 d65dcaf1, voll 10/18 Gelände-Linse ROT (Job 142969774501) — gewürfelt, nicht geerbt und nicht unser: das Rot ist allein
  die Kosten-Zeile „die Spalte kostet 39.3 noise2D (Ebene 38.8) gegen das Budget 52.9 (Ebene 26.4)“, eine Zeit-Quote (warm µs ÷
  noise2D µs). Im selben Job maß der erste Durchgang Ebene 22.2 · 23.4 · 22.9 (im Band), der zweite 38.8 · 40 · 28.4 (warm 4.2 →
  7.5 µs bei gleichem noise2D 0.19 µs: ein langsamer Takt des Läufers); alle Natur-Zahlen (Senken, Flint, Hammond, Plätze, Schicht)
  ✓. Gegen-Lauf am main: Code-Check 46726747105 an main 1b51aec4, voll 10/18 GRÜN (Ebene 23.2 · 23.8 · 24.2); lokal am Baum des
  Kopfs 4 GRÜN (Ebene 23.9 · 25.7 · 26.3 und 24 · 25.8 · 26.3, 75 s). Der Kopf 4 ändert kein Gelände (Diff gegen main: nur
  cloud-post/, package.json, scripts/diag-zug-bild.cjs, spec/ci/tor-klassen.json). Ehrlich benannt: die Ebene steht lokal bis 26.3
  unter dem Deckel 26.4 — die Linse würfelt an einer Kante ohne Rand, das ist der Befund für die Gelände-Bahn, nicht unser Schnitt.
- Kopf 4 d65dcaf1, voll 15/18 Wasser-Wand ROT (Job 142969774651) — gewürfelt: WASSER-LEBEN ABBRUCH „DIE WELT HÄNGT: der Ring am
  Wasser nach 19373 Takten — offen wald 6802“, alle anderen Ringe 0; die Stall-Akte desselben Jobs urteilt „NATIV — der
  Haupt-Thread rechnet in einem nativen Aufruf (125 %, kein JS-Stapel)“, der Puls kehrt erst nach 192.7 s und 208.4 s zurück (ein
  stehender Läufer, kein JS-Täter). Die Zeile „KERN-PFLICHT phyto:lod.budget (gras) unlesbar“ steht am main gleich oft (3 ×).
  Gegen-Lauf am main: Code-Check 46726747105 an main 1b51aec4, voll 15/18 Wasser-Wand GRÜN („WASSER-LEBEN GRÜN“). Der Kopf 4 ändert
  weder Wasser noch Wald (Diff wie oben).
- GPU-Probe d65dcaf1 (Kopf 4) GRÜN auf omen-gtx1060 (Adapter nvidia/pascal; Zweig `koordination`, probe-post/leser-mensch-1/d65dcaf1.md):
  „zug-bild GRÜN der Zug steht im Bild bis in die Tiefe — nah 14/14 · tief 138/138 (Anteil 1)“, 282 s; vorher an
  der Augenhöhe (Radeon 3d7ea013) tief 0 von 147, an b2c863e5 10/128 (Boxen vor dem Schuss). Damit ist der Satz der Gestalt im Bild
  auf zwei Karten (Radeon, GTX 1060) gemessen. Eigenes Auge auf beiden Schüssen: mit Zug zieht die Säule zu viert in Reihen vom
  Vordergrund bis ans Ende der Gasse; ohne Zug stehen an derselben Stelle ein Auto und einzelne Gänger. Was das Bild noch zeigt: die
  rechte Flanke der Säule geht auf dem Grasstreifen neben dem Pflaster (die Zeile des Koordinators 21:09: koerper-kern-1,
  leib-ruhe-1, rollen-menge-2). Die Probe c80c8159 (Kopf 3, abgelöst) fiel ohne Urteil: „The self-hosted runner lost
  communication with the server“ nach 10 min — die Karte, nicht der Kopf.
- Kopf 4 d65dcaf1 fällt NUR am geerbten Rot (Regel des Koordinators 22:26, Punkt 1 — bitte neu freigeben): Lauf 46735596292,
  Versuch 2 — voll 10/18 Gelände-Linse und voll 15/18 Wasser-Wand im Neulauf GRÜN (beide gewürfelt, oben), allein voll 16/18
  Mehrspieler-Wand ROT an „(e) Reload: … boden VERSCHIEDEN … Boden: 12 von 76 Edit-Stellen anders“ (Job 143031727786), dem
  benannten geerbten Rot am main (Heilung mp-folge-3). GPU-Probe d65dcaf1 GRÜN (oben).
- bytes#2, der Leser zählte Cache als Download (2.12., Kandidat `netzZaehler` in meisterkarte-quelle/punkte/stationen/g6.js im Zweig `punkte-maschine`): roh zählte jeden Körper, auch den nach einer 304
  aus dem Cache. Gemessen am Baum 1b51aec4 (Cloud, zwei Läufe byte-gleich): der Faden der Quelle holt 15 Kerne der Seite noch einmal,
  der Server antwortet 304 (je 336 B Draht) — 6,36 MB, die nie über den Draht kamen. Erster Besuch vorher gezählt 26,21 + 1,00 =
  27,21 MB → nachher 19,85 + 0,82 = 20,67 MB (Soll ≤ 20). ROT am Täter beim Namen: das Studio fluid lädt seine Engine-Kopie three
  r183 (0,74 MB, worlds/fluid/lib/; ENGINE_RATSCHE fluid „r183“ in scripts/diag-studio-huelle.cjs), die Welt hält r184 schon im
  Cache. Der billige Schnitt (fluid auf vendor/three.module.min.js, WebGL) fällt: H6 verlangt three.webgpu r184, an der Wand käme er
  nur über die fremde fx-Bibliothek vorbei — ein Zwilling unter anderem Namen. OFFEN beim Namen: der Port von fluid auf die EINE
  Engine (WebGPU r184, die Richtung der Ratsche) trägt bytes#2 auf 19,93 MB. Selbsttest am Zähler drei gepflanzte Folgen, der Mutant
  ohne die 304-Zeile fällt ROT; g6 336 Proben 0 ROT; der Kandidat liegt glatt auf der Spitze 395fbccb des Zweigs `punkte-maschine`.
- bytes#3 (≤ 5 MB komprimiert bis zur Kontrolle), die Täter-Zahl vor dem Leser: die 109 Dateien des Kalt-Boots am Baum 1b51aec4
  tragen 19,83 MB roh, gzip-6 je Datei 6,33 MB — 1,33 MB über dem Soll. Kein Server des Baums komprimiert (scripts/werkbank.cjs,
  scripts/lib/welt-boot.cjs: kein Content-Encoding), der Draht der Station ist dort roh: ein Leser von „komprimiert“ braucht die
  Auslieferung, die komprimiert — OFFEN beim Namen, kein Modell als Messung.
- bytes#3, der Schnitt an der Wurzel (2.12.): der EINE Sender jeder statischen Antwort `liefereStatisch` in save-server.js — der
  echte Server und der Mess-Server der Linsen (scripts/lib/welt-boot.cjs `statikServer`) senden durch ihn, dazu die EINE
  Typen-Tafel `MIME_TYPES` (der Mess-Server trug eine zweite; der echte Server lieferte woff2 als octet-stream). Er packt nach
  `Accept-Encoding` Brotli (Qualität 6) oder gzip, Text ab 1 KiB, ETag je Kodierung (`-br`/`-gz`), `Vary: Accept-Encoding`,
  je Inhalt einmal gepackt. Gemessen am kalten Boot bis zur Kontrolle (Chromium, CDP, Draht = encodedDataLength): vorher roh
  über den Draht 19,83 MB → nachher 5,98 MB. Brotli-Stufen für die 110 Dateien: q6 5,92 MB in 0,43 s · q9 5,84 MB · q11 5,42 MB
  in 23,8 s; gzip-6 6,35 MB. Die Linse: gate:persistence (C3) „der Server packt“ (vorher ROT: der Selbsttest mit der alten Art
  `const art = null` fällt ROT, br → roh 2 639 B), (C2) prüft, dass der Mess-Server wie der echte packt; `--kopf` fährt (C)–(C3)
  in 0,3 s. Bleibt ROT: 5,98 > 5 MB. Der größte Brocken beim Namen: fachwerk-core.js 1,51 MB roh → 0,456 MB Brotli, dann
  koerper-core.js 0,256 · foundry-core.js 0,185 · gelaende-core.js 0,173 · vendor/three.webgpu.min.js 0,160 · phyto-core.js
  0,158 MB — die sechs tragen 1,39 MB des Drahts.
- kollektiv#4, was die Sprosse verlangt (Station k2-mensch-menge im Zweig `punkte-maschine`): Umfang ≥ 10⁵ Bewohner einer Stadt
  in der Räumung · Abweichung der Räumungszeit ≤ 0,25 · Anteil Stau an Engstellen ≥ 0,8. Der Messort, der sie tragen kann:
  `stadt-gross` (spec/profiband/haushalt.json: die größte Stadt des Rang-Gesetzes, 8 409 Häuser, 15,6 km südlich der Ankunft) —
  `stadt-voll` trägt 1 357 Bewohner. Ob `stadt-gross` 10⁵ Bewohner trägt, ist UNGEMESSEN: der nächste Schritt fährt den Zensus der
  Station dort (die Zahl, nicht ein Modell).
- bytes#3, der Leser von „komprimiert“ (Kandidat cloud-post/leser-mensch-1-station/, meisterkarte-quelle/punkte/stationen/g6.js im Zweig `punkte-maschine`): der Zähler
  hält den Draht bis zur Kontrolle (`bisKDraht`, offene Anfragen mit ihrem roh als obere Schranke), Urteil bytesDreiUrteil mit 9
  Proben. Derselbe Zähler am Kalt-Boot: 4f266390 19,91 MB → 9ac825f1 5,98 MB Draht bis zur Kontrolle (Soll ≤ 5 MB, ROT).
- reise#1, Heilung des Lücken-Maßes (Befehl 2.12. 02:09): das Pixel-Maß (|ΔRGB| je Kachel) las im OMEN-Lauf Halme, die der Wind
  anders STELLT, als Lücke (16,8 / 16,3 % an zwei Paaren gleicher Deckung). `lueckeKacheln` (scripts/lib/zerlege-linse.cjs) misst
  jetzt die DECKUNG je Kachel: Pflanze nach Excess Green (2G−R−B)/(R+G+B) > 0,1 (Woebbecke et al. 1995), Himmel blau-hell; Lücke
  ist allein, was im Gang FEHLT (Pflanze → keine, Boden → Himmel), nie das Verschobene. Dieselben OMEN-Paare: 0,23 / 0,54 %.
  Selbsttest gate:boot-stage (scripts/diag-boot-stage.cjs): fehlender Busch 18,75 % an 0/0 · verschobener Busch 0 (das alte Pixel-Maß
  25 % — der Täter ROT) · halbe Wiese 33 % · Loch 100 %. Mutant `/lauf --luecke-mutant halb` blendet die zweite Vorlage der
  Nah-Wiese (Senken `nahWiese:L1|L2|Lf:1:…`) im Gang aus. Lokal (Xvfb, WebGL2-Rückfall, wiese, Wind über `uhrHalten` gefroren):
  dreimal derselbe Lauf 15 · 14 · 14 von 16 ganz (± 1 von 16 ✓), das alte Pixel-Maß am selben Baum 5 von 16 (max 8,75 %); der Mutant 12 von 16, max 3,00 % — kein ROT, und der Grund ist
  die Hülle, nicht das Maß: an der Pose trägt die Nah-Wiese L1/L2 0 Instanzen, Lf 14 368, und Lf:1 zu verbergen ändert 0 Pixel (die
  WebGL2-Hülle zeichnet keinen Halm). Schnitt: die GEGENPROBE im Lauf — S1 fährt nach der Bahn 4 s mit der Mutante und verlangt gegen
  die eigene Bahn derselben Sitzung +2 Prozentpunkte mittlere Lücke, sonst wirft sie „die Linse der Lücke ist BLIND“ (lokal Bahn
  1,77 · 1,04 %, Mutante 1,14 · 1,65 % bei 52 582 verborgenen Büscheln: blind, zu Recht); die Linse meldet die verborgenen Büschel
  (`bahnLuecke.mutant`). Der Deckel (15 s Stille nach 187 s): /lauf fährt zuerst die
  Boden-Messung der Leinwand (2 s + 6 s auf zweiter Seite) und den GT-Bau, die Bahn steht ohne Meter — der Kandidat schreibt jetzt
  vor /lauf eine Zeile (Lebenszeichen); lokal gemessen 8 s + 18 s ohne Meter vor dem ersten Schritt.

- bytes#3, der zweite Schnitt an der Wurzel (2.12.): der Draht trug nach der Kompression 5,98 MB — gut die Hälfte Kommentare der
  Gesetzbücher (die 110 Dateien Brotli-6 mit Kommentaren 5,92 MB, ohne 3,11 MB). Der EINE Sender `liefereStatisch` (save-server.js)
  schickt jede EIGENE Skript-Datei durch den EINEN Kommentar-Stripper des Baums (`ohneKommentare`, scripts/lib/stamm.cjs): jeder
  Zeilenumbruch bleibt (die Zeile eines Fehlers ist die der Datei), Strings mit `//` und `/*` bleiben; fremder Code (vendor/, …/lib/,
  node_modules/, *.min.js) geht byte-gleich mit seinem Lizenz-Kopf. 119 eigene Dateien parsen danach (acorn) wie davor, 0 brechen.
  Gemessen am kalten Boot bis zur Kontrolle (derselbe Zähler `bisKDraht`, Chromium, CDP): 5,98 → 3,18 MB Draht (Soll ≤ 5 MB),
  roh 12,95 MB, 126 Antworten, 0 Fehler. Linse gate:persistence (C4) „der Draht trägt Code, keine Prosa“ (eigen 3 339 → 1 608 B,
  Zeilen 125 → 125, Strings stehen, fremd byte-gleich); Selbsttest: der Sender mit der Prosa fällt ROT. gate:welt-boot GRÜN, die
  Werkbank bootet mit abgestreiftem Code (fachwerk-core.js 964 197 B, 17 998 Zeilen). Das Bild trägt der GPU-Ruf dieses Schubs
  (`bild:dorf`, die Häuser sind fachwerk-core). Derselbe Schnitt trägt bytes#2 (Soll ≤ 20 MB roh, der Zähler ohne Cache): Boot 19,85 →
  12,95 MB + Studio fluid 0,82 MB = 20,67 → 13,77 MB roh (Draht 3,37 MB).
  GPU-Probe 8a8bc759 GRÜN (gtx1050-desktop, Zweig `koordination` probe-post/leser-mensch-1-wip/8a8bc759.md): `bild:dorf@0.5` ABNAHME GRÜN,
  Gerät WebGPU nvidia pascal, bauSatz 17,1 % — eigenes Auge: das Dorf steht ganz (Fachwerk-Häuser mit Turm, Rauch aus den Kaminen,
  Laternen, Leute auf dem Weg, Gras) aus abgestreiftem Code; gate:webgl-probe GRÜN (der WebGL2-Rückfall bootet die lebende Welt).
  check:statik GRÜN (Exit 0) am Baum 8a8bc759.

## Übergabe (2.12. 09:4x, Ordnung des Koordinators 09:37)

- Letzter Kopf: `leser-mensch-1` d65dcaf16a6660028407cc98ac23595746a756b4 (Kopf 4); WIP `leser-mensch-1-wip` (dieser Schub; davor 8a8bc759 mit GPU-Bild GRÜN).
- Offen: reise#1 — ob der Mutant „Nah-Wiese halb so dicht“ auf der GPU ROT fällt, urteilt erst der OMEN-Lauf (lokal zeichnet die Hülle keinen Halm) · bytes#3 gemessen 3,18 ≤ 5 MB, Bild am GPU GRÜN (der Station-Lauf steht aus) ·
  bytes#2 gemessen 13,77 ≤ 20 MB roh (Station-Lauf steht aus) · kollektiv#4 UNGEMESSEN (Zensus stadt-gross: lokal steht die Welt dort nicht — „DIE WELT STEHT NICHT nach 3627 Takten … offen foundry 1058“ unter swiftshader, 0 Siedlungen gezählt; die Zahl trägt nur eine GPU) · niedrigste offene Sprossen: reise#1,
  bytes#2, zugang#2 (Station-Lauf am OMEN), kollektiv#4.
- Nächster Schnitt: der OMEN-Lauf der Station reise#1 mit Gegenprobe (Kandidat neu, station.diff k2-same 666d6c6..4bd4b8a) — fällt
  die Gegenprobe dort blind, die Klassen der Deckung an den GPU-Paaren eichen (Halm-Kante statt Farbe allein; die OMEN-Paare bleiben
  mit Kante 0,29–0,38 %).

- bytes#4 (WIP, 2.12. 11:4x) — berührte Dateien: `sw.js` (neu), `stamm/dirigent-ankunft.js` (`_zweitBesuch`, nach `erwacht`).
  Täter vorher (Null-Welt, statikServer): online 108 Ladungen, 3,07 MB; offline 0 von 1 — `index.html` ERR_INTERNET_DISCONNECTED, die Welt
  steht nie. Gebaut: EIN Service Worker, Netz zuerst, der Speicher nur ohne Netz, `api/` nie; der Erstbesuch füllt ihn aus dem HTTP-Cache
  (`only-if-cached`, 0 B Draht): soll 106, gelegt 106, ohne 0. Nachher (Server tot, Neuladen): 108 Ladungen, 106 aus dem Worker,
  Draht 0 B — ABER die Welt steht noch NICHT (`__weltDa` lief in die Frist, 2 × ERR_ABORTED, Name offen). Nächster Schnitt: die zwei
  abgebrochenen Adressen beim Namen (Fäden/Blob-Worker oder dynamische Importe, die der Erstbesuch nicht nennt), dann die Linse
  gate:persistence (O) „der zweite Besuch im Flugmodus“ mit Selbsttest (ohne Registrierung ROT). Bild-Diff ≤ 1 % trägt nur die GPU.

- Karte 2 gebucht 182 von 1 718 · Status ZWISCHENSTAND.
