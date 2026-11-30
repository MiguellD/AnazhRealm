# landmarken-9 — Welle LESER (Auftrag 30.11. 12:46/12:47) — Zwischenstand

Basis pm fa140960 (≥ 80a30215). Wand `punkte.cjs liste` an der Basis: „1976 Stationen · 420 Kriterien · fehlt 15 · Fehler 0“.

**Neu im Rahmen (k2-same):** `nichtGebautUrteil`. Wie `geraeteUrteil` ist es eine eigene Funktion, und der Abdruck ändert sich nur an Leitern mit `nichtGebaut`.
Eine Sprosse mit Spec `nichtGebaut` urteilt die Antwort `L.leser(nr, "nicht gebaut: …")` als „S<n> · ROT nicht gebaut: … (Datei:Zeile Funktion)“.
Die Front-Tafel ordnet das als „nicht gebaut“ und nicht mehr als „Leser fehlt“. An der Software-GPU bleibt es R2.
Jede andere Sprosse urteilt weiter durch die EINE `sprosseUrteil`. Die Selbsttests decken den Befund und die Software-GPU ab.

## Familie erleben.spieler (4) — `pm-station-landmarken-2` = b9db393ca7378b6a5542f00e6a951f4fec3e89f9 (Wand: 1976 · 420 · fehlt 15 · Fehler 0)

- spieler.rolle#2 → **nicht gebaut** (S2 S3 S5 S6): die Übernahme. Ein Bewohner trägt seinen Beruf (stamm/siedlung-bewohner.js:773 `_bewohnerListe`, der Beruf :1309), der Spieler wechselt nur die Seele (stamm/koerper-fahrt.js:2840 `applyPlayerSoul`).
- spieler.forscher#1 → **nicht gebaut**: die Krater des Mondes (stamm/dirigent-ankunft.js:343 in `init`, die Kugel mit Karte; das Fernrohr ist stamm/koerper-fahrt.js:2342 `setZoomActive`).
- spieler.wegfindung#1 → **Umfang nicht erzeugbar**, mit der gezählten Zahl: „gemessen n von 51 Adressen“. Der Wurf der Landmarke ist keine Funktion der Saat (stamm/vegetation-baum.js:1482 `_vegetationSampleSpawn`).
- spieler.hand#1 → **Leser offen, die Haken neu am main 92425427**. Die Latenz-Linse ist scripts/werkbank.cjs:2306 `/latenz` → scripts/lib/haenger-linse.cjs:1176 `latenzAn`, die Wirkung am Stoff liegt in stamm/kampf.js:2242 `tryMouseBreak` und :2598 `tryMousePlace`. Die Welt trägt die Wirkung, der Leser ist ein Stations-Kandidat.

## Die Familien sinne · sinn · klang · bild · schoepfen (12) — offen, in dieser Reihenfolge

- sinne.feld#1 → nicht gebaut (planet-core.js:9 `planetPlan`: kein Dipolfeld)
- sinne.geruch#2 → nicht gebaut (stamm/koerper-seele.js `_scentAt`, Leser nur die Tiere in stamm/kreatur-verhalten.js)
- sinne.hoeren#1 → nicht gebaut (stamm/klang.js: keine Laufzeit gegen die Geometrie)
- sinne.signale#2 → nicht gebaut (tetrapoda-core.js:62 GATTUNGEN, stamm/kreatur-verhalten.js)
- sinn.entdeckung#3 → nicht gebaut (stamm/feld-leben.js `worldFieldAt`)
- sinn.tod#3 → nicht gebaut (stamm/koerper-seele.js:379 `journalAppend`)
- sinn.ziele#2 → nicht gebaut, aber die Zeile ist neu. Die Bewohner sprechen jetzt, jedoch nur von ihrem Akt (`_bewohnerLauf` „rede“ → fachwerk-core.js SATZ_GESETZ). Eine Not äußern sie nicht.
- klang.ereignis#3 → nicht gebaut (klang-core TREFFER_PAAR, SCHRITT, FAHRT.abrollen: kein Kratzen und kein Gleiten)
- klang.musik#2 → nicht gebaut (klang-core.js:95 PRESETS, :74 INSTRUMENTS: keine Quelle im Raum)
- bild.flaeche#3 → Leser offen, Haken neu (stamm/bild-himmel.js `_raumBlendeTakt`)
- bild.himmel#1 → Leser offen, Haken neu (scripts/lib/licht-linsen.cjs `tagKurve`)
- schoepfen.gesetz#1 → Leser offen, Haken neu (stamm/netz-p2p.js:1889, Empfang der DSL; der alte Haken :1895 remote-dsl ist gefallen)

## Kopf 14 (arten#2 · Soll-Tafel Probe-Rot 15 → 0)

- Basis main 92425427. Hinweis: main steht seit heute auf c14ec95b (V18.546.480, mp-folge 2 gelandet), Kopf 14 bleibt aber auf 92425427 wie angesagt.
- `check:statik` EXIT 0 in 633 s. Asset-Contract, Lint und die Verträge laufen noch, den 40-Hex-Kopf nenne ich nach ihnen.

Karte 2 gebucht 173 von 1 718 — ZWISCHENSTAND.
