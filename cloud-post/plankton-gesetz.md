# Stand-Blatt plankton-gesetz (Cloud-Bahn) — ZWISCHENSTAND

Basis: origin/main 6a96e908 (V18.546.467), Kopf 2. Sprossen: karte2.leben.wasser.netz#2 · karte2.leben.wasser.rhythmen#2.

## Geschnitten (an EINER Wurzel)
- gelaende-core `PLANKTON_GESETZ`: die NP-Säule als Funktion von Breite, Neigung, Tiefe, Zufuhr und Schwere (Sverdrup 1953 kritische
  Tiefe, Konvektion h² += 2Bt/N² und Monin-Obukhov-Flachung, Riley-Licht, Einmischung aus N(z)) — `planktonJahr` (eingeschwungen,
  memoisiert je Klasse, nie ein Feld der Welt), `plankton`, `planktonTyp`, `planktonRef` (Carlson-TSI des Typ-Bands), `streuSchicht`
  (Isolume 1e-7 µmol m⁻² s⁻¹ im Zweischicht-kd, Dämmerung und Sternlicht). g = 0 ist ein Gesetz (kein Auftrieb, die Schicht steht);
  nur eine fehlende Schwere wirft.
- `gewaesserOptik(…, chl)`: Δa_ph (Bricaud 1998) und Δb_p (Loisel & Morel 1998) relativ zu chlRef — am Band byte-gleich.
- Leser: `_wasserMedium` (Trübe und Farbe im Bild, `_wasserTypTakt` am Tageslicht-Takt), `planetOrt` → `planktonAmOrt` (Blütemonat,
  Streuschicht Mittag/Mitternacht) → der Reise-Satz auf See.
- Linse B12 PLANKTON in scripts/diag-wasser-leben.cjs (drei Mutanten → ROT); die Wasser-Wand K5 JAHR liest das Soll aus dem Kern am
  selben Ort und Monat (scripts/lib/wasser-linse.cjs).
- Der Stations-Kandidat (Diff der Station k2-leben mit Begründung) liegt im Zweig plankton-gesetz-wip, auf punkte-maschine f9056cc3.

## Gemessen (Null-Renderer)
- Trübe des Sees c(550) je Jahreszeit 1,061 (vier gleich) → 0,657 · 1,34 · 1,487 · 0,573.
- netz#2 MESS-TEIL GRÜN: phaseAbwMonate 0,26 gegen Soll 0 ± 1; rhythmen#2 MESS-TEIL GRÜN: hubM 559 m gegen Soll ≥ 200 m.
- Kopf 1 (a95b1010): GPU-Probe GRÜN; Batterie ROT an der Fahr-Linse (Wurf g = 0) und an K5 TRÜBUNG (altes Soll) — beide geheilt.

## Offen (mit Grund)
- netz#3, rhythmen#3: die Fische lesen das Plankton nicht (Wasser der Welt ≤ 17 m, die Isolume liegt Tag und Nacht unter dem Bett).
- Subtropen: Gipfel im Frühjahr statt im Winter (Dandonneau 20°); Winter-Minimum 0,02 gegen SeaWiFS ≈ 0,3.
- Mündungs-Nährstoff nicht verdrahtet; der Fern-Ring des Wassers wird einmal je Welt gebacken.

Karte 2 gebucht 162 von 1 718 · Status ZWISCHENSTAND
