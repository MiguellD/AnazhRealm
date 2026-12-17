# Felswand B — Funde des Ergänzers (16.12. 22:04–23:04, Baum AnazhRealm-universum @ e741e6f90f)

## Das Paar, erster Blick (unberührter Kern)
- Links (die Seite in ihrer EINSTELLUNG, als `bild.jpg` abgelegt, vorher `_ergaenzer/bild-vorher.jpg`): Granit-Bigwall, glatte Haut mit Streifen.
- Rechts: NUR ebener Boden. Zwei Brüche im Vertrag des Kerns: `zeichne` las `T.TSL`, die Welt reicht `T.tsl` → der Einbau riss still,
  das Studio zeigte nur „Feld als Gelände“; `feld` gab ein Objekt, die Welt liest `K.feld(p,x,z,aus)[0]` → Kanal 0 war `fels` (0/1), keine Höhe.
- Beide an ihrer Stelle geheilt (je eine Zeile): rechts steht seitdem das Werk, 6 von 6 Teilen.

## Am Kern an seiner Stelle geheilt (10 Zeilen, Zeilenzahl gleich)
- `zeichne`: `TSL = T.TSL || T.tsl` (Vertrag des Einbaus).
- `feld(p, x, z, aus)`: füllt `aus` = Höhe m · Fels nackt · 0 · Bewuchs · Schutt (ohne `aus` wie bisher das Objekt der Seite).
- `build`: nimmt das Auge der Welt `{ pos, dir, fov, px }` (4. Argument, Werk-Meter); vorher NaN-Kacheln bei Zahl-Nähe.
- GESETZ (Abschnitt 4 des Auftrags): `massiv` — jede Kluftzelle ist eine Kluftfläche mit eigener Richtung (zwei steile Scharen ±15–35°
  zur Wand, Kopf bis 14° vorkragend); vorher lagen alle Zellen fast parallel zur Wand (Neigung ≤ 4,4°), die Kluft war eine Rampe über
  4,5 Maschen → glatte Haut. Kante jetzt 2,25 Maschen. Bild: `bild.jpg` (nachher) gegen `_ergaenzer/bild-vorher.jpg`, Streiflicht
  `_ergaenzer/streiflicht-nachher.jpg`. Mittlerer Rücksprung hinter die Front Granit 6,2 → 7,1 m (q50).
- Lehren an ihrer Stelle: Wüstenlack nur bei feucht ≤ 0,5 (Gesetz, Liu & Broecker 2000) · Lehmann-Kern gemessen gegen die Ursprungswand
  G(y) (Lehre) · Rückwitterung: polar-kalt ohne Frostfenster wie trocken (Sugden et al. 1995), Frost-Granit ab 0,02 mm/a (Moore et al. 2009) ·
  Selby-Neigung nur, wo die Festigkeit die Wand begrenzt.

## Nerv (500 Sätze der Welt, `_ergaenzer/nerv.cjs`)
- Bindung: die Wand des Orts steht steiler als 70° (WAND_ORT.grad); wandHoehe wird auf die Grenzhöhe gekappt, die das Gestein bei 70° trägt (Culmann), neue Bindungs-Lehre „Wand steiler als 70°“. Das fing 50 der 55 Selby-Fehler (schwaches Gestein, Wände über 1 km).
- Sprung ↔ kalt: Bau nach 30 Bauten anderer Zeiten gegen den kalten Bau am selben Satz: 525/525 Kacheln, 0 von 1 923 075 Ecken ungleich.
- vorher 722 falsch von 10 980 → nachher 6 falsch von 11 470.
- Offen 5× „Wandneigung nach Gebirgsfestigkeit“ (Culmann 78–82° gegen Selbys Band bis 72–82° in schwachem Gestein, je < 6° darüber) und
  1× „Rückwitterung“ (Turbidit, 0,0043 gegen ≥ 0,005 mm/a). Beides Gesetz gegen Gesetz; nicht geheilt.

## DIE LISTE (was die Welt tragen muss, damit der Ersatz fällt)

| Größe | Einheit | Buch + Funktion | Quelle | Zwilling (Datei:Zeile) |
|---|---|---|---|---|
| Ort, Richtung (lokal +z das Gefälle hinauf), Höhe und Länge der Steilstufe | m, ° | gelaende-core.js:17163 `wandOrtLinie` → Rufer A215 reicht sie an `WELT.bindung` (`wandHoehe`, `exposition` = Richtung + 180°) und als Ursprung des Werks | Selby 1993 | — |
| Gestein der Stufe | Zeile 1..7 | gelaende-core.js:8144 `felsGeologie(L).gestein` → `gestein` | Hoek & Brown 1997 | gelaende-core.js:18510 `FELSWAND` (Kopie des ALTEN Entwurfs, Tafel GESTEIN) |
| Klima am Ort | °C, mm/a | gelaende-core.js `FORM_BUECHER.wandKoerper.welt` (tSommer, tWinter, regenMm, breite, zeitKa) — dieselben Namen | WorldClim 2 | — |
| Höhe des Fußes über dem Meer | m | gelaende-core.js `wildnisY` am Fuß → `hoeheNN` (Druck 101,3·e^(−h/8 434)) | US Std. Atm. 1976 | — |
| Zeit seit Freilegung der Stufe | ka | FEHLT (fund `freiKa`): Rückzug des Eises / Einschneidung je Stufe | Wahrhaftig et al. 2019 | — |
| Abfuhr des Schutts am Fuß | 1/ka | FEHLT (fund `abfuhr`): stamm/wasser-hydro.js trägt den Lauf, nicht seine Räumung am Wandfuß | Hinchliffe & Ballantyne 1999 | — |
| Aerosol τ | 1 | FEHLT (aus regenMm abgeleitet, Holben et al. 2001) — der Himmel der Welt trägt ihn | AERONET | — |
| Tag im Jahr, Stunde | d, h | Welt-Uhr (weltTag) → `tagImJahr`, `stunde` | — | — |
| **Der Boden weicht unter dem Werk** | — | Rufer A215 / Skelett-Studio: das „Feld als Gelände“ (93 m Masche) steht VOR dem Werk und verdeckt es (Paar rechts: grüne Säulen über dem Fels). Gemessen am exakten `feld`: Werk-Wandpunkte hinter der mittleren Front q99 Granit 236 m, Kalk 141 m, Mars 277 m (Rinnen, Scharten, Seitentäler). Derselbe Schnitt wie bei der Linie (7) „der Boden der Welt weicht dort zurück“ und beim Moos — EIN Bauteil für jede gelaendeform mit Werk | ergaenzer.md Vertrag der Linie (7) | — |
| Tafel des Buchs `wandKoerper` | — | `FORM_BUECHER.wandKoerper.quer` liest `gelaende.sH`, `neigung`, `schuttWinkel` aus derive — die Ableitung dieser Seite heißt `beta`, `alpha` (rad); darum nennt VORKOMMEN `wandOrtLinie`, nicht `wandKoerper` (sonst Doppel-Bruch mit der alten Seite felswand) | — | gelaende-core.js:8994 |
| Grenzhöhe der Wand | m | Rufer A215: wandOrtLinie liefert Stufen bis über 1 km auch in Tonschiefer/Turbidit; die Bindung kappt auf Hc(70°) — der Rest der Stufe ist Hang, den die Welt als Boden tragen muss | Culmann 1866 | — |
| Dreiecke im Einbau | — | samen-core `entwurfWerkBauen` zählt die Kapazität der Kachel-Puffer (cap ≥ 700) und den Tiefen-Vorlauf: Paar 3,26 Mio „Dreiecke“ bei 1,34 Mio gebauten (welt-pruef) | — | — |

## Vertrag des Rufers A215 (16.12. 23:11–23:25, Sicherung davor: `vor-vertrag.html`)
- VORKOMMEN.buch nennt `FORM_BUECHER.wandKoerper`; derive trägt `neigung`, `schuttWinkel` (°), `hoehe`, `yFuss` (m) — dieselbe Zahl wie beta, alpha, H.
- `gelaende(p, d)` → `{ sH (Kluftabstand), kueste(x) }`; KERN trägt `gelaende`. Tafel je Gestein 1..7: kluft 1,62/6,5/17,33/0,97/5,41/9,75/1,19 m · kliff 70/88/88/77,9/88/70/70,2° · halde 35° · Ratsche hält.
- Raum der Welt: Wer `build` mit einer Zahl als Nähe ruft (Werker der Welt, Einbau des Studios), bekommt das Werk um π gedreht (+z hangauf, +x = −x des Kerns).
  `feld(p, x, z, aus)` fragt im selben Raum. EINSTELLUNG.auge, ziel und sonne stehen im Raum der Welt. Ohne Auge (Rufer: `auge null`) steht das Auge in der Nähe vor dem Fuß.
- `build` gibt `{ …, welt, p, d: { hoehe, yFuss, neigung, schuttWinkel, H } }` — structuredClone 20 von 20. Der Werker der Welt (Text `entwurfWerkerQuelle`, platz3) antwortet bei 19/73/132 m ohne Riss.
- Nachgestellt: `node _ergaenzer/rufer.cjs` (Buch, Tafel, 20 Sätze 10–132 m, Kopf gegen Boden `wandWerkHaelt` 20 von 20 hält) · `node _ergaenzer/zeichne-probe.mjs` (Object3D, Kopf hangauf von kueste(0)).
- Offen: Teile mit `decke` — die Haut trägt Wand, Plateau und Vorland in EINEM Mesh, der Rufer kann den eigenen Boden der Seite nicht wegwerfen.
  Stoffnamen: Die STOFF-Tafel (vehicle-core materials) kennt nur Fahrzeug-Stoffe (hard, clay, paint …), kein Gestein, keinen Staub.
  spawn_studio-Tag: entwurf-saug setzt für diese Pflicht nie „passt“ (der Tag ist der Ordner-Name, eine Sache der Welt).
