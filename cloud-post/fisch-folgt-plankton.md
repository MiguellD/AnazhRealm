# Stand-Blatt fisch-folgt-plankton (Cloud-Bahn, ZWISCHENSTAND)

Sprossen: `karte2.leben.wasser.netz#3` (Fischdichte folgt der Primärproduktion, r ≥ 0,6 an 50 Orten) ·
`karte2.leben.wasser.rhythmen#3` (Lachs flussauf, Wal Pol ↔ Tropen, Ankunft im Monat ±1).

## Täter-Zahl (gelesen an main 91d79ae2, vor dem Schnitt)
- Fisch in stehendem Wasser: **0** — `tetrapoda-core.js:3045` `fischStand` verwirft jede Probe unter `minMs` 0,05 m/s; See und Meer
  tragen keinen Stand. Die Dichte im Lauf ist der Wurf `FISCH_GESETZ.anteil` 0,55 (`stamm/kreatur-fauna.js:574` `_fischZelle`),
  sie liest kein Plankton.
- Station netz#3 (Station k2-leben am Zweig punkte-maschine, Zeile 4771, Mess-Teil `kette`): rechnet kein `rFischPlankton`, `nicht` „kein Plankton-Feld, gegen das die
  Fischdichte korrelierte … aus dem Wurf der Zelle“.
- Station rhythmen#3 (:4948, Mess-Teil `jahr`): `zuege: 0`, kein `ankunftAbwMonate` — „kein Zug im Jahr … kein Lachs, kein Wal“.
- Plankton-Gesetz am main (plankton-gesetz 0ae3034e): `gelaende-core.js` `planktonJahr` trägt chl und Mischschicht je Tag, aber
  KEINE Primärproduktion — die Größe, der der Fisch folgt (Ryther 1969), fehlt.

## Die EINE Funktion, die ich konsumiere
`gelaende-core.js` `planktonJahr(breite, neigung, tiefeM, zufuhr, g)` — im selben Lauf die Aufnahme μ·P·h über das letzte Jahr als
`pp` (gC m⁻² a⁻¹, Redfield C:N 6,625). Erste Zahl (node, Erde): Äquator offen 77 · 50° Schelf 50 m 57 · Auftrieb 0° 457 gC m⁻² a⁻¹
(Ryther: offen 50, Küste 100, Auftrieb 300).

## Gemessen (node, Heimat-Klima Sommer 18 · Winter −4 · Gipfel 0,375)
- `fischNetz`: pp 100 → Schwarm 3,4 g/m², pp 300 → 268 g/m² (voll 1).
- `fischZug` (Monate nach dem lokalen Frühlings-Äquinoktium): Lachs-Ankunft 6,50 (Bach 1,9 d Trägheit; Adams River Mitte Oktober
  ≈ 6,7), Fenster bis 6,93; Wal am Futtergrund 3,47 (Dawbin 1966: Dez.–Jan. ≈ 3,3), in den Tropen 10,82 (August ≈ 10,8), Weg 41 d.
- Stationen am Kopf (Null-Renderer der Cloud, eigener Harness mit `probe` und `urteil` der Station; die Werkbank-Sitzung trägt
  hier nicht — ihr GPU-Prozess stirbt 33 s nach dem Laden):
  `karte2.leben.wasser.netz#3 · GRÜN · S3 orte 50 Orte gegen Soll ≥ 50 Orte ✓ · rFischPlankton 0,977 gegen Soll ≥ 0,6 ✓`;
  `karte2.leben.wasser.rhythmen#3 · GRÜN · S3 ankunftAbwMonate 0,82 Monate gegen Soll 0 ± 1 Monate ✓` (Lachs 5,88 · Wal Pol 3,47 ·
  Tropen 10,82). Am main 91d79ae2 beide ROT (`rFischPlankton` / `ankunftAbwMonate` ungemessen).
- Linse `scripts/diag-wasser-leben.cjs` B13 (Netz) · B14 (Zug): am main ROT beim Namen („tetrapoda-core trägt kein Netz …“,
  „… keinen Zug …“), am Kopf ✅ r 0,96 über 72 Säulen · Lachs 6,36, Wal 3,47 / 10,82; Selbsttest mit vier Mutanten ≈ 26 s.

## Offen (benannt)
- `rFischChlorophyll` 0,297 (die Station sagt ihn ohne Soll) — das Gesetz folgt der Produktion, nie dem Pigment.
- Lagune und See tragen keinen Schwarm (Ryther ist marin; See 3,4 m → 0,0035 g/m²).
- Der Lachs trägt den Leib der Forelle ×2 (0,6 m), kein eigenes Glieder-Bild; ob der Lachs-Fluss das Meer erreicht, prüft kein Gesetz.
- Der Wal ist nicht gezeichnet — er steht im Satz der Reise, nicht im Bild.
- `zug.sh` (probe-tag) liegt in keinem Zweig, den die Cloud liest (main trägt unter `artifacts/profiband/werkzeug/` nichts).

## Schnitt
1. gelaende-core `planktonJahr` → `pp`.
2. tetrapoda-core `FISCH_GESETZ.netz` (Ryther 1969: Stufen 5/3/1,5, Transfer 10/15/20 % bei 50/100/300 gC) + `fischNetz(pp)`.
3. Leser: Planet-Faden (`planktonAmOrt` → `fisch`), der Schwarm im stehenden Wasser (`_fischZelle`), der Reise-Satz auf See.
4. Züge: tetrapoda `FISCH_GESETZ.zug` + `fischZug`; Leser: der Lachs im Lauf im Fenster (`_fischZelle`/`_fischTakt`, Leib 0,6 m), der Wal im Meer-Satz der Reise.
5. Stations-Kandidat unter `cloud-post/fisch-folgt-plankton-station/` (k2-leben.diff + BEGRUENDUNG.txt).

Karte 2 gebucht 167 von 1 718. Status ZWISCHENSTAND.
