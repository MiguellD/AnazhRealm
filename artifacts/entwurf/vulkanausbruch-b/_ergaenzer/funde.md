# Vulkan B — Funde des Ergänzers (Glied 3, 15.12. 19:11–19:25, 14,5 min) — vom Koordinator am selben Abend in node nachgefahren

Stand: Kern-Block byte-gleich zur Sicherung (sha256/16 0eed1831a44c2c1b, 85 607 Zeichen) · Welt-Block Zeile 1278–1437 (160 Zeilen) ·
Matrix durch die Bindung: trägt 5 (Art, Saat, Ort, Standort, Alter) · gilt nicht 5 (Kultur, Epoche, Jahreszeit, Tageszeit, Nähe) · offen 0 ·
679 Vulkane der Welt: Lehren der Bindung 5 369, falsch 0 · Lehren des Kerns unter der Bindung 7 125, falsch 132 · bindung + derive 38 µs je
Vulkan, feld 3,1 µs je Punkt. Nerv: `node artifacts/entwurf/vulkanausbruch-b/_ergaenzer/nerv.cjs` (aus der Wurzel des Baums).

## Funde an die Welt (je Größe · Einheit · Ort im Buch)

1. **Förderrate klafft** — `planet-core.js:2116` gibt 8 | 0,6 km³/Ma (= 0,008 | 0,0006 km³/ka); White, Crisp & Spera 2006: Hotspot 10–100,
   Bogen 0,3–2 km³/ka. Drei bis vier Dekaden. Kein Leser liest den Wert der Welt; die Bindung rechnet nach White.
2. **Die Höhe steht zweimal** — `hoeheKm` der Welt (−5 076 … 10 403 m über Meer) enthält schon `hKegel` (`planet-core.js:1891`, 1,2–4,2 km
   auf 52 km Fuß). Bögen stehen im Median auf ≈ 7,9 km, ihr Luftdruck im Median bei 0,39 bar. Gebraucht: Höhe des FUSSES ohne den eigenen
   Kegel (km) — oder der Kegel der Welt fällt, wo B die Form legt. Das entscheidet der Rufer mit Zahl.
3. **Alter des Bauwerks fehlt** — `bergAlterA` (a): Bögen und Rücken tragen `alterMa` 0 (`planet-core.js:1670/1691`). Bis dahin aus der Saat.
4. **Absinken fehlt** — m als Funktion von `alterMa`: der Hotspot von 80 Ma steht in B 7 094 m über dem Fuß; Guyots liegen 1–2 km unter Meer.
5. **Bodendruck des Körpers fehlt** — bar; `plan.koerper` trägt keinen. Bis dahin 1,013.
6. **Der Ausbruch in Menschen-Zeit ist offen** — Förderrate des laufenden Ausbruchs (m³/s), Dauer (d), Zeit im Ausbruch (s), Höhenwind
   (m/s, °). Die Welt kennt nur `aktiv` über Jahrmillionen. Im Kern tragen `rate`·`dauer` zugleich den laufenden und den prägenden Ausbruch.
7. **Lehren des Kerns falsch an Sätzen der Welt (132 von 7 125)** — Schlackenkegel H/W ×38 (0,23–0,25 statt 0,18) · Krater/Basis ×70
   (0,19–0,28 statt 0,40) · Stromlänge ×24 (0,06–0,23 km statt 0,3–4 km, laufender Ausbruch). Dazu im Bild: der „Kegel“ wird bis 1 km hoch,
   echte Schlackenkegel selten über 300 m (Wood 1980). Ursache im KERN (mischt Kegel und Strato über 0,3–30 km³), nicht in der Bindung.
8. **Abtrag kennt keinen Niederschlag** — Erosion im Kern hängt nur an Alter und Luftdruck; Bewuchs in `feld` kennt kein Klima
   (die Welt legt ihn aus `planetBiom` — Zwilling).
9. **Stoffe ohne Namen der Welt** — Tephra, Lava, Bewuchs; die Stoff-Tafel kennt sie nicht (am nächsten `gelaende-core.js:7329 Z.basalt`).
10. **Breite gekappt** — über 70° geklemmt; betrifft nur Bs eigene Sonne.

## ÜBERSCHRIEBEN (Ergänzer, 15.12. nach „Ja, überschreiben“) — `WELT.KERN` + `WELT.UEBERSCHRIEBEN` (6 Zeilen), Kern-Block byte-gleich 0eed1831a44c2c1b

Weg: der Kern liest seine Form aus dem EINEN Gedächtnis `D(p)` (`KERN.D` gibt dasselbe Objekt zurück); `korrigiere(p)` schreibt die
korrigierten Größen einmal hinein (Marke `_welt`), feld · gelaende · build · bett · lehren des Kerns lesen danach die korrigierte Form —
keine Zeile des Kerns steht doppelt. Nur die Kappung des Versinkens ist eine Hülle um `feld`/`gelaende`; `build` ruft das innere `feld`
und sieht die Kappung NICHT (offen, nur alte Hotspots, dort steht kein Werk).

| Stelle | was | Grund (Zahl an den 679 der Welt) | Quelle | Lehre |
|---|---|---|---|---|
| derive | Übergang Kegel → Strato 0,3–30 km³ → 0,05–1 km³ | Kegel-Lehren falsch H/W ×38, Krater/Basis ×70; „Kegel“ bis 1 km | Wood 1980; Hasenaka & Carmichael 1985 (Mittel 0,021 km³, 90 m) | Schlackenkegel ist klein · Reiner Schlackenkegel (Probe 0,16 km³) |
| derive | Schild-Caldera × (1 − sstep(0,6; 1,2 Ma)) | 243 von 249 Hotspots mit Caldera > 2 km, auch nach 80 Ma | Clague & Dalrymple 1987; Rowland & Munro 1992 | Schild-Caldera nur im Schildstadium (0,4 Ma 2–8 km, 1,5 Ma keine) |
| derive | Strom: Breite ≥ 4 × Dicke (Jeffreys mit w = 4h) | 0,03 m³/s zäher Lava: 60 m dick auf 3 m Breite, Ströme bis 2,5 km | Fink & Griffiths 1998; Jeffreys 1925 | Stromlänge (Graetz) |
| lehren | Stromlänge: Band Fuego × Qf/Qf(Fuego) | ×24 falsch (0,06–0,23 km) bei 1/10–1/3 von Fuegos Förderung | Walker 1973; Pinkerton & Wilson 1994 | Stromlänge (Graetz) |
| feld, gelaende | Versinken: Abtrag über dem Meer (τ 3 Ma ab 1 Ma) bis zur Plattform, Absinken 350 m·(√(t+25) − 5) | Hotspot 80 Ma stand 7 094 m über dem Fuß, Gipfel über dem Meer | Detrick & Crough 1978; Parsons & Sclater 1977; Menard & Ladd 1963 | Inseln versinken (Kauai 0,89 · Nihoa 0,30 · Necker −0,14 · Midway −0,80 · 80 Ma −1,84 km) · Plattform im Feld |

Zahlen: Lehren des Kerns unter der Bindung falsch **132 → 0 von 7 125** (mit den Lehren der Überschreibungen 9 031, falsch 0) · Lehren der
Bindung 5 369, falsch 0 · Hotspots mit Caldera > 2 km 243 → 3 (alle < 0,6 Ma) · Bögen als „Kegel“ 121 → 0 (Strato 426, Maar 4) · alte Hotspots
(> 40 Ma, Fuß unter dem Meer) 87: Gipfel −2,29 / −1,47 / −0,09 km (Min/Median/Max) · gekappt 167 von 249 · bindung+derive 59 µs je Vulkan,
feld 4,4 µs je Punkt (vorher 29 µs · 2,6 µs). Bild selbst gesehen: „Kegel“ 9076350131 vorher Ring 1 km mit 1,66 km Krater → Strato 1,5 km,
Krater 167 m · Hotspot 0,4 Ma Caldera 3,7 km · 7 Ma Plattform am Meer (+71 m) · 80 Ma Guyot −1 836 m.

Zur Caldera 17 007 m (Zeile `alterMa` des Nervs): das ist der Fahr-Punkt `alterMa` = 84 am BOGEN (Basis des Nervs), kein Vulkan der Welt —
Bögen tragen in der Welt `alterMa` 0. Dort wächst der Bau 500 ka, der prägende Ausbruch nimmt bis 0,3 des Baus (≈ 300 km³) → Caldera
nach Lipman 1997 ≈ 17–25 km (Valles: 300 km³, 22 km). Größe und Gesetz stimmen; an den 679 der Welt ist die größte Bogen-Caldera 11,0 km.

Neue Funde: (11) 26 alte Hotspots liegen auf einem Meeresboden der Welt flacher als ihr Absinken (Fuß −1,5 … −1,7 km bei 1,5–1,8 km
Absinken) — die Kappe fällt auf den Fuß, der Bau verschwindet; Ursache ist Fund 2 (der Kegel der Welt in `hoeheKm`). (12) Die Bögen der Welt
sind jetzt alle Strato: Schlackenkegel-Felder (monogenetisch, < 1 km³) rechnet die Welt nicht (Größe: Kegel je Feld, Volumen km³).

## DIE LISTE — was die WELT tragen muss, damit B ohne Ersatz aus der Saat wächst (Ergänzer, 15.12., nach „Ergänze B GANZ“)

Stand dahinter: Welt-Block 40 463 Zeichen, Kern byte-gleich 0eed1831a44c2c1b · Ursachen gebunden 17 von 17 · an den 679 Vulkanen Lehren der
Bindung 9 004 falsch 0, des Kerns unter `WELT.KERN` 8 999 falsch 0 (roh 168) · über zehn Ausbrüche je aktivem Vulkan (439) Bindung 110 232
falsch 0, Kern 107 136 falsch 0, Sprung ↔ kalt ungleich 0. Jede Zeile unten ersetzt einen ERSATZ, den die Bindung heute aus Saat und Art im
Band der Literatur ableitet (`fund` in `WELT.GROESSEN`); fällt die Zeile in der Welt, liest die Bindung das Buch und der Ersatz fällt mit.
Reihenfolge = Bau-Reihenfolge (Zeile 0 trägt alle anderen).

| # | Größe | Einheit | Buch · Funktion der Welt (wo sie hingehört) | Gesetz / Quelle | was heute doppelt steht und fällt |
|---|---|---|---|---|---|
| 0 | **Der Leser des Welt-Blocks**: `w` je gesetztem Vulkan → `WELT.bindung(w)` → `WELT.KERN.build(p, auge, true)` | — | `stamm/feld-dsl.js` `_entwurfBauP` (Z. 2674) / `_entwurfBauen` | Vertrag `artifacts/meister-1512/ergaenzer.md` | der Stempel `E.p` + `_entwurfAlterP` (Z. 2616), der `t` (s) und `alter` (a) um Welt-Tage seit `geburt` vorrückt — DOPPELTE Uhr gegen `ereignis(weltTag)` der Bindung; fällt für Werke mit `WELT` |
| 1 | **Ausbruch im Kalender** je `vulkanId`: Beginn (Welt-Tag), Dauer (d), Volumen (m³) → Förderrate (m³/s) | d · d · m³ · m³/s | `planet-core.js` neue reine Funktion `vulkanAusbruch(id, art, foerder, tau)` neben `planetVulkane` (Z. ~2116) — dieselbe Rechnung wie `ereignis(s)` im Welt-Block: Fenster k = ⌊τ/P − φ⌋, Dauer log-uniform im Band der Art, ≤ 0,8 P | Siebert, Simkin & Kimberly 2010 (Smithsonian GVP: Dauer Median 7 Wo., Bogen 7–350 d, Hotspot 3–300 d); Gudmundsson 2016 | `foerderKm3Ma` fest 8 \| 0,6 (`planet-core.js:2116` UND `:3749`, Zwilling) — fällt, der Kalender liest Zeile 2; im Welt-Block fallen `LAUF.dauerD`, `ereignis` |
| 2 | **Langzeit-Förderung** des Vulkans | km³/ka | `planet-core.js` `planetVulkane` je Eintrag aus Art und Plattengeschwindigkeit/Hotspot-Fluss (`tau`, `wBogen`, `dv·wRift`) | White, Crisp & Spera 2006 (Hotspot 10–100, Bogen 0,3–2 km³/ka) | 8 \| 0,6 km³/Ma an `:2116/:3749` (drei bis vier Dekaden zu klein) — fällt; im Welt-Block fällt die Ableitung aus Saat |
| 3 | **Ruhezeit** zwischen zwei Ausbrüchen | a | dieselbe Funktion wie Zeile 1 (P = Volumen je Ausbruch / Förderung) | Simkin & Siebert 1994; Mauna Loa 1843–1984: 3–10 a; Fuego 3–300 a | `LAUF.ruheA` im Welt-Block (Ersatz aus Saat) — fällt |
| 4 | **Prägender Ausbruch** (Caldera, Maar) | km³ | `planet-core.js` `planetVulkane`: das größte Fenster des Kalenders seit Geburt (Potenzgesetz der VEI) | Pyle 2000; Lipman 1997 (Caldera ↔ Volumen); Mason et al. 2004 | `praegAus` im Welt-Block (Anteil am Bau aus Saat) — fällt |
| 5 | **Alter des Bauwerks** für Bogen und Rücken | a | `planet-core.js:1670` (bogen) und `:1691` (ruecken): `vAlter` heute 0 → Alter des Bogens/Rifts am Ort | Davidson & de Silva 2000 (Strato 10–500 ka) | `bergAlterA` im Welt-Block (Ersatz aus Saat) — fällt |
| 6 | **Höhe des FUSSES ohne eigenen Kegel** | m | `planet-core.js:1891` `hA += hTpl + hGeb + hKegel` — `hoeheKm` der Liste ohne `hKegel`; wo B die Form legt, legt der Planet keinen Kegel | — | **`hKegel`** (`:1669`, `:1690`, `:1864`) ist der Zwilling von Bs `H`: die Welt steht −5 076 … 10 403 m, B 1 … 7 094 m über dem Fuß; Bögen im Median auf 7,9 km (0,39 bar). Fällt; und mit ihm Fund 11 (26 Guyots auf zu flachem Boden) |
| 7 | **Absinken der Lithosphäre** | m | `planet-core.js` Meeresboden: `tiefe(alterMa)` am Hotspot | Parsons & Sclater 1977: 2 500 + 350 √t m; Detrick & Crough 1978 | `weltSinkM` + Kappe im Welt-Block (`korrigiere` (4)) — bleibt Bs Gesetz, liest nur die Tiefe der Welt statt `hoeheKm − H` |
| 8 | **Bodendruck des Körpers** | bar | `planet-core.js` `plan.koerper.druckBar` (der Planet trägt `g`, keinen Druck) | Erde 1,013; Mars 0,006; Venus 92 | `bodenDruckBar` 1,013 fest im Welt-Block — fällt |
| 9 | **Wind über der Grenzschicht** (Höhe der Säule) | m/s je Höhe, ° | `phyto-wetter.js:1031` `windProfil(h)` — heute Hellmann α 1/7 bis jede Höhe; gebraucht: freie Troposphäre (Jetstream-Profil) über ~1,5 km | Holton 2004; Mastin et al. 2009 (Säule ↔ Wind) | Hellmann-Extrapolation auf 5–15 km Säulenhöhe im Welt-Block (`windMs` geklemmt 30 m/s) — fällt |
| 10 | **Wind zur Uhr gegen das Gedächtnis**: der Kern hält EINEN Wind im Schlüssel von `D(p)` | m/s, ° | Leser (Zeile 0): `wind`/`windri` je Bau aus `wetterFeldAm(…, weltTag)` statt einmal bei `weltBeginnTag` | Satz 8 (Funktion der Welt-Uhr) | der Wind am Beginn des Ausbruchs, den die Bindung heute für den ganzen Ausbruch hält — fällt, sobald Zeile 0 je Bau liest |
| 11 | **Das Auge im Raum des Werks** statt einer Pixel-Zahl | m, rad | `stamm/feld-dsl.js` `_entwurfBauen` / `_entwurfNaeheTakt` (Z. 2497, 2730): `{cx, cy, cz}` = Kamera minus `g.position` (in `g`s Drehung), `pix = 2·tan(fov/2)/innerHeight` | Vertrag Z. 26 (`build(p, naehe)`), Kern Z. 386–391 | die Zahl `entwurfNaehe` (Z. 3241) fällt im Kern auf die Vorgabe (Auge 3 L): gemessen 15 · 120 · 1 050 px → 7 936 Dreiecke je gleich, das Auge des Studios 7 936 · 605 968 · 7 298 672 — die Nähe trägt in der Welt erst mit dieser Zeile |
| 12 | **Eine Uhr der Tage** | d | `stamm/feld-leben.js` `_weltTag` und `kalender.stundeS` (1 Welt-Tag = 86 400 s) gegen `daten.js:105` `jahreJeTag` 1,5 | — | zwei Maßstäbe der Zeit am selben Werk: B rechnet `jahr·365,2425 + weltTag`; der Raffer 1,5 a/Tag steht daneben — der Rufer nennt EINEN |
| 13 | **Lava-Glut** | °C, Farbe | `gelaende-core.js:3603` `LAVA` (Ausbruch 1 145 °C) | Planck; Flynn & Mouginis-Mark 1992 | Bs `kuehl`/`planck` im Kern (Zwilling der Glut) — fällt in der Welt zugunsten `LAVA`, der Kern behält es fürs Studio |
| 14 | **Schnee auf dem Werk** | mm Wasser | `gelaende-core.js:2721` `schneePegel(L, y, saison)` auf die Flanke des Werks | — | keiner (B kennt keinen Schnee) — die Achse Jahreszeit trägt erst mit dieser Zeile; heute ehrlich „gilt nicht“ |
| 15 | **Stoffe mit Namen der Welt**: Tephra, Lava, Bewuchs | — | Stoff-Tafel `gelaende-core.js:7329` (`Z.basalt` am nächsten) | — | Bs eigene Stoff-Farben (Fund 9) |
| 16 | **Phasen des Ausbruchs** (16.12., Ergänzer-Lauf 2): Zahl, Dauer (h), Mitte (s nach Beginn) und Volumenanteil der Paroxysmen je Fenster | —, h, s, 1 | dieselbe Funktion wie Zeile 1 (`vulkanAusbruch`), Ausgabe `phasen[]` | Mastin et al. 2009 (ESP: 0,01 km³ in 3 h); Naismith et al. 2019 (Fuego, Paroxysmen 12–48 h); Heliker & Mattox 2003 (Puu Oo, 47 Episoden) | `PHASE`, `phasen`, `rateAm` im Welt-Block (Saat-Kanäle 3000–6000+k) — fallen; `p.weltSaeuleRate`/`weltSaeuleSpitze` liest der Kern weiter |
| ~~17~~ | GESTRICHEN 16.12. (das Studio liest `motivL`, Schnitt des Koordinators) — ~~**Das Studio liest `motivL`**~~ (die Blende der Welt nach dem hellsten Motiv) | cd/m² | `worlds/huelle/skelett.js` / `samen-core.js:1469` `entwurfWerkBauen` (heute `belichtung: 1/48` fest, kein Leser von `u.motivL`) | welt-licht motivAdaption (Zone VIII) | im Studio brennen Glut, Strom und die von der Glut beleuchtete Fahne nachts und in der Dämmerung weiß aus (Bilder 05, 08), die Welt belichtet sie richtig — das Auge des Studios ist dort NICHT die Welt |
| ~~18~~ | GESTRICHEN 16.12. (die Tafel liest `wahr`, Schnitt des Koordinators) — ~~**Das Studio liest `wahr`**~~ in den Lehren des Welt-Blocks | — | `worlds/huelle/skelett.js:471` (`zust.W.lehren(...)` in die Tafel) | Vertrag `ergaenzer.md` Z. 64 (`{ name, soll, quelle, ist, wahr }`) | die Tafel zeigt alle 16 Lehren der Bindung als „falsch“ (29 von 45), node zählt sie 16 von 16 wahr — der Leser liest `ok` (Format des Kerns) |
| 19 | **`welt-pruef.cjs` liest `VORKOMMEN` als Liste** | — | `artifacts/meister-1512/welt-pruef.cjs` Z. 36/37/149 (`W.VORKOMMEN.art`) — statt `samen-core entwurfVorkommen(W)`; der Vergleich mit der Sicherung schneidet nur den Welt-Block der Seite, nicht den der Sicherung | Vertrag `ergaenzer.md` Z. 91 (Liste erlaubt) | ROT „VORKOMMEN.art ist keine der sechs: undefined“ für B, obwohl die Liste zwei gültige Arten trägt; mit Liste gelesen GRÜN |
| ~~20~~ | GESTRICHEN 16.12. (Tageszeit dreht nur die Stunde, `sprung(h)` die Uhr, Schnitt des Koordinators) — ~~**Die Achse Tageszeit im Studio**~~ dreht die Sonne UND springt das Fenster | — | `worlds/huelle/skelett.js:117` (`wertAm` legt den Regler auch auf `weltTag`, 0–3 650 d) | — | Tageszeit 0,77 (Dämmerung) stellt den Ruhesatz in ein anderes Fenster, 94 d nach dessen Beginn (Bild 08) — Dämmerung und Mitte des Ausbruchs zugleich sind im Studio nicht einstellbar |
| 21 | **Der Nerv `kopfHaelt` prüft den Versatz am Deckel, nicht an der Höhe des steigenden Kopfs** | — | Kern-Block Z. 380–383 (`bend = 1 − exp(−zh/350)` mit `zh` = Höhe JETZT, Ruf Z. 1183) — Kern byte-gleich, darum hier | Morton, Taylor & Turner 1956: „Versatz = Wind × Alter“ gilt für die eingeschichtete Thermik; die Bindung an den Wind ist das Gesetz der Seite (1 − e^(−z/350)) | ENTSCHIEDEN: der Kopf ist richtig, die Schwelle falsch. `sprung(96.9)`: m 1,27, Alter 12 s steigt noch bei 714 m (bend 87 %); sein Deckel `kopfDeckel(1,27; Hs)` = 0,6 Hs: Ruhesatz schwach 1 214 m (bend 97 %), im Paroxysmus 4 162 m (bend 100 %). Soll: `bend` aus `kopfZ(∞)` = Deckel (oder erst ab Alter ≥ Steigzeit), dann fällt der Nerv nur noch für echte Fehler |
| 22 | **Das Studio reicht `w.himmel`** | E0-Anteil je Kanal | `worlds/huelle/skelett.js:346` (`buehne.B.bestrahlung` ist im Studio null → `F.himmel` null) | welt-licht `bestrahlung` | 16.12. 11:38 gelesen: Zeile 2.w = 0 an jeder Pose — das Studio zeigt den Himmel der Seite wie vor dem ersten Licht; die Abnahme dort lief mit dem eingespritzten Wert (Lauf 4) |

Lauf 4 (16.12., 11:36–11:4x): DER HIMMEL DER SEITE auf den der Welt. vkSky über die Halbkugel mit dem Kosinus (node, luft 0,5): 0° 6 767 lx ·
−5° 107 · −5,2° 91 · −6° 47 · −12° 0,33 · 5° 8 762 · 30° 17 430 · 60° 19 020 (Rechnung des Koordinators bestätigt, außer 5°: 8 762, nicht
57 400). USNO: 0° 760 · −6° 3,01 · −12° 0,05. Jetzt: Zeile 2 = w.himmel × LICHT / Summe je Kanal (gemerkt, neuer Schlüssel 0,091 ms, gemerkt
0,003 ms), die Verteilung bleibt; Zeile 10.y = Y(w.himmel) × LICHT/(0,9 π). Mit w.himmel ist die Bestrahlung der Seite = w.himmel × 133,8 klx.
DAEMMER_DECKEL und Boden 0,35 gelten nur noch bei w.himmel = null; der Anteil 0,2 des Dämmerungsbogens ist Richtung, kein Ausgleich: er bleibt.
Studio-Abnahme mit eingespritztem USNO-Wert (−5,2°: 6,3 lx, Texture-Haken im Tab, kein Code): Säule 99–116 vor Himmel 140–190, Kopf und
Stiel mit heller und dunkler Seite (Bild 11 neu, 11a die alte Fassung), ganzes Werk grau mit Ballen (16b), Horizont dunkle Silhouette (15b).
GPU form: Dämmerung nah 4,0 · Tag nah 4,8 · Nacht nah 2,8 · ganzes Werk 4,6 · Horizont ≤ 1 ms.

Lauf 3 (16.12., 11:08–11:3x, mit Auge): MANGEL 1 Dämmerung — Ursache `volF` Z. 1052: das ganze Licht unter dem Erdschatten war
ungerichtet (`amb` = Kuppel + Gegenseite, nur örtlich gedämpft); jetzt Kuppel 0,6 + Venusgürtel 0,2 ungerichtet und der Dämmerungsbogen
über dem Horizont der Sonne 0,2, beschattet längs `tauS` (Rozenberg 1966). Nähe 0,1 · Tageszeit 0,765 · sprung(101,3): Kopf zeigt Ballen
und Licht/Schatten (Bilder 11 nachher ↔ 12 vorher), Säule ≤ 215 von 255, hellster Himmel im Bild 243. MANGEL 2 Kosten — Ursache: der Strahl
in 1/2 bei formatfüllender Säule; jetzt Teiler nach der kleinsten Gestalt am Schirm (60 m am Schlot ≥ 8 px → 1/4) und kein Weg zur Sonne
nach −12°. GPU form (Kleinstes je Pose): Dämmerung nah 30,3 → 4,3 ms · Tag nah (Nähe 0,2, sprung 107,7) 4,4 · Nacht nah (Nähe 0,1,
Tageszeit 0,85, sprung 99,26) 3,2 · ganzes Werk (0,5) 6,1 · Horizont (1) 2,5. Bilder 11–16, Paar `paar-ergaenzer.jpg` = `bild.jpg` ↔ 11.

## Vertrag — was der Entwurf der Welt nennt

- **`weltHoehepunktTag`** (Welt-Tage, dieselbe Uhr wie `weltBeginnTag`): jedes Ereignis nennt seinen Höhepunkt — hier die Mitte des nächsten
  Paroxysmus, dessen Ende nicht vor `w.weltTag` liegt, aus `phasen(...)`; im laufenden Fenster keiner mehr: der erste des nächsten Fensters;
  erloschen: `Infinity`. Rein aus Saat und Uhr. Geprüft in node an 1 000 Sätzen über die Uhr und 1 000 im laufenden Ausbruch: Rate am
  Höhepunkt = Spitze der Phase, 0 Abweichungen (größte 2,2e-16), nie vor der Uhr.

Lauf 2 (16.12., 10:41–11:0x, mit Auge): Phasen-Gesetz (Zeile 16) · Fahne trägt Asche, Ende gegen den Wind weich (Patch platz2, Lücke 14) ·
UMWELT Zeile 12 als Winkel je Bildpunkt (`1/w.pix`) · Lehre „Tiefe Sonne ist orange“ misst 3 000 m über dem MEER (vorher über dem Fuß
des Satzes: 277 falsch an den Sätzen der Welt, 4 968 über die Ausbrüche → 0). Nerv: Bindung 9 882 / 126 036 falsch 0, Kern 19 861 /
233 532 falsch 0, Sprung ↔ kalt ungleich 0; im Studio Sprung in einem Zug ↔ in zwei Zügen nach Tausch: 0 von 339 456 Bildpunkten ungleich.
Bilder `_ergaenzer/bilder/01–10`, Paar `paar-ergaenzer.jpg` neben `bild.jpg`.

Achsen nach dieser Welle: trägt 7 (Art, Saat, Ort, Standort, Epoche, Alter, Tageszeit) · gilt nicht 2 (Kultur; Jahreszeit bis Zeile 14) ·
offen 1 (Nähe bis Zeile 11). Ursachen ohne Leser in der Welt: `breite`, `stunde` (nur die Sonne des Studios; in der Welt scheint die
Welt-Sonne) · `buehne` (Kulisse Fuego, die Welt baut `nurWerk`).

## Vom Koordinator beim Nachfahren gesehen, ungeklärt

- GEKLÄRT 19:40 (oben): Caldera 17 007 m war ein Fahrpunkt des Nervs, kein Vulkan der Welt; Hotspots mit Caldera > 2 km 243 → 3.
- Die Überschreibung schreibt ins Gedächtnis des Kerns: `WELT.KERN` ist in jeder Ruf-Folge gleich (`fest.cjs`: 200 Sätze, ungleich 0), der
  rohe `KERN` daneben nicht mehr (15 von 40) — ein Leser gibt nur EINEN Kern aus.
- GEKLÄRT (Ergänzer, 3. Welle): die Kappung steht jetzt im Gedächtnis (`korrigiere` (4)), `build`/`zeichne`/`bewege` gehen ganz durch
  `WELT.KERN` und sehen sie; `derive` + `bindung` 57 µs je Vulkan, `feld` 4,95 µs je Punkt, `build` Hotspot 124 ms (roh 130).
- GEKLÄRT: `tot` umgestuft mit `build` gemessen — `wind`, `windri` bewegen die Säule in `build` (Drift); `t` trägt den Ausbruch (aktiv,
  Front, Explosionen); `stunde`, `breite` lesen nur die Studio-Sonne (Grund oben); `buehne` fest (Grund oben).
