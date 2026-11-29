# Stand regen-dach — ZWISCHENSTAND

Sprosse: `karte2.erleben.kopplung.klang#1` (Regen auf jedem Dach nach dessen Stoff). Kopf 3 auf main 0cff336f (= Kopf 2 a31be4fc mit neuem Probe-Ruf; Kopf 1 0314bd70 auf db711ae0 gemischt).

## Täter-Zahl am main (vorher)
- `klang-core.js` umweltMischung → regen liest nur `regen` und `deckung`; `stamm/klang.js` `_umweltLageZwei` trägt kein Feld des Dachs.
- node, die 7 Deckungen von `fachwerk-core.js DECKUNG_GESETZ` bei Regen 1 am Ohr: **1 Regenklang** (−26,00 dB / 5 000 Hz) für alle 7.
- Linse klang-zensus (Da) am main-Überzug: ROT „Da Kern: die Regenstimme trägt kein Gesetz des Dachs …“.

## Schnitt
- fachwerk-core buildInstance: die Hülle trägt `deckung` = `deckungVon(p)` (die EINE Stoff-Quelle des Hauses, dieselbe, die das Dach malt).
- stamm/klang.js `_dachAmOhr`: `_umweltLageZwei.dach = { stoff, anteil }` — Raumwinkel der Decken (`_deckenVon`) der nahen Bauten über dem Ohr, ÷ 2π.
- klang-core `regenDach` + `UMWELT.stimmen.regen.dach`: Massengesetz L = 69,5 − 20·lg(m''/5,5) − porös; Helligkeit nach Hertz-Härte
  8 000·(E/210)^0,4; Mischung in Leistung (1−anteil)·Grund + anteil·Dach. Ohne Dach läuft der alte Ausdruck byte-gleich. Ein unbekannter
  Stoff wirft beim Namen (fail-closed).

## Gemessen (nachher)
- Kern: 7 Deckungen → **7 Regenklänge** (reet −44,6/284 · moenchnonne −40,8/2 784 · biber −39,2/2 784 · schiefer −35,7/4 847 ·
  schindel −29,7/2 367 · hohlziegel −34,8/2 784 · flach −49,8/942 · freier Himmel −26,0/5 000 dB/Hz); r Regenstärke ↔ Pegel je Stoff 1,000.
- Linse klang-zensus (Da) `--markt`: 7 Klänge an 7 Deckungen, r min 1,000; Welt: stadt-voll, Markthaus haus_provenzalisch, hohlziegel,
  anteil 1 → −34,8 dB/2 784 Hz statt −26,0/5 000. Selbsttest S32 (ein-stoff) und S33 (taub) feuern. Teil `--markt --selftest` 3 m 52 s.
- Station am eigenen Kopf, mit Kandidat `cloud-post/regen-dach-station/`: GRÜN · r 1,0000 · dachKlaenge 7 · pegelR 0,972 ·
  Zeuge wetter 5 trocken 2 nass 3. Die Station von punkte-maschine 1a6ef3b3 wirft am Kopf: „klang regenDach: der Dachstoff
  „undefined“ …“ (sie setzt einen Baustil, keinen Stoff — Begründung im Kandidaten).
- gate:fachwerk-contract GRÜN (cv:6) · diag-daten-contract GRÜN · format:check OK · lint 0 Fehler (4 Warnungen in fremden Dateien).

## Messort für Bildpaar/Blindurteil (Radeon)
stadt-voll, unter dem Dach des Markthauses (haus_provenzalisch, hohlziegel), Wetter stormy, Tag; dann zwei Schritte in den freien
Himmel: Regen fällt von −34,8 dB/2 784 Hz auf −26,0 dB/5 000 Hz.

## Ehrlich offen
- `sh artifacts/profiband/werkzeug/zug.sh probe-tag` nicht gefahren: das Werkzeug fehlt an main db711ae0, integ-probe 0cff336f,
  punkte-maschine und koordination (raw 404).
- Blech hat keine Deckung in der Welt; modern/glas-Flachdächer teilen den Lehm-Stoff „flach“.
- Tropfengröße (Marshall-Palmer / Gunn-Kinzer) nicht geschnitten — der Pegel bleibt ∝ Regen.
- Massen/E-Moduln nach DIN 1055-1 / EN 1991-1-1, an der Quelle nicht nachgeprüft; grundLiA 60 ist eine erklärte Eichung, keine Messung.
- Band: Demanet u. a. (IOA), Wellblech 0,6–0,75 mm LiA 67–72 dB(A), Faserzement 59 gegen vorhergesagt 64,0 → Band ± 5 dB.
- Die Akte am f68dbf09 („Start: spawn ENAMETOOLONG“) betrifft den Apparat, nicht diese Bahn.

Karte 2 gebucht 167 von 1 718 · Status ZWISCHENSTAND.

## GPU-Probe Kopf 1 (0314bd70)
ROT „ohne Urteil" am Läufer radeon-890m: der Job lief 10:22–10:33 ohne einen einzigen Schritt (kein Log, kein Artefakt) — er fiel vor
dem ersten Schritt, am Start-Hook; klee-stickstoff 9b0b92d8 fiel im selben Fenster ebenso. Kein Tor hat geurteilt; Kopf 2 ruft dieselben vier.

## GPU-Probe Kopf 2 (a31be4fc) und der Ruf von Kopf 3
gate:klang-zensus urteilte GRÜN, riss aber den Deckel: 489 s gegen 480 s auf omen-gtx1060; fachwerk-contract, wetter-wache,
pruefbuehne-licht und webgl-probe GRÜN. Das volle Tor fährt nach dem Zensus den Markt und damit (Da). Gemessen in der Cloud, einzeln
nacheinander (fester Port 7452): `node scripts/diag-klang-zensus.cjs --selftest` am main 0cff336f **471 s**, an diesem Kopf **461 s**,
beide EXIT 0 — (Da) kostet nichts Messbares, das Tor steht von sich aus am Deckel (ci-zeiten 479 s). Kopf 3 ruft darum nach dem Wort
des Koordinators (12:20) ohne den Zensus; ein eigenes Tor für `--markt` fiele in [ci voll] doppelt mit gate:klang-zensus (der Markt
liefe zweimal) und ist darum nicht gebaut.
