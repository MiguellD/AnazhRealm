# Asset-Vertrag v6 (`cv: 6`) — Häuser (Fachwerk-Kulturen)

> **NORMATIV.** Die Naht zwischen dem Haus-Studio-Kern (`fachwerk-core.js`,
> Namensraum `__fachwerkCore` — Vertrag v1.1 §7) und jedem Empfänger
> (Fachwerk-Shell heute, AnazhRealm-Foundry-Worker seit dem W-A5a-Andocken).
> Jeder Produzent, der diesen Vertrag spricht, MUSS die eingefrorenen Goldens
> in `golden/` byte-genau treffen (`npm run gate:fachwerk-contract`). Die
> Goldens sind EINGEFROREN (Taille-Disziplin) — NIE regenerieren; ein bewusster
> Re-Mint ist `MINT_FORCE=1` und eine eigene Entscheidung mit Begründung.
>
> Eingefroren bei W-A5a-Grün (Kern-Split worlds/fachwerk/index.html →
> fachwerk-core.js; die extrahierten Funktions-Slices sind sha256-identisch
> zur HEAD-Vorlage, die Split-Parität buildInstance == Shell-Komposition der
> Kern-Primitive ist eine AKTIVE Gate-Probe je Rezept × Stufe).

## Die Bau-Funktion

```
__fachwerkCore.buildInstance(rezeptId, seed, lod, ov?) → THREE.Group | null
```

- `rezeptId` ∈ die 32 Kultur-Archetypen des Labs (`__fachwerkCore.KULTNAMES`:
  `alemannisch · fraenkisch · niedersaechsisch · mittelalterlich · holzhuette ·
  franzoesisch · italienisch · modern · volle_moderne · hochhaus · roemisch ·
  tudor · alpenchalet · hollaendisch · hanseatisch · georgian · viktorianisch ·
  griechisch · spanisch · andalusisch · provenzalisch · pueblo · marokkanisch ·
  skandinavisch · norwegisch · russisch · schwarzwald · japanisch · gotisch ·
  barock · renaissance · chinesisch`). Jedes Rezept trägt `kind:"haus"` +
  `lab` (der Schöpfer-Wortlaut der Kultur-Wahl) + `s` (die FLACHEN numerischen
  Dials, eingefroren am LAB-STARTZUSTAND `bauRezept({bauweise: name}, null, 3)` — `SEED=3`
  ist der Boot-Samen des Labs) + `fx` (Strings/Farben der Kultur: `brace ·
  stil · dachTyp · bogenTyp · grundriss · col` sowie `place {mode:"site",
  siteTag:"haus"}` — das Platzierungs-Gesetz als Daten, Wörterbuch v1
  §2.4/N5.6: site ist Daten-only und streut heute NICHT; der settlement-Kanal
  N5.7 kommt in W-A5b als fx.place-Upgrade aus dem Dorf-Export).
- `seed` (int): **cv:6 ist SEED-GETRIEBEN** (anders als Fahrzeug cv:3 / Tor
  cv:4 / Klinge cv:5): der Haus-Bau würfelt aus dem P.seed-LCG den Fenstertakt,
  das OG-Material, den Giebel-Verband, die Gauben-Lage; fragFuer Stufe 1
  zusätzlich den FENSTER-SCHLAF. Jede Instanz ist eine ANDERE gewachsene
  Variante — die REZEPT-Dials selbst bleiben am Lab-Startzustand eingefroren,
  das seed-Argument variiert die INSTANZ. Stil-Familien ohne gewürfelte Terme
  (modern/glas: fester Takt, kein Fachwerk-Verband) dürfen seed-stabil bauen —
  die Goldens frieren je Fall die Wahrheit ein.
- `lod`: Häuser tragen DREI Stufen (`PORTAL_RENDER_CONFIG.lod.kindStages =
  { haus: [0, 1, 2] }` — die erste Mehr-Stufen-Domäne außerhalb der Bäume);
  die Wahl klemmt auf die GRÖSSTE deklarierte Stufe ≤ lod, sonst die kleinste
  (die Flatten-Chokepoint-Semantik, fail-closed):
  - `0` ≙ Lab „Ring A · Promotion": der promoteBauen-Pfad (Vollbau inkl.
    Innenleben, RING-A-WÜRDE; Türme ≥6 Geschosse sparen Möbel+Innenwände,
    >11 Geschosse stapeln via Turm-Stapel-Gesetz) → `bakeLOD(0, alles=true)`
    (LÜCKENLOS für den Rumpf; seit DORF-ERLEBNIS 17.07.2026 werden die
    TÜR-Blätter VOR dem Rumpf-Bake separiert — s. Nachtrag unten).
  - `1` ≙ Lab „Chunk Stufe 1 · nah": `fragFuer(B,1)` — die System-Hülle
    (LOD1F, kein Innenleben) + FENSTER-SCHLAF + INNENDÄMMER-Liner.
  - `2` ≙ Lab „Chunk Stufe 2 · Destillat": Warm-Pfad `fragFuer(B,1)` (misst
    den wandTon, Fragment verworfen — exakt die LOD-Sonde), dann
    `fragFuer(B,2)` — DESTNUR + KULLVOL + lod2Koerper + fensterFern (K38).
  - „Editor · voll (live)" bleibt Lab-UI; „Chunk Stufe 3 · Vogel" bleibt die
    DORF-Fernstufe (Siedlungs-Streaming) → W-A5b.
- `ov` (optional): Parameter-Override im P-Raum (die B4-PARAMS-ids, 21 Regler
  aus den Lab-HTML-Slidern), gemergt NACH `s` + `fx` — die Lab-Slider-Semantik;
  `ov.seed` überstimmt bewusst das seed-Argument.
- Schnitt-Grenzen (im Kern-Kopf dokumentiert): `terrain:0` (die Welt trägt
  Boden/Garten) · KEIN `hofFuer` (die Parzelle ist Siedlungs-Kontext, W-A5b) ·
  DAS KARTEN-GESETZ (eine Canvas-Karte des Labors trägt nur ihr Relief, der
  Stoff teilt durch ihr lineares Mittel; die Farbe trägt EINMAL der Vertex —
  durchs Portal reist keine Karte).
- Ausgang: EINE Group (je Material-ROLLE genau EIN gebakter Mesh; die
  Vertex-Farben tragen Kultur × Kontakt-AO × Material-Illusion, WELT-UV),
  `updateMatrixWorld(true)` gelaufen, `userData {kind:"haus", rezeptId, seed,
  lod:<geklemmte Stufe>}`. Die Naht sind die Float32-Attribute (G2.2).

## Der Fingerabdruck (golden/haeuser.json)

Je Fall `<rezeptId>-s<seed>-L<lod>[-ov_<keys>]`: `{ objects, vertices, sha256 }`.
sha256 über den kanonischen Byte-Strom in traverse-Reihenfolge — je Objekt mit
Geometrie: Typ · `matrixWorld` (Float64-Bytes) · Material-Signatur (Farbe/
Emissive/roughness/metalness/opacity/transparent) · alle Geometrie-Attribute
(Namen sortiert: itemSize + rohe Puffer-Bytes) · Index-Puffer. Ein einziges
abweichendes Byte kippt den Hash.

Fälle: 32 Kulturen × 2 Seeds (7, 12345) × LOD {0,1,2} = 192 + 2 ov-Fälle
(alemannisch+storeys/turm, hochhaus+W — friert auch die Override-Merge-
Semantik ein) = 194; plus die aktiven Proben (nicht golden-gespeichert):
Determinismus-Doppelbau (Stichproben-Fälle), Seed-GETRIEBEN (alemannisch/tudor
seed 7 != 12345 an L0), lod-Klemme (lod 9 == lod 2 · lod −1 == lod 0) und die
Split-Parität `buildInstance == Shell-Komposition der Kern-Primitive`
(bauRezept-frisch → stapelBau/HAUS.build/bakeLOD/fragFuer/mischeGeoms —
Kern-Vertrags-Pfad und Lab-Pfad bleiben EIN Bau) je Stichproben-Rezept × Stufe.

## Nachtrag W-A5b (10.07.2026) — der Settlement-Export (N5.7)

`golden/siedlung.json` friert den **exportSettlement**-Kanal ein (die DORF-QUELLE
lebt seit W-A5b im Kern): sha256 über das volle Export-JSON je dp-Fixture
({seed:7,nH:12} · {seed:12345,nH:6}) — Slots (Anker x/z/phi = die Lab-wrap-
Semantik, obb, kultur, seed, rolle, baujahr, ov) + die benannten Siedlungs-
Schichten (roads/platz/brunnen/mauer/fluss/laternen/… — v1 unkonsumiert
erlaubt). EINGEFROREN (gemintet NUR wenn die Datei fehlt); Wächter
`gate:settlement` (Selbst-Test: 1-mm-Slot-Versatz kippt den Fingerabdruck).

## Nachtrag DORF-ERLEBNIS (17.07.2026) — Tür-Flügel-Separation + Tür-Zeile

Vertrags-Akt (Schöpfer-Auftrag „das Haus wird betretbar", Re-Mint beider
Goldens am 17.07.2026):

- **Stufe 0 separiert die Tür-Blätter** (Haustür-Doppelflügel + Hintertür,
  `userData.side` aus `tueren()`): jedes Blatt wird VOR dem Rumpf-Bake eigen
  gebakt (haus-lokal, gebackene OFFEN-Pose — dieselbe bakeLOD-Wahrheit) und
  reist als eigenes Group-Kind mit Scharnier-`userData {side, offen}` und der
  Hinge-Position als Gruppen-Position — exakt der porta-Flügel-Pfad
  (`__extractAssetMesh` → `out.tuer {seite,hx,zf,offen}` →
  Host `_tickTorFluegel`: die Tür öffnet sich dem Reisenden). Der Rumpf bakt
  danach LÜCKENLOS wie zuvor (`alles=true`); Stufen 1/2 unverändert (Türen
  gebakt — fern dreht nichts). Die Split-Paritäts-Referenz (shellPfad im
  Gate) komponiert die Separation wörtlich mit.
- **exportSettlement trägt je Slot die additive `tuer`-Zeile**
  ({x,z,w,h,y, W,D, hinten?} aus `dims.tuer` — Position/Maß der Haustür +
  Kern-Footprint): der Host baut daraus Blocker-Wände MIT Tür-Lücke
  (Betreten; alte Leser: must-ignore).
- Goldens `haeuser.json` (L0-Fälle: ±Objekt-Zahl, Rumpf-Bytes ohne Türen)
  und `siedlung.json` (Slots + tuer-Zeile) neu gemintet — die Bau-Primitive
  selbst (HAUS/bakeLOD/fragFuer) sind byte-unberührt.

## Nachtrag FLÄCHEN-STUFE (01.10.2026) — L1 wird eine echte Stufe + das Karten-Gesetz

Vertrags-Akt (Schöpfer-Maßstab „AAA, shit in shit out — die Studios einheitlich
optimieren"; Re-Mint von `haeuser.json` am 01.10.2026). Gemessen über alle 32
Kulturen × seed 7: L1 2251k → 561k Dreiecke (vorher 74–89 % von L0, jetzt
17–33 %, höchstens 31k), L0 2710k → 2606k, L2 93k → 80k.

- **Stufe 1 = FLÄCHEN-STUFE** (`fragFuer(B,1)` setzt `flaechig`, Flags `LOD1S`):
  das Gefach ist EINE Backstein-Fläche (der Stein-Anteil des Verbands reist als
  `__fuge`), jede Ziegel-Reihe EIN Band (Kehl-/Gauben-Lücken bleiben Segmente,
  keine Lattung), die Böden Platten, der Ständer-/Rähm-Ring steht (die
  Balkenlage schläft), der Herd baut nur den Schornstein über Dach. Vertrags-
  UND Lab-Pfad laufen durch denselben Fragment-Chokepoint (Split-Parität grün).
- **FELD-ACHSEN-GESETZ** (alle Stufen): die Verformung (Schwung ohne Biegung)
  hängt nur an (Y,Z) — die Segment-Schrittweite misst die (Y,Z)-Länge. Gleicher
  maximaler Sehnenfehler (chinesisch 16,5/3,0 mm, japanisch 10,6/1,8 mm),
  chinesisch L0 132,8k → 79,7k, japanisch 126,4k → 75,5k. Positionen aller
  anderen 30 Kulturen in L0 und L2 byte-gleich.
- **KARTEN-GESETZ**: `_colFor` backt Weiß nur, wo eine Textur-Karte die Farbe
  trägt (Lab im Browser). Kartenlos (Worker → Welt, `colorNode` = Vertex-Farbe)
  trägt der Vertex den Grundton — vorher standen die Häuser der Welt in weißen
  Backsteinen (Beweis-Bild aaa9c, haus/arm). Die Materialien der kartenlosen
  Gruppe sind darum weiß (keine Doppel-Tönung in r128-Lesern).

## Nachtrag TREPPEN-GESETZ (06.10.2026, Welle L) — Spur und Kopfraum

Vertrags-Akt (Leben-Prüfung S-S2 „die Studio-Treppe ist begehbar"; Re-Mint von
`haeuser.json` am 06.10.2026, Linse `gate:studio-begehen` B3):

- **SPUR-GESETZ**: ab drei Geschossen läuft der zweite Lauf (OG→2.OG) auf der
  rechten Schacht-Spur — sie hat jetzt Breite (0,90 m) auch ohne Speicher und
  Keller. Vorher 0 m: der Lauf ins 2. OG war ein Null-Lauf mit invertierten
  Tritt-Solids (44 von 270 Siedlungs-Häusern der Fixtures 7/18 · 7/120 · 11/40 ·
  3/12 · 42/60). Kein Rezept am Lab-Start ist betroffen.
- **KOPFRAUM-GESETZ**: der Speicherlauf mündet im Stehraum (|z| ≤ zBandTop,
  Dach ≥ kopfSpar über dem Estrich); trüge ihn die Kehre unter die Schräge, läuft
  er vom anderen Schacht-Ende zum First. Vorher trat er bei drei Geschossen unter
  der Schräge aus (Kopfraum am Austritt 1,21 m, der Kopf stand im Dach).
- Byte-Beweis: über 270 Siedlungs-Häuser ändern sich genau die 78 Häuser mit
  Null-Spur oder gekehrtem Speicherlauf, 192 bleiben byte-gleich; von den 194
  Golden-Fällen ändern sich genau die sechs `hanseatisch` (s7 · s12345 × L0/L1/L2 —
  die einzige Kultur mit drei Geschossen und Speicher), `siedlung.json` und
  `ausstattung.json` bleiben byte-gleich.

## Nachtrag FERNKÖRPER-GESETZ (10.10.2026, S3 haus) — die Stufe 3 und die EINE Hüllen-Form

Vertrags-Akt (Studio-Welle S3 „Kosten ins Asset", Plan §3.3; Lehre 19: die Kosten wohnen im Asset). Befund (Kern
736e1e8f, `gate:haus-fern`): jede gezeigte Stufe warf sich selbst — L0 31 660–101 716 Dreiecke je Haus und Kaskade, L1
2 464–31 000, die L2 gar nicht (der Schatten sprang bei 26 m weg); der Fernkörper (`lod2Koerper`) las die Massen-Hülle
`B.ext` statt des Grundrisses (Aufblähung bis +2,0 m, First quer 60 von 128), die Fernform rechnete der Wirt
(`_archFachwerkFit`, 503 Zeilen, seither gefallen).

- **DIE MASSEN DES BAUS** (`H.masse`, additiv, kein Bau liest sie zurück): je Teil des Grundrisses Rechteck, Höhen und
  Dach — Haupt (mit Walm, Überstand, Schwung), Flügel, Hof-Arm, Anbau, Turm, Portikus, Vordach, Kuppel, Terrassen,
  Rundbau, Sockel, Treppe, Gaube, Vorkragung, Zinnen.
- **DER FERNKÖRPER** (`koerperListe`): die EINE Liste der Hüllen-Form (docs/studio-vertrag.md N5) aus den Massen —
  grundriss-treu, der First nach dem Haus-Gesetz auf x, der Überstand der Traufe, der Walm, das Schwungdach als
  Kasten und Überstand-Keil unter der gehobenen Traufe; INNEN (Wand 1,5 cm hinter der Grundriss-Ebene, Dach 3 cm
  unter der Dachhaut); nach Rang gekürzt auf die Budget-Zeile (≤ 96 Dreiecke, ≤ 24 Teile). Drei Leser, EINE Liste:
  die L2 bakt sie mit Dachhaut über ihr Destillat (`lod2Koerper`), die Stufe 3 ist ihr Gitter (`huelleGeoms`),
  `huelle()` gibt sie aus und sie reist als Beipack `__fern`.
- **DIE STUFE 3 (nurWurf)**: `kindStages.haus = [0, 1, 2, 3]`, `ausstattung = [0, 1, 3]`; die Stufe 3 wird nie gezeigt —
  ihr Stoff ist der EINE Schatten-Stoff (`wurfStoff`: unsichtbar, beidseitig, alphaTest 0,5, `userData.__stoff =
  "schatten"`, `aDeckt` 1), jede gezeigte Stufe wirft sie (`schatten: 3`; die Ausstattungs-L0 wirft selbst). Ausstattung:
  Feuerstelle Achteck-Ring mit Scheit-Kuppe (24), Marktstand Tisch · Zargen · Waren · Ablage · Plane · Volant · Pfosten
  · Fass aus der Wahl der L1 (≤ 40), Brunnen Kranz · Pfosten · Schindel-Dach · Haspel (40).
- **DIE KOLLISION** (`__huelle`, Welle L) wandert in dieselbe Form: je Solid-Box ein Teil, `rolle: "fest"`.
- **DIE HAUS-KARTE IST FINAL GESTRICHEN**: das Befehle-Ziel trägt seit W6 der Bau-Satz, eine Karte zeigte bei 26–64 m
  Parallaxe; die Fernstufe ist die grundriss-treue L2, jenseits 64 m die Hülle (`fernform: "huelle"`).
- Byte-Beweis siehe den Commit des Akts (die L0/L1-Fälle und `siedlung.json` byte-gleich, die L2 neu, die Stufe 3 neu).

## Nachtrag FENSTER-GESETZ (13.10.2026, K38) — das Fenster jeder Stufe

Vertrags-Akt (Auge 1310 Nr. 11: die Fensterreihen der L2 und der Turm-L1 waren schwarze Bänder, tags und nachts; Linse
`gate:haus-fern` G). Die Stufe wechselt die Kosten, nie das Material:

- **DER EINE SCHLAF-WÜRFEL** (`fensterSchlaeft`: Samen, Wand-Achse, Seite, Lage längs der Wand und Höhe auf 0,25 m): der
  Bau jeder Stufe fragt ihn — vorher würfelte nur die L1 in Lauf-Reihenfolge (nah wachten alle Fenster, ab 12 m schlief
  fast die Hälfte; Glut L1/L0 Median 0,648).
- **DAS FERN-FENSTER** (`fensterFern` statt `bandFassade`): je Öffnung von `H.windows` das Fenster der L0 in seinen
  Kosten — der Rahmen als Kasten 0,10 vor der Wand (Front und die Seiten längs der Wand, der Rahmen-Stoff des Stils; das Metall des
  Glas-Stils trägt der Stoff als Ton), die Scheibe der L0 (`w − 0,12`) mit Innenkörper und Glas, davor das Fensterkreuz;
  ein schlafendes Fenster trägt fern seine Mischung opak im Stoff. Steht die Dachhaut der L2 vor der Wand (der Ortgang),
  steht das Fenster vor ihr (`_hautKappen`, `_fernVorn`). Das Fern-Glas des Glas-Stils glüht nicht mehr als Körper.
- **DER RAUM HINTER DEM GLAS** (`_innenFaktor`, L1 und L2): der gemessene Wand-Ton × `INNEN_DAEMMER` statt Putz für
  jeden Stil; der Wand-Ton misst die Fassade VOR dem Innenkörper (er maß ihn mit: hollaendisch 0,295/0,076/0,042 →
  0,353/0,159/0,121) — darum bewegt sich auch die Farbe der L2-Körper und der Stufe 3.
- Budget-Zeilen (gemessen, dicht): L0 Draws 11 → 12 (das schlafende Glas), L2 Draws 3 → 4 (volle_moderne), L2 Dreiecke
  7000 → 7250 (marokkanisch/1 7224, 31 Fenster zu 14–16 Dreiecken).
- Byte-Beweis (Mint 13.10. abends gegen den Kern c5a4d0f8): L0 1 von 65 byte-gleich (das schlafende Glas), L1 0/64,
  L2 0/65, Stufe 3 12/64 (der Wand-Ton); gegen den ersten K38-Mint (bd570a89) L0 65/65 byte-gleich. `ausstattung.json`
  byte-gleich.

## Nachtrag BRANDTON UND GEFÜGE DER WAND (23.11.2026, haus-ziegel-putz) — der Backstein am Anker, der Ton im Stoff

Vertrags-Akt (Karte 2 `mensch.bau.huelle` #1/#2; das Bild: der Backstein las als Spielzeug, die Stufe mit Steinen sprang
gegen die Flächen-Stufe — Gefach-Mittel L1 ÷ L0 1,32 an derselben Pose aus 9 m). Die Farbe der Ecken bewegt sich, jede
Objekt- und jede Ecken-Zahl bleibt:

- **DER BRANDTON AM ANKER** (`VERBAND_GESETZ.mauerwerk.grund` 0x8c5746, die Palette `backstein`): die Albedo des gebrannten
  Ziegels, linear 0,262 · 0,095 · 0,061 (physicallybased.info „Brick“). Die Farbe der Rolle IST der Stein.
- **DIE FLÄCHE TRÄGT DAS MITTEL, DER STEIN DEN STEIN** (`_baseFor`): der Stoff webt Stein und Fuge × `eins` (das Mittel der
  Fläche bleibt 1) — eine Fläche im Mauerwerk trägt darum Stein ÷ `eins` (0,874 · 0,613 · 0,535), der Stein für Stein den
  Stein (`GEFUEGE_GESETZ.stein`, die Nummer 126 je Ecke im Beipack: der Stoff liest ihn ohne `eins` und ohne Fuge), das Bett
  einer Rolle im Mauerwerk Stein × Ton der Fuge. Der eingemischte Lehm der Kultur (`__fuge`) ist gestrichen.
- **DER TON IM STOFF** (`GEFUEGE_GESETZ` `tonImStoff`: putz · lehmputz · ziegelstein): kein Ton je Teil in der Farbe der Ecke
  (die Patina je Brett zeichnete am Giebel Bänder je 0,24 m ± 11 %) und kein Rauschen je Ecke für Putz, Lehm, Gefach und
  Backstein — der Stoff rechnet Kellenzug, Wolke und den Ton je Stein.
- Ohne Byte (Gesetz-Zeilen und Beipack): das Maß des Handstrichs (NF 240 × 115 × 71 mm, Fuge 11 mm), `tiefeM`, `fase`,
  `brand`; die Nummern 126 · 127 je Ecke (`__zeile`); die Lage im Verband je Ecke (`__lage`, `VERBAND_GESETZ` `lage` 2 und
  `lageGrund`: das Raster des Baus statt der Welt-Lage des Satzes).
- Die Linse DIE WAND DES STILS liest den umgemalten Verband seither auch am Stoff des Teils (der Fühler „fremder Verband“):
  die Patina je Teil, an der sie ihn in der Flächen-Stufe nannte, trägt das Mauerwerk nicht mehr.
- Byte-Beweis (Mint 23.11. gegen den Kern von main 07783ef2): `haeuser.json` L0 18 von 65 byte-gleich, L1 0/64, L2 0/65,
  Stufe 3 11/64; `ausstattung.json` 32 von 37 byte-gleich (L0 10/13, L1 10/12, Stufe 3 12/12); jede Objekt- und Ecken-Zahl
  gleich. Gesetz-Zeilen und Beipack allein (der Mint vor dem Farb-Schnitt): 258/258 und 37/37 byte-gleich.
- Der Umschlag (`spec/asset-contract/v1/golden/recipes.json`, `MINT_NUR_DATEN=1`): die Backstein-Farbe von vier Kulturen
  folgt dem Anker im Ton (hollaendisch 0x9a4f3a → 0x905841, hanseatisch 0x8c4636 → 0x834e3d, georgian 0x9c5a44 → 0x92644c,
  viktorianisch 0x7e4636 → 0x754e3d) — vier Zahlen, `world-params` und `render-config` byte-gleich.
- Plattform-Ratsche v6 (`plattform-ratsche.json`): cos 26, sin 15 → 11, atan 17 → 18, tan 14 (Summe 72 → 69) — der
  gemessene Ton-Faktor der L2 und der Hülle liegt je Kultur auf einer anderen Stufe, die Drift kippt andere Fälle.

## Nachtrag STOFF AM HOLZBAU UND DER SINUS IM RASTER (02.12.2026, haus-stoff-1) — die Bohle im Band, die Terrasse in ihrer Stufe

Vertrags-Akt (Karte 2 `mensch.bau.huelle`; die Landung haus-stoff-1 Kopf 1 bewegte die Bytes des Holzbaus ohne Mint — die
Nachwache am main b84481c9 stand an sieben Zeilen rot, dieser Akt heilt sie im Kern und friert danach ein):

- **KOPF 1 (der Stoff altert am Bau, das Raum-Licht der fernen Stufen, das Gefüge der fernen Wand, die Bohlen-Tafel, das Reet
  in Lagen, der Holzturm):** die gewollte Bewegung — das Feld des Holzbaus ist in jeder Stufe EINE Tafel, die Fern-Fenster
  stehen im Tageslicht-Quotienten ihres Körpers, die ferne Wand des Holzbaus trägt Ständer und Riegel.
- **DIE BOHLE IM BAND** (`BLOCKHOLZ_DECKE` 0,225): die Bohle folgt dem Holz der Kultur × 1,4, höchstens bis zur Decke der
  Holz-Klasse (Albedo ≤ 0,25) — alpenchalet 0,276 → 0,198; das Raum-Licht R3 trennt wieder (der Raum war dunkler als seine Wand).
  Der Deckel bewegt DREI Kulturen (lineare Leuchtdichte der Bohle, Faktor in Schritten von 0,02): alpenchalet × 1,40 → 1,20
  (0,312 → 0,223, −28,5 %) · holzhuette × 1,28 (0,274 → 0,224, −18,4 %) · russisch × 1,34 (0,243 → 0,222, −8,9 % — das
  Holzdorf der Werkbank); japanisch, norwegisch, skandinavisch und schwarzwald bleiben bei × 1,4 (0,131–0,208).
- **DAS METALL DES HOCHHAUSES** 0x9a9aa2 → 0x96969e (seine Stufe 1 steht im Licht der Stufe 0, × 1,066: 0,463 → 0,430, Band
  ≤ 0,45); der Umschlag `spec/asset-contract/v1/golden/recipes.json` trägt die EINE Zahl (10132130 → 9868958).
- **DIE TERRASSE IN IHRER STUFE** (gate:regler-wirkt Teil 2, Soll L1/L0 ≤ 0,5 und L2/L0 ≤ 0,15; mit der Bohlen-Tafel fiel die
  L0 des Holzbaus, die Terrasse stand in der L1 bei 0,525 an sechs Kulturen, japanisch in der L2 bei 0,176): die Lochwand der
  Flächen-Stufe legt Brüstung und Sturz je Wand als EIN Band (3 + n statt 1 + 3n Kisten, derselbe Körper), die Brüstung der
  Flächen-Stufe trägt je dritten Stab dreifach breit und den Pfosten alle 3 m, die der fernen Stufe den Stab ohne Kopf und Fuß
  und den Pfosten an den Enden; das gestufte Dach trägt keinen Schwung (`DEF_fv`: das Feld teilte jede Wand der Tiers).
  Gemessen (Samen 1, terrasse=1): alpenchalet 0,525 → 0,494 · schwarzwald 0,525 → 0,494 · skandinavisch 0,522 → 0,492 ·
  holzhuette 0,517 → 0,485 · norwegisch 0,508 → 0,478 · japanisch 0,523 → 0,460, L2 0,176 → 0,095.
- **DIE ZEILE DER STUFE 1** (`PORTAL_RENDER_CONFIG.lod.budget.haus[1].tris` 44 000 → 37 400): das Höchste der 512 Fälle fiel
  mit der Bohlen-Tafel auf 18 720 (japanisch/2), unter die halbe Zeile — die Budget-Wand war nicht mehr dicht; 37 400 liegt
  über dem höchsten Regler-Rand (schwarzwald bend=1 37 370) und unter dem Doppelten des Gemessenen.
- **DER SINUS IM RASTER** (`_noise01`): der Sinus des Rauschens je Ecke steht auf 1e-9, bevor er mit 43 758 wächst — das
  Rauschen rückt um höchstens 2,2e-5, die Farbe jeder rauschenden Ecke um weniger als 2e-6 (darum bewegt sich JEDER Fall der
  Häuser und jede Ausstattung mit Stein oder Holz im Rauschen). Plattform-Ratsche v6: cos 15 → 4, sin 7 → 0, tan 12 → 4
  (Summe 34 → 8); v6a bleibt plattformgleich.
- Byte-Beweis (Mint 02.12. gegen die Goldens von main 1270ebbd, geprägt vor Kopf 1): `haeuser.json` 0 von 258 byte-gleich
  (L0 0/65, L1 0/64, L2 0/65, Stufe 3 0/64), Objekt- und Ecken-Zahl gleich an 228 von 258 (30 Fälle: der Holzbau und die
  Brüstungen der fernen Stufen); `ausstattung.json` 171 von 241 byte-gleich (L0 36/81, L1 63/80, Stufe 3 72/80; es bewegen sich
  Relief 35 · Schild 17 · Feuerstelle 5 · Marktstand 4 · Denkmal 3 · Markstein 3 · Brunnen 2 · Laterne 1), jede Objekt- und
  Ecken-Zahl gleich.
- `siedlung.json`: der Slot trägt die Palette seines Alters (`stoffAlter`, Kopf 1) — „Kolenwert“ ({"seed":12345,"nH":6})
  wechselt, „Lusi“ ({"seed":7,"nH":12}) bleibt byte-gleich.

## Nachtrag DIE ROLLE JE BAU UND DER GURT DER FERNEN WAND (02.12.2026, haus-rolle-1) — drei Rollen im Plan, die Mühle als Mühle

Vertrags-Akt (Karte 2 `mensch.bau.bedarf` · `mensch.bau.huelle`), auf dem geheilten Kern (haus-stoff-1 Kopf 3):

- **DIE ROLLE AM BAU** (`ROLLEN_ZEICHEN` · Teilsystem `zeichen` · `ROLLEN_HAUPT`): je Nutzung ihr Zeichen als Volumen in der
  nahen und der fernen Stufe, in der Tür das Werk der Funktion. Die Prägung der Häuser trägt keine Rolle (Standard-Rezept):
  `haeuser.json` L0 65/65, L1 64/64, Stufe 3 64/64 byte-gleich.
- **DREI ROLLEN IM PLAN** (`BAU_NUTZUNG` schule · schenke · gaertnerei, je eine Zeile in `STADT_GRAMMATIK.grund`): der Plan
  ändert sich wissentlich — Rollen je Ort (acht Saaten) nH 9: 4 → 5 · nH 18: 15 → 18 · nH 150: 22 → 25, Bauten im Plan
  gleich (96 · 186 · 1 252). KEINE Haus-Rolle „Mühle“: die Mühle des Orts ist die Maschine (`MUEHLE_GESETZ` · `muehleForm`);
  ein Mühlhaus mit Rad auf trockenem Los wäre ihr Zwilling.
- **DIE SCHEUNE FÄLLT NICHT STILL** (`dorfLayout`): findet sie hinter ihrem Haus keinen Stand (fünf Würfe, ihr Byte bleibt),
  sucht sie seine Flanken (sechs Würfe). Gemessen über neun Saaten: 10 von 34 Scheunen fielen beim Setzen aus dem Export
  (geheilter Kern, auch main) → 3 von 34; Export der acht Saaten nH 18: 181 → 185 von 186, nH 150: 1 243 → 1 249 von 1 252.
  Darum prägen `siedlung.json` („Lusi“ {"seed":7,"nH":12} trägt die Schenke) und `siedlung-lose.json` neu.
- **DER GURT DER FERNEN WAND** (`VERBAND_GESETZ.fachwerk.fernRiegel` 3, Leser `_wandLage`): die ferne Stufe webt die Ständer
  und je Geschoss EINEN Riegel-Gurt (0,39 m) statt jedes Riegels — die Wand las ab 26 m als Kachel-Raster. Der Anteil des
  Balkens je Feld bleibt. Byte-Beweis (Mint 02.12. gegen die Goldens des Kopfs 75c0ec36): `haeuser.json` 234 von 258
  byte-gleich, es bewegen sich 24 Fälle der Stufe 2 (die Kulturen mit Fachwerk oder Bohlenwand), Objekt- und Ecken-Zahl
  gleich; `ausstattung.json` byte-gleich; die Plattform-Ratsche v6 bleibt (cos 4 · tan 4).
- **DIE GESTALT DER MÜHLE** (`MUEHLE_TON` · `muehleForm`): je Teil sein Ton, Tür, Podest, Treppe, Luken, Eckständer, Kranz
  und Gesims (Bockwindmühle 12 → 26 Teile, Turm 13 → 19, Wasser 6 → 9). Fundament und Fuß jeder Form gleich (`grund` · `fuss`
  an den drei Formen verglichen), die Teile des Gelenks (0 und 2) an ihrem Platz.

## Nachtrag DIE HÜLLE (02.12.2026, haus-huelle-1) — Fenster, Glas, Gefach, die Geschosse des Lands, Mühle und Turm

Vertrags-Akt (Karte 2 `mensch.bau.huelle` · `wirtschaft.energie`), auf haus-rolle-1:

- **DAS FENSTER** (`wallSpec`): jedes geeignete Feld trägt sein Fenster (vorher würfelte das alte Haus „jedes“ oder „jedes
  zweite“; der Wurf bleibt im Strom). Das Maß 1,05 × 1,25 m im Erdgeschoss, 1,05 × 1,20 m darüber (vorher 1,05 × 0,95 und
  1,05 × 0,92 m), die Brüstung 0,86 m über dem Fuß des Geschosses (vorher 0,66 und 0,50 m). Band: Baukonstruktions-Handbuch
  1908 (digital.ub.uni-paderborn.de): Brüstung 0,85 m (0,8–0,9), Breite 0,9–1,2 m, Breite zu Höhe bis 1 : 2.
- **DAS GLAS** (`M.glas` · `M.glasdunkel` · `DEFCOL.glas`): 0x33576a → 0x2a363f, 0x2b4457 → 0x1e2830 — der dunkle Spiegel des
  Himmels statt des leuchtenden Blaus, nah und fern aus EINER Zahl. Am Bild gestellt, ohne Messung.
- **DAS GEFACH** (`GEFACH_TAFEL` 0,06 m, vorher 0,09): Ständer, Riegel und Strebe (0,16 m) stehen 5 cm vor der Tafel
  (vorher 3,5 cm).
- **DAS WOHNHAUS DES LANDS** (`LAND_GESCHOSSE` 2, Leser `bauProgramm`): ohne dichten Rahmen steigt das Wohnhaus höchstens
  auf zwei Geschosse (oder die Zahl seiner Kultur, oder was der Ort hob), der Fuß wächst statt der Höhe. Gemessen (acht
  Saaten nH 9, 48 Wohnhäuser): Geschosse im Mittel 2,63 → 2,06 (vier Geschosse 9 → 0, drei 15 → 6), Breite im Mittel
  12,06 → 13,03 m; nH 18 und nH 150 gleich (dort hebt der Ort). `siedlung.json` und `siedlung-lose.json` prägen neu.
- **DER HOLZTURM** (`turm`): Eckständer und Riegel-Kranz im Ton des Helms (die Rolle stamm).
- **DIE MÜHLE** (`muehleForm` · stamm/bau-teile.js `spokeWheel` segel): der Flügel als Windbrett und offenes Gatter (drei
  Saumlatten, 19 Scheiden), die Treppe als zwei Wangen mit 14 Stufen; Fundament und Fuß gleich. Kein Golden trägt sie.
- **DER TÄTER DES KREUZES** (diag-fachwerk-contract „DAS KREUZ VOR DER SCHEIBE SELBST-TEST“): der Täter (die Scheibe 12 mm
  verschoben) gilt als ROT, wo die Prüfung selbst ihn ROT nennt (unter ihrem Soll 0,3 · 0,8) — vorher eine feste 0,1, die
  mit jedem Feld im Takt nicht mehr hielt (alemannisch L0 0,157 · tudor L0 0,167). Das Soll der Prüfung ist unberührt.
- Byte-Beweis (Mint 02.12. gegen die Goldens von haus-rolle-1 05248fd3): `haeuser.json` 6 von 258 byte-gleich (sechs Fälle
  der Stufe 3), 109 der bewegten mit gleicher Objekt- und Ecken-Zahl; `ausstattung.json` 235 von 241 byte-gleich (es
  bewegen sich Brunnen 4 · Laterne 1 · Wandlaterne 1: das Glas der Palette); die Plattform-Ratsche v6 bleibt.
- **DIE WAND DES GERÄTS** (nach den Okklusions-Gesetzen der Fenster): was der Werk-Bau in der Achse der Tür an seine
  Rückwand stellt (ROLLEN_HAUPT: das Hauptstück mit `wand`, sonst sein Begleiter `hinter`), steht vor geschlossener Wand —
  das Feld dahinter wird im Erdgeschoss Pfosten. Gemessen am Ort „dorf 7 300“ (136 Werk-Bauten mit Tür): mit Stück in der
  Achse 127 → 129, mit Gerät im Blick der Tür 135 → 136, Backofen 0 → 2, Fasslager 1 → 7.
- **DER STOFF DES ZEICHENS** (`zeichen`): jedes Teil des Zeichens reitet im Stoff seines Baus — die Rolle stamm (Holzstoß,
  Amboss-Klotz, Holzlager) trug 30 von 310 Bauten des Orts je Stufe einen Stoff nur für das Zeichen zu, jetzt 0.
- **DAS FENSTER DER GAUBE IN DER LAIBUNG** (haus-huelle-1 Kopf 2, `GAUBEN_LAIBUNG` 0,14 m · `fensterAt` … `zu`): der Rahmen sitzt
  hinter der Stirn der Gaube, der Flügel steht geschlossen im Rahmen (vorher 0,62 rad offen frei vor dem Dach). Byte-Beweis
  (Mint gegen Kopf 1): `haeuser.json` 179 von 258 byte-gleich — es bewegen sich die 79 Fälle mit Gaube.
