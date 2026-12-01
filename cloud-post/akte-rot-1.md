# Stand-Blatt akte-rot-1 — ZWISCHENSTAND

Basis: main 1b51aec46bbb55b889e6e186ae67c931dfc59ed5 (V18.546.485; der Brief nannte 33b70d0eda2859278c6189636a50dc0b3d0320be).

## Täter-Zahlen (Akten der GTX 1060 am main 33b70d0e, Zweig `punkte-maschine` vision/richter/)
1. `karte2.same.massstab.spanne#2` · ROT · kleinste Bildbreite der Welt-Kamera 27,283 cm (Soll ≤ 1) — Täter `stamm/dirigent-ankunft.js:475`
   (die Zeile der Akte 468 ist gewandert): `new THREE.PerspectiveCamera(…, 0.1, 1000)`, die Nah-Ebene 0,1 m fest; Auge über dem Grund 2,1 m;
   Tiefen-Puffer depth24plus ungekehrt (die Tiefen-Stufe wächst mit z²/near — darum durfte die Nah-Ebene nie klein sein).
2. `karte2.mensch.sport.geistspiel#2` · ROT · Umfang 4 Tische (Soll ≥ 10), ρ Rang ↔ Übung 0,5357 (Soll ≥ 0,6) — Täter `koerper-core.js`
   `SPIEL_GESETZ.arten.brett.tische: 4`.

## Geschnitten
- (im Bau, lokal) Kopf 1: die umgekehrte Tiefe (reversed-Z, depth32float) an der EINEN Stelle des Renderers (`_rendererGeraet`), die
  Nah-Ebene als Getter nah = fern / Spanne (umgekehrt 10⁹, Cesium 2018; gerade 2²⁴·1 %), die Klasse der Roh-Tiefen-Leser umgestellt
  (Himmel 0, `_istWelt`, Feld-March, Panorama, TRAA in gerader Tiefe, Kaskaden-Frustum aus `getViewBounds`, Karten-Sonne). Rechnung an
  der Wiese: fern 8 500 m → nah 8,5 µm → Bildbreite ≈ 0,0023 cm (vorher 27,283 cm, Soll ≤ 1). Atlas-Ratsche grün, lint/format grün.
- (geprüft im Arbeiter, node) Kopf 2: Tische = min(⌊Spielwillige/2⌋, Raum ÷ 10 m² je Tisch, FIDE C.01), Schärfe am Brett = 1,6 · Übung
  (Burgoyne 2019: ≈ 300 Elo je Zehnfachem der Stunden). GTX-artiger Kreis: 4 → 7–12 Tische, ρ 0,238 → 0,696.

## Offen
- beide Köpfe ungepusht; Nachher-Bild für Kopf 1 folgt im nächsten WIP.
- Kopf 3 (Koordinator 20:36): `karte2.same.preis.zugang#2` — kosten_ms der Farbsicht-Wahl ohne Zahl, nach Kopf 1 und 2.

Karte 2 gebucht 179 von 1 718 · Status ZWISCHENSTAND
- Vorher-Bild gerufen am main-Stand (wiese 0,5 · gipfel-blick 0,5).
