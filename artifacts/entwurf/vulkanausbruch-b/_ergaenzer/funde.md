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

## Lauf 5 — DER LAVASTROM (16.12., Ergänzer; nicht gelandet)

Geschnitten (nur WELT-Block, Kern byte-gleich): `STROM_GLUT` ersetzt in `stromF` die Temperatur-Mischung des Kerns durch
- Kruste als Halbraum mit Strahlungsrand, T_s = T_a + (T_k − T_a)/(1 + sqrt(τ/τ0)), τ0 = ρc·k/h_r² = 7,4 s (Carslaw & Jaeger §2.7),
  τ = Weg / Oberflächengeschwindigkeit 1,5·ū·(1 − x²) (Jeffreys); an den Scherrändern (|x| 0,6–0,95) jung (τ × 0,04). Lehre
  „Strom: Kruste kuehlt in Minuten“ wahr: 60 s 592 K (Band 500–700 K) · 600 s 413 K (Band 380–480 K).
- Spalt-Anteil 5 % an der Quelle, fällt mit sqrt(1 + τ/600), + 8 % in den Scherrändern (Lipman & Banks 1987), + 15 % an der Front;
- je Pixel das MITTEL DER STRAHLDICHTE nach Fußabdruck (Zeile 12.x): Deckung → Anteil, mix(Planck(T_kruste), Planck(T_kern), Deckung).
  Lehre „Strom: Mittel der Strahldichte, nie der Temperatur“ wahr (5 % Spalt = 0,05 des Kerns; Temperatur gemittelt wäre ~1e-4).
- Schollen-Relief 0,4 m (Front 1 m) als Normale aus dem Flächengradienten (Mikkelsen 2010), blendet bei Fußabdruck > 1,5 m aus.
- Kern kühlt längs 5 K/km (FLOWGO 0,5–7 K/km), am Damm 150 K kühler.

Gemessen (Studio, Uhr am Höhepunkt, Tageszeit-Regler 0,5 Tag · 0,765 Dämmerung · 0,95 Nacht): GPU Form 0,5–4,9 ms an allen
Posen (≤ 8 ms), Dreiecke unverändert (Strom 7 936), welt-pruef-liste GRÜN (Kern 31/31), nerv 0 falsch, Sprung↔kalt 0, fest 0.
Bilder 20–29 vorher (20–23 als Seiten-Ausschnitt), 30–39 nachher, Bogen `strom-vorher-nachher.jpg`.
- Nacht 100 m und Rücken Nacht 60 m: das glühende Spaltnetz über dunkler Kruste steht (vorher grau bzw. strukturloses Band).

OFFEN (beim Namen):
- 23. Die große ORANGE Fläche bei Tag (Bilder 20–23, 30–33) ist NICHT der Strom: Probe Strom grün gefärbt → der Strom ist nur
  die Linie am Horizont, die Fläche bleibt orange und wird nachts schwarz (beleuchteter Grund des Studios, Feld/Teller). Das ist die
  „flache Platte“ des Koordinators — Studio/Auge (`teil('strom', …, 300)` stellt den Strom an den Horizont), nicht meine Seite.
- 24. Kruste nachts grau-rosa (30 m, 300 m): Licht der Glut-Lichter (vkLicht Zeilen 4–6) bzw. Blende — nicht geschnitten.
- 25. Nicht gebaut: Pahoehoe↔Aa aus Viskosität × Scherrate, Front-Geometrie (Höhe/Böschung/Blöcke), Dämme als Geometrie,
  Silhouette aus Relief (nur Normale), Bodenbeleuchtung/Fahne nachts, abgekühlte Ströme früherer Phasen.
- 26. Ruhe-Kruste: Nah 8/30 m bei Tag zeigt Schollen mit Licht und Schatten; das Fließen (Netz reist mit u·t) ist im Standbild nicht beweisbar.

## Lauf 5 · Fortsetzung bis 13:05 (Zwischenstand 12:45, Seite sha e49d4149aaa4+50ac02e9d3cf)

### 1 · Die Klasse „t oder u·t als f32 in Rauschen/sin/Versatz" (Kern-Zeilen, der Kern bleibt byte-gleich, die Ersetzung steht im WELT-Block)
| Kern-Zeile | Stelle | Schnitt (WELT, U-Zeile in double von bewege) |
|---|---|---|
| 772 | bodenF Kraterglut `t` im Rauschen | PHASE_WERK: zwei Phasen, Zeile 25 (Periode 64 s) |
| 789 | stromF `q = (st.x - u*1.5*min(t,D) …)/3` | Zeile 24: je Faser u_s(x) = 1,5 u (1-x²), Mitte schnell, Rand steht; Periode 4096 m / u_s,max (bei 0,26 m/s ≈ 2,9 h) |
| 832 | grasV `- t * 2.2 +` | Zeile 25.w = 2,2 t mod 2π |
| 903 | Fontaene `em` mit t | Zeile 25, zwei Phasen |
| 943–944 | vkDichte Fahne `tq = p - w·t` | PHASE_MEDIUM: Zeile 26 (Periode 256 s) |
| 952 | Explosion `a = t - e.x` | Zeilen 27–28: Alter t - te in double |
| 1009 / MEDIUM_ASCHE ~1879 | Saeule `t*40` | Zeile 26, zwei Phasen |
Pyro (pk.base) war schon relativ. Lehre „Phase der Uhr im f32 <= 1 mm": ist 0,488 mm (Uhren 0 … 3,2e9 s).
Offen benannt: st.x selbst ist ein f32-Attribut; bei Strömen > 8 km (Hawaii bis 60 km) ist sein ulp 3,9 mm — statisch, kein Treppenlauf in der Zeit.

### 2 · Nacht-Kruste heller als der Boden — der Summand
Gefunden durch Nullsetzen: der Himmels-Boden in vkLicht `vec3f(0.004, 0.004, 0.005) * occ` (π·0,004 = 10,5 lx, ueber Vollmond 0,25 lx).
Geschnitten auf 0,002 lx mondlos (Roach & Gordon 1973) in LICHT_TIEF. Dazu das Licht des Stroms (Kern Lichter[1], als waere die ganze
Flaeche zu 0,35 offen): skaliert auf den offenen Anteil desselben Gesetzes wie stromF (0,7 · Mittel cw / 0,35).
Die grossen orange Dreiecke auf der Kruste (Bild 30 m Nacht vorher) waren die Hoehen-Normale der Schollen (dpdx der Hoehe auf grobem
Netz) — die Bump-Normale ist gestrichen (relief/reliefFront fallen), n = nIn.

### 3 · Spaltfarbe
Spalt = Kasten-Filter des Pixels quer zum Spalt (fwidth des Voronoi-Abstands, Quilez): Mitte Tk (Planck, gelb), Rand Tkr (dunkelrot);
ist der Spalt schmaler als der Pixel, das Mittel der STRAHLDICHTE ueber das Profil (0,7). Die zwei Phasen ueberblenden Strahldichten,
nie Abstaende (ein gemischter Abstand zerbrach das Netz in Striche — gesehen 12:38). Im Bild nah (8 m Nacht) heller Kern, dunkler Rand;
ab 30 m Nacht saettigt die Tonkurve die Spalte zu einem hellen Orange — die Belichtung der Nacht steht auf der Glut, OFFEN.

### 4 · FORM — nicht begonnen (OFFEN, beim Namen)
Front als Geometrie (Hoehe, Boeschung, Bloecke) · Levees als Geometrie · Zehen/Platten nah als Hoehe: alle drei offen. Der Versuch
„Platten als Hoehe" per Bump-Normale facettierte das grobe Strom-Netz (4 233 Ecken fuer 2,3 km) und fiel.

### Gemessen
welt-pruef-liste 12:44 GRUEN · Bindung 16/16 · Kern 32/32 · Budget Naehe 0,14–0,17 s. GPU im Studio je Bild: 0–8,65 ms, Ausreisser
12,56 ms (300 m Nacht) und 18,13 ms (100 m Tag) einmal — das Budget 8 ms ist NICHT an jeder Pose belegt, OFFEN.
Fluss: U-Zeile 24 aendert sich in 2 s um 2 s (2994,25 → 2996,25); im 100-m-Paar verschieben sich die Schollen der Mitte, der Rand
steht (u_s = 0 bei |x| >= 1). Die 30-m-Pose blickt auf |x| > 0,5 (gemessen per Farbprobe) — dort sieht man kaum Fluss.

### Das Blatt strom-vorher-nachher.jpg
Neu, 12 Bilder je 788 × 434 (eine Kachel, nur das Bild). Die 960 px fehlen: das Zusammensetzen zweier Kacheln trug eine sichtbare
Naht (Versatz nicht kalibriert) und fiel. Vorher-Bilder in gleicher Groesse fehlen (nur 20–29 klein). 8/30 m am sha 9d34e6df6ccf
(vor dem fwidth-Schnitt), Rest 50ac02e9d3cf. Front Nacht und Ruecken je nur eine Kachel.
Geologen-Frage, ehrlich: Ruecken 30 m Daemmerung und Hotspot 30 m Nacht lesen als Schollenkruste mit gluehenden Spalten; Tag und
300 m/Front NEIN — die Kruste ist ein flaches dunkles Band ohne Form, die Front hat keine Stirn.

## Lauf 6 · Strom an die Welt (bis 13:35)
- Eigenbau zurückgenommen (gesichert in strom-eigenbau.patch): UHR_PHASE, PHASE_WERK und PHASE_MEDIUM, STROM_GLUT, vkRiss/vkSpaltL, fm-Licht, Kruste-Tk und die drei Lehren. Der Nacht-Boden von LICHT_TIEF (0,002 lx) bleibt.
- ZEICHNET ohne 'strom'. WELT_ZEICHNET = [{ teil: 'strom', buch: 'gelaende-core.js lavaStrom', eingabe: 'guesse' }]. WELT.guesse(p, t) gibt je Guss { x, z (Bett[0]), Q (Qf), tau (Dsek), hang (tan 0,75·theta), h = t }.
- Vergleich Entwurf/Welt bei gleichem Q, tau, Hang (scratchpad guss-vergleich.cjs, guss-art.cjs):
  - Bogen (642 Sätze): W ×7,2 (Median), d ×4,1, u ×0,03. Die Welt rechnet mit μ 700 und τy aus Basalt, der Entwurf mit η aus SiO2 (bis 3e5).
  - Hotspot: L 1851/799 m (×2,3), bei einem Rücken 3451/1325 m (×2,6). Die Welt-Rinne ist breiter (Hulme), und L ∝ d/W.

## Lauf 7 (16.12., bis 13:45) — Schirm als Dichtestrom, Kiste, Säule
- Versuch matte Fläche: R∞·E/π 227/217/187 gegen Medium 244 (84 % Clip) — kein Faktor in Einheit/Licht; Täter Weg zur Sonne 242 m (geheilt: 2 186 m) und ungeschatteter Zenit (geheilt: Zwei-Strom-Durchlass mit Asche-κ).
- Schirm = schirmGesetz/vkSchirm: r_s = λNV/(2πU²), V aus der eigenen Säule (MTT, F aus H nach Sparks 1986). Lehre Kern 31/31: 5 km r_s 0,60/0,02 km · 12 km 8,1/0,32 km · 35 km 199/8,0 km (3/15 m/s).
- Kiste aus Säule + Schirm in bewege (Zeilen 20/21), Gasfahne trägt während der Säule nur 1 − Anteil.
- OFFEN: λ 0,5 und N 0,011 gesetzt, nicht an einer Quelle gelesen (Costa et al. 2013 / Millward 2023 als PDF nicht lesbar).
- OFFEN: b0 = Kraterradius des Kerns (Zeile 14.w), die Düse nicht gelesen.
- OFFEN: im Studio beginnt die Säule mit flacher Basis ~300 m über dem Gipfel der Welt — der Schlot des Kerns (d.H − 0,75 tiefK) liegt über dem Kegel der Welt (Einbau, nicht meine Seite).
- OFFEN: Schattenseite der Säule rund schattieren (Mehrfachstreuung im Schatten nach Diffusion statt exp(−τ)) — nicht gebaut, weil der node-Spiegel (MS_TAU) mitgezogen werden muss.
- OFFEN: Dämmerung 11,7 ms GPU (Grenze 8), Tag von der Seite 7,8 ms, vom Boden 6,8 ms.
- OFFEN: Bild 61 (25-km-Säule) nicht gemacht: das Skelett-Studio hat keinen Regler für die Rate.
- Lauf 7b (13:48): Biegung = Funktion: Versatz(z) = U/c · 3/4 · z^(4/3), c = w·Hn^(1/3) aus schirmGesetz (5 km Säule: c = 145,0 aus w 9,3 m/s · 3 750^(1/3), Versatz in Hn 3 750 m bei 6,4 m/s = 1 928 m; die frühere Zeile „c ≈ 67 / 4,2 km" war ein Rechenfehler im Bericht, der Code rechnete stets 145) — in vkDichte, vkSchirm, Schrittgrenze und Kiste.
- Kopf: über Hn Kuppel bis Ht = Hn + (Hs − Hn)·clamp(b(Hn)/Versatz(Hn)); die gebogene schwache Säule trägt keinen Kopf.
- Ballen: der Weg zur Sonne las oct 0 (Hülle ohne Rauschen) — die ersten 4 Stücke lesen jetzt 2 Oktaven. OFFEN: dunkle Punkte (Pfeffer) im Schatten der Säule.
- Fuß: Säule ab 400 m unter dem Schlot des Kerns, die Tiefe der Welt deckt sie; Ursache (Schlot des Kerns über dem Krater der Welt) bleibt im Einbau.
- OFFEN: GPU 2,9–15,2 ms (Tag Seite einmal 6,8, einmal 15,2 — Streuung nicht verstanden; Dämmerung 10,6).
- OFFEN: Weiß-Zahl am Bild nicht gemessen; node-Spiegel nennt 1,04 × matte Fläche (MS_TAU 1, μ0 0,5).
- OFFEN: Bild 61 (25-km-Säule), Blatt 60 neben bild.jpg.

- Lauf 8 (16.12., 14:18–14:45), nach der Licht-Einheit des Grundstoffs (c152ad3550):
  - Zurückgenommen gegen das falsche Weiß: `heiss += dS / 20` (die „cremefarbene Lampe") -> `heiss += dS` wie im Kern. Behalten mit Grund: MS_TAU 1 (Lehre „Wolke in Sonne nie heller als die matte Fläche" 1,04, ohne 1,28 > 1,2), ASCHE_KOPF/SAEULE_LAST 20 (tau aus Lidar 0,6 m²/g, nicht Helligkeit), SONNE_WEG 2 186 m und tDif (Schatten des Schirms, Geometrie).
  - Neu sichtbar nach der Einheit: die Schattenseite stand marineblau (nur Himmel). Boden-Licht alb/π·(Sonne·sinh + Himmel), alb 0,15 GESETZT (keine Quelle gelesen; die Welt reicht keine Boden-Albedo).
  - Das Korn: (1) das Zittern las jeden k-ten Pixel des vollen Bilds (vkIGN auf Pixel-Stride 4 ist kein Gradienten-Rauschen) -> Texel des Ziels (E 10.w = Teiler); (2) der grobe Schritt (48 über die Kiste) traf das Rauschen je Texel an anderer Phase -> im Medium (tau je grobem Schritt > 0,1) höchstens 2 Texel-Fußabdrücke, zurück um den zuletzt gegangenen Schritt; (3) Teiler-Maß 60 m -> 0,6 b0 + 30 m (das Rauschen der Säule). Probe: konstantes Zittern zeigte Höhenlinien statt Punkte (64c), Schritt 3 Texel ließ Punkte (64d).
  - Bildzeit der Form (Studio, 1920×1080, mit−ohne je 8 Bilder, drei Runden, die Welt :4496 lief auf derselben GPU): 6 km Tag 0,97/1,34/2,84 · 6 km Dämmerung 3,51/5,15/8,20 · 11 km Tag 2,82/5,24/12,94 · 11 km Dämmerung 0,65/3,89/8,55 · 25 km Tag 9,91/13,01/13,04 · 25 km Dämmerung 1,71/6,05/11,37 ms. Die Streuung je Pose (0,65–24 ms) erlaubt kein Urteil ≤ 8 ms; 25 km Tag lag in allen drei Runden darüber.
  - Spiegel als Daten: WELT.SPIEGEL mit Breite, Dicke, Länge des Stroms gegen gelaende-core lavaStrom; das Studio misst über 64 Sätze ×1,84 (0,26–4,99) · ×0,87 (0,45–2,16) · ×0,81 (0,09–3,42).
  - Offen: senkrechte Streifen in der Säule bei 11 km (Bild 63b/64), Ursache nicht gefunden; der Fuß glüht in der Dämmerung lachsfarben (62); 5 km ist im Studio nicht erreichbar (Nähe 0 = 6,2 km), die Bilder sind aus 6,2 · 11,1 · 25,1 km.

## Lauf 9 (16.12., 14:53–15:2x) — der Satz der Welt v21

**0. Den Satz im Studio einstellen: geht nicht.** worlds/huelle/skelett.js pAus (Z. 110–123) baut p aus den Ruhewerten weltW0 und den Reglern,
ereignisUhr (Z. 128 ff.) stellt nur die Uhr auf den Höhepunkt; ein w der Welt (x, z, weltTag, windMs, windri) hat keinen Eingang. Die Bühne
zeichnet 1920×1080 bei voller Auflösung (BUEHNE_PX, Z. 267), die Welt bei pix 703,7 und skala 0,75. Den Satz rechnete ich darum in node mit
dem Lader von welt-pruef nach (bindung → derive → build).

**1. Die flache, kurze Säule — bewiesen, drei Täter, alle im Welt-Block:**
- Der Kopf: bei v21 ist b(Hn) = 111,4 + 0,12 · 1 770 = 324 m, der Versatz in Hn U · versatz(Hn) = 3,09 · 301 = 930 m. Die Seite setzt
  Ht = Hn + (Hs − Hn) · 0,35 = 1 975 m über dem Schlot: Die gebogene Säule endet in Hn mit einer Kuppel, nicht in Hs = 2 360 m. Das ist Gesetz.
- Die Fahne war dünn: sv = Hn · max(0,12 · sqrt(R0/W); 0,04) = 212 → 71 m. Das ist ein Drittel bis ein Siebtel der Säule darunter.
  Aus 5 km und flach gesehen stand sie als Strich: „oben flach abgeschnitten, keine Fahne“.
  Neu ist sv ≥ b(Hn) · min(b(Hn)/R0; 1): Die schwache Fahne behält den Querschnitt der Säule, der Dichtestrom (R0 ≫ b) bleibt flach.
- Die Hülle des Netzes: volF zeichnet nur, wo das Netz `saeule` liegt, also S.saeule des Kerns (Z. 541–546). In der Welt reicht sie
  leewärts bis x −3 199; die Fahne reicht xmax = 1,5 Hn · ln(1/0,08) = 6 705 m. Am Netz endete sie mit gerader Schnittkante
  (auch die 25-km-Kante der Bilder 65/66).
  Neu rechnet EINE Funktion `kisteSaeule` die Kiste des Strahls (bewege, U 20/21) und die Hülle des Netzes (KERN_WELT.build).
  Hülle v21 neu: x −11 139…3 078, z −8 074…3 199, y 1 482…5 980.
- Nicht der Täter: die Schrittzahl und der Schritt von 2 Texeln. Die alte Kiste reichte bis y 4 762, also über die Spitze 4 362.
  Die Achse der Säule verlässt sie nirgends (node, Rand 1,6 b).

**4. Die Strähnen — Täter bewiesen.** Das Rauschen lief in p/skal mit skal = 0,6 b + 30. Weil b = b0 + 0,12 z, wächst die Höhe im
Rauschen nur wie z/(a + 0,072 z) und läuft gegen 13,9 Einheiten: Oben war jede Flocke 2,5-fach senkrecht gestreckt.
Neu läuft die Höhe im Integral ln(1 + 0,072 z/a)/0,072. Die Strähnen sind weg, und die Säule steht dicht statt durchsichtig
(Bild 74 vorher, 77 nachher, Abend 13 km).
Der Knick ist jetzt eine stetige Biegung, und die Fahne dünnt in Ballen aus (Bild 71, 75, 76).

**3. Der Abend.** Die durchsichtige blaue Schattenseite war dieselbe Streckung (die gestreckten Flocken ließen den Himmel durch). Bild 76 zeigt
die Säule dicht. Versucht und zurückgenommen: Das Gegenlicht hor mit eigenem Lichtweg tauH (drei Proben) gedämpft. Es änderte das Bild kaum
(72 ↔ 73) und kostete am 13-km-Tag 26 → 44 ms (Median, laut).
OFFEN: Die ausgebrannte Sonnenseite sehe ich im Studio nicht (Bild 76 trägt keine). Sie ist im Welt-Bild v21-5km-abend, und ohne den Satz
der Welt im Studio bleibt das ungeprüft. Die Glut am Fuß steht im Studio-Abend orange (Bild 76), rosa habe ich nicht gesehen. Aus 6 km ist
sie nicht geprüft.

**2. Halbe Auflösung — OFFEN.** Die Bühne des Studios hat keinen Eingang für pix oder Bildgröße (BUEHNE_PX, skelett.js Z. 267). Die Seite
liest Breite und Höhe aus E-Zeile 12 und das Raster des Zitterns aus floor(suv · E12.yz / Teiler). Nennt die Welt die volle Leinwand und
zeichnet die halbe, liegt das Raster doppelt so fein wie die Pixel. Das heilt die Zeile der Welt.

**5. Kosten — OFFEN.** form.gpu.form je drei Bilder, während die Welt :4496 auf derselben GPU läuft:
- 28 km Tag: 16,95 / 3,44 / 27,80 ms
- 13 km Tag: 26 / 12 / 33 ms
- 13 km Abend: 3,99 / 11,72 / 11,99 ms

Die Streuung (3–28 ms) trägt keinen Richter. Unter 8 ms ist nicht belegt; die dichte, runde Säule marschiert mehr Feinschritte als die gestreckte.

**6. Lstrom.** Qf = rate · (1 − sstep(0,5; 0,95; X)) · (1 − phreato) = 0,131 · 0,076 = 0,0099 m³/s, unter der Schwelle 0,02 des Kerns.
Bei X = 0,87 (Andesit, explosiv) geht 92 % der Förderung in die Säule. Die Zahl ist richtig, in diesem Augenblick fließt keine Lava.
Ein Strom liegt bei rate > 0,26 m³/s, an diesem Schlot zum Beispiel:
- Welt-Tag 2 715 (Fenster 2 714,5–2 749,5, rate 1,04, Lstrom 93 m)
- Welt-Tag 4 960 (Fenster 4 957,0–4 974,3, rate 2,10, Lstrom 189 m)

Gescannt in node über weltTag mit dem Satz v21; Qf nimmt p.rate, nicht weltSaeuleRate.

Bilder Lauf 9 (_ergaenzer/bilder/):
- 69: Fahne am alten Netz geschnitten (Zwischenstand)
- 70: Fahne rund vor dem Netz
- 71: 13 km Tag, Biegung und Fahne
- 72/73: Abend vor und nach dem Gegenlicht
- 74: Lupe der Strähnen
- 75: 28 km Tag, Fahne dünnt aus
- 76: Abend dicht
- 77: Lupe ohne Strähnen
- 78: 13 km Tag mit rundem Rauschen
- 79: 28 km Tag, Stand der Seite

## Lauf 10 (16.12., 15:38–15:44) — der Strom als Folge von Armen, der Stoß in der Säule

**1. Strom.** guesse gibt jetzt eine FOLGE von Armen statt eines Gusses über d.Dsek.
- Jeder Arm fasst V = L·b·d und hat die Dauer V/Q. Bei Welt-Tag 4964,5 sind das 3 663 m³ in 6,41 h.
- Arm k beginnt bei k·V/Q. Die Summe der Volumen ist Q·min(t, Dsek); der letzte Arm endet mit dem Ausbruch (tau = Dsek − k·V/Q).
- Bahnen: Es gibt n = ⌊50° · r0 / b⌋ Bahnen im Lee-Sektor des Kern-Betts (Z. 312, windri + 180 ± 25°). Sie liegen eine Breite b am Kraterrand auseinander; bei v21 ist n = 10.
- Wahl der Bahn: aus der Saat (hh(k, 811)). Arm 0 ist das Bett des Kerns.
- Begrenzt auf ≤ n Einträge, mit Grund: Ein jüngerer Arm derselben Bahn deckt den älteren ganz (gleicher Ort, gleicher steilster Abstieg, gleiche Länge), und die Welt zeichnet je Zelle den jüngsten (feld-leben _lavaJuengste).
- Node, Satz v21, lavaStrom des Buchs:

| Welt-Tag | Arme bisher | Einträge | Rechenzeit | Zustand |
|---|---|---|---|---|
| 4964,5 | 28 | 9 | 0,9 ms | dh 0,00 bei jedem Arm, genau einer gespeist (Arm 27, L 175 m), Gestalt hält bei allen |
| 4974,0 | 64 | 10 | — | Arm 63 ist 3,0 h alt |
| 4990 | 65 | 10 | 0,02 ms | alle erkaltet, der letzte mit tau 4,28 h |

- Vorher: ein Guss, dh 60 m, Haut gespeist erkaltet.
- Was die Welt je Eintrag liest: x, z, Q, tau, hang, h, b, d, L (studio-bruecke _ereignisGuesseSetzen 6159–6195, Schleife über alle Einträge). Der Schlüssel trägt kein h, ein neuer Arm ändert ihn also. Die Welt braucht nichts Neues.
- OFFEN:
  - ob benachbarte Bahnen (8,8 m) im steilsten Abstieg der Welt in dieselbe Rinne laufen; das sieht nur die Welt.
  - Bilder des Stroms aus 8, 30 und 100 m gibt es nicht. Das Skelett-Studio zeichnet nur ZEICHNET (Auge-an-Teil: striche, saeule), den Strom zeichnet das Buch der Welt (WELT_ZEICHNET).
  - Die Quellen Walker 1971, Kilburn & Lopes 1991 und Calvari & Pinkerton 1998 sind beim Namen genannt; Zahlen aus ihnen sind in diesem Lauf nicht gelesen.

**2. Der lose Ballen ist eine Explosions-Wolke mit eigenem Aufstieg. Bewiesen in node, Satz v21:**
- Der Kern lässt bei stehender Säule (1 − 0,874) der Explosionen zu: 13 Köpfe in der letzten Stunde.
- Ihre Deckel liegen bei 784–1 397 m. Die Fahne liegt in Hn = 1 770 m.
- Sie driften mit Wind × Alter, nach 4–15 min 0,8–2,7 km. Das ergibt eine Reihe von Ballen UNTER der Fahne; die jüngsten 1–3 sind sichtbar (v28: einer, v27: drei).
- Neu: Steht die Säule (U 17.x > 0), folgen Kopf und Stiel der Achse der Säule (vkVersatz). Der Deckel steigt auf max(Deckel, Hn), dort geht der Kopf in die Fahne und zerfließt (Richardson).
- GESETZT, nicht an einer Quelle gelesen (in der Seite so benannt).
- Studio: fehler 0, Bild 80 zeigt keinen Ballen unter der Fahne. Vorher (Bild 79) zeigte das Studio auch keinen, der Beweis ist also nur die node-Rechnung. Der Blick in der Welt steht offen.

## Lauf 11 (16.12., 17:31–17:45) — das Punktraster, der Alarm KOPF

**1. Punktraster.**
- Bewiesen:
  - q.z läuft. samen-core.js 1806 setzt `bild: werk.bild++` je Bild, für Welt und Studio derselbe Rufer.
  - Die Seite zeichnet die Säule in 1/k (k = 2 oder 4) und rechnet sie nur bilinear über 2×2 Texel hoch. Eine eigene Geschichte gibt es nicht.
  - Das Skelett-Studio zeigt das Raster am selben Werk im einzelnen Bild (Bild 81, 13 km Tag).
- Nicht im Bild gemessen, sondern hergeleitet:
  - Die Geschichte der Welt (TRAA, bild-kosten.js 2575 ff.) kann es nicht mitteln. Ihr Rauschen ist k Pixel groß, ihre Kappung liest 3×3 Pixel innerhalb eines Texels und klemmt die Geschichte auf das Jetzt.
- Geheilt an der Seite:
  - `hoch` rechnet die 3×3-Box der Texel, bilinear verschoben (je Achse 1 − f, 1, 1, f; 16 statt 4 Lesungen je Pixel), mit derselben Tiefen-Nähe.
  - IGN deckt jede 3×3-Nachbarschaft gleich (Jimenez 2014, aus dem Gedächtnis zitiert, in diesem Lauf nicht gelesen).
  - Bild 82: das Raster ist weg.
  - Kein Schritt mehr je Strahl, volF unverändert.
- Preis, form.gpu.form im Studio, 13 km Tag, während die Welt :4496 dieselbe GPU belegt:
  - vorher 21,64 / 12,49 / 12,56 / 18,86 / 12,15 / 12,15 ms
  - nachher 25,34 / 26,66 / 11,91 / 5,24 / 13,27 / 28,89 ms
  - Die Streuung trägt kein Urteil. Mehr Kosten kommen strukturell nur aus 24 Lesungen mehr je Pixel im Hochrechnen.
  - OFFEN: ein ruhiger Vergleich an freier GPU.

**2. KOPF bei Alter 0 s.**
- Der Kern prüft den Versatz (bend ≥ 0,9, also z ≥ 806 m) an der Höhe von JETZT. Jeder Kopf mit m ≥ 1 reißt bei seiner Geburt, obwohl der Satz den Deckel nennt.
- Kern Z. 380–383, byte-gleich gelassen.
- KERN_WELT.bewege fragt bei einem solchen Riss dasselbe Gesetz (KERN.kopfHaelt ohne Kiste) am Deckel zmax aus U 4+i. Die Kiste prüft weiter die Höhe von jetzt.
- Node:
  - junger Kopf (Deckel 1 300 m): schweigt
  - Deckel 500 m: reißt weiter
  - Satz v21, 2 h: Kern 1 von 360, Seite 0 von 360

**Rosa Decke bei x 777:** NICHT bewiesen.
- Das Wolkenmeer der Seite ist in der Welt aus (UMWELT setzt E 11.w = 0).
- volF fügt in leerer Kiste nichts hinzu (L 0, Alpha 0).
- Ist die Decke Medium der Seite, dann nur die dünne Gasfahne (U 15) an der Hülle des Netzes. Prüfbar in der Welt mit U 15.x = 0.
