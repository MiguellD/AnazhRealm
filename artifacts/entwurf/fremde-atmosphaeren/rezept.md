# fremde-atmosphaeren — Rezept

## 1 · Was den Gegenstand ausmacht
Eine fremde Atmosphäre ist ihr Streuer: auf dem Mars macht 1,5-µm-Staub (Absorption im Blauen) den Himmel butterscotch, während seine Beugung blaues Licht eng um die Sonne bündelt — der blaue Sonnenuntergang.

## 2 · Gesetze nach Bildanteil
| # | Funktion | Formel | Quelle (Zahl) | Kosten |
|---|---|---|---|---|
| 1 | `einfachStreuung` | F/4π·ω·P·m/(m−m₀)·(e^(−τm₀)−e^(−τm)), P = ½·ω_k·HG(g_k) + Rayleigh | Chandrasekhar 1960; ω(R,G,B) .97/.89/.70 Wolff 2009 | Himmel, je Pixel |
| 2 | `kleinwinkelHalo` | Mehrfachbeugung: Poisson(n; τ_d=½τm₀) über Cauchy-Kerne a_n = n·2/x, x=2πr/λ | Fraunhofer, Ehlers 2014 (blaue Aureole) | Himmel, 6 Terme |
| 3 | `mehrfachStreuung` / `mehrfachQuelle` | J·(1−e^(−τm)), J aus Albedo ω·(1−e^(−τ)) | Zweistrom-Näherung, Haberle 2017 | Himmel |
| 4 | `luftmasse` | m(µ)=√((R/H·µ)²+2R/H+1)−R/H·µ | Kugelschale, H = RT/Mg = 10,86 km | 4 ALU |
| 5 | `luftperspektive` / `luftQuelle` | L = L₀·e^(−τs/H)+J(v)·(1−e^(−τs/H)), J als Tafel 512×256 | Beer-Lambert | 1 Tafel-Abruf |
| 6 | `regolithBRDF` | Lommel-Seeliger ½·µ₀/(µ₀+µ) + ½ Lambert; Albedo Staub .35/.16/.06, Basalt .12/.09/.08 | Hapke 2012; Bell 2008 (Pancam) | je Pixel |
| 7 | `himmelIrradianz` / `himmelLicht` | E(N) = ∫ L_Himmel·max(0,N·ω) dω, Tafel 128×64 | Integral, einmal gebacken | 1 Abruf |
| 8 | `sonnenDurchlass` | e^(−(τ+τ_R)·m(µ₀)) | Beer-Lambert; τ_R=0,0029 (CO₂, Sneep 2005) | 1 exp |
| 9 | `sonnenScheibe` | Randverdunklung 1−u(1−µ), u = 0,6; Ø 0,358° = 0,533°/1,49 AE | Neckel 2005 | Himmel |
| 10 | `objektivStreulicht` | zwei Cauchy-PSF-Kerne × Sonnen-Sicht (Horizont-Marsch) | Pancam-Streulicht, Bell 2003 | je Pixel |
| 11 | `kamera` | cos⁴-Vignette (teilw.), Filmkorn, Neutral-Tonkurve | Optik | je Pixel |
| 12 | `kornNormale` | Kies-/Grusnormalen aus Rauschen, nur < 60 m | Mikrorelief | Gelände |
| — | Form (Kern `build`) | fBm Hurst 0,8; Krater Gault 1,54·D⁻² × 0,035, d/D ≤ 0,2; Steine Golombek F_k(D)=k·e^(−qD), q=1,79+0,152/k; Windschweife 3–5·D im Lee 150° | Gault 1970; Golombek & Rapp 1997; Greeley 2004 | CPU 1,5 s |

## 3 · Formen auf der Erde und anderen Planeten · Parameter
Formen (`?form=`; ohne = Mars-Abend, die Szene): `mars-mittag` (Sonne 55°, Himmel rosa-butterscotch) · `mars-klar` (τ 0,25, kleine Aureole) ·
`mars-sturm` (τ 3,5, Sonne verschwindet, Himmel braun) · `erde-abend` (1 bar N₂/O₂, Rayleigh dominant: blauer Zenit, gelb-rote Sonne). Venus (92 bar CO₂, H₂SO₄-Tröpfchen r 1 µm, τ ≈ 30) und Titan (1,5 bar N₂, Tholin-Dunst, H 40 km) sind Werte derselben Zeilen.
| Parameter | Bereich · Quelle | Wirkung | Szene |
|---|---|---|---|
| druck | 1–9,2e6 Pa · Mars 600–1000 Haberle | Rayleigh-Säule | 700 |
| tauStaub | 0,1–5 · Lemmon 2015 (Spirit) | Himmelsfarbe, Halo-Breite, Dunst | 0,55 |
| rEff / nuEff | 0,3–3 µm / 0,1–0,5 · Wolff 2009 | Beugungsbreite x=2πr/λ | 1,5 / 0,3 |
| omegaRot/Grün/Blau | 0,6–1 · Wolff 2009 | Butterscotch vs. Blau | .97/.89/.70 |
| gKoerper | 0,2–0,7 · Wolff 2009 | Vorwärtsglanz | 0,38 |
| staubSkala | 1–20 km · Haberle | Luftperspektive | 11 km |
| sonneHoehe / -Azimut | −5–90° | Zeit | 2,4° / 12° |
| huegelHoehe | 0–300 m · Husband Hill 92 m Squyres 2006 | Silhouette | 92 |
| steinEbene / -Huegel | k 0,02–0,4 · Golombek & Rapp 1997 | Steindichte | 0,07 / 0,24 |
| kraterSaettigung | 0–0,1 von Gault | Narben | 0,035 |
| hurst, rauheit1m | 0,6–0,9 · 0–0,1 m · Kreslavsky 2000 | Relief | 0,8 · 0,03 |
| planetRadius, schwere, molmasse, temperatur | Körper | H, Krümmung | Mars (jeder Wert per URL: `?tauStaub=3`) |

## 4 · Szenen-Kosten (1920×803, Radeon 890M iGPU, mit laufender Meister-Welt geteilt)
4,01 Mio Dreiecke (Grund 1,85 Mio, Steine 2,16 Mio in 4 LOD × 8 Urformen) · 34 Zeichen-Aufrufe · ≈ 100 ms/Bild · Bau 1,5 s CPU.
Vorher 8,94 Mio / 140 ms → Ringe mit ≥ 4 px verkürzter Kante, Stein-LOD nach Pixelfläche: −55 % Dreiecke, −30 % ms. Gezeichnet nur bei Änderung.

## 5 · Was noch falsch ist
- 100 ms/Bild bei 1920 px: weit über 33 ms; Steine-Pass und Gelände-Shader (Korn-Normalen) sind die Täter.
- Nahe Steine sind glatte, gleich gefärbte Kiesel; Foto-Steine haben scharfe Kanten, Bläschen, Staubhaube — Material zu einfach.
- Mittlere Ebene (0,5–3 km) zu gleichförmig, keine sichtbaren Kraterränder im Gegenlicht wie im Foto.
- Mehrfachstreuung ist Zweistrom-Näherung, kein voller Strahlungstransport; Halo-Helligkeit nur am Auge kalibriert.
- Aureole etwas zu breit/blass gegenüber dem Foto; `lehren` „Krümmungsabfall" prüft die Formel, nicht das gebaute Gitter.

## 6 · Kern in node
```
const src = require('fs').readFileSync('index.html', 'utf8');
const K = new Function(src.slice(src.indexOf('// KERN-ANFANG'), src.indexOf('// KERN-ENDE')) + ';return KERN')();
const p = K.WERTE(K.PARAMETER), B = K.build(p, { px: 62 / 1920 * Math.PI / 180 }); // Bau 2,2 s, 1,85 Mio Grund-Dreiecke
const L = K.lehren(p); console.log(L.filter(l => l.wahr).length, 'von', L.length); // lehren baut selbst, 0,5 s
```
`lehren` meldet **11 von 11 wahr**: Skalenhöhe 10,86 km · Sonnenfluss 613 W/m² · τ_R 0,0029 · g(670) 0,697 · Beugung blau/rot 1,44 ·
Sonne 0,358° · Krater-Steigung −1,87 · Stein-Bedeckung 0,095 · Hügel 89 m (Soll 92 ± 15 %) · Krümmung 14,75 m · Gitterkante 8,0 px.
