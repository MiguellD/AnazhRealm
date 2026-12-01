# landmarken-9 — Kopf 16: die neuen Wuchsformen durch die EINE Naht (Post 1.12. 11:29) — ZWISCHENSTAND

Zweig `landmarken-9-16` (auf Kopf 15 2fa52d99, Abgabe als EIN Kopf auf main c14ec95b). Die arten#3-Arbeit ist geparkt
(`park/arten3.patch`, WIP cea41736).

## Die Wurzeln (an der Quelle gelesen) und die Schnitte

| Rot | Wurzel | Schnitt |
|---|---|---|
| pflanzen-nah palme L0/L1 „ohne Partie“ | die Linse fragte Partien jeder Nicht-Konifere über `growSkeleton` — die Palme wächst nicht dort (`emitTree` → `emitPalme`); ein Zwilling der Bedingung des Bauers | phyto-core `kronenPartienTraeger(P)`: EIN Prädikat für Bauer (foundry `_partieVon`) und Linse — wer verzweigt, trägt Partien; Schopf und Säule sind EINE Krone |
| pflanzen-nah palme/zypresse L1 „nach innen“ 47 % | `__bandAdd` kehrte bei leerem Band VOR der Normale der Krone um — die Karten-Krone der L1 trug ihre flache Normale | die Krone ohne Band lichtet über ihre Karten (`kronenNormalen`) |
| pflanzen-nah zypresse L0 Ringel 0,404 | der Schaft trug 8 Ringe (0,76 m) — Furchen-Warp und Flechte sprangen je Ring | `__schaftRinge`: an der L0 ein Ring je Plattenperiode der Rinde (`barkProfile.hFreq`), das Skelett bleibt |
| sippen-wirt 30/33 (climber, succulent, moss ohne Messung) | die drei Formen leben nur im Merkmalsraum, das Buch des Wirts trägt sie nie | die Tür `_artDerSaat` (das Buch als Funktion, `saatVon` der EINE Leser der Saat, foundry `__saatVon` delegiert); die Linse fragt je Art ohne Zeile die erste Saat ihrer Form |
| regler-wirkt palme L0 leafD 1: 12 892 > 12 000 | die Stufe hält ihre Zeile nur über die Röhren-Seiten; die Palme trägt ihre Dreiecke in der Krone | `__stufenTeilung(P)`: die Fieder-, Fächer- und Säulen-Teilung folgt demselben Detail `_roehreDetail` |
| wetter-wache palme „sommergrün“ | die Linse las `.conifer` statt des Gesetzes des Jahrs | `artImmergruen` (Nadel und Monokotyle), der EINE Leser |
