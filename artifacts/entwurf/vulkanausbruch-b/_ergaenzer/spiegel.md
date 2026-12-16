# Spiegel des Stroms: Entwurf ↔ Buch der Welt (16.12., Lauf 6)

Entscheid des Koordinators: Die WELT zeichnet den Strom mit ihrem Lava-Buch. Die Seite liefert nur die Eingaben (`WELT.guesse`). Das Bauteil dafür ist PLAN A168.

Abkürzungen: gc = gelaende-core.js, sw = stamm/siedlung-wege.js, Kern = index.html Kern-Block.

| Gesetz | Entwurf | Buch der Welt | Urteil |
|---|---|---|---|
| Weg | Kern 308–329 `bett` (steilster Abstieg mit Trägheit, s je Punkt) | gc 4496 lavaZungeBahn · gc 4518 lavaZunge (weg/quer, fraktaler Saum D 1,18) | lesen: der Ort kommt aus guesse (Bett[0]), die Bahn rechnet die Welt über ihre Höhe |
| Breite | Kern 201 wStrom = 8·Q^0,4 | gc 4456 W = 2τy/(ρg sin²θ) (Hulme 1974) + Levée W/4 | heben, mit τy aus dem Guss (siehe unten) |
| Dicke / Länge | Kern 203 Jeffreys mit η(SiO2) · Kern 204 Graetz Gz 300 | gc 4458 Jeffreys mit μ 700 · gc 4459 Lgz Gz 300 · gc 4462 L(t) · gc 4463 Inflation Δh | lesen, wenn μ und τy aus dem Guss kommen |
| Geschwindigkeit | Kern 206 uStrom | gc 4667–4673 lavaRinneHaut u = 1,5ū(1−(2r/W)²), Hautalter = weg/u | lesen |
| Abkühlung | Kern stromF, eigene Tk-Kurve | gc 4236 lava (Hon 1994, Carslaw-Jaeger) · gc 4320 lavaHautAlter · gc 4409 lavaHautStreck | heben (Eigenbau zurückgenommen) |
| Glutfarbe | Kern vkPlanck | gc 4175 glutAus · gc 4191 glutBild · gc 4208 glutKanal · sw 610 _lavaGlutNode | heben |
| Kruste / Platten | Kern stromF Rauschen | gc 4340 lavaHaut · gc 4381 lavaKrusteForm · gc 4395 lavaPlatteM · sw 2246 _lavaKruste | heben |
| Fugen | Kern stromF crack | gc 4329 lavaFugeAlter · gc 4425 lavaRissGlut / gc 4429 lavaRissW · gc 4664 offen (FLOWGO) | heben |
| Front / Lappen | Kern 331 front(p, t) | gc 4570 front · gc 4675 Raupe d/(u−ū) · gc 4297 lavaLobus · gc 4603 lavaLeib · gc 4656 lavaRelief | heben |
| Dämme | fehlt | gc 4465 levee W/4 · gc 4520 halb W/2 + levee | heben; als Querschnitt in der Welt zu ergänzen |
| Licht bei Nacht | Kern Lichter[1] | nur die Emission im Bodenstoff (sw 610/2246) | ergänzen: Licht aus glutKanal × offen (Welt) |

## Die Eingaben (WELT.guesse(p, t), je Guss)

- x, z: Bett[0], der Ort des Schlots im Werk-Raum.
- Q: Qf (Kern 199).
- tau: Dsek (Kern 176).
- hang: tan(0,75·θ), begrenzt auf 1,5–30° (wie Kern 202).
- h: t.
- mu: etaS (Kern 200).
- tauY: fliessgrenze(SiO2), log-linear von 1 700 Pa bei 50 % (gc lavaP tau_y; Hulme 1974; Moore 1987) bis 10⁵ Pa bei 70 % (Hulme 1974; Moore, Arthur & Schaber 1978), begrenzt auf [10², 10⁵].
- Die Welt braucht dazu noch selbst: luftC, amWasser und stoff.stein (ihre eigene Stofftafel), cs und Saat, die Spanne td/t0 (LAVA.glueht des Buchs) und den Rausch-Atlas für _lavaKruste.

## Vergleich Entwurf/Welt bei gleichem Q, tau und Hang (scratchpad guss-vergleich2.cjs, Medianwerte)

**Bogen, 642 Sätze der Welt.** Die Welt rechnet mit μ und τy des Gusses:
- Breite ×3,0 (1,4–16)
- Dicke ×0,69
- Länge ×0,23 (die Welt-Zunge ist 4,4-mal länger)

Beispiel: Q 6,1 m³/s, Hang 0,37, SiO2 54,7, τy 4,5·10³ Pa:
- W: Entwurf 16,5 m, Welt 2,8 m
- d: Entwurf 3,4 m, Welt 6,2 m
- L: Entwurf 6,0 km, Welt 64 km

Mit dem festen Basalt der Welt (μ 700, τy 1 700) war es: Breite ×7,2, Dicke ×4,1, Länge ×0,68.

**Hotspot, 54 Sätze.** Breite ×2,6, Dicke ×0,73, Länge ×0,28.

**Urteil Länge.** Der Entwurf liegt näher an gemessenen Strömen. Walker 1973, Malin 1980 und Calvari & Pinkerton 1998 (Lehre „Stromlaenge“ der Seite) geben L ≈ c·Q^0,6 km mit c 0,3–4 bei zäher Lava, bei 6 m³/s also 0,9–7,3 km. Der Entwurf hat 6,0 km, die Welt 64 km. Die Welt-Länge Lgz = Qd/(Gz·κ·W) wächst, wenn die Hulme-Breite am steilen Kegel schmal wird.

**Urteil Breite.** Die Hulme-Breite gilt für den Lappen ohne Rinne. Am Kegel ist sie mit 2,8 m schmaler als jede Andesit-Rinne. Eine Quelle mit Zahl für gemessene Andesit-Rinnenbreiten habe ich NICHT gelesen; dieser Punkt ist offen.

# Spiegel der Eruptionswolke (16.12., Lauf 7)

| Gesetz | Entwurf (vkDichte / volF) | Buch der Welt | Urteil |
|---|---|---|---|
| Gattung, Basis, Gipfel einer Wolke | Saeule nach Mastin, Schirm in 0,75 Hs | wolken-core.js 160 wolkeAm (Taupunkt, LCL, Konvektion, Gattung) | lesen geht nicht: die Wolke ist meteorologisch, eine Eruptionssaeule hat ihren Auftrieb aus dem Schlot |
| Gestalt quellender Ballen (3D) | vkDichte: Ballen mit dem oertlichen Radius, erodierte Huelle (neu) | keine: welt-licht.js 1901 wolkenFeld / 2008 wolkenMenge ist eine Schicht in fester Hoehe | ergaenzen auf der Seite (geschehen) |
| Sonne auf der Wolke | vkSonne (E 1) x welt.licht | welt-licht.js 2201 wolkeSonne (Durchlass bis zur Wolkenebene) · 2208 wolkeLicht (Lambert) | lesen: das Licht kommt ueber UMWELT schon von der Welt |
| Unterseite und Schatten | Mehrfachstreuung vkMsAsche (R-unendlich, King & Harshvardhan 1986), Diffusion kappa (Jensen 2001) | welt-licht.js 2227 wolkeUnten (Zwei-Strom, Bohren 1987: T = 1/(1 + 3/4 (1−g) tau)) | heben fuer die Unterseite der Wolke (Zwei-Strom mit Boden), die Seite haelt die Streuung |
| Stoff (omega) | Ball et al. 2015 k -> omega 0,77 (SiO2 50) … 0,98 (72), R-unendlich 0,25 … 0,71 | keine Asche | die Seite (Wasser 0,98) |
| Blende (hellstes Motiv) | motivL = die Glut | stamm/studio-bruecke.js 6109–6121: das Motiv nur aus u.lichter | ergaenzen in der WELT: die sonnige Wolke ist ein Motiv |
