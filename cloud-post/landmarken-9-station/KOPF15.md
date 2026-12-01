# landmarken-9 — Kopf 15: die Heilung von Kopf 14 (KERN-PFLICHT phyto:__mass (zypresse)) — ZWISCHENSTAND

Sitzung 4, Start 1.12. 09:10 UTC. Post gelesen: landmarken-9.md bis 1.12. 10:09, alle.md bis 30.11. 13:39, Regel-Blatt 26.11.

## Die Wurzel (an der Quelle gelesen)

- Der Wirt `_foundryGruppenHoehe` (stamm/studio-gestalt.js:463) verlangt für jedes Rezept `kind` tree|shrub den Beipack `__mass`
  mit endlichem `schaftHub`. Die Brücke legt ihn nur an, wenn `P._schaftHub` endlich ist (foundry-core.js `buildInstance`,
  `if (Number.isFinite(P._schaftHub)) g.userData.__mass = …`).
- `P._schaftHub` setzt allein `__wuchsDerStufe` aus `growSkeleton` (phyto-core). Die zwei Schaft-Formen des Kopfs 14 wachsen NICHT
  über `growSkeleton`: `emitTree` gibt Palme (`P.monokotyl` → `emitPalme`) und Säule (`P.saeule` → `emitSaeule`) an eigene Bauer —
  ihr `P._schaftHub` bleibt undefiniert, der Beipack fehlt, der Wirt bricht (heil-18: 995 Fehler der Welt).

## Täter-Zahl (node, kanalImVm, echte Brücke, Samen 7, Stufen L0 + L1)

- main c14ec95b + Kopf 14: 100 Saaten → 27 Arten tree|shrub (15 Baum · 12 Strauch); Bauten ohne `__mass`: **4 von 54**
  (saat:19, saat:63 — die Säule / die Palme der Saat), dazu die Welt-Arten `zypresse` und `palme` an L0 · L1 · L2: **6 von 6**.

## Der Schnitt (WIP)

- phyto-core exportiert das EINE Gesetz `schaftHub` (K20). foundry-core `__schaftSkelett` misst den Hub des Schafts mit ihm
  (Ziel = die Höhe des Schafts `st.h`, kein Lauf setzt an: Hub 0 aus dem Gesetz, kein Not-Wert); `emitPalme` und `emitSaeule`
  setzen `P._schaftHub` aus demselben Skelett, das der gefühlte Baum (`skelettDerGestalt`) liest. Die Wand `_kernPflichtBruch`
  bleibt, wie sie ist.
- Nachher: Bauten ohne `__mass` **0 von 54**, `zypresse`/`palme` L0–L2 `schaftHub 0` mit `__krone`.

## Offen (Stand dieses Schubs)

- Die Linse der Klasse (arten-linse in gate:asset-contract (A), Konsum-Leser der echte `_foundryGruppenHoehe` aus der geladenen
  Klasse) — in Arbeit.
- welt-boot an einem Wald-Ort, check:statik, format:check, lint — nach der Linse.

Karte 2 gebucht 174 von 1 718 — ZWISCHENSTAND.
