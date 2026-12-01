# Stand-Blatt akte-rot-1 — ZWISCHENSTAND

Basis: main cc9b0ed349cb6876f7d92ceed83b88d68a0ea7d1 (V18.546.486); die Akten der GTX 1060 lasen main 33b70d0e und 1b51aec4.
Vier Köpfe, je ein glatter Commit, in der Reihenfolge des Briefkastens: spanne#2 · flaeche#1+#2 · geistspiel#2 · zugang#2.
Station-Kandidaten (Diff gegen Zweig `punkte-maschine` ad7a0c42, `git apply --check` grün) und BEGRUENDUNG in `cloud-post/akte-rot-1-station/`.

## Täter-Zahlen (Akten der GTX 1060)
1. `karte2.same.massstab.spanne#2` · ROT · kleinste Bildbreite der Welt-Kamera 27,283 cm (Soll ≤ 1) — die Nah-Ebene 0,1 m fest
   (`stamm/dirigent-ankunft.js`), Tiefe depth24plus ungekehrt.
2. `karte2.erleben.bild.flaeche#1` · ROT, keine Akte (1b51aec4) — die Tafel ohne Gras/Erde, Fels stumm, der Halbschatten ohne Richter.
3. `karte2.erleben.bild.flaeche#2` · UNGEMESSEN — S2 warf „keine Siedlung in der Welt der Sitzung“.
4. `karte2.mensch.sport.geistspiel#2` · ROT · Umfang 4 Tische (Soll ≥ 10), ρ 0,5357 (Soll ≥ 0,6) — `SPIEL_GESETZ.arten.brett.tische: 4`.
5. `karte2.same.preis.zugang#2` · UNGEMESSEN — `kosten_ms` ohne Zahl (Soll ≤ 0,1), ΔE min 15,59 erfüllt.

## Geschnitten
- Kopf 1 spanne#2: die umgekehrte Tiefe (depth32float) an der EINEN Stelle des Renderers, die Nah-Ebene ein Getter nah = fern/10⁹
  (der Setzer wirft „NAH-EBENE“), die Klasse der Roh-Tiefen-Leser umgestellt (Himmel 0, `_istWelt`, Feld-March, Panorama, TRAA,
  Kaskaden-Frustum `_kaskadenFrustum`, Karten-Sonne); die zwei Linsen, die eine Tiefen-Scheibe schnitten (Albedo-Sicht, Karte gegen
  Gestalt), schneiden sie an einem eigenen Auge. Rechnung an der Wiese: 27,283 → ≈ 0,0023 cm.
- Kopf flaeche#1+#2: die Tafel trägt `gras` und `erde` (Welt ohne Labor, die Linse sucht die Stelle im Register des Spiels); der
  Halbschatten ist EINE Zahl: `SCHATTEN_KASKADE.sonneTan` = 2·tan(HIMMEL.sonneWinkelGrad/2), 0,533° → 0,009303 (vorher Hand-Zahl 0,00925
  neben der Scheibe 0,53°). Keine Bodenfarbe geändert — das Bild springt nicht.
- Kopf geistspiel#2: Tische = min(⌊Spielwillige/2⌋, Fläche ÷ 10 m², FIDE C.01), Schärfe = 1,6 · Übung — node 4 → 8–20 Tische, ρ 0,52–0,92.
- Kopf zugang#2: das Spiel führt die GPU-Zeit seines Ausgabe-Quads je Farbsicht-Art aus den Zeitstempeln des Renderers
  (`_ausgabeZeitHaken`/`_ausgabeZeitLesen`, `state.zugangKosten`), die Station liest sie.

## Gemessen
- Richter flaeche#1 (Kandidat g3.js): Proben 11/11 — die GTX-Messung von 1b51aec4 fällt ROT „Gras keine Zeile der Tafel“, Erde am
  Gesetz 0,0741 ROT, fünf Mutanten ROT. diag-albedo-tafel SELBSTTEST 18/18. gate:koerper-kern grün (lokal). Atlas-Ratsche grün.
- Vorhersage GTX 1060 je Fläche (die Zahl kommt aus der Probe gate:albedo-tafel / der Station): Fels 0,2387 (Δ +0,039 ✅),
  Holz 0,0813 ✅, Haut 0,0580 ✅, Gras ≈ 0,20–0,26 (offen), ERDE ≈ 0,074–0,09 gegen 0,17 → ROT: das Gesetz `PORTAL_GROUND.dirt`
  0x5c4a33 ist feuchter Humus (Munsell 10YR 3/2); der Kommentar von `ACKER_KOERPER.erdeFeucht` nennt trockenen Oberboden ~0,2 — ein
  Widerspruch im Gesetz, offen benannt, nicht in diesem Kopf geschnitten.
- Vorhersage flaeche#2: dorf 13 Häuser → ≈ 4 000–9 000 m² < 10⁴ (S2 UMFANG mit Zahl statt Wurf); stadt-voll 295 Häuser →
  ≈ 4·10⁴–10⁵ m² < 10⁶ (S4 UMFANG). Dauer + 90–150 s. flaeche#1: + 60–90 s.

## Bilder (`cloud-post/akte-rot-1-bild/`)
- wiese@0.5 und gipfel-blick@0.5 vorher (main-Stand, Radeon 890M, b0ad7ca6; gipfel-blick war am main selbst ROT: Blickziel verdeckt
  von kamm-krone) ↔ nachher; dorf@0.34 der Laternen-Schatten; Referenzen als Adresse + Lizenz.

## Offen
- Erde ROT am Gesetz (s. o.); Kopf zugang#2 ohne GPU-Zahl bis zur Probe; die lokale Welt läuft in diesem Container nicht (swiftshader:
  Absturz des GPU-Prozesses auch am unveränderten main 1b51aec4).

Karte 2 gebucht 181 von 1 718 · Status ZWISCHENSTAND
