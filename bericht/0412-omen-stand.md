# OMEN · Stand 4.12. ≈ 03:40 (Konto 96 %) — Siedlung · Stadt · Bewohner-Menge

Werkbank 4851 (Baum /d/omen/wt/offen) ist AUS für die ruhige Preis-Fahrt. Neustart: `bash /d/omen/mess/offen/neustart.sh <kopf>`,
dann `node scripts/werkbank.cjs start --echt --port 4851 --seite http://localhost:4347` (ohne Folge). Geteilter Baum /d/omen/wt/omen-welt sauber.

## Offen am Ende der Nacht: EINE Buchung
- **mensch.stadt.vertikal#2**: GRÜN an zwei Geräten am welt a1883530: 4851 (pm 64d79bd1) und 1050 (pm 41bc2f7d), slot 9 klinker 691,14/−3 587,16,
  31 G, Traufe 214,39 − Boden 111,54 = 102,85 m. Zwei Preis-Fahrten (main 099e3d4c, dfe0f2fe) waren UNGEMESSEN: Phantom-Turm (slot 10, Dach 213,57,
  „Träger NaN“). Die Heilung ist welt 054af184 (B). Weiter: der erste main, der 054af184 trägt → EINE Preis-Fahrt mit ruhiger GPU →
  `richter-welt --a <4851> --b <1050> --preis <preis>` → buche. Karte 2 steht bei 187.

## A — Bewohner (omen-a)
- Auf welt: 809ae921 Stände (Bruch-Zeilen 136 → 1, tote Einträge 136 → 0) · 052b3855/a27c86b0 `_bewohnerMengeSteht(S|key)` (Liste + Werk + leute) ·
  e71e31c8 Memo des Bewohner-Buchs (Tausch 1 046 ms statt 120–150 s, Bruch-Zeile weg).
- OFFEN als Patch (gegen 6f75af25 `git apply --check` grün, ungeschoben):
  - Memo-Klasse 1 → 0: D:/omen/tmp-ci/memo-giesser.patch (studio-bruecke `OFEN_GIESSER` + `_ofenKernFaellt` im stammTausch, offline 4 → 0, keine koerper-Zeile).
  - Scheiben, längster Takt 26,4 s → ≤ 1 s: D:/omen/tmp-ci/scheiben.patch (`werkSchritte` 60 000 in `_bewohnerWerkTakt`).
    Messung: `bash /d/omen/mess/wache/scheibe.sh vor` → `scheibe-tausch.sh` → `scheibe.sh nach`.
- Danach: Markt-Stände in Spuren (`_verkehrAufSpur`), Markt-Gesetz 128 → 0, Sohle 12 → 0, Wächter-Ausweg 2 → 0.

## B — Siedlung/Stadt (omen-b)
- Auf welt: 7bb8c130 Geschosshöhe aus dem Gesetz (Bauten > 11 G außerhalb der Funktion 2 → 0) · a1883530 `_ortHoechster` nach hoeheM ·
  054af184 die Wahl kennt ihren eigenen Ort (Ort-Wechsel nach Lauf 1 → 0; Wand: `_fernOrt("2,-14")` frisch = stehend, Hash e971dff; Gegenprobe 51d2ee79).
- OFFEN (Dateien /d/omen/mess/diff):
  1. Auto-Dörfer innerhalb eines Stadt-Bodens 1 → 0 (Lödungrin „3,1“ in Lusi 7/300; `spawnSettlement` räumt nicht, `_wortOrtVerdraengt` nur an
     Gründung/Wiederkehr): ein-boden.patch + ort-grund-eigenp.js + msg-grund.txt; Probe ev-grund.js an ZWEI Ladungen der 4851 (mit/ohne früh
     geladene Zelle 3,1): Köpfe 7/300 gleich, `plan.gefallen` 17 → 0, „3,1“ = 0. Bucht danach gestalt#1.
  2. Variante b (Plan-Gesetz liest traufeGesetz; 7/300 byte-gleich, Hash 2f63fa4e8267): fw-stb7.js + msg-stb.txt; Bildpaar 7/1000 offen.
  3. Diffusion (ii) an einem Zellen-Ort mit fremdem Nachbarn; (i) Akt-Orte ohne nachbarn bleibt OFFEN.
  4. Hochhaus-Sockel: Blöcke > 11 G ohne Tür/Sockel (Meister-Pose 846 64 470 800 57 430).

## C — Leiter-Seite (omen-c / punkte-maschine)
- Auf welt: c9120327 Dach aus der Lesung (Hand-Zahlen 1 → 0) · ecb876af Dach wartet auf Träger · e6b6a817 Menge-Warter im umstellen.
- Auf punkte-maschine: 4397ee0f /bild solo frei · e1017b20 Buch-Naht `richter-welt --preis` · 03303c2f gestalt-Saaten + vertikal S2 ·
  c81a48d7 slot in S2 · 5f9486fa `rufHalten` statt 300-s-Deckel · c6f325f1 kosmos#2 zurück (186 → 187) · Filter /d/omen/mess/pm-welt/naechste.cjs.
- gestalt#1: GRÜN am 0e799002 (Wand 275 → 0), aber Lade-Glück (keine Siedlung „3,1“) → gehalten bis B's (1) und zwei Ladungen.
- OFFEN: nacht#2-Station wartet im Welt-Takt auf das Licht-Verzeichnis (echte Zahl `gasse_dev_median` 2,31 → ≤ 0,5, Täter fachwerk-core.js:8818–8852,
  Baukasten) · Bau-Liste plan/naechste-offene.txt (+ Gruppe „gebucht, liest ROT“) · absicht#1/#2, generationen#1 mit Menge-Warter nachlesen ·
  zeit.archiv#1/#4 Deckel.

## Lehren der Nacht (OMEN)
- Keine neuen Worktrees/Checkouts neben laufendem statik (cone-Checkout 6 GB). EIN statik zugleich; Wachen finden ihre npm per Win32_Process.
- Während einer Preis-Fahrt bleibt die 4851 still (GPU + RAM) — die erste vertikal-Fahrt riss daran.
