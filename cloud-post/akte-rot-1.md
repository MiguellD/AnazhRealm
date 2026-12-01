# Stand-Blatt akte-rot-1 — ZWISCHENSTAND

Basis: main 1b51aec46bbb55b889e6e186ae67c931dfc59ed5 (V18.546.485; der Brief nannte 33b70d0eda2859278c6189636a50dc0b3d0320be).

## Täter-Zahlen (Akten der GTX 1060 am main 33b70d0e, Zweig `punkte-maschine` vision/richter/)
1. `karte2.same.massstab.spanne#2` · ROT · kleinste Bildbreite der Welt-Kamera 27,283 cm (Soll ≤ 1) — Täter `stamm/dirigent-ankunft.js:475`
   (die Zeile der Akte 468 ist gewandert): `new THREE.PerspectiveCamera(…, 0.1, 1000)`, die Nah-Ebene 0,1 m fest; Auge über dem Grund 2,1 m;
   Tiefen-Puffer depth24plus ungekehrt (die Tiefen-Stufe wächst mit z²/near — darum durfte die Nah-Ebene nie klein sein).
2. `karte2.mensch.sport.geistspiel#2` · ROT · Umfang 4 Tische (Soll ≥ 10), ρ Rang ↔ Übung 0,5357 (Soll ≥ 0,6) — Täter `koerper-core.js`
   `SPIEL_GESETZ.arten.brett.tische: 4`.

## Geschnitten
- (im Bau) Kopf 1: die umgekehrte Tiefe (reversed-Z, depth32float) an der EINEN Stelle des Renderers, die Nah-Ebene als Funktion des
  Abstands zum Nächsten, das der Blick fasst.

## Offen
- beide Köpfe.

Karte 2 gebucht 179 von 1 718 · Status ZWISCHENSTAND
- Vorher-Bild gerufen am main-Stand (wiese 0,5 · gipfel-blick 0,5).
