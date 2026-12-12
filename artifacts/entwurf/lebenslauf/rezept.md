# Rezept: Lebenslauf (Fagus sylvatica, Keimung bis Ende Jahr 2, auf Moos)

1. **Was den Lebenslauf zum Lebenslauf macht:** eine einzige Gestalt-Funktion der Zeit. Dieselben Gesetze ergeben mit dem Alter `a` den Haken, das Keimblatt, das gekreuzte erste Paar und den zweizeiligen Zickzack-Trieb. Was im Bild nebeneinander steht, ist ein Individuum zu drei Zeiten.

## 2. Gesetze, nach Anteil am Bild
- **Moosrasen und Licht im Rasen.** Der Spross trägt Blätter im Winkel 137,5° mit einer Knospe an der Spitze. Die Polsterhöhe ist ein Rauschen aus der Saat, und das Licht fällt zum Grund ab. `mooshalm`: Blatt k bei az = k·2,39996, e = mix(74°, 30°, t^1,4). `mooslicht`: I/I0 = exp(−k·LAI·(1−h)). Monsi & Saeki 1953 (k 0,4–0,9). 62 531 Instanzen × 83 Dreiecke = 5,19 M, 1 Zeichen-Aufruf.
- **Laubblatt.** Der Umriss folgt w(v) = W/2·sin(πv^0,92)^0,72. Die Seitennerven laufen randläufig mit der Phase φ = N·(v − |x|/tanα/L). Dazu kommen die Plissee-Falten −A·cos 2πφ, die V-Faltung |x|·tan(falte), die Randzähne an den Nervenenden, Wimpern und Fraßlöcher als fehlende Fläche. `laubblatt`, Stoff `blattFarbe` und `blattDurchlicht`. Roloff & Bärtels: 5–9 Nervenpaare, Blatt 5–10 × 3–7 cm. 13,5 k Dreiecke.
- **Zeit → Gestalt.** Hypokotyl H·σ((t−8)/2,5). Haken π·0,95·(1−glatt(6,17,t)). Keimblätter öffnen mit glatt(10,21,t) und fallen ab t > 190 d. Erstes Paar σ((t−26)/4,5), Abwurf im Herbst. Ab Jahr 2: Knospenschuppen-Ring und Zickzack ±16°. `stadium`, `blattStellung`, `keimling`. Burschel & Huss; Roloff & Bärtels. 3,5 k Dreiecke für die Stängel.
- **Keimblatt.** Nierenförmig, als Strahl vom Ansatz zu einer vorgerückten Ellipse mit Herzbucht exp(−((|θ|−π)/0,42)²). Fleischig (Dicke 1 mm), schirmartig hängend, mit Fächerfalten cos 5θ. Die Unterseite wird beim Entfalten wachsweiß. `keimblatt`, `keimblattFarbe`. Schütt et al.: deutlich breiter als lang. 10,2 k Dreiecke.
- **Linse.** Echte Tiefenschärfe aus Geometrie: 320 Proben auf der Blendenscheibe, konzentrisch nach Halton(2,3). Jede Probe verschiebt das Auge um bis zu f/2N und schert den Frustum, sodass die Fokusebene stehen bleibt. Die Lichtlücke wird über 2,5° gestreut. Akkumulation in float32. `bild`. Dünne Linse: 170 mm bei f/8 und 110 cm. Pro Bild ein Szenen-Pass plus Schatten.
- **Haare und Seide.** 9,5 k dreiseitige Kegel: Drüsenhaare, seidige Triebhaare, Wimpern. Die Spinnfäden hängen als Kettenlinie mit r = 32 µm. `haar`, `ketten` in `build`. 10,9 k Dreiecke.
- **Frucht.** Die Buchecker ist dreikantig, mit r·(0,78 + 0,32·((1+cos 3ω)/2)³) und aufgesprungener Naht. Der Fruchtbecher hat 4 Klappen mit Weichstacheln. Beim jüngsten Keimling reitet die Schale auf der Keimblattspitze. `buchecker`, `cupula`. Schütt et al.: 12–20 mm. 5,3 k Dreiecke.
- **Sporophyt und Thuidium-Wedel.** Seta mit nickender Kapsel samt Deckel, dazu ein einfach gefiederter Wedel. `sporophyt`, `farnwedel`, `sporFarbe`. 254 × 224 und 134 × 279 Dreiecke.
- **Ferne.** Hang, Bach, Gegenufer, Stämme und Sonnenflecken. Sie wird nur unscharf gesehen. 7,2 k Dreiecke.

## 3. Formen und Parameter
Arten: Fagus sylvatica (Europa), F. orientalis (Kaukasus), F. grandifolia (Nordamerika), F. crenata (Japan). Sie unterscheiden sich über Blattlänge, Nervenpaare (sylvatica 5–9, grandifolia 9–14), Zahnung und Behaarung. Auf anderen Planeten gibt es keine belegte Form.

Lebensstufen: Keimling 0–1 a (Szene) → Jungwuchs → Dickung → Stangenholz → Altbuche bis 300 a → Totholz. Die Stufen nach dem Jungwuchs baut der Kern noch nicht.

| Parameter | Bereich mit Quelle | ändert im Bild | Wert in der Szene |
|---|---|---|---|
| `alter` | 0–3 a (Burschel & Huss) | Haken, Keimblätter, Blattpaare, Zickzack | 1,35 / 0,12 / 0,04 a |
| `hypokotyl_cm` | 4–10 cm (Richtwert) | Höhe der Keimblatt-Etage | 6,2 cm |
| `keimblatt_breite_cm` / `keimblatt_laenge_cm` | 3–5 / 1,2–2,2 cm (Schütt) | Größe des Schirms | 3,4 / 1,6 cm |
| `blatt_laenge_cm` | 4–10 cm (Roloff & Bärtels) | Blattgröße im 2. Jahr | 5,2 cm |
| `nervenpaare` | 5–9 (Roloff & Bärtels) | Plissee, Zähne, Nervennetz | 7 |
| `zickzack_grad` | 10–30° | Trieb-Knicke | 16° |
| `internodium_cm` | 0,8–3 cm (Richtwert) | Triebhöhe | 1,1 cm |
| `moos_dichte` / `moos_hoehe_cm` | 20–200 /cm² / 0,5–3 cm (Proctor) | Fülle des Rasens, Buckel | 80 /cm² / 1,25 cm |
| `moos_lai`, `licht_k` | 2–10 / 0,4–0,9 (Monsi & Saeki) | Dunkel am Polstergrund | 5 / 0,55 → 6,4 % |
| `seta_cm`, `sporophyt_dichte` | 1–4 cm / 0–6 /cm² | rote Seten an der Kante | 2 cm / 0,9 |
| `nuss_cm`, `cupula_cm` | 1,2–2,0 / 1,5–2,5 cm (Schütt) | Frucht | 1,6 / 2,1 cm |
| Jahreszeit (im `alter` enthalten) | Austrieb Apr–Mai, Laubfall Okt–Nov | Farbe (`reife`), Abwurf | Sommer |

## 4. Kosten der Szene
Der Kern hat 5,38 M Dreiecke, gezeichnet werden 10,76 M je Probe (Szene plus 4096²-Schattenkarte). 22 Zeichen-Aufrufe. 64 ms je Linsenprobe (Mittel aus 320 Proben, GPU-getaktet mit `onSubmittedWorkDone`) bei 1920 × 1200 auf einer AMD Radeon 890M (WebGPU), die das Gerät mit einer laufenden Welt teilt. Konvergenz in ca. 21 s, danach steht die Seite still. Der Kern baut in 0,25–0,34 s.

## 5. Was im Bild noch nicht stimmt
- Die Blätter sind zu sauber und gleichförmig grün. Es fehlen Blattrand-Nekrosen, Glanz-Streuung der Cuticula und Tau.
- Die Seten stehen als gleichförmiger roter Zaun an der Kante, und die Kapseln sind zu klein und zu rot gegenüber dem Foto.
- Der jüngste Keimling (0,04 a) liest sich vor dem Fokus als grüner Knäuel. Die Keimblätter sind im Haken nicht zerknittert genug.
- Die Ferne ist eine glatte grüne Wand mit einem schwarzen Keil links. Es fehlen die helleren, unscharfen Laubflächen des Fotos.
- Die Hemisphäre beleuchtet ohne Verdeckung. Es gibt keine echte Umgebungsverdeckung außer dem Beer-Lambert-Gesetz im Moos.
- Die Lebensstufen jenseits von 3 Jahren baut der Kern nicht.

## 6. Der Kern in einer Zeile
Im Ordner `lebenslauf`:
`node -e "const s=require('fs').readFileSync('index.html','utf8');const k=s.split('// KERN-ANFANG')[1].split('// KERN-ENDE')[0];const K=new Function(k+';return {PARAMETER,werte,build,lehren}')();const r=K.lehren(K.werte(K.PARAMETER));console.log(r.filter(x=>x.wahr).length+'/'+r.length)"`

Für die Szene meldet `lehren(p)` **14 von 14 wahr**.
