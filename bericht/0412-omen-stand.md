# OMEN · Stand 4.12. ≈ 06:00 (NOTBREMSE 98 %) — Siedlung · Stadt · Bewohner-Menge

Karte 2: 188 (vertikal#2 gebucht). Vertrags-Akt des Koordinators auf welt 072bc311 (Golden {7,12} → ba800c26, Kamin 394f155c gewollt).
Werkbank 4851 (Baum /d/omen/wt/offen): AUS. Neustart: `bash /d/omen/mess/offen/neustart.sh <kopf>`, dann
`node scripts/werkbank.cjs start --echt --port 4851 --seite http://localhost:4347` (ohne Folge). Während einer Preis-Fahrt bleibt sie aus.

## Reihe B — Siedlung/Stadt (omen-b), in dieser Folge
1. **Saat-Prädikat „Saat gilt“** (Wurzel für gestalt#1, Entscheid (c) des Koordinators): `_fernSaaten` nennt „start“ als Saat, die Bestell-Schleife
   siedlung-wege.js:2485 (`if (!gemerkt && (k.startsWith("d:") || k === "start")) continue;`) überspringt sie ohne Gedächtnis-Zelle → EIN Prädikat,
   beide lesen es. Zahl: Saaten ohne Plan an der Frist 1 → 0 (Umfang 24). Vor dem Schub: alle Leser von `_fernSaaten` (grep), stamm:lint,
   diag-atlas --check, node-Teil diag-settlement (GOLDEN), statik VOLL mit 4851 aus.
   WIP: Zweig omen-b/saat-gilt-wip Kopf f939fc7b (auf welt 072bc311, nur stamm/siedlung-wege.js, [skip ci]) + /d/omen/mess/diff/saat-gilt-wip.patch.
   stamm:lint + diag-atlas --check grün; diag-settlement --nur-a lief VOR 072bc311 (nur {7,12} rot = Vertrags-Akt, nicht dieser Schnitt).
   OFFEN: statik VOLL, Frist-Probe „Saaten ohne Plan 1 → 0“, dann push HEAD:welt.
2. **Settlement-Kanal Teil O** („❌ O Auto-Dorf: Plan-Hash Studio ≠ Welt“, rot schon am 099e3d4c; nur im Browser lesbar, gate:settlement Teil O):
   ersten roten Commit an der 4851 finden. Dabei prüfen, ob „❌ C3: die erzwungene Dorf-Zelle materialisiert — placed=55 ticks=2“ seit dbd1c426 rot ist.
3. **vertikal#3 S1** Turm-Geschosse = Funktion des Orts (Rang √n · Epoche (Jahr−1905)/95 · Kern-Lage 1 → ½) statt `TURM_GESCHOSSE=[8,31]` + Würfel:
   /d/omen/mess/diff/turm-gesetz-wip.patch + msg-turmg.txt. 7 Dörfer + 7/300 byte-gleich, 2,−14 9378e0b246df → e58ad229ab7c GEWOLLT, max 31 G.
   Feste Deckel offen: `Math.min(12, …)`, `tiefMax 11`. Schiebbar erst nach Teil O grün + statik VOLL + Bildpaar 2,−14 vor ↔ nach (Dach auf Träger).
   S1 bucht nichts; die Sprosse (≥ 400 m) fällt erst mit Schnitt 2 (Tragwerk).
- Auf welt seit 03:40: dbd1c426 „Ein Boden, eine Siedlung“ (Auto-Dörfer im Stadt-Boden 1 → 0, Wand an zwei Ladungen 0).
- Später: Variante b (fw-stb7.js, Bildpaar 7/1000), Diffusion (ii), Hochhaus-Sockel.
- Lehre fest: jeder Schnitt in fachwerk-core.js fährt vor dem Schub den node-Teil von diag-settlement (GOLDEN-Zeilen) mit.

## C — Leiter-Seite (omen-c / punkte-maschine)
- **gestalt#1 (karte2.mensch.netz.gestalt#1)**: an der 4851 am dbd1c426 GRÜN an zwei Ladungen (A: 32 Saaten mit 3,1, Netz 12,54 km;
  B frisch: 25 Saaten, d:7@836,438, Netz 16,63 km; beide Wand 0). Akten /d/omen/mess/pm-welt/gestalt2/{a,b}.json.
  Preis-Fahrt 1 (bc9d4798) UNGEMESSEN: Station wartete per requestAnimationFrame → Schnitt pm b70fcbc1 (Warten im Welt-Takt über `__gebautNach`,
  Deckel 1800 Takte). Preis-Fahrt 2 UNGEMESSEN: „1 von 25 Saaten ohne Plan (start)“ → Reihe B (1).
  WEITER, wenn „Saat gilt“ auf main liegt: dieser main = Lese-Kopf für 4851 UND 1050 (die GTX 1050 wartet, Leser pm b70fcbc1) → zwei Ladungen
  an der 4851 kurz neu → EINE dritte Preis-Fahrt am main (4851 aus) → `richter-welt --a <ladung> --b <1050> --preis <preis> --buch-dir vision/richter`
  → buche. Die Station bleibt unverändert.
- Danach EIN Klassen-Lauf „nächste offene je Leiter“ → plan/naechste-offene.txt (Filter /d/omen/mess/pm-welt/naechste.cjs, bauliste.cjs).
- selbsttest pm 305/306: das eine ROT ist vision/richter-akte.cjs (ENOENT vision/BRUECKE.md im Sparse-Baum), nicht die Station.
- Offen: nacht#2 (gasse_dev_median 2,31 → ≤ 0,5), absicht#1/#2 + generationen#1 nachlesen, zeit.archiv#1/#4 Deckel.

## A — Bewohner (omen-a), ruht
- Täter aus der Nachwache main 704e6a68 für A's Buch: Fahr-Linse „DER BAU STEHT NICHT: fahrzeug_gt#1046 nach 819 Takten“;
  Nervensystem „Werkstatt: kein Bau“ (neues Gesetzbuch steht nicht über die Werkstatt in der Welt).
- Patches, ungeschoben: Memo-Klasse 1 → 0 /d/omen/tmp-ci/memo-giesser.patch (studio-bruecke `OFEN_GIESSER` + `_ofenKernFaellt`);
  Scheiben ≤ 1 s /d/omen/tmp-ci/scheiben.patch (`werkSchritte` 60 000), Messung `bash /d/omen/mess/wache/scheibe.sh vor` → scheibe-tausch.sh → `scheibe.sh nach`.
- Danach: Markt-Stände in Spuren, Markt-Gesetz 128 → 0, Sohle 12 → 0, Wächter-Ausweg 2 → 0.

## Lehren der Nacht (OMEN)
- Keine neuen Worktrees/Checkouts neben laufendem statik; EIN statik zugleich; während einer Preis-Fahrt bleibt die 4851 still.
- Eine Station darf in einer Werkbank-Sitzung nie auf requestAnimationFrame warten (Schleife steht zwischen Befehlen) — immer im Welt-Takt.
- Eine frische Sitzung (Preis-Fahrt, 1050) war nie am Start: was an der 4851 grün liest, kann an Vor-Ladung hängen → zwei Ladungen, eine frisch.
- Kennungen für Fremd-Lesungen aus der Akte kopieren (karte2.mensch.netz.gestalt#1), nie aus dem Kopf.
