# WELT zerfall (platz3, Glied 4, 14.12. abends) — die Welt an ihren Ankern, OMEN :4851 (Kopf fb4c2446ea, trägt 0a83d49f91 + f5b774685d)

Erwartung: kein `reihe/` im Ordner (in keinem Baum) — das Gegenstück ist `bild.jpg` (stunden 34, 17 °C, feuchte 0,8, Frischling 2,4 kg)
und für die übrigen Stände die Stadien des Kern-Gesetzes (tetrapoda-core ZERFALL, Payne 1965 / Megyesi 2005: frisch → aufgebläht ab
≈ 50–100 ADD → aktiv ≈ 100–300 ADD → fortgeschritten → trocken).
Der Leichnam ist ein ECHTES Tier, gefällt über die Op des Spiels (`dsl damage_creature`, feld-dsl.js → _kreaturFaellt → ud.kadaver →
`_kadaverLeib` kreatur-leben.js ≈ 4036–4090), nie `spawn_studio entwurf_zerfall` (der Entwurf geht nicht durch `_kadaverLeib`).

ANKER (vor dem ersten Sprung geschrieben):
- A0 · 800 0 Grashang am Waldrand · Tag 0 (Stunden nach dem Fall) · Ort-Klima jetzt | Erwartung bild.jpg: frisch, auf der Flanke, Fell, erste Fliegen — und die Frage: trägt der Leichnam seinen Leib aus ZERFALL.zeichne (ja/nein, Banner)
- A1 · derselbe Leichnam · Tag 3 (`reise … --uhr +72`) | Erwartung: aufgebläht (Bauch), Verfärbung, Fliegen dicht
- A2 · derselbe Leichnam · Tag 10 (+240 h) | Erwartung: aktive Verwesung, Maden, Zersetzungsinsel dunkel, Fell lose
- A3 · derselbe Leichnam · Tag 30 (+720 h) | Erwartung: fortgeschritten/trocken, Schwund, Knochen
- A4 · ein Toter im Wald (kühl, feucht) gegen A1 an der Wiese, gleicher Abstand nach dem Tod | Erwartung: andere Stufe aus anderen Grad-Tagen

URTEILE (Ort · Uhr · Einfluss | Erwartung | Weltbild | Urteil | Täter | was Glied 3 schneiden muss):

- A0 · Reh „Maev“ [c408855061] bei 686.8 130.9 33.1 (Grashang, 110 m vom Anker 800 0, außerhalb des Dorfs) · gefällt Welt-Stunde
  64.99 über `r.damageCreature(c, 9999, {source:"world"})` im Akt `schau 696 22 --ziel 'tier reh'` (derselbe Körper wie die Op
  damage_creature, feld-dsl.js:1588–1592; dealt 9990.9, killed true) · Lage kalt: T0 2,19 °C (die Kühlung der Tafel,
  gelaende-core.js:2523 — 0 m 20,8 °C · 131 m 6,3 °C · 231 m −4,8 °C um 12 Uhr) · Tag 0 (+1,2 h, ADD 0,099)
  | Erwartung bild.jpg: frisch, Flanke, Fell, erste Fliegen
  | Weltbild: KEINS — `bild 688.3 133.5 34.0 686.8 131.2 33.1` (Auge 2,7 m über dem Boden, 1,7 m vom Leib) zweimal ROT. Wortlaut 1:
    „ABNAHME ROT [Ankunft im Blick offen: auge 2 seit 0.1 s — an der Grenze 0 s] … Leiber näher als 6 m: 2 von 2 ganz (3 Teile)“.
    Wortlaut 2: „ABNAHME ROT [Ankunft im Blick offen: auge 3 seit 4.1 s — die Ruhe-Frist schnitt] … Leiber näher als 6 m: 1 von 1
    ganz (1 Teile) · Ziel Blickziel im Bild frei 2.89 m · Luma 18.6 σ 15.6 schwarz 13.0 % … Leute 2 offen (nach 83 Takten an der
    Frist — die Welt lebt) … ROT-Bild artifacts/werkbank/bild-1797269437926-rot.png (an OMEN)“ — kein Bild kam zurück (hand.ps1:72–74).
    Der Leib als Zahl (lies, Stunde 65.86): leichname 1 · ud.kadaver.leib true · leibStufe/leibOkt/leibFassung gesetzt ·
    zerfallBruch null · 19 Netze, 43 217 Ecken · Stoffe MeshStandardNodeMaterial 13 + MeshPhysicalNodeMaterial 6 (die Heilung
    0a83d49f91 trägt) · dying true · visible false (außer dem Blick des Spielers bei 1 3).
  | Urteil: LEIB JA (der Leichnam trägt seinen Leib aus ZERFALL.zeichne, kreatur-leben.js:4080–4087, kein Bruch) · BILD OFFEN
  | Täter des fehlenden Bilds: die Ankunfts-Frist der Tür (scripts/lib/werkbank-band-einschwingen.cjs:332, „Leute 2 offen — die
    Welt lebt“, die Tür teilt platz5 mit fünf getauschten Wald-Dateien) — kein Täter des Gesetzes
  | Glied 3: nichts am Leib; zu lesen ist das Banner der OMEN beim Lesen 18:3x, Wortlaut: „FOLGE ROT · f5b774685d MiguellD ·
    SCHEIBE GERISSEN: kreatur-leben 27.98 ms je Bild über scheibe(uhr) 1.00 ms, 2 s in Folge“ (folge-banner; daneben
    tausch-banner „tausch stamm/feld-dsl.js --aus gast-AnazhRealm-brand ROT · Bruch-Buch: BLENDE springt ohne die Uhr …“ von
    platz5). Ob die 28 ms dieser Leichnam sind, ist nicht gemessen (kein Mess-Schritt) — als fund an stamm/kreatur-leben.js.
- A1 · A2 · A3 (Tag 3 · 10 · 30) · A4 (Wald gegen Wiese): NICHT GEFAHREN — der Griff `bild` meldete zweimal kein Ergebnis
  (4-welt.md: Wortlaut hier, enden). Vorschau aus dem Gesetz an DIESER Lage (kein Urteil): ≈ 2,7 ADD je Tag (0,099 ADD in
  0,036 Tagen) → Tag 3 ≈ 8, Tag 10 ≈ 27, Tag 30 ≈ 80 ADD — unter 35 ADD (Payne-Grenze frisch → gebläht, tetrapoda-core.js:8978–8991)
  bis Tag 10, gebläht erst um Tag 30; ein warmer Anker liegt tief (y ≈ 0: 20,8 °C), der nächste Lauf fällt dort das zweite Tier.

NACHTRAG (Koordinator: Rot zuerst, Glied 3 für den SCHEIBE-Riss): der Riss „kreatur-leben 27.98 ms je Bild“ (Folge f5b774685d)
steht im nächsten Bild nicht. Mit dem Leichnam im Schirm (`schau 689 35`, 3,5 m, okt 8 stabil, 0 Neubauten in 3 s) liegt
kreatur-leben bei 0.08–0.40 ms je Bild (Scheibe 1.00), außer Blick bei 0.26 und 0.16 ms. `_tickLeichname` kostet 0.0055 ms je Ruf,
`zeichne` je Bau 1.4–6.9 ms (px 8 → 512); gebaut wird nur je Oktave der Nähe und je 5 ADD (Gedächtnis kreatur-leben.js:4035–4041).
Kein Schnitt, kein Tausch; fund an stamm/dirigent-regler.js. Das Banner nennt jetzt 12e23f9444 (KREIS feld-dsl, platz5).

A0 WARM (Koordinator: das nahe Bild eines echten Leichnams). Der Weg des Spiels: `schau -1150 1066 -- eval` → `r.damageCreature(c, 9999,
{source:"world"})`. Gefällt wurde der Bär „Rae“ [c378844951] bei -1153.9 14.2 1069.9 (Grund 14,3 m, weit weg vom Dorf, Leute 0) zur
Welt-Stunde 70.13. Die Werte am Fall: T0 13,8 °C (nachts), 17,4 °C aus `_temperaturAt(y)`, Fleisch 167,6 kg, Skala 0,90.
Zuvor fiel durch `--ziel 'tier reh'` das Reh „Skara“ [c744171049] bei 413 115 -134 (kalt, T0 2,6 °C): das Ziel sprang zum nächsten
Reh der Welt, nicht zu dem am Ort. Das Bild liegt als `welt-a0-warm3.png` (1280×720) vor, nach meister-1412/zerfall-leichnam-nah.png
kopiert. Die Pose: Auge -1153.3 16.85 1069.3, also 2,55 m über Grund und schräg von oben; Blick auf -1153.9 14.4 1069.9; `--uhr 0.5`;
0,25 h nach dem Fall. Der Leib füllt 292 von 1280 px = 23 % der Breite. Das Bild kam beim ersten Ruf, ohne „Ankunft offen“.
- FELL · BRICHT halb: Das Fell hat den braunen Ton der Art und ein feines Korn, aber einen einzigen Ton ohne Sattel und Bauch.
  Es fehlt die Haarkante am Umriss, die bild.jpg am Rücken trägt (ZERFALL.zeichne, tetrapoda-core.js:10082).
- KÖRPERFORM · TRÄGT: Rumpf, Kopf mit Schnauze und Ohr, zwei gestreckte Läufe und der Schwanzstummel sind lesbar. Der Leib
  liegt flach am Boden wie in bild.jpg, gestreckt, nicht als Kugel.
- STADIUM · TRÄGT für Tag 0: frisch, keine Fliegen, kein Gelege, keine Blähung, passend zu Payne „frisch“ bei ≈ 0 ADD. Die Gelege
  von bild.jpg gehören zu 34 h. Der Sprung der Tage (3 · 10 · 30) liegt bei platz7.
- Neben dem Leib (kein Zerfall, ohne Täter): Der Boden links trägt ein Tarnmuster aus weißen Flecken auf Grün, mit harter
  Kante zur Wiese (Bild links). Im ersten Bild 2,4 m daneben stand hohes Gras, das im zweiten fehlt (der Wald pflanzte noch).
  TÄTER (Koordinator, Bild-Paar): Das Weiß ist die opake Schaumflocke `flockDeck` (stamm/bild-sicht.js:1880–1890, WASSER_TRACER
  :3682) auf einem Bach (`_wasserArtAt` bach, Spiegel 13,96 m über Grund 13,3 m). Die harte Kante ist der Rand des Bach-Spiegels.
  Eingeführt hat sie der Kopf ed0279cf6d (11.12., C76). Die Gesteine (48c4a9fefc) sind es nicht: an gleicher Pose bleibt die
  Deckung im linken Streifen gleich, 23,2 % (ohne 48c4a9fefc) → 22,3 % (mit). Beide Bilder liegen in meister-1412 als
  boden-weiss-vorher.png und boden-weiss-nachher.png. Hin- und Rücktausch sind gemacht, der Baum ist sauber.

## REIHE TAG 0 · 3 · 10 · 30 (Linie acd558ebcb, `schau … --tage n -- bild …`, OMEN :4851)

Rae war fort, die Welt war 17:50 neu geladen. Gefällt habe ich den nächsten Hirsch „Bran“ (deer, 114 kg), 85 m vom Ort entfernt.
- Er liegt bei -1233,4 15,1 1032,6, die Wärme dort ist 15,5–17,7 °C.
- Pose: Auge -1232,9 17,6 1032,0 → -1233,4 15,2 1032,6, --uhr 0.5 (Auge 2,5 m über Grund).
- Etwa 1 m hohes Gras verdeckt den Leib. Sichtbar sind ≈ 120 px von 1280 (≈ 9 %), das Soll von ≥ 1/5 ist nicht erreicht.

Der Kern (ZERFALL.derive mit denselben Eingängen) sagt:
- Tag 3: Blähung (ADD 47)
- Tag 10: aktive Verwesung (ADD 155)
- Tag 30: fortgeschrittene Verwesung (ADD 466, dunkel 1, schwund 0,33)

Die Urteile am Weltbild:
- Tag 0 TRÄGT: frisch und ganz, Fell grau-braun.
- Tag 3 TRÄGT halb: ein weißes Gelege am Kopf ist zu sehen, eine Blähung nicht (blaeh 0,085). Fliegen sind nicht zu sehen.
- Tag 10 TRÄGT: der Leib ist dunkel marmoriert, am Kopf und Hals liegt eine weiße Madenmasse.
- Tag 30 BRICHT: der Leib ist der von Tag 0, auch mit --warte 20. Es gibt kein Einfallen, kein Dunkel, keinen Fellverlust und keine
  Reste. Fund an stamm/kreatur-leben.js :4034–4041/:4080 bzw. ZERFALL.zeichne der Stufe 3.
  → TRÄGT (C294, platz3, Kopf „zerfall in der Zeit“): der Leib baute im Gau-Faden hinter dem Lauf der Bestände (nach Tag 30 erst
  nach 23 s); er baut jetzt im Werk-Faden (foundry-bruecke zerfall-bau) und steht im ersten Takt nach der Ankunft. Tag 30 an
  (-1153,9 1069,9): eingefallen, dunkel, ADD 470, Stufe 93. Stadien im Weltbild 4 von 4.

Stadien im Weltbild: 2 von 4 (Tag 3 halb).

Beifund: Der Sprung lässt am Leichnam Geschichte zurück.
- `KF.fleisch` (:3941) ist nach dem Rückstellen 43,9 von 68,6.
- `dying.t` (:3909) steht bei 108 169 s.
- Fund an stamm/kreatur-leben.js.
- → TRÄGT (C294, platz3): dying.t rechnet aus Todesstunde und Welt-Uhr, das Fleisch ist fleisch0 · rest(ADD) − gefressen. Nach dem
  Sprung zurück auf Tag 0: 67,2 kg, dying.t 36 s, ADD 0,2, Stufe 0 — wie kalt geladen.

Die Bilder:
- meister-1412/zerfall-tag0.png, -tag3.png, -tag10.png
- meister-1412/zerfall-tag30.png (= welt-tag30b.png)
