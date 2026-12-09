# Punkt 9 — Fischschwarm-Trajektorien (Alexandria, 09.12.2026)

**Ergebnis: teilweise gefunden, mit Ersatzquelle.** Die Startquelle Dryad 10.5061/dryad.547d7wm8p ist CC0, enthält aber keine Trajektorien. Die zwei Dateien (zusammen 42 605 Byte) sind Werte je Versuch. Ihr Abruf verlangt über die API ein Token und gibt über die Webseite 403; das wurde nicht umgangen. Ersatz ist ein offener Zenodo-Datensatz mit Trajektorien.

- **Datensatz:** Puy u. a. 2024, Zenodo 10.5281/zenodo.10890112, Lizenz CC BY 4.0 (Zenodo-Metadatum „cc-by-4.0“). Black neon tetra (*Hyphessobrycon herbertaxelrodi*) in einem quadratischen Tank von 100 cm Seitenlänge und 5 cm Wassertiefe, Universitat de Barcelona.
- **Rohdatei (unverändert):** `Experimental_school_N=8_recording_0.csv` (25 096 688 Byte; MD5 stimmt mit der Zenodo-Prüfsumme ff9d5a942cee16792794ba852e1e482d überein). Spalten: Time [frame], X_i [px], Y_i [px] für 8 Fische. Laut Beschreibung: „50 frames = 1 s.“, „2745 px= 100 cm.“, Aufnahmen mit N=8 dauern 30 Minuten. Die Quelle liefert jede Aufnahme als eigene Datei; nichts wurde geschnitten.
- **Abruf-URL:** https://zenodo.org/api/records/10890112/files/Experimental_school_N=8_recording_0.csv/content, abgerufen 09.12.2026, 13:52–13:53 Uhr (Zürich). Der erste Abruf um 13:51 Uhr brach ab; diese unvollständige Datei liegt nur im Bauordner und ist nicht geliefert.
- **Gedruckte Kennwerte (Tafel):** aus der Zenodo-Beschreibung und aus dem arXiv-Text (2305.17108v2, CC BY 4.0, S. 11):
  - 50 Bilder pro Sekunde, Auflösung 5312×2988 Pixel, Tankseite 2745 Pixel.
  - Körperlänge 2.5 cm.
  - N = 8 (6 Aufnahmen à 30 min) und N = 39 (2 Aufnahmen à 60 min).
  - Die Arbeit glättet ihre Trajektorien mit einem Gauss-Filter (σ = 2). Ob die Zenodo-Datei geglättet ist, steht nirgends (Zählt = nein).
  - Modellparameter d0 = 5.8 cm und v0 = 11 cm/s stehen nur als Modellwerte in der Tafel (Zählt = nein).
- **Lücke:** Nachbarabstand und Ausrichtung (Polarisation) stehen in der Arbeit nur als Abbildung, nicht als Zahl. Das PNAS-PDF war über upcommons (418) und PMC (Lade-/Prüfseite) nicht abrufbar; die Blockseiten liegen in `belege/`.
