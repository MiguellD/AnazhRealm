# Erde — Rezept (Spätjura, Kimmeridgium 152 Ma, Morrison-Aue bei 38° N)

1. **Satz:** Die Erde ist ein Ort auf einem Planeten zu einer Zeit. Sonne, Tag, Luft, Wasser, Sand und Leben folgen aus dem Alter, der Breite und dem Druck. Eine andere Erde ist deshalb ein anderer Wert, kein neuer Bau.

## 2. Gesetze nach Anteil am Bild
| Gesetz | Funktion · Formel | Quelle | Kosten |
|---|---|---|---|
| Wedel als Kragträger | `wedelGestalt`: Neigung θ(s) = e − B·cos e·s(3−3s+s²), Fiedern/Fiederchen entlang | Gere & Timoshenko (gleichmäßige Last) | ≈ 3,1 M Dreiecke, 3 LOD-Stufen (nah/fern/weit) |
| Phyllotaxis | `palmfarn`/`baumfarn` im `build`: Wedel k bei k·137,508°; `blattbasis`: Voronoi-Polster auf dem Gitter | Jean 1994 | in den Stämmen ≈ 0,1 M |
| Gelände folgt den Pixeln | `gelaende`: Polarnetz, Δθ = px·fovH/W, Δr = Δθ·r·min(r/h, 6) | Bauregel | 2,5 M Dreiecke bei 1080p, 1 Aufruf |
| Mäander + Rinne | `derive`/`gelaendeHoehe`: θ(s) = ω·sin(2πs/M), M = 11w/J₀(ω); Prallhang u^3,4, Gleithang u^1,25 | Langbein & Leopold 1966; Leopold & Wolman 1960; Schumm 1960 | in der Höhe enthalten |
| Rippel | `gelaendeHoehe`: λ = 1000·d, H = λ/11, Luv 72 %/Lee 28 %; fern `rippelFern` | Yalin 1985; Allen 1968 | bandbegrenzt, kein Flimmern |
| Himmel + Luftperspektive | `himmelLicht`/`luftStrecke` (≡ `himmelJS`): β_R ∝ λ⁻⁴, Mie Henyey-Greenstein g = 0,8, Luftmasse | Bruneton 2017; Kasten & Young 1989 | Fragment |
| Sonnenstand | `derive`: δ = 23,44°·sin(2π(284+n)/365), Stundenwinkel auf die Tageslänge der Epoche | Cooper 1969 | – |
| Spiegel + Glitzern | `wasserStoff`: Fresnel F₀ = 0,02, Cox-Munk σ² = 0,003 + 0,00512·U | Cox & Munk 1954 | +1 Szenenpass (½ Auflösung) |
| Nasser Sand | `nassDunkel`: Lekner-Dorf n = 1,33; Kapillarsaum h = 2γ/(ρg·0,2d) | Lekner & Dorf 1988 | Fragment |
| Licht durch das Blatt | `blattStoff` (MeshSSSNodeMaterial), Alterung grün → gelb → braun | – | Fragment |
| Sauropode | `sauropodeGestalt`: Querschnitte entlang der Wirbelsäule, Säulenbeine; Masse = V·0,8 t/m³ | Hatcher 1901; Wedel 2005 | 25 k Dreiecke |
| Araukarie | `araukarieAeste`: 5 Äste je Quirl, jung kegelig, alt schirmförmig; nah als Astsprays, fern als Büschel | Stockey 1982 | ≈ 2 M |
| Junge Sonne, langer Tag, CO₂ | `derive`: L = 1/(1+0,4(1−t/t₀)); Tag = 24 − 2,1·A/620 h; T = 14 + 3·log₂(CO₂/280) | Gough 1981; Williams 2000; Foster et al. 2017 | – |
| Erdkrümmung | `gelaendeHoehe`: y −= r²/2R | – | – |
| Objektiv | `film`: cos⁴-Randabfall, ACES, Filmkorn | – | Post |

## 3. Die Formen und ihre Parameter
Formen: die Urerde im Hadaikum (ohne Leben), die Schneeball-Erde, das Karbon mit Bärlappwäldern, das Mesozoikum mit Farnen, Palmfarnen und Nadelbäumen (diese Szene), die Kreide mit Blütenpflanzen und die heutige Erde mit Gras. Dazu Erden mit anderem Radius und Druck: Mars mit 3390 km und 0,006 bar, Venus mit 92 bar.
- `alter_Ma` 0–4540 (ICS 2023): ändert Sonne, Tag, CO₂ und Flora (`FLORA`: Erstauftreten je Gruppe). Szene: **152**.
- `planet_radius_km` 2440–6371 und `druck_bar` 0,006–92 (NASA Fact Sheet): ändern Krümmung, Rayleigh-Dichte, Himmelsfarbe. Szene: 6371 / 1,013.
- `palaeobreite_grad`, `jahrestag`, `ortszeit_h` (Kent & Irving 2010; Cooper 1969): ändern den Sonnenstand. Szene: 38° · Tag 200 · 17,95 h, das gibt eine Sonnenhöhe von 8,8°.
- `trockenheit` 0–1 (Demko & Parrish 1998): ändert Staub-Mie, Hämatit-Rot, Spitzenbräune. Szene: 0,6.
- `korn_mm` 0,06–2 (Wentworth 1922): ändert Rippel und Kapillarsaum. Szene: 0,22.
- `fluss_breite_m`, `maeander_winkel_grad`, `breite_tiefe`, `pegel_m` (Miall 1996; Langbein & Leopold; Schumm): ändern die Rinne. Szene: 52 m · 58° · 17 · −1,25 m.
- `wind_ms` 0–20 (Cox & Munk): ändert das Glitzern. Szene: 2,2.
- `deckung` 0–1,5 (Rees et al. 2004): ändert die Dichte der Pflanzen. Szene: 1.
- Kamera: `blick_azimut_grad` 309, `augenhoehe_m` 1,7, `brennweite_mm` 30.
- In jeder Form gleich: Phyllotaxis, Biegelinie, Mäander-Proportion, Rippelindex und Streugesetz.

## 4. Kosten
- Bei 1920×1080 (px_dreieck 3): 7,7 M Dreiecke gebaut, 16,5 M gezeichnet (mit Schatten- und Spiegelpass), 265 Aufrufe, GPU ≈ 134 ms je Bild, Bau 1,25 s.
- Gerät: AMD RDNA 3, Chrome WebGPU, geteilt mit einer laufenden Welt.
- Das Standbild ist bei 3200×1800 gerechnet (px 5, MSAA 4): 12,6 M Dreiecke, GPU ≈ 255 ms.
- Die Seite ist nicht echtzeitfähig. Die größten Kosten sind der Spiegelpass (die ganze Szene ein zweites Mal), das SSS-Material auf allen Blättern und der Schattenpass.

## 5. Was im Bild noch nicht stimmt
- Die Araukarien sind zu gleichförmig, wirken wie Fischgräten und stehen als lichtes Band. Es fehlen geschlossene Kronen und Altersvielfalt.
- Die Baumfarne in der Mitte sind flache, zu helle Schirme (LOD „weit“). Die Croziers glänzen zu golden.
- Die Sauropoden sind reine Silhouetten, ohne Saumlicht. Haut und Schuppen zeigen sich erst aus der Nähe.
- Die nahen Palmfarn-Fiedern zeigen noch Moiré. Das Standbild nutzt deshalb 2× Überabtastung.
- Der Himmel ist ohne Wolken. Es gibt kein Glühen um die Sonne (keine Blendung) und keine Kontaktschatten (AO) am Boden.
- Blütenpflanzen und Gras werden in anderen Formen nur als Anteil im `derive` geführt, ohne eigene Gestalt.
- Uferkante: ein harter Übergang, ohne Schaum und ohne Flachwasser-Durchsicht.

## 6. Der Kern in einer Zeile
- Aufruf: `const b = html.split('// KERN-ANFANG')[1].split('// KERN-ENDE')[0]; const m = {exports:{}}; new Function('module', b)(m); m.exports.lehren(m.exports.werte(m.exports.PARAMETER))`
- Ergebnis: `lehren(p)` meldet **15 von 15 wahr**: junge Sonne 0,714 · Tag 21,9 h bei 620 Ma · Äquinoktium 51,6° · Rayleigh 5,70 · 18,2 °C · Mäander λ/w 11 · Rinne w/d 16,8 · Rippel λ/d 1000 · Index 11 · Kapillar 0,34 m · keine Blütenpflanzen · kein Gras · Divergenz 137,51° · Diplodocus 12,9 t · Gelände-Dreiecke ×3,97 bei ×4 Pixeln.
