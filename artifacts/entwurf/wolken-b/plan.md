# Plan — WOLKEN (Studio wolken-b)

## 1. Von den Profis

**Wissenschaft (Formeln mit Zahl):**
- Hebungskondensationsniveau (LCL): `z_LCL = (T - Td) / (Γd - Γtau)`, Γd = g/cp = 9,8 K/km, Γtau ≈ 1,8 K/km → ≈ 125 m/K (Espy; Lawrence 2005, BAMS 86:225). Alle Basen eines Felds liegen auf DIESER Höhe — die flachen Unterseiten.
- Taupunkt aus Feuchte: Magnus `Td = b·γ/(a-γ)`, γ = ln(RH) + a·T/(b+T), a = 17,62, b = 243,12 °C (Sonntag 1990).
- Konvektive Geschwindigkeit: `w* = (g/θ · H/(ρ cp) · zi)^(1/3)`, typ. 1–3 m/s (Deardorff 1970; Stull 1988, Kap. 4).
- Aufwind aus CAPE: `w_max = √(2·CAPE)`; beobachtet ≈ 0,4–0,6 davon wegen Einmischung (Weisman & Klemp 1982; Emanuel 1994).
- Zellabstand der Thermik: λ ≈ 1,5–3 · zi (Rayleigh-Bénard-Aspekt; Etling & Brown 1993, BLM 65).
- Lebensdauer: Schönwetter-Cumulus 10–40 min (Zhao & Austin 2005, JAS 62), Gewitterzelle ≈ 30–60 min, Multizelle Stunden (Byers & Braham 1949).
- Flüssigwasser adiabatisch: dLWC/dz ≈ 2 g/m³ je km bei 20 °C (Rogers & Yau 1989), real 0,3–0,6 davon.
- Tröpfchenradius (Twomey): `r_e = (3·LWC/(4π ρw N))^(1/3)`, N = 50–1000 cm⁻³ → 5–20 µm.
- Extinktion: `σ = 3·LWC/(2 ρw r_e)` → bei 0,5 g/m³, 10 µm: 0,075 m⁻¹ (freie Weglänge ≈ 13 m).
- Mie-Asymmetrie der Wassertropfen g ≈ 0,85 (Hansen & Travis 1974); Albedo einer dicken Wolke 0,6–0,9.
- Eiswolken: homogenes Gefrieren unter −38 °C; Cirrus-optische Dicke 0,03–3; Eiskristall-Halo bei 22° (Minnaert; Greenler 1980).
- Tropopause 8 km (Pol) bis 17 km (Tropen); Amboss breitet sich dort aus, Überschießen 1–2 km (Houze 2014, Cloud Dynamics).
- Regentropfen fallen 4–9 m/s (Gunn & Kinzer 1949); Regen sichtbar als Vorhang, Virga, wenn die Luft darunter trocken ist.
- Rayleigh-Streuung β_R(550) = 13,3·10⁻⁶ m⁻¹, Skalenhöhe 8 km; Mie-Dunst 21·10⁻⁶ m⁻¹, H = 1,2 km (Bruneton & Neyret 2008).
- Erdkrümmung: Absenkung `Δy = d²/(2R)`, R = 6371 km — Wolken in 1,5 km sinken nach ≈ 140 km unter den Horizont.

**Film und Echtzeit:**
- Schneider & Vos, „The Real-time Volumetric Cloudscapes of Horizon Zero Dawn“ (SIGGRAPH 2015) und Nubis (2017, 2022): Wetterkarte + Höhenprofil + Perlin-Worley-Form + Detail-Erosion (wispy unten, billowy oben), Powder-Term, viertel Auflösung + zeitliche Rekonstruktion.
- Hillaire, „Physically Based Sky, Atmosphere and Cloud Rendering in Frostbite“ (SIGGRAPH 2016): energieerhaltende Integration `S·(1-exp(-σΔ))/σ`, Doppel-Henyey-Greenstein, Luftperspektive.
- Wrenninge et al., „Oz: The Great and Volumetric“ (2013): Mehrfachstreuung als Oktaven-Summe (a^i σ, b^i Licht, c^i g).
- Bruneton & Neyret 2008: Atmosphäre aus Rayleigh+Mie+Ozon.
- Übernommen: Hülle = EIN Kasten-Gitter um die Luftsäule; das Innere rechnet der Stoff (WGSL). Die Wolken-ZELLEN rechnet der Kern in JS (EIN Gesetz), die GPU liest sie nur.

## 2. Die Klasse — Ursachen

| Ursache | Einheit | Spanne | trennt |
|---|---|---|---|
| T0 Bodentemperatur | °C | −70…45 | Höhe des Gefrierniveaus, Feuchteinhalt |
| RH Bodenfeuchte | % | 20…100 | LCL (Basis), Nebel bei 100 |
| H fühlbarer Wärmestrom | W/m² | 0…500 | Thermik w*, Zellstärke, Tagesgang |
| CAPE | J/kg | 0…4000 | Tiefe: humilis → congestus → Cb |
| zi Inversion | m | 200…16000 | Deckel; tief + feucht → Stratus/Sc |
| ztrop Tropopause | m | 6000…18000 | Ambosshöhe |
| U Wind | m/s | 0…40 | Zug, Wolkenstraßen |
| Scherung | (m/s)/km | 0…8 | Neigung, Amboss-Ausdehnung leewärts |
| RHo Feuchte oben | % | 0…100 | Cirrus-Bedeckung |
| N CCN | cm⁻³ | 30…2000 | Tropfengröße → Kanten, Regen-Effizienz |
| g Schwere | m/s² | 3,7…24,8 | Γd, LCL, Planet (Mars 3,71) |
| t | s seit Sonnenaufgang des Konvektionstages | 0…1 Jahr | Lebenslauf |
| saat | – | ganzzahlig | Lage der Thermikquellen |

Typen = Stellungen: Cumulus humilis (CAPE 150, zi 1800) · Cumulus congestus (CAPE 1200, zi 6500) · Cumulonimbus incus (CAPE 2800, zi = ztrop 12000, Scherung 4) · Stratocumulus (RH 85, zi 1300, H 60) · Stratus/Hochnebel (RH 98, zi 500, H 10) · Cirrus (Boden trocken RH 30, RHo 90) · Wolkenstraßen (U 14, Scherung 1, CAPE 300) · Mars-Eiswolken (g 3,71, T0 −60, RH 40, RHo 80).
Gleich in jeder Form: flache Basis am LCL, Dichte aus Wasser/Eis, Licht vorwärts gestreut. Zeit: Sekunden (Quellen, Fetzen), Minuten (Zellen-Lebenslauf 20–60 min), Stunden (Tagesgang: erster Cu ≈ 3 h nach Sonnenaufgang, Gewitter am Nachmittag, Zerfall am Abend, Amboss-Reste in der Nacht), Jahreszeit (T0, H). Der Blickwinkel, an den keiner denkt: **die Wolke ist ein Ort am Boden** — jede Zelle steht über einer festen Thermikquelle der Ebene (Saat), zieht mit dem Wind davon, stirbt, und die Quelle gebiert die nächste.

## 3. Die Merkmale (nach Gewicht)
1. Flache Basen auf einer Höhe, blumenkohlige, scharf beschienene Kuppen. 2. Licht durch den Körper: Silberrand gegen die Sonne, dunkler Bauch. 3. Luftperspektive: ferne Wolken bläulich-blass, am Horizont ohne Kante (Erdkrümmung). 4. Perspektivische Verkleinerung und Stapelung zum Horizont. 5. Weiche, fransige Ränder unten (Verdunstung), harte Kuppen oben. 6. Schatten der Wolken auf der Ebene. 7. Turm mit Amboss an der Tropopause, Amboss leewärts gezogen. 8. Regenvorhang, schräg. 9. Selbstschatten zwischen Quellkuppen. 10. Farbe nach Sonnenstand (Abendrot unten an Basis). 11. Cirrusschleier mit Fallstreifen. 12. 22°-Halo im Eis. 13. Bewegung: Quellen steigen mit Meter je Sekunde, Ränder verdampfen in Minuten. 14. Zug mit dem Wind. 15. Größenverteilung (wenige große, viele kleine). 16. Wolkenstraßen bei Wind. 17. Stratocumulus-Zellen. 18. Blitz in der Nacht im Turm. 19. Nahes Detail beim Hineinfliegen (Fetzen auf 10-m-Skala). 20. Nebel am Boden bei Sättigung.

## 4. Das Drehbuch
Augenhöhe 1,7 m auf der warmen Ebene im Hochsommer, 15:40 Ortszeit (t ≈ 10,5 h nach Sonnenaufgang), Sonne ≈ 30° hoch, halb rechts hinten-seitlich. Brennweite ≈ 28 mm (fov 45° senkrecht), Blick 8° über den Horizont. Vordergrund: Gras und Feldraine (Kulisse). Mitte: Schönwetter-Cumulus über der Ebene, ihre flachen Basen auf 1,4 km, Schatten auf den Feldern. Ferne: ein Cumulonimbus 25 km entfernt, Turm bis 12 km, Amboss nach rechts gezogen, darunter ein grauer Regenvorhang; am Horizont stapeln sich die Cumuli und vergehen im Dunst. Oben: Cirrus-Fäden. Im Lauf: die Kuppen quellen sichtbar (Meter je Sekunde), alles zieht mit 6 m/s.

## Urteil am Ende (16.12., nach dem letzten Blick im eingebauten Browser)
Bilddateien fehlen (bild.jpg, studio.jpg, film/*, reihe/*.jpg): der Schreibweg wurde zweimal von der Rechte-Prüfung abgelehnt.

| # | Merkmal | Urteil |
|---|---|---|
| 1 | Flache Basen, blumenkohlige Kuppen | steht halb — Runde 3: jede Quelle ein Haufen aus 4 Blasen verschiedenen Alters auf einer Basis, Umriss fraktal; nahe congestus noch turmartig schmal |
| 2 | Silberrand, dunkler Bauch | steht halb — Bauch und Turm unter dem Amboss dunkel; Silberrand im Gegenlicht schwach |
| 3 | Luftperspektive, Horizont ohne Kante | steht — Hülle und Marsch bis zum gekrümmten Horizont, Himmels-LUT ohne dunkle Fuge, Wolkenmeer endet im Dunst |
| 4 | Verkleinerung und Stapelung zum Horizont | steht |
| 5 | weiche Ränder unten, harte Kuppen oben | steht halb — Stufe hf-abhängig, unten noch wenig Fetzen |
| 6 | Schatten auf der Ebene | steht — Runde 3: Schatten = τ längs des Sonnenstrahls aus derselben Dichte (8 Proben), Gestalt und Durchlässigkeit der Wolke; keine Ellipsen mehr |
| 7 | Turm mit Amboss leewärts | steht halb — Runde 3: Fahne statt Ellipse, Eisgehalt fällt e-fach je ⅓ Fahnenlänge (Rand scheint durch), leewärts Fasern, luvwärts scharf, Wellen oben; Überschießkuppel hebt sich noch kaum ab |
| 8 | Regenvorhang schräg | steht halb — Vorhang mit Streifen, aus der Einstellung schwach |
| 9 | Selbstschatten zwischen Kuppen | steht halb |
| 10 | Farbe nach Sonnenstand | steht halb — Abendlicht warm, Wolken kaum gerötet |
| 11 | Cirrus mit Fallstreifen | steht halb — Felder und Fasern, keine Haken |
| 12 | 22°-Halo | steht im Gesetz, im Bild nicht geprüft |
| 13 | Quellen steigen sichtbar | steht (Lauf, Turm in 12 min am Dach) |
| 14 | Zug mit dem Wind | steht |
| 15 | Größenverteilung | steht halb — Gruppen mit Lücken (Feld 4λ); Exponent N(>A) b 0,42 → 0,46, Ziel ≈ 0,8–1 NICHT erreicht |
| 16 | Wolkenstraßen | steht im Gesetz, im Bild nicht frisch geprüft |
| 17 | Stratocumulus-Zellen | steht halb — Decke gegliedert, Schollen weich |
| 18 | Blitz in der Nacht | fehlt im Bild — nachts war in der geprüften Lage kein Sturm mehr aktiv |
| 19 | Nahes Detail beim Hineinfliegen | steht halb — Feinrauschen < 6 km; Ansicht „In der Wolke“ trifft keine Wolke |
| 20 | Nebel bei Sättigung | steht halb — Stratus/Hochnebel als Deckel, Bodennebel nicht eigens |

Kosten (1280×720, Skala 0,4, 32 Schritte, Karte geteilt): humilis 6,5 ms · Cirrus 14 ms · über den Wolken 12 ms · Sc 27 ms · Cb 28 ms · congestus 29 ms. Ziel 8 ms nur bei humilis erreicht. Steht alles, zeichnet das Studio nach 48 Bildern nichts mehr.
Runde 3 (Median aus 7, geteilte Karte): Cb Einstellung 20 ms · Cb über den Wolken 25,6 ms (vorher 36) · humilis 9,5 ms (vorher 5). ≤ 12 ms nur bei humilis.
