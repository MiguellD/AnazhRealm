# Rezept — Gebirge und ihre Wände

**1. Was macht eine Felswand zur Felswand?** Fels ist ein Gitter aus Trennflächen (Bankung, Schieferung, Schalen, Klüfte, Säulen), das Hebung und Abtrag anschneiden — was man sieht, sind die Zellen dieses Gitters an der Haut, vorstehend wo hart, zurückweichend wo weich, darunter ihr eigener Schutt.

**2. Die Gesetze, nach Anteil am Bild**
1. Bank-Gitter mit Falte — `bankGitter` · Grenzfläche a(b) = Σt/sinφ + Knick-Treppe F(b), Kreisbogen am Scharnier r ≤ 0,196·L·tanφ; Wellenlänge L/T = 2π(μ/6)^⅓ (Biot 1961, 27 bei μ 475: Currie 1962), Chevron sperrt bei 60° (Ramsay 1974), Bank 1B / weiche Lage Klasse 3 (Ramsay 1967) · ~185 000 Zellen, 6–9 Mio Dreiecke der Szene.
2. Bankdicke lognormal — `bankDicke` · t = Median·exp(σ·N), σ 0,4–1,0 (Talling 2001), Pakete aus `paket` · 0 Dreiecke (Maß).
3. Kluftabstand ∝ Bankdicke — `Z.ort` (K0 = L·FSI/t) · FSI Median 1,3 (Narr & Suppe 1991) · steckt in 1.
4. Anwitterung — `delta` · hart +0,11·w·(t/0,14)^0,45 m vor, weich −0,13·w·(t/0,14)^0,6 zurück; Abtrag ∝ 1/Festigkeit (Sunamura 1992) · lehren: +0,15 m.
5. Gelände — `gelaende` · Wand tan(Neigung) nach Gesteinsfestigkeit (Selby 1980), Rinnen, Grat, Halde mit 36° Schüttwinkel (32–38°, Selby 1993), Fallsortierung grob nach unten (Kirkby & Statham 1975) · Fläche ≈ 0,5–1,5 Mio Dreiecke.
6. Säulen-Gitter — `saeulenGitter` · Sechseck-Parkett, Fläche je Säule (√3/2)·D², D 0,1–2 m (Goehring & Morris 2008), Kolonnade/Entablatur/Schlackendach · Basalt-Szene 22,9 Mio Dreiecke.
7. Klima und Zeit — `derive` · T = 27 − 0,0068·φ² − 6,5 K/km (ICAO), Frostsprengfenster −3…−8 °C (Hales & Roering 2007), Meer −134 m bei 21 ka (Lambeck 2014), Flechte 0,4 mm/a · 0 Dreiecke.
8. Sonne — `sonnenstand` · Deklination 23,44°·sin(2π(284+N)/365) (Cooper 1969), sphärische Astronomie · Licht + Schatten 4096².
9. Meer — `wellenzahl`, `hoehe` · ω² = g·k·tanh(k·d) (Airy), Brecher H/d ≤ 0,78 (McCowan 1894), Spiegel Fresnel/Schlick · ~0,2 Mio Dreiecke.
10. Nähe-Gesetz — `stufeVon`, `achse` · Zell-LOD 1/2/4/9/18 Teilungen nach Pixeln, Abtastschritt ∝ Abstand/Brennweite · Kante 5,9 px im Mittel.
11. Stoff (TSL, je Gesetz eine Fn) — `fnGesteinsfarbe` (frisch → Fe-Rinde), `fnStreifen` (Wasser-/Lackstreifen), `fnFlechten`, `fnGezeitenzone` (Stephenson 1949), `fnNaesse`, `fnSchnee`, `fnStaub`, `fnKornNormale`, `fnHimmel` (Preetham 1999).

**3. Die Formen.** Gebankte Sedimente (Turbidit, Kalk, Tafel-Sandstein), massige Plutonite mit Entlastungsschalen (Granit), Laven mit Abkühlungssäulen (Basalt), Metamorphite gefaltet/geschiefert (Gneis, Tonschiefer); auf dem Mars dieselben Sedimentfalten ohne Wasser und Leben. Eine Form = ein Wert, kein neuer Bau (`gestein` 0–6 setzt die Heimat-Werte, jeder einzeln überschreibbar):
- `gestein` 0–6 (Tabelle GESTEIN, UCS nach Hoek & Brown 1997) — Art des Gitters und alle Heimatwerte · Ort · Szene 0.
- `bankMedian` 0,03–12 m (Talling 2001; Säulen Goehring 2008) — Maß jeder Zelle, Blockgröße der Halde · Gestein · 0,14.
- `bankStreuung` 0,05–1,1 · `hartAnteil` 0,25–0,998 · `kluftIndex` 0,2–2,4 (Narr & Suppe) — Rhythmus, Vorsprung, Blockform · Gestein.
- `verkuerzung` 0,02–0,72 · `viskositaet` 20–3000 · `einfallen`/`fallrichtung`/`achsLage` — Faltenform und Lage · Tektonik (10⁶ a) · 0,5 / 475 / 78° / 90° / 4°.
- `wandHoehe` 5–600 m · `wandNeigung` 35–87° (Selby 1980) · `abtrag` 0–1 — Relief, Rundung, Halde · Zeit 10⁶–10⁸ a · 27 m / 72° / 0,12.
- `grat`, `rinnen` 0–1 — Hochfläche ↔ Grat, Rinnen + Schuttkegel · Vereisung/Frost.
- `breite`, `hoeheUeberMeer`, `wandRichtung`, `feuchte`, `eisen` — Licht, Temperatur, Schnee, Gras, Flechte, Rindenfarbe · Ort/Klima · 50,77° / 0 m / 208° / 0,8 / 0,55.
- `epoche` 0–22 ka · `tagImJahr` · `stunde` · `wetter` · `tide` · `seegang` · `sekunde` · `alter` 0–20 000 a — Zeit vom Jahrtausend bis zur Sekunde · Szene 0 / 201 / 16 / 0,15 / 0,3 / 0,9 / 7 / 600.
- `planet` 0/1 — Erde g 9,81 · Mars g 3,71 (West-Candor, Okubo 2010) · `naehe` 0,5–4000 m — Blick · `saat`.

Vorkommen: Felswände stehen, wo Hebung den Abtrag überholt — Kollisionsgebirge (Alpen, Kaledoniden), Plateaus mit Flusseinschnitt (Colorado), Steilküsten mit Brandung (Cornwall, Antrim) und vereiste Tröge. Zeit: Ablagerung und Faltung in 10⁶–10⁸ a (Millook: Karbon, variskische Faltung ~300 Ma), Wandrückverlegung cm–m je Jahrhundert, Rinde und Flechte in Jahren bis Jahrtausenden, Frost und Steinschlag in Stunden, Welle und Licht in Sekunden.

**4. Kosten der Szene** (`index.html` ohne Angabe): 10,8 Mio Dreiecke, ~303 000 Instanzen, 23 Netze (je Form×Stufe EIN instanzierter Aufruf) — Zähler meldet 99 Zeichen-Aufrufe inkl. Schatten-Pass, 180–270 ms je Teilbild (Median aus 9, Schatten 4096², Kantenglättung an) auf diesem Gerät, geteilt mit der laufenden Meister-Welt; Bau des Kerns 9–10 s in node. Basalt: 22,9 Mio Dreiecke, 311 ms. Tafel-Sandstein: 2,5 Mio, 140 ms.

**5. Was noch nicht stimmt**
- Gischt: der flache Brandungssaum wird eine opake weiße Decke statt Spitzenschaum (`gestein=3`, Szene 0 vorne links).
- Ferne Haut ohne Fels: jenseits des Zell-Radius Rk = pxB·t/1,5 zeigt die Fläche nur Farbe, keine Bänke; `naehe=800` liest sich als grüne Walze, `naehe=2500` fast leer.
- Wiese im Vordergrund der Gebirgsszenen (`gestein=1,2,4,5`) ist ein gleichförmiger Halm-Teppich ohne Steine, Moos, Lücken.
- Granit (`gestein=2`) zeigt Platten statt gewölbter Schalenkuppel; Tonschiefer (`gestein=6`): die Wand verschwindet fast unter der Halde, obere Hänge blass-glatt.
- Weiche Lage / Fugengrund nah (`naehe=1.5`) ist eine glatte Fläche; Kiesel zu sauber und gleichförmig.
- Winter-Temperatur: Jahresamplitude 4 + 0,2·|φ| kennt keine Meeresdämpfung → Schnee am Brandungsfuß in Cornwall (`tagImJahr=20`) ist zu häufig (Kältewelle statt Regel).
- Nach Sonnenuntergang (`stunde=20.2`) fehlt das Blau der Dämmerung, der Himmel wird braungrau.
- Am Wellenschatten der Rinnen-Flanken (`gestein=1`) stehen Bank-Gesimse als dünne Lamellen.
- lehren meldet FALSCH: „Dreiecke folgen den Pixeln" bei `gestein=1,2,5` (6× ferner → 1,4–2,5× Dreiecke, die Fläche wächst mit 14·naehe); „Banklänge bleibt erhalten" beim Gneis (`gestein=4`, 0,915 statt 1 ± 0,08). Die Wellenlängen-Prüfung ist außerhalb μ 475 nur noch die Biot-Formel gegen sich selbst.

**6. Der Kern in einer Zeile:** `node -e "const s=require('fs').readFileSync('index.html','utf8');const k=s.slice(s.indexOf('// KERN-ANFANG'),s.indexOf('// KERN-ENDE'));const K=new Function(k+';return{szene,build,lehren}')();const p=K.szene({});console.log(K.lehren(p).filter(l=>l.wahr).length)"` — Szene: **20 von 20 wahr** (Basalt 12/12, Schiefer 19/19, Kalk/Granit/Sandstein 18/19, Gneis 18/19).
