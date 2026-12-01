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
    Klang-Ereignisse ohne Zeile aus `_klangZensus`) — Lauf in der Cloud unter Xvfb steht aus.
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
- Kopf 2 (auf main ff161c95, 1.12. 12:3x UTC): das Bild läuft jetzt — swiftshader stürzt den GPU-Prozess am Start (WebGPU
  präsentiert schwarz), der EINE forceWebGL-Hook (wie gate:webgl-probe) fährt den echten Renderer auf WebGL2 im Xvfb-Fenster;
  Schuss vom X-Schirm. Befund am Blick (stadt-voll, Fest-Tag 17:19, Spieler 766/447 Richtung Zug): 41 Gerufene im Nah-Kreis,
  0 davon mit Leib (`nah`), 46 im Satz der Gestalt — im Bild steht KEIN Leib des Zugs. Die Ursache (Satz unter WebGL2 oder die
  Nah-Wahl) wird geprüft, bevor das Paar in den Kopf geht.
- Eigene Linsen am Kopf (lokal, Baum e303966 → mitten im Lauf auf main gelegt): gate:fachwerk-contract GRÜN (129 s),
  gate:kreatur-leben GRÜN (37 s), gate:settlement ROT C3 „die erzwungene Dorf-Zelle materialisiert — placed=64“ (CI voll am Kopf 1
  grün; Wiederholung ohne Parallel-Last steht aus).
- Karte 2 gebucht 174 von 1 718 · Status ZWISCHENSTAND.
