// werkbank.cjs — DIE WERKBANK der Look-Arbeit: EINE Welt bleibt offen, Fragen gehen per Befehl hinein, eine Methode aus
// dem Arbeitsbaum wird in die laufende Seite getauscht, das Bild ist in Sekunden da.
//
//   node scripts/werkbank.cjs start [--port 4490] [--holz voll|nah|kienspan] [--ort <id>]  Welt + Steuer-Server (bleibt offen)
//   node scripts/werkbank.cjs akt [--geraet omen|gtx|radeon]  DIE TÜR JETZT: Halter, Reihe, Kopf der Welt, die letzten Tausche — `--geraet` an
//                                                           JEDEM Tür-Griff (akt status bild schau tausch schirm lies) fährt über den Raum an
//                                                           die Tür jenes Geräts (scripts/lib/wort.cjs `raumRuf`), die Antwort samt Bild kommt zurück
//   node scripts/werkbank.cjs umstellen <x> <z>            Spieler setzen, einschwingen (ein Macher an der geteilten Welt: die Tür fährt
//                                                           es als Schau — hin, der Schirm am Ort, zurück; ein fernes `bild` ebenso)
//   node scripts/werkbank.cjs schau <x> <z> | --ort <id> [--ziel "wagen 3"] [--stufen …] [-- eval|bild|schirm]  mein Werk an seinem Ort:
//                                                           die Antwort nennt Sekunden je Glied, Auge, Abstand und Blick zum Ziel (Wurf = ROT)
//   node scripts/werkbank.cjs erdbau <graben|fuellen|ebnen|zeige> <x> <z> [--r 3.5] [--datei f.png] | erdbau zurueck <kennung>  DER ERDBAU ALS AKT: der Weg des
//                                                           Spielers (`_erdbauAkt`), der Boden-Leser davor/danach (`bodenProfilAn`), das Bild in die Grube
//   node scripts/werkbank.cjs erdbau speicher [--faden <datei>]  ohne Welt: Autor, Akt und Kennung jedes Edits überleben Speichern → Laden
//                                                           (`_editSpeicherSelbsttest` am Text des Speicher-Fadens, mit Mutanten)
//   node scripts/werkbank.cjs umstellen --ort <id> [--pose p] [--sicht ego|third] an einen MESSORT (spec/profiband/haushalt.json
//                                                           `messorte`): Spieler, Blick, Dorf-Zug, Ort-Takt und Sicht; buehne betritt ihre Welt;
//                                                           mit `anlauf` schwingt der Ort dort ein (Gründung, Stadt), `dach` stellt aufs Dach
//   node scripts/werkbank.cjs bild <px> <py> <pz> <lx> <ly> <lz> [--datei f.png] [--w 640 --h 360] [--ziel name] [--wahl N]
//                                      [--uhr 0..1] [--wetter rainy] [--saison winter] Bühne + echter Frame (Ausgabe-Pfad)
//                                      [--klasse <regex>] [--spieler] [--abstand [--kanten 30,60]] [--ist <id>[:L<n>|:wirkung]] [--fov v]
//                                      [--vorher f.png] der Himmel gegen das Bild vor dem Tausch; jedes Bild urteilt das obere Drittel
//                                      (bei Tag Luma < 15 oder < ½ des Vorher-Bilds: ROT „Himmel schwarz“) und schießt nach ≥ 1 Takt der Welt
//                                      [--regler voll|frei] das Bild des Auges zeigt die VOLLE Welt (Regler bei 1, Laub-Dichte 1);
//                                      `frei` den Stand des Geräts (die Klassen-Messung `--klasse`/`--ort`/`--ist` bleibt `frei`)
//                                      [--zeit Δt] [--bewegung KeyW[:m]] | bild --selbsttest  DIE SICHTBARE BÖE (vegetation.K2): Luma-Varianz 0–15 m am Kamm
//                                                           und im Tal der Böe über dem Rausch-Boden bei Wind 0
//                                                           DIE KLASSEN IM BILD (spec/abnahme/soll-tafel.json): Teilung, Rauschen und Maße je Klasse;
//                                                           `--ist` schreibt in die Tafel, `--arm <m>` die Kamera <m> vor die Fläche des Ego-Blicks
//   node scripts/werkbank.cjs methode <name> [--terrain] [--quelle datei]  Methode aus dem Stamm live tauschen
//                                                           (`--quelle` ein anderer Stand; --terrain das Chunk-Material neu)
//   node scripts/werkbank.cjs tausch <datei|kern>         DER HEISSE TAUSCH: das Gesetzbuch neu in der offenen Seite (Stamm `kernTausch`),
//                                                           die Welt leitet seine Erzeugnisse neu ab, bis sie steht; Exit 1 beim Bruch;
//                                                           ein Buch ohne Tausch in der Sitzung (`neuLaden`) lädt die Seite laut neu;
//                                                           `tausch a b … --aus <baum>` trägt alle Dateien EINES Zugs aus dem Baum,
//                                                           `tausch <datei|kern> --zurueck` nimmt ihn zurück (scripts/lib/werkbank-tausch-aus.cjs)
//   node scripts/werkbank.cjs folge [--takt 60] [--einmal] [--lebt] [--von origin/<zweig>] | --selbsttest  DIE OFFENE WELT FOLGT DEM MAIN
//                                                           (misst nichts für die Karte: sie liest nur ihren Stand am Zweig)
//                                                           (oder dem Zweig eines anderen Geräts, `--von`): holt den Stand im Takt,
//                                                           führt ihn in den Baum (hält beim Konflikt, der Baum bleibt ganz), tauscht die
//                                                           Bücher der Landung heiß, lädt bei einer Stamm-Datei neu; ein neuer Bruch, ein Wurf
//                                                           des Loops oder ein Sprung der Arbeit am Schirm (Zeichen-Aufrufe, Dreiecke je Bild;
//                                                           die Bildzeit nur mit ihr oder über dem Doppelten) steht ROT beim Namen der Landung
//   node scripts/werkbank.cjs karte --mappe [<macher>] [--kopf <hash>] [--aus <mappe.html> --vor <fuenf.txt>] [--trocken --baum <pfad>]  DIE KARTE 2 BUCHT AUS DER MAPPE (das K des
//                                                           Machers → EINE Akte je Sprosse → buche-2 im dünnen Buch-Baum; `lande` ruft es selbst)
//   node scripts/werkbank.cjs eval '<js>'                  Funktionsrumpf in der Seite (r = Welt, T = THREE) — ein AKT der Tür (er schreibt)
//   node scripts/werkbank.cjs lies | lesen '<js>'          derselbe Rumpf, der nur LIEST: neben jedem Akt, nie in der Reihe
//   node scripts/werkbank.cjs hand [n] [--ziel x,z] [--um m]  DIE HAND DES SPIELERS: n Klicks durch den Dispatcher des Spiels
//                                                           (`tryMouseBreak`, der Blick je Klick auf den Boden im Kreis um das Ziel) —
//                                                           Verben, Taten der Welt vorher → nachher, die Lesung des Nexus (ein AKT);
//                                                           `--rechts` die rechte Hand (`tryMousePlace`), mit `--sprint` das Ebnen
//   node scripts/werkbank.cjs licht [--uhr u] [--ist <id>]  DIE LICHT-BILANZ (18-%-Karte, je Licht, unter der Bühne zur Uhr u —
//                                                           ohne Uhr Mittag; `--ist` in die Soll-Tafel, K5 urteilt sie mit dem Soll ihrer Uhr)
//   node scripts/werkbank.cjs licht --tag [--kurz] [--orte genesis,wiese,wiese:third] [--eigen] [--ordner d] [--datei f.json]
//                                                           DIE TAG-ACHSE (licht.K1): je Ort und Sicht die Uhr-Kurve aus dem Ausgabe-Pfad,
//                                                           je Ort EINE Zeile `TAG <ort> ROT|GRUEN:` mit den sechs Zahlen des Solls
//                                                           (gate:tag-achse:echt die Wand der Karte, gate:tag-achse:bahn die ganze Bahn)
//   node scripts/werkbank.cjs licht --luft [--ort genesis] [--eigen] [--wetter stormy [--zug]] | --selbsttest  DIE LUFT IM BILD
//                                                           (Koschmieder je Kanal, Farbton, Sonnenseite, fernes Weiß; Rand und Kante an
//                                                           Hügel und Gipfel; im Wetter die Sicht, mit --zug klar → Wort → klar je Sekunde)
//   node scripts/werkbank.cjs licht --tafeln [--eigen] [--verzoegert n] | --selbsttest  DIE TAFELN DER ATMOSPHÄRE SIND GEZEICHNET
//                                                           (Ist je Tafel, die verzögerte Pipeline von Ψ_ms, die Mutante: gate:tafel-ganz:echt)
//   node scripts/werkbank.cjs licht --laub [eiche,birke] [--ordner d] [--karte --uhr u,u] | --selbsttest  DAS LAUB IM GEGENLICHT
//   node scripts/werkbank.cjs licht --kontakt [--zuwachs] [--uhr 0.5,0.3] [--bilder d] | --selbsttest  DER KONTAKT-SCHATTEN (schatten.K1)
//   node scripts/werkbank.cjs licht --nacht [stadt-voll:third,dorf:third,wiese:third] [--bilder d] [--datei f] | --selbsttest
//                                                           DIE NACHT-LICHTER (erleben.bild.nacht): Bodenfleck je Quelle in 50 m, Kelvin
//   node scripts/werkbank.cjs licht --naesse [wiese,wiese:third,dorf] [--bilder d] [--datei f] | --selbsttest  DIE NÄSSE (wetter.K2)
//   node scripts/werkbank.cjs zaehlen [px py pz lx ly lz] [--alle]  DER DRAW-ZÄHLER je Pass (scripts/lib/draw-zaehler.cjs)
//   node scripts/werkbank.cjs puffer [--top n]             DIE PUFFER-LINSE: jeder Geometrie-Puffer beim Halter nach GC
//   node scripts/werkbank.cjs puffer --gang [min]          DER GANG (profiband K5): Heap ≤ 5 MB/min, VRAM ≤ 2 MB zurück
//   node scripts/werkbank.cjs fluss                        DIE FLUSS-LINSE des Foundry-Kanals (scripts/lib/fluss-linse.cjs)
//   node scripts/werkbank.cjs diaet [frames] [--modus ruhe|drehen|gehen] [--tiere halten|frei] | diaet --selbsttest
//                                                           DIE DIÄT-LINSE: Arbeit der Observer-Diät und Bundles je Frame (scripts/lib/diaet-linse.cjs)
//   node scripts/werkbank.cjs takt [sek] [--ein s] [--wandern bahn|fahrt|aus] [--json datei] | takt --auswerten <x.roh.json>
//                                                           DIE TAKT-SPITZE je Methode beim Gehen oder Fahren (scripts/lib/haenger-linse.cjs)
//   node scripts/werkbank.cjs stand [n] [--ein s] [--ruhe max-s] [--regler voll|frei] [--tiere frei|halten] [--sim s]
//                                                           DIE STAND-LINSE: die Fege-Takte im Stand, Folge B A A B (scripts/lib/stand-linse.cjs)
//   node scripts/werkbank.cjs lauf [sek] [--ein s] [--regler frei|voll] [--tiere halten|frei|n] [--wetter w] [--ruhe max-s] [--wandern bahn|kreis] [--luecke s]
//                                                           | lauf --selbsttest — DER ECHTE LAUF: Frame- und GPU-Zeit, Befehle, Dreiecke und VRAM je Frame und Pass;
//                                                           `kreis` geht eine Runde in [sek] Spiel-s und zählt die Tiere im Bild (`KREIS`, tiere.K5)
//   node scripts/werkbank.cjs lauf --buehne herde [--art wolf] [--kontakt] [--ordner d] DIE BÜHNE DER HERDE (Probe herde-bild): Kamera H
//                                                           40 m quer, stehen → äsen → ziehen → flucht, S1–S5; `--kontakt` der Bogen 4 × 3
//   node scripts/werkbank.cjs latenz [--proben 50] [--sicht ego,third] [--verb gehen,wechsel,springen,einsteigen,hieb] [--json datei] | --selbsttest | --verzugprobe
//                                                           DIE LATENZ (leib.K1): Taste → erstes Bild mit bewegtem Leib, je Sicht × Verb, ROT über 50 ms
//   node scripts/werkbank.cjs bedienung [--runden 3]       DIE BEDIENUNG (spielgang.K3): HUD-Deckung im Bild des Spielers, INP über HUD und Menü
//   node scripts/werkbank.cjs bedienung --staffel 2        K3#2: jeder sichtbare Text von HUD und Menü ≥ 16 px und in seinem Kasten,
//                                                           die Belegung frei (der Knopf „vor“, KeyO durch den Reload, der Leib
//                                                           ≥ 0,1 m; `taeter` · `blind`) — der Kasten hält ab 800 px, headless 640 x 360
//                                                           nicht (das Ich): dort `--echt`
//   node scripts/werkbank.cjs haenger [sek] [--ein s] [--regler voll|frei] [--tiere frei|halten] [--wandern bahn|sprung]
//                                                           [--schwelle ms] [--probe] [--json datei] | haenger --auswerten <x.roh.json>
//                                                           DIE HÄNGER-LINSE: jeder Frame über der Schwelle mit Ursache (scripts/lib/haenger-linse.cjs)
//   node scripts/werkbank.cjs schirm [--datei f.png]         DER SCHIRM: das Bild, das der Spieler jetzt sieht (ein Leser, < 2 s)
//   node scripts/werkbank.cjs fenster <w> <h>               Viewport wechseln wie ein Spieler (resize-Ereignis); `takte` > 0 nur nach einem Wechsel des Schirms
//   node scripts/werkbank.cjs gpu-bank [n] [--runden r]      DIE GPU-BANK: GPU-Zeit je Frame, n Frames ohne rAF
//   node scripts/werkbank.cjs zerlegen [--runden r] [--n frames] [--nur a,b] [--json datei] [--bilder [ordner]]
//                                                           [--selbsttest [--last iter]] DIE GPU-ZERLEGUNG je Verbraucher, ABBA (scripts/lib/zerlege-linse.cjs)
//   node scripts/werkbank.cjs shader [--nur <regex>] [--top n] [--ordner d]
//                                                           [--stoff boden [--gegen alt.wgsl] [--datei neu.wgsl]] | shader --selbsttest
//                                                           DIE SHADER-KOSTEN je gezeichnetem Programm (scripts/lib/shader-kosten.cjs)
//   node scripts/werkbank.cjs band [--ort <id>] [--datei f.json] [--proben n] [--cap sek]
//                                                           DIE BAND-LINSE gegen Haushalt und Ratsche des Orts (spec/profiband/, scripts/lib/band-urteil.cjs)
//   node scripts/werkbank.cjs weg [--datei f.json] [--ratsche r.json]   DER WEG DES SPEICHERS: Heap nach GC je Pose der Ratsche, Urteil H8 (scripts/lib/speicher-proben.cjs)
//   node scripts/werkbank.cjs ratsche [--ort <id>] <band-*.json | messfolge-*.json …> [--nur vram] [--neu]
//                                                           DIE RATSCHE aus ≥ 4 Läufen eines Orts × Geräts × Sicht; `--neu` der Re-Mint (nur Node)
//   node scripts/werkbank.cjs abdruck [--datei f.json] [--orte genesis,wiese,dorf] [--takte 240]  DER ABDRUCK DER WELT (headless, ohne
//                                                           laufende Werkbank; scripts/lib/abdruck.cjs): je Ort und benanntem Ding ein Inhalt-Hash
//   node scripts/werkbank.cjs abdruck --gegen <datei|sha> [--mit f.json]  nennt je Domäne die Dinge, die anders sind (Exit 0)
//   node scripts/werkbank.cjs abdruck --a-gegen-a | --selbsttest  DIE LINSE „derselbe Kopf zweimal = 0 anders" (Exit 1 beim Namen)
//   node scripts/werkbank.cjs hebe                         DER HUB: der Baum MIT ungebuchter Arbeit auf origin/welt — Flicken, Linie,
//                                                           Dreiweg zurück, Konflikte beim Namen; kein stash, kein Commit (werkbank-hebe.cjs)
//   node scripts/werkbank.cjs entwurf hebe <gegenstand> [--zeile <id>]   der fertige Ordner des freien Entwurfs aus dem Heim als ein Kopf auf die Linie
//     (hebe weigert sich, wenn die Seite der Linie nicht der Stand ist, aus dem die Heim-Seite kam — beide sha und der nächste Ruf)
//   node scripts/werkbank.cjs entwurf hole [<gegenstand>] [--sichern]   die Seite der Linie ins Heim, bevor Kritiker, Aufbereiter oder
//     Ergänzer beginnen; ohne <g> die Tafel, welcher Entwurf im Heim hinter der Linie steht; jüngere Heim-Arbeit nur mit --sichern
//   node scripts/werkbank.cjs entwurf saug|einbau|integriere|bild <gegenstand>|--alle   DER FREIE ENTWURF (artifacts/entwurf/<g>/):
//                                                           Lücken-Liste · Einbau in den Kern · Kette bis zum Bild der Welt · Standbild (entwurf-saug.cjs)
//   node scripts/werkbank.cjs studio <name> hilfe  WAS DAS STUDIO KANN (rein aus worlds/<name>, ohne Tür): Kerne, Oberfläche window.__x
//                                                           mit Datei:Zeile, Bedienung, Verben, Maße des Bogens und WO du baust, was fehlt
//   node scripts/werkbank.cjs studio <name> reihe [--nach "<code>"] [--sichten "a=x,y,z>x,y,z;b=…"] [--fov f] [--neben r.jpg[,r2.jpg]]
//                                                           [--feld "Cv=x0,y0,x1,y1>x0,y0,x1,y1"]  das Korn im Feld (Werk > Referenz): Anteil, ΔE, Streckung, Rundheit im Bild
//                                                           [--rahmen x0,y0,x1,y1]  der Rahmen um das Motiv in der Referenz (GrabCut)
//                                                           [--stoff x0,y0,x1,y1]  das Rechteck auf dem Stoff im Foto (Teppich): 4b STOFF ΔE00 gegen die Werk-Pixel mit aStoff ≥ 0,9
//                                                           [--mass "@name[,@name]" | "name=<code>"]  benannte Maße (scripts/lib/referenz-bogen.cjs MASSE)
//                                                           [--sicht-neu]  die Sicht der Referenz neu suchen (sonst die gemerkte, ~/.anazh-werk-sicht.json)
//                                                           [--kopf x,y]  der Kopf des Motivs in der Referenz (0 … 1): die Suche nimmt nur die Seite, auf die er schaut; ohne ihn merkt sie nur eine Seite, die der Umriss um 0,05 vorzieht
//                                                           DER REFERENZ-BOGEN: nennt --neben ein Bild, stellt der Zug das Werk in die Sicht der
//                                                           Referenz und nennt vier Werte: 1 SICHT · 2 UMRISS (Deckung, Feld der größten Abweichung)
//                                                           · 3 MASSE · 4 FARBE (ΔE00) — DER STUDIO-GRIFF (`studioBefehl`): die leichte Seite worlds/<name> dieses Baums
//                                                           als SLAVE der Hauptwerkbank (ein Reiter in der Werkstatt ihrer Welt, `studioHalter`); jede Änderung
//                                                           einer gelesenen Datei fährt von selbst EINEN Zug: laden → LAST → --nach → Sichten → --mass → Bogen
//                                                           Vorher · Nachher · Referenz auf artifacts/werkbank/studio-<tür>.jpg
//                                                           [--fahrt "<achse>=<von>><bis>:<n>" [--stelle "<code mit x>"]]  DIE FAHRT (scripts/lib/fahrt.cjs):
//                                                           regler:<id> · takt · abstand · <name> mit --stelle — je Schritt eine Kachel im Bogen,
//                                                           ΔBild/ΔZahl je Übergang, der SPRUNG rot (Iglewicz-Hoaglin M > 3,5), Streifen im Blatt-Ort
//   node scripts/werkbank.cjs fahrt abstand=300>2:5 | uhr=6>20:5 --auf x,y,z --von x,y,z | takt=0>4:6 --auf x,y,z --ziel "tier hirsch" [--uhr h] [--saison w] [--deckel 30]  DIE FAHRT IN DER WELT: EIN Akt (ferner Ort: EINE Schau), ≤ 8 Schritte; takt folgt der Bahn des Ziels
//   node scripts/werkbank.cjs reise <x> <z> [--uhr h] [--saison <wort>] [--tage n] [--jahre n] [--warte s]  DER SPRUNG DURCH RAUM UND ZEIT in EINEM Akt: das erste Bild ↔ das gestandene am selben Ort, ohne HUD, ΔBild
//   node scripts/werkbank.cjs fahrt --selbsttest             die reine Funktion der Fahrt und die heißen Wege der Tür (scripts/lib/tuer-wege.cjs, der Lader)
//   node scripts/werkbank.cjs studio <name> sieh [--seit <zug>]   wartet ≤ 60 s auf den Zug nach dem letzten Speichern: Zeilen + Bild
//   node scripts/werkbank.cjs studio <name> [eval|lesen "<code>" | bild [--neben r] [--datei f.png] [--kamera x,y,z --ziel x,y,z [--fov f]]
//                                                           [--sicht <Knopf>] | tausch | ende] [--wort a,b] [--werk '<json>'|null] [--query q]
//                                                           [--tuer 4470] [--meister <tür der Hauptwerkbank>, sonst git config werkbank.welt]
//   node scripts/werkbank.cjs studio                        je Slave des Geräts (Türen STUDIO_TUEREN 4470–4489) eine Zeile: Studio · Baum · Zug · Alter · Fehler
//   node scripts/werkbank.cjs kopf <kern>                    DER VERTRAGS-AKT EINES KERNS in EINEM Griff (`kopfBefehl`): prägt die Goldens seines Vertrags
//                                                           (diag-<kern>-contract, MINT_FORCE), den Umschlag und die Mesh-Goldens der Arten, deren Wuchs
//                                                           der Kopf gegen die Linie erreicht (mint-asset-goldens MINT_FOLGT, im Node-vm), neu und
//                                                           nennt in EINER Zeile die Fälle, die gegen HEAD anders sind — das Signal ist diese Zeile, nicht das Rot
//   node scripts/werkbank.cjs blick [--gier <rad>] [--nick <rad>] [--fov <grad>] [--datei f.jpg] [--serie | --einzeln] | blick --selbsttest
//                                                           DER BLICK DES SPIELERS (`blickBefehl`): der Frame der ersten Person nach dem letzten
//                                                           Pass, mit Pose, Alter und `_weltOffen()` — verweigert, solange die Welt baut
//                                                           bei Verdacht (Fläche σ < 4, Welt < 120 s, Tausch < 10 s) oder `--serie` DIE SERIE: dieselbe Pose 3× über ≥ 2 s + Gegen-Blick
//                                                           (Gier + π) → STEHT · IM ÜBERGANG (Exit 2) · LEER (Exit 1) · VERDECKT (fahrt.cjs `blickSerie`)
//   node scripts/werkbank.cjs schritt <I|P|E|R|K|A> "<zeile>" [--blatt "<zeilen mit ; · zellen mit |>"] | schritt --an <macher> "<zeile>"
//                                                           DER IPERKA-STAND des Machers (WERKBANK_AUTOR) an der Tür, das Blatt je Buchstabe
//                                                           (scripts/lib/schritt.cjs BLATT_FORM); ohne Blatt des Vorgängers weigert sich der Buchstabe
//   node scripts/werkbank.cjs schritte                     je Macher des Geräts sein Buchstabe, seine Zeile und sein Alter (`/akt` → `schritte`)
//   node scripts/werkbank.cjs ort [<datei> …] [--kopf <hash>]  DAS WISSEN AM ORT (scripts/lib/brief.cjs `ortWissen`): die Sprossen, die die
//                                                           Dateien berühren (dasselbe Angebot, mit dem `schritt K` ein Soll-Ist ohne Sprosse verweigert),
//                                                           die Lehren der Köpfe an ihnen; `--kopf` nimmt die Dateien eines gelandeten Kopfs;
//                                                           `ort --wo <steil:m|lager:1-4|eis:m|bucht:m|see> [--ab m] [--bis m]` sucht den Ort eines
//                                                           Gegenstands aus der Funktion des Kerns (scripts/lib/werkbank-ort.cjs, A58)
//   node scripts/werkbank.cjs dsl <op> <zahl…> | dsl '["lava",-40,0,8]'  nur benannte Ops des Spiels (dslEffects), nie Code
//   node scripts/werkbank.cjs satz "<satz>" [--selbsttest]    ein Satz an die KI-Schöpfung der Welt (Satz → DSL-Op), der Selbsttest ohne Tür
//   node scripts/werkbank.cjs paar auf|zu [--selbsttest]      DIE PACHT DER TÜR (A48): hält die Tür für das eigene Paar vorher↔nachher
//   node scripts/werkbank.cjs brief <buch> --name <macher> [--baum <pfad>] [--fuenf <datei>] [--blaetter <ordner mit {tag}>]  DER BRIEF eines Buchs aus
//                                                           den Quellen (scripts/lib/brief.cjs) — der Name, wie seine Zweige heißen (relief, wuchs, werk)
//   node scripts/werkbank.cjs wort ["<text>" [--an alle|<gerät>|<macher>|<buch>] [--gesetz]] | wort --los <id>  DAS WORT (scripts/lib/wort.cjs):
//                                                           ohne Text die Worte mit ihren Lesern; der Sender ist WERKBANK_AUTOR
//   node scripts/werkbank.cjs fund <datei> "<was du fandest>"  DER FUND an den, der die Datei hält (die Bäume dieses Geräts, die Arbeiter
//                                                           der anderen mit dem Buch offen)
//   node scripts/werkbank.cjs prozess [<macher>]           die Prozess-Wunden der Macher dieses Geräts
//   node scripts/werkbank.cjs haushalt [eiche <prozent> <hh:mm | TT.MM. hh:mm> | deckel]  DER HAUSHALT aller Geräte aus dem Blatt des Wächters;
//                                                           `eiche` die zwei Zahlen der App des Kontos (Prozent, Reset), `deckel` liest den Deckel
//   node scripts/werkbank.cjs referenz [suche "<wort>" | hole <ordner>/<datei> | neu <ordner> <url> --lizenz … --mass … --beleg … | reihe
//                                                           | bestelle "<was>" --mass … | streiche <punkt> --grund … | bruecke <ordner> | ort <ordner>
//                                                           | pose <ordner>/<datei> --licht "az … el … sonne — Grund" --blick "az … el … [fov …] — Grund"]  das Licht und der Blick der Aufnahme als Daten:
//                                                           `studio <name> reihe --neben` stellt Werk, Kamera und Sonne danach (referenz.cjs `poseLesen`)
//                                                           DIE QUELLE ALS ZEILE (scripts/lib/referenz.cjs), das Bild im Speicher des Geräts
//   node scripts/werkbank.cjs buch [--wache]               DAS HAUPTBUCH DER WERKSTATT aus der lebenden Welt; `--wache` ist der Wächter des Geräts
//   node scripts/werkbank.cjs praege <art>-s<saat>-L<stufe>-<summer|winter> … --port <tür>  prägt die Mesh-Goldens der Fälle in der Tür
//                                                           (`*` als Muster, der Winter mit seinem Sommer)
//   node scripts/werkbank.cjs probe <datei …> [-- bild px py pz lx ly lz … | schirm | karte]  DIE PROBE: der Inhalt der Dateien dieses
//                                                           Baums geht in die Welt, der innere Akt fährt, der Kopf der Welt kommt zurück (EIN Türhalt)
//   node scripts/werkbank.cjs lande [-m "<klasse · zahl vorher → nachher>"]  DER GRIFF DES MACHERS: EIN Akt vom Index bis welt
//   node scripts/werkbank.cjs urteil [<kopf>]               DAS URTEIL DER WELT je Kopf: was die Folge beim Tausch des Kopfs spürte (ohne Kopf HEAD)
//   node scripts/werkbank.cjs taeter [--von origin/welt] [--json]  je stehendem Rot der Linie sein Täter (der jüngste Kopf nach dem letzten Grün)
//   node scripts/werkbank.cjs wer                          die verbundenen Macher: Name · Gerät · Bereich · letzter Schub · letzter Akt · Ziel
//   node scripts/werkbank.cjs ziel --autor <name>          die nächste offene Front im Bereich des Machers, mit ihrem Wort
//   node scripts/werkbank.cjs nerv [<glied,glied> | lerne]  DER NERV: feuert die berührten Glieder der Statik und spricht ihr Rot in die Welt
//   node scripts/werkbank.cjs reflex [<datei …>]           DER REFLEX OHNE WELT: die Glieder der Vorab-Statik, deren Feld die Bücher berührt
//                                                           (ohne Bücher die geänderten des Baums), Rot = Exit 1
//   node scripts/werkbank.cjs pop [--eigen] | pop --selbsttest  DER POP am Schirm (gate:pop)
//   node scripts/werkbank.cjs wirt [--gib] [--heap] | wirt --selbsttest  DIE WIRT-WACHE: jeder Haken am Wirt (r, Prototyp, r.state, window)
//   node scripts/werkbank.cjs gpu-tod [--stunden 12]       die Ereignisse der Karte im System-Log (nvlddmkm, Display) gegen das Log der Tür
//   node scripts/werkbank.cjs erwachen                     DAS GERÄT ERWACHT: die Dienste außerhalb jeder Sitzung heben (scripts/lib/erwachen.cjs)
//   node scripts/werkbank.cjs uebergabe --port <tür>       DIE TÜR ÜBERGIBT SICH an ihren Nachfolger mit dem neuen Code, die Welt lädt nicht
//   node scripts/werkbank.cjs hilfe [<befehl>|<wort>] | hilfe --selbsttest  DIE HILFE: ohne Wort das Register (eine Zeile je Befehl),
//                                                           ein Befehl seine Zeilen hier, ein Wort (serie, zurueck, Tür) jeder Block, der es trägt;
//                                                           jede Absage nennt dieselben (scripts/lib/absage.cjs) — der Selbsttest fragt jeden
//                                                           Befehl ohne Argument (Stapel = ROT)
//   node scripts/werkbank.cjs wo <wort>                     EIN WORT → SEIN BLOCK (Datei, von, Spanne): EIN Read statt Grep (scripts/lib/brief.cjs)
//   node scripts/werkbank.cjs mappe [<macher>] [--port <tür>] DIE MAPPE: je IPERKA-Buchstabe das Blatt, die Bilder, Soll ↔ Ist (scripts/lib/mappe.cjs)
//   node scripts/werkbank.cjs dort --geraet <omen|gtx|radeon> <befehl …>  DER BEFEHL AM FREMDEN GERÄT über seinen Wächter
//   node scripts/werkbank.cjs teilen …                      DAS TEILEN EINES WERKS (Urteil, Empfang als Werk-Code); `teilen --selbsttest`
//   node scripts/werkbank.cjs horizont <bild.png> --auge-km <h>  DER HORIZONT-LESER an einem gespeicherten Bild (Bildwinkel aus seiner abnahme.json)
//   node scripts/werkbank.cjs lebewesen tier|leib [<art|name|beruf>] [--sied <siedlung>]  DER EINE FINDER DER LEBEWESEN
//   node scripts/werkbank.cjs zeugen [--aus <log,…>]        DIE STEHENDEN BRÜCHE: welches Buch wie oft vor dem Kopf brach
//   node scripts/werkbank.cjs reload | status | stop
//
// DIE MESS-SERIE: jeder `start` fährt ein eigenes Browser-Profil (ERST-Boot), jedes `reload` einen ZWEIT-Boot; `--serie <name>`
// hält das Profil unter artifacts/werkbank/profil-<name>. `start --echt [--seite <url>]` fährt die ECHTE GPU im Fenster gegen den
// save-server (`npm start`, :4312), ohne `--echt` headless an der Weiche des Start-Rezepts (`[linse-gpu]` nennt den Adapter);
// Zeit-Urteile (band, gpu-bank) zählen nur mit `--echt` unter dem GPU-Schloss. `bild` nimmt py/ly mit `+` über dem Boden.
"use strict";
// DER BYTECODE BLEIBT (platz3, A22b; TypeScript PR 59720, 2024: tsserver-Start 150,9 → 77,2 ms mit dem Compile-Cache von Node 22.8): jedes
// Modul nach dieser Zeile liest V8 aus dem Cache auf der Platte (Schlüssel: Inhalt und Node-Version — ein Gedächtnis, nie falsch) statt es
// je Griff neu zu kompilieren; diese Datei selbst cacht der Faden der Hand (raum-halter.cjs `handStand`), bevor er sie lädt
require("module").enableCompileCache?.();
// DIE HAND IST DER EINE WEG (platz6 9.12., Schlange A22 Lauf 3; scripts/lib/raum-halter.cjs `handPflicht`): ein Griff der Welt aus dem Baum
// eines Machers, dessen Heim an einem anderen Gerät liegt, verweigert hier, VOR jedem Modul der Werkbank, und nennt den Griff der Hand
{
    const nein = require("./lib/raum-halter.cjs").handPflichtAmEingang(require("path").resolve(__dirname, ".."), process.argv.slice(2));
    if (nein) {
        console.error(`HAND · ${nein}`);
        process.exit(2);
    }
}
require("./lib/kein-fenster.cjs"); // KEIN FENSTER: kein Kind dieses Werkzeugs öffnet eine Konsole (Schöpfer 4.12.: „du basht 100 fenster“)
// EIN NAME, EINE SCHREIBWEISE (platz6, A161): git quotet Pfade mit Umlaut („Gew\303\244chshaus.jpg“) — jedes git-Kind der Werkbank
// (Griffe, Wand des Bilds, Haken) erbt hier core.quotePath=false und liest den Namen, wie er auf der Platte steht
if (!Object.keys(process.env).some((k) => /^GIT_CONFIG_KEY_\d+$/.test(k) && process.env[k] === "core.quotePath")) {
    const n = Number(process.env.GIT_CONFIG_COUNT) || 0;
    process.env.GIT_CONFIG_COUNT = String(n + 1);
    process.env[`GIT_CONFIG_KEY_${n}`] = "core.quotePath";
    process.env[`GIT_CONFIG_VALUE_${n}`] = "false";
}
const path = require("path");
// KEIN GRIFF SCHREIBT RELATIV ZUM CWD (platz7, A139; Koordinator 15.12.: zwei Streu-Zeilen im Heim-Baum aus einem relativen Pfad): ein
// relativer Pfad jedes Griffs (`--datei`, `--ordner`, `-F`, jede Ablage) meint den Baum DIESER Werkbank, nie das Verzeichnis der Hand
// — im Faden der Hand (raum-halter.cjs handGeladenMelden, ein Worker) wirft chdir ERR_WORKER_UNSUPPORTED_OPERATION; dort setzt
// der Prozess der Hand das Verzeichnis (platz6 15.12., FUND 3ce1c8cd87)
if (require("worker_threads").isMainThread) process.chdir(path.resolve(__dirname, ".."));
// DIE TEILE DER WERKBANK (platz8, A24a; Yang et al. 2024, SWE-agent: das Fenster von 100 Zeilen löst 18,0 % gegen 12,7 % der ganzen
// Datei): der Griff liest EINE Datei unter 50 KB statt 2,4 MB — jeder Teil (scripts/lib/werkbank-*.cjs) legt beim Laden seine Namen in
// werkbank-namen.cjs, nach dem letzten bindet jeder die Namen der anderen; `node scripts/werkbank.cjs wo <wort>` nennt den Teil
const WERKBANK_NAMEN = require("./lib/werkbank-namen.cjs");
const WERKBANK_TEILE = ["werkbank-band-einschwingen","werkbank-pop-gang","werkbank-treppe-schritt","werkbank-treppe-selbsttest","werkbank-tausch-wache-bilder","werkbank-tuer-wache","werkbank-tuer-wache-selbsttest","werkbank-starte","werkbank-folge-urteil","werkbank-strom-seite","werkbank-portraet-setzen","werkbank-schau-selbsttest","werkbank-zug-ganz-selbsttest","werkbank-stamm-regel-selbsttest","werkbank-folge-stand","werkbank-ankunft-still-selbsttest","werkbank-welt-heilen-selbsttest","werkbank-lande-abnahme","werkbank-namen-leser","werkbank-lande-befehl","werkbank-lande-selbsttest","werkbank-folge-schritt","werkbank-folge-nachlese-selbsttest","werkbank-folge-befehl","werkbank-tuer-uebergeben","werkbank-reflex-start","werkbank-zug-glied-selbsttest","werkbank-tausch-aus","werkbank-blick-befehl","werkbank-studio-ruhe","werkbank-studio-bogen","werkbank-studio-halter","werkbank-studio-befehl","werkbank-studio-selbsttest","werkbank-werk-baum","werkbank-werk-geraet-stand","werkbank-buch-wache","werkbank-wort-griff","werkbank-hilfe-befehl"].map((t) => path.join(__dirname, "lib", t + ".cjs")); // prettier-ignore
Object.assign(WERKBANK_NAMEN, { SKRIPTE: __dirname, WERKBANK: __filename, WERKBANK_TEILE });
for (const t of WERKBANK_TEILE) require(t);
for (const t of WERKBANK_TEILE) require(t).binden();
const { AA, AU, Absage, BAND, DIAET, FAHRT_LIB, FLUSS_MS, GPU_TOD, HALTER_LIB, HL, KALT_WEG, KOPF_NACH, LEBEWESEN, LEITER_WORT, LL, MACHER_LINIE, NERV_DIENST, PORT, REFLEX, SCHAU_DING_TEXT, SELBST, SICHT, SK, SP, STAMM_BUCH, SW_LIB, TUER_HEISS, WACHE, WERK_HL, WERK_PROZESS, WERK_WUNDEN, WL, WUNDEN_BEFEHLE, WW, ZL, abdruckBefehl, ablage, ablageIn, ableitungUrteil, abnahmeBuchen, abnahmePatchGetauscht, argv, aufWort, ausDatei, autorName, befehlArgv, befehlUrteil, bildBeleg, bildLast, bildNervSelbsttest, blickBefehl, blickSelbsttest, boeSelbsttest, briefDesRufers, buchBefehl, buchWache, buehneSelbsttest, dateiAb, dortBefehl, eErbeNein, eigeneWelt, endeMit, ergebnis, erwachenBefehl, evalName, evalRuf, fahrtBefehl, fernHost, folgeBefehl, folgeUrteil, frontBereich, frontenLesen, fs, geraetHierSelbsttest, geraetStillSelbsttest, gitDa, gitKennung, gitRuf, gitText, gliedName, gliederStand, gpuSelbsttestAlle, gpuTodLesen, gpuTodLog, gpuTodSelbsttest, gpuTodZuordnen, groesseWechsel, groesseWechselSelbsttest, hakenSetzen, halterNein, hat, hauptLauf, hilfeBefehl, hilfeZu, bildPoseLesen, horizontZeile, istSoll, jsonAb, jsonLesen, jsonSchreiben, kOrtLos, kachelLoch, kachelLochSelbsttest, kaltBuecher, kaltNein, kaltTauschSelbsttest, kaltWort, karteMappeBefehl, karteStand, kerneKalt, klonWert, kopfBefehl, kopfKann, ladeOrtMutanten, ladeOrtSelbsttest, landeBefehl, landeSelbsttest, landungenBild, leiternAmBuch, linieRote, macherDerLinie, mappeGriff, masseWechsel, nachreichImpuls, nachreichLauf, nachreichZeilen, nahFolgtSelbsttest, nahtZeile, nebenRuf, nervBefehl, nervDrucken, nervEigen, nervGlied, nervLesen, nervSelbsttest, opt, platzEnde, pngDatei, popGang, portVorWeltSelbsttest, portraet, praegeBefehl, praegeFaelle, profilVorStartSelbsttest, prozessJetzt, raumUrteilSelbsttest, rauschSelbsttest, referenzAlsBild, reflexEnde, reflexPlan, reflexStart, reiseBefehl, root, rotTaeterSelbsttest, rufGlied, rufNeben, rufTuer, rufUhrAn, rufe, saisonWort, schauDruck, schauSelbsttest, schrittNervSelbsttest, schrittText, schussSelbsttest, seitenTeile, selbsttestEnde, sprossenWechsel, stammLib, stammRegelSelbsttest, standKontrolle, standKontrolleSelbsttest, starte, stichSeiteSelbsttest, stimmeNeu, stromDerTuer, stromKann, stromUrteil, studioBefehl, studioHalter, studioSelbsttest, stundeWort, stundeZeile, tauschAus, tauschAusBaum, tauschAusSelbsttest, tauschDiff, tauschUrteil, teilenBefehl, teilenSelbsttestGanz, treueLicht, treueLichtSelbsttest, tuerOrt, tuerUebergeben, tuerWacheSelbsttest, tuerWegeSelbsttest, uhrSelbsttest, umstellen, unterStimme, urteilBefehl, urteilEnde, urteilLeitern, urteilVon, wacheBaumWahl, wacheBefehlSelbsttest, wacheNervSelbsttest, weltStimme, weltZustand, werkBlob, werkJson, werkOffenSelbsttest, werkStandSelbsttest, werkVor, werkbankRuf, wortGriff, worteKopf, wundenKopf, wundenZeilen, wurfWechsel, wurfWechselSelbsttest, zeugenGriff, zeugenSelbsttest, zugGanzSelbsttest, zugGliedSelbsttest, zugKaltSelbsttest, zugOrdnungSelbsttest, zugReihe } = WERKBANK_NAMEN; // prettier-ignore
// (werkzeug2 A37) DER MESSER DES LAUFS: das Tor P legt die Messer des Blatts mit dem Schlüssel des Laufs (die Heim-Datei des Briefs) neben
// das Vorher-Bild (scripts/lib/mappe.cjs `vorherDatei`), der erste Tausch füllt ihr Vorher — ein Gedächtnis, dessen Schlüssel der Lauf ist
const S0 = () => require("./lib/schritt.cjs");
const messerDatei = (baum, wer) => require("path").join(baum, "artifacts", "werkbank", `${wer}.messer.json`);
function messerLies(baum, wer) {
    const h = require("./lib/welt-boot.cjs").heimLesen(baum);
    const lauf = h && h.macher === wer && Array.isArray(h.schluessel) && h.schluessel.length ? h.schluessel.join(",") : null;
    let stand = null;
    try { const j = JSON.parse(require("fs").readFileSync(messerDatei(baum, wer), "utf8")); stand = j && j.lauf === lauf && Array.isArray(j.messer) ? j : null; } catch { stand = null; } // prettier-ignore
    return { lauf, stand };
}
function messerFest(baum, wer, stand) {
    const fs = require("fs"), d = messerDatei(baum, wer); // prettier-ignore
    fs.mkdirSync(require("path").dirname(d), { recursive: true });
    fs.writeFileSync(d, JSON.stringify(stand, null, 1));
}
// (liest) DAS VORHER EINES MESSERS: ein Griff „lies …“ an der Tür (vor dem Tausch, also das Bild ohne das Werk), ein Beleg als Datei des
// Baums oder `<rev>:<datei>` (Größe und Blob) → {wert} oder {nein: Grund}
async function messerNehmen(baum, griff) {
    const g = require("./lib/schritt.cjs").messerGriff(griff);
    if (!g) return { nein: "weder Griff noch Beleg" };
    if (g.art === "lies") {
        const o = await rufe("/lesen", { code: /\breturn\b/.test(g.code) ? g.code : `return (${g.code})` }).catch((e) => ({ fehler: e.message }));
        return o && !o.fehler && o.ergebnis !== undefined ? { wert: o.ergebnis } : { nein: `lies an der Tür: ${String((o && o.fehler) || "kein Ergebnis").slice(0, 120)}` }; // prettier-ignore
    }
    // (werkzeug2 A91) der blinde Beobachter der Epoche liest den gebauten Umriss dieses Baums gegen die datierten Hüllen in node (scripts/lib/schritt.cjs `epocheBlindMessen`)
    if (g.art === "blind") {
        try {
            const r = S0().epocheBlindMessen(require("./lib/welt-boot.cjs").studioKern("vehicle-core.js", "__vehicleCore"));
            return Number.isFinite(r.wert) ? { wert: r.wert } : { nein: "der blinde Beobachter fand keine Probe" };
        } catch (e) {
            return { nein: `blind epoche: ${String(e.message).slice(0, 120)}` };
        }
    }
    const { execFileSync } = require("child_process");
    try {
        if (g.rev) return { wert: { beleg: `${g.rev}:${g.datei}`, blob: execFileSync("git", ["rev-parse", `${g.rev}:${g.datei}`], { cwd: baum, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() } }; // prettier-ignore
        const p = require("path").resolve(baum, g.datei);
        return { wert: { beleg: g.datei, bytes: require("fs").statSync(p).size } };
    } catch {
        return { nein: `Beleg ${g.rev ? `${g.rev}:` : ""}${g.datei} fehlt` };
    }
}
// DAS BILD DES INNEREN AKTS, wie tief die Schau es legt (platz7 A139, platz3 Akt 10686): ein fernes `/bild` fährt die Tür als Schau
// (werkbank-starte `fern` → `/schau` mit innen `/bild`), der Name liegt dann in `o.innen.innen.datei` — die EINE Stelle, die ihn liest;
// mit ihm der Sprung der Uhr (`stunde`, uhrUrteil der Tür), der in der auf 2000 Zeichen gekappten Antwort sonst unterginge
function probeInnenBild(o) {
    const aus = { datei: null, stunde: null };
    for (let x = o && o.innen, i = 0; x && typeof x === "object" && i < 4; x = x.innen, i++) {
        if (!aus.datei && x.datei) aus.datei = String(x.datei);
        if (!aus.stunde && x.stunde) aus.stunde = x.stunde;
    }
    return aus;
}
function probeInnenBildSelbsttest() {
    const f = [];
    if (probeInnenBild({ innen: { datei: "a.png" } }).datei !== "a.png") f.push("das Bild am nahen Ort (o.innen.datei) kommt nicht heim");
    const fern = probeInnenBild({ innen: { ziel: "776 -204", innen: { datei: "b.png", stunde: { zeile: "UHR +10 J" } } } });
    if (fern.datei !== "b.png") f.push("das Bild der fernen Schau (o.innen.innen.datei) kommt nicht heim");
    if (!fern.stunde || fern.stunde.zeile !== "UHR +10 J") f.push("der Sprung der Uhr im inneren Bild bleibt ungenannt");
    if (probeInnenBild({ innen: { fehler: "x" } }).datei !== null || probeInnenBild({}).datei !== null) f.push("ein Akt ohne Bild nennt ein Bild");
    return f;
}
hauptLauf(async () => {
    const cmd = argv[0];
    // DAS GESAGTE (platz6, Schlange A24): die Antwort an einen Macher nennt nur, was dieser Lauf noch nicht las — 27 % jeder Antwort
    // standen wörtlich schon in einer früheren (45 Läufe 9.12.); der Lauf beginnt mit dem Zug seiner Zeile (`brief` ohne `--fuenf`)
    if (!SELBST && !hat("wache")) require("./lib/haushalt.cjs").gesagtAnlegen({ autor: process.env.WERKBANK_AUTOR, cmd, frisch: cmd === "brief" && !hat("fuenf") }); // prettier-ignore
    // tausch und probe tragen die Uhr immer, jeder andere kurze Griff ab FLUSS_MS; was hängt (Folge, Tür, Ohr), trägt keine
    if (!SELBST && cmd && !["start", "folge", "erwachen", "reflex"].includes(cmd) && !hat("warte") && !hat("wache")) rufUhrAn(argv.filter((x, i) => x !== "--port" && argv[i - 1] !== "--port").join(" ").slice(0, 80), ["tausch", "probe"].includes(cmd) || process.env.WERKBANK_GANZ ? 0 : FLUSS_MS); // prettier-ignore
    rufGlied("Laden");
    if (["start", "folge", "reflex"].includes(cmd) && !SELBST) hakenSetzen();
    // DER WUNDEN-KOPF: jede Antwort an einen Autor beginnt mit seinen offenen Wunden (nie am Wächter selbst, nie im Selbsttest)
    // DAS BILD VOR DEM KOPF (tuer3, Runde 2: Speichern → Bild über den Raum 14,0 s, davon der Wunden-Kopf 1,8 s vor dem ersten Byte):
    // ein Studio-Ruf an ein anderes Gerät druckt Wunden und Worte nach seinem Bild (`studioFern`) — gelesen werden sie wie sonst
    KOPF_NACH.an = cmd === "studio" && !SELBST && !!argv[1] && !argv[1].startsWith("--") && (hat("gast-hier") || !!fernHost());
    // (platz8, A134) der Kopf steht vor der ersten Zeile des Griffs, eine Absage vor ihm (welt-boot.cjs `kopfHalten`); wer hängt
    // (`--warte`, das Ohr), druckt ihn sofort
    const kopfDruck = (k) => (hat("warte") || ["start", "folge", "erwachen"].includes(cmd) ? k() : require("./lib/welt-boot.cjs").kopfHalten(k)); // prettier-ignore
    kopfDruck(() => {
        if (WUNDEN_BEFEHLE.has(cmd) && !SELBST && !hat("wache") && !KOPF_NACH.an) wundenKopf();
        rufGlied("Wunden");
        // DAS WORT AN DEN RUFER (scripts/lib/wort.cjs): vorn in JEDER Antwort an einen Macher, gelesen = quittiert (nie am Wächter, in der Folge)
        if (!SELBST && !hat("wache") && !["wort", "fund", "start", "folge", "erwachen"].includes(cmd) && !KOPF_NACH.an) worteKopf();
        rufGlied("Worte");
    });
    // DIE STEHENDE WELT DES GERÄTS (Meister 23:38): die Folge schreibt den Port der Welt, der sie folgt, an DIE Stelle, an der der Haken
    // ihn liest (`git config werkbank.welt`, neben core.hooksPath, alle Bäume des Klons) — nie ein fester Port im Haken
    if (cmd === "folge" && !SELBST) gitRuf("config", "werkbank.welt", String(PORT));
    // DAS REZEPT DER FOLGE (dienst 1): ihr Baum und ihr Aufruf stehen neben dem Port — `erwachen` hebt sie damit an jedem Gerät, nie aus dem Gedächtnis
    if (cmd === "folge" && !SELBST && !hat("einmal")) gitRuf("config", "werkbank.weltbaum", path.resolve(root).replace(/\\/g, "/")), gitRuf("config", "werkbank.folge", argv.join(" ")); // prettier-ignore
    // DAS GERÄT ERWACHT VON SELBST (scripts/lib/erwachen.cjs): Dienste außerhalb jeder Sitzung heben, die Aufgabe des Geräts, der Haupt-Klon, der Haushalt
    if (cmd === "erwachen") return erwachenBefehl();
    if (cmd === "start" && SELBST) return selbsttestEnde([...profilVorStartSelbsttest(), ...(await portVorWeltSelbsttest()), ...(await ladeOrtSelbsttest()), ...(await ladeOrtMutanten())], "die Übergabe fasst das Profil des lebenden Browsers nie an (Preferences byte-gleich, Sessions bleibt, serieNeu aus der alten Tür); der Start räumt die alte Sitzung; jede Ladung behält den Ort des Spielers (kalter Weg der Folge, Weg von Hand, Heilung; der Ursprung fällt auf den Start-Ort); die Geschichte spielt nie einen Blob, dessen Datei die Linie seit dem Tausch bewegte (658ae726 aus git), eine Ankunft mit Wurf je Takt lädt nach 3 Takten ganz; vier Mutanten ROT"); // prettier-ignore
    if (cmd === "start") return starte();
    // der Autor des Akts (die EINE Tür): `--autor`, `WERKBANK_AUTOR` — die Folge heißt IMMER „folge“ (A134 platz5: mit geerbtem Namen, z. B.
    // „omen“, stand ihr eval 158 s hinten in der Reihe der Tür, statt vor jedem Griff zu fahren; tuer-wege.cjs GLIED_IMMER)
    if (cmd === "folge") process.env.WERKBANK_AUTOR = "folge";
    // DER NAME IST PFLICHT, wer eine OFFENE Welt beim Port ruft (3.12.: die Akte am Meister hießen „unbenannt“ — welt-boot
    // `werkbankAutor` fiel still auf das Wort zurück, kein Macher setzte ihn): ohne `--autor`/`WERKBANK_AUTOR` hält der Ruf vor
    // dem ersten Griff. Frei: die eigene Welt (`--eigen`, das Tor der Gates ruft über WERKBANK_PORT), der Selbsttest, CI
    const autor = autorName();
    if ((argv.includes("--port") || argv.includes("--geraet")) && !hat("eigen") && !SELBST && !process.env.CI && !["start", "abdruck", "wer", "ziel", "urteil"].includes(cmd) && (!autor || autor === "unbenannt"))
        throw new Absage(`${cmd}: der Rufer trägt keinen Namen — \`--autor <name>\` oder WERKBANK_AUTOR=<name> (dein Präfix auf der Linie: leib, wege, holz, karte …); die Welt bleibt unberührt`); // prettier-ignore
    const a = argv.slice(1).filter((x, i, arr) => !x.startsWith("--") && !(i > 0 && arr[i - 1].startsWith("--")));
    // DIE HILFE (`hilfe [<befehl>]`): die Zeilen des Befehls im Kopf dieser Datei; `hilfe --selbsttest` die Probe der Fragen
    if (cmd === "hilfe") return hilfeBefehl(a);
    let o;
    // DER STUDIO-GRIFF (`studioBefehl`): die leichte Seite eines Studios ohne Welt — der Werktisch; die Welt ist die Abnahme
    if (cmd === "studio" && SELBST) return selbsttestEnde(studioSelbsttest(), "der Studio-Griff nimmt nur Namen unter worlds/ mit index.html (kein Pfad hinaus, kein leerer), sieht die geänderte, verschwundene und entstandene Datei, nie die gleiche, und fährt EINEN Zug erst nach 150 ms Ruhe; Sichten und Maß lesen sich, ROT außerhalb des Bands"); // prettier-ignore
    if (cmd === "studio") return hat("halter") ? studioHalter() : studioBefehl(a);
    // DAS HAUPTBUCH DER WERKSTATT (`buchBefehl`): die Tabelle aus der lebenden Welt; `--wache` ist der Wächter des Geräts
    if (cmd === "buch" && SELBST) return selbsttestEnde([...bildNervSelbsttest(), ...wacheNervSelbsttest(), ...(bildNervSelbsttest("eine").length ? [] : ["Mutante „eine Lesung genügt“ blieb grün — der Nerv des Bilds feuert am Rauschen"]), ...(wacheBaumWahl(["", null, "C:/linie"], (p) => /linie$/.test(p)) === path.resolve("C:/linie") && wacheBaumWahl([null, ""], () => true) === null ? [] : ["wacheBaumWahl: ohne Baum der Linie fiel die Wahl auf einen anderen"]), ...raumUrteilSelbsttest(), ...geraetHierSelbsttest(), ...(geraetHierSelbsttest(true).length ? [] : ["Mutante (ein Slave ohne hier zeigt alle Kacheln) blieb grün — die Linse sieht das unbekannte Gerät nicht"]), ...werkStandSelbsttest(), ...["generation", "taub", "sieb", "zug"].filter((m) => !werkStandSelbsttest(m).length).map((m) => `Mutante „${m}“ blieb grün — der Selbsttest der Übergabe sieht sie nicht`), ...(await werkOffenSelbsttest())], "der Stand eines älteren Wächters ersetzt den eines jüngeren nie, ein leerer Stand ohne Ende seiner Macher lässt den Nerv der Stetigkeit feuern; ein Slave ohne hier zeigt keine fremde Kachel, nur „Gerät unbekannt“, mit hier sein Gerät, der Meister alle; offen ist nur die ungelandete eigene Änderung (rebast auf FETCH_HEAD bei altem origin/welt: nur die eigene Datei; ein checkout über fremde Landungen: nichts; derselbe ungelandete Schnitt in zwei Bäumen: beide); der Wächter erkennt die Seite ohne Raum (Profil gelöscht, Wunsch ohne Sockel, dem Dienst unbekannt) als Wunde mit Neu-Beitritt, den ringenden Sockel als Wort ohne Eingriff, die haltende Seite als still; ein gelandeter Macher reist als „beendet · Kopf“, ein 10 min stiller als „still“, nie als Arbeiter, ein frischer Checkout nie als beendet"); // prettier-ignore
    if (cmd === "buch") return hat("wache") ? buchWache() : buchBefehl();
    // DER BRIEF ALS GRIFF (scripts/lib/brief.cjs, brief1 5.12.): der stehende Teil eines Briefs aus den Quellen, die fünf Fächer leer
    if (cmd === "wo") return require("./lib/brief.cjs").woBefehl(root, argv.slice(1)); // (ankunft2, A24a) ein Wort → sein Block: EIN Read statt Grep + geratenes limit
    if (cmd === "ort" && (argv.includes("--wo") || SELBST)) return require("./lib/werkbank-ort.cjs").ortBefehl(argv.slice(1), { selbsttestEnde }); // der Ort des Gegenstands aus der Funktion des Kerns (A58); ohne --wo das Wissen am Ort (unten)
    if (cmd === "referenz") return require("./lib/referenz.cjs").referenzBefehl(argv.slice(1), { root, selbsttestEnde }); // die Quelle als Zeile, das Bild im Speicher des Geräts (fluss 34)
    if (cmd === "brief" && SELBST) return selbsttestEnde(require("./lib/brief.cjs").briefSelbsttest(), "die Baum-Zeile nennt bei Arbeit nie den Wechsel (brief-takt, brief-werk, brief-fluss; Mutante wechsel-immer fällt), der Betrieb trägt jede seiner Regeln (11 seit werk19: Selbsttest-Pflicht und „kaltes Laden ist nie Abnahme“ fielen); die Rolle, nie das Wort (werk 11): die Fünfzeiler werk9/werk10/werk11 gelten ohne ROTE Fach-Zeile, 2 Abnahmen mit Neu-Laden fallen, 5 ROT-Urteile zählen, 4 Prosa-Zeilen nie (die Zählung „ROT 0 -> 1“ im Betreff eines Kopfs ist ein Maß), 4 Mutanten fallen"); // prettier-ignore
    if (cmd === "brief") {
        if (hat("blaetter")) gitRuf("config", "werkbank.blaetter", String(opt("--blaetter", "")).replace(/\\/g, "/"));
        const tuer = hat("port") ? PORT : 0; // ohne `--port` die stehende Welt des Geräts (git config werkbank.welt)
        const lies = (port, code, ms) => werkbankRuf(port, "/lesen", { code }, AbortSignal.timeout(ms));
        // DAS AUFWACH-BLATT DES KOORDINATORS (werk21, scripts/lib/brief.cjs `briefKoordinator`): EIN Ruf, aus dem Stand gerechnet
        // DIE LAST OHNE BRIEF (tuer3, brief.cjs `lastTafel`): beide Türen, die lebenden Plätze, die toten beim Namen — kein Platz, kein Eintrag
        if (a[0] === "last") return console.log(await require("./lib/brief.cjs").lastTafel({ aktVon: require("./lib/welt-boot.cjs").aktVon, port: tuer || Number(klonWert("werkbank.welt")) || PORT })); // prettier-ignore
        if (a[0] === "koordinator") return console.log(await require("./lib/brief.cjs").briefKoordinator({ root, port: tuer, lies, ruf: (port, weg, last, ms) => werkbankRuf(port, weg, last, AbortSignal.timeout(ms)) })); // prettier-ignore
        // `aktVon` (tuer1): beide Türen nach Last fragen — die Heim-Tür des Machers und das Schloss seines Baums (brief.cjs `heimBestimmen`)
        const ctx = { root, baum: opt("--baum", ""), blaetter: opt("--blaetter", ""), fuenf: opt("--fuenf", ""), name: opt("--name", ""), auf: opt("--auf", ""), port: tuer, lies, aktVon: require("./lib/welt-boot.cjs").aktVon, wundenBlatt: WERK_WUNDEN, wundenZeilen, nervEigen, werkVor, leiterWort: LEITER_WORT, landungen: landungenBild(), glied: rufGlied }; // prettier-ignore
        return console.log(await require("./lib/brief.cjs").brief(a[0], ctx));
    }
    // DER IPERKA-STAND (scripts/lib/schritt.cjs): `schritt <I|P|E|R|K|A> "<zeile>"` nennt der Tür den Übergang, `schritt --an <autor>
    // "<zeile>"` legt dem Macher eine Zeile vor seine nächste Antwort, `schritte` druckt alle Macher des Geräts (`/akt` → `schritte`)
    if (cmd === "schritt" && SELBST) return selbsttestEnde([...require("./lib/schritt.cjs").schrittSelbsttest(), ...S0().epocheBlindSelbsttest(require("./lib/welt-boot.cjs").studioKern("vehicle-core.js", "__vehicleCore")), ...uhrSelbsttest(), ...(await require("./lib/schritt.cjs").ratscheSelbsttest())], "die Ratsche legt den Stand jedes Tors als Kopf in den Zweig des Platzes und der Brief legt ihn dem Nachfolger auf (Tor mit Werk · ohne Werk · fremder Baum · schon gelandet · eigene Änderungen · nie rückwärts, der ferne Kopf wird Vater · der Haken lässt den Platz-Zweig ohne Wand · ein alter Spiegel holt und schiebt vorwärts · die Pflege schreibt den Pack-Index neu, sobald mehr als 64 Packs jünger sind · ein Kopf, den ein jüngerer gelandeter Lauf der Zeile überholte, legt nie auf);jeder Griff über 2 s nennt sein längstes Glied, darunter schweigt die Uhr;der erste Zug nach E ist R, drei Züge ohne Ziel stellen A? mit EINER Zeile, ein Zug ohne Ruf ist R, die Arten der Akte setzen den Buchstaben (lesen I · Tausch R · Bild K, nie über A?), die Zeile des Koordinators kommt genau einmal, ein Buchstabe älter als 30 min trägt ALT (`lang`); das Blatt als Zeile („a | b ; c“) gleicht dem JSON, die fälligen Blätter ohne Blatt stehen beim Namen (ein abgeleiteter Buchstabe zählt nie als gegangen), ein Blatt ohne Zeile reicht nach, ohne den Stand zu rücken, die fünf Zeilen des Briefs tragen den Ort ins rote Wort"); // prettier-ignore
    // DER HAUSHALT (brief2 6.12.): `haushalt` die Tafel aller Geräte aus dem Blatt des Wächters; `haushalt eiche <prozent> <hh:mm>` EIN
    // Akt je Fenster mit den zwei Zahlen der App des Kontos — Reset und „USD je Prozent“, danach zählt das System allein (die Eichung
    // reist im Stand des Wächters zu allen Geräten)
    if (cmd === "haushalt") {
        const HL = require("./lib/haushalt.cjs");
        if (SELBST) return selbsttestEnde(HL.haushaltSelbsttest(), "eine Antwort wiegt in USD nach der Preisliste (Cache-Lesen, Cache-Schreiben 5 min/1 h, Ausgabe), Zeilen ohne Antwort und synthetische zählen nicht, das Fenster endet am geeichten Reset und beginnt danach mit der ersten Antwort, der Platz für Macher rechnet aus dem Teil des Geräts nach seinem Deckel (4/9 · 3/9 · 2/9), ein Macher, dessen letzte Antwort den Zug endete, läuft nicht"); // prettier-ignore
        const blatt = werkJson(WERK_HL().HAUSHALT_BLATT);
        // die Wörter OHNE Schalter und ihre Werte (`a`; Koordinator 7.12.: „haushalt eiche 5 12.12. 22:00 --port 4496“ las 4496 als Teil des Resets)
        if (a[0] === "eiche") {
            const p = a[1] == null || a[1] === "" ? NaN : Number(String(a[1]).replace(",", "."));
            const jetzt = Date.now();
            const R = HL.eicheReset(a.slice(2), jetzt); // „hh:mm“ oder das Wochen-Fenster „TT.MM. hh:mm“
            if (R.fehler) throw new Absage(R.fehler);
            const reset = R.reset;
            const ich = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
            const altE = werkJson(WERK_HL().HAUSHALT_EICHE) || (blatt && blatt.eiche) || null;
            // die Woche zählt seit dem Anker der vorigen Eichung derselben Woche (sonst nichts: 0 % braucht keine Summe)
            const anker = HL.eicheWoche({ fensterMs: R.fensterMs }) ? (altE && altE.reset === reset && HL.eicheWoche(altE) ? altE.beginn : jetzt) : null;
            const eigen = HL.haushaltLeser().lies(jetzt, anker != null ? { reset, fensterMs: R.fensterMs, beginn: anker } : { reset }).usd;
            // die anderen Geräte nur mit ihrem Verbrauch IN diesem Fenster (ein Blatt von vor dem Reset trüge das alte)
            const fremd = Object.entries((blatt && blatt.geraete) || {}).filter(([g, G]) => g !== ich && G && Number.isFinite(G.usd) && !(Number.isFinite(G.ende) && G.ende <= jetzt)).reduce((s, [, G]) => s + G.usd, 0); // prettier-ignore
            const E = HL.haushaltEiche(p, reset, eigen + (anker === jetzt ? 0 : fremd), altE, jetzt, ich, R.fensterMs); // der neue Anker einer Woche hat noch keinen Verbrauch
            if (E.fehler) throw new Absage(E.fehler);
            const eiche = E.eiche;
            fs.writeFileSync(WERK_HL().HAUSHALT_EICHE, JSON.stringify(eiche));
            const woche = HL.eicheWoche(eiche) ? `Wochen-Fenster bis ${new Date(reset).toLocaleString("de-DE", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}` : `Reset ${a.slice(2).join(" ")}`; // prettier-ignore
            console.log(`HAUSHALT GEEICHT: ${p} % bei ${HL.usdText(eiche.usdAlle)} aller Geräte (dieses ${HL.usdText(eigen)}) → 1 % ≈ ${eiche.jeProzent ? HL.usdText(eiche.jeProzent) : "— (fehlt bis zur nächsten Eichung über " + p + " %)"}${p === 0 && eiche.jeProzent ? " (weitergetragen von der vorigen Eichung)" : ""} · ${woche} — der Wächter trägt es ab seinem nächsten Abgleich zu allen Geräten`); // prettier-ignore
            return null;
        }
        // DER DECKEL ist das Wort des Schöpfers und steht im Baum (werk 18, scripts/lib/haushalt.cjs `DECKEL`): gelesen, nie gesetzt
        if (argv[1] === "deckel") {
            if (argv[2] !== undefined) throw new Absage("haushalt deckel: der Deckel ist das Wort des Schöpfers — er steht in scripts/lib/haushalt.cjs `DECKEL` und ändert sich nur mit einem Kopf, dessen Rumpf sein Wort wörtlich mit Datum trägt"); // prettier-ignore
            return console.log(`HAUSHALT · Deckel (scripts/lib/haushalt.cjs \`DECKEL\`): ${Object.entries(WERK_HL().DECKEL).map(([g, n]) => `${g} ${n}`).join(" · ")}`); // prettier-ignore
        }
        // DAS JOURNAL DER JÜNGSTEN MACHER (platz8 10.12., Schlange A24a): dieselbe Zeile, die `brief koordinator` druckt, ohne den Brief —
        // `haushalt journal [n]` je Macher seine Stufen (Züge · Dollar) und was er bis zum ersten `schritt I` las (Züge · Tokens)
        if (argv[1] === "journal") {
            // (platz8, A24a) `haushalt journal --nach <kopf>`: die K-Zeilen des Zeilen-Solls aus den Läufen anderer Plätze nach dem Kopf
            const iN = argv.indexOf("--nach");
            if (iN > 0) {
                const kopf = String(argv[iN + 1] || "");
                const r = require("child_process").spawnSync("git", ["log", "-1", "--format=%ct", kopf], { encoding: "utf8" });
                const kopfMs = Number(String(r.stdout || "").trim()) * 1000;
                if (!/^[\w./-]+$/.test(kopf) || !(kopfMs > 0)) throw new Absage(`haushalt journal --nach <kopf>: „${kopf}“ ist kein Kopf dieses Baums`);
                const N = HL.journalNach(HL.journaleJuengste(40), kopfMs, process.env.WERKBANK_AUTOR || "");
                if (N.nerv) console.log(N.nerv);
                console.log(`HAUSHALT · Läufe anderer Plätze nach ${kopf.slice(0, 10)} (${new Date(kopfMs).toTimeString().slice(0, 5)}): ${N.nach.map((x) => `${x.name} ab ${new Date(x.beginn).toTimeString().slice(0, 5)} Rufe ${x.rufe == null ? "läuft" : x.rufe}`).join(" · ") || "keiner"} · davor ${N.vor.length}`); // prettier-ignore
                console.log(`K-Zeilen des Zeilen-Solls (je Größe der höchste Wert, vorher = die Läufe davor) — \`schritt K --blatt "${N.zeilen.join(" ; ")}"\``);
                return null;
            }
            const J = HL.journaleJuengste(Math.max(1, Number(argv[2]) || 6));
            const Su = HL.journalSumme(J);
            console.log(`HAUSHALT · Journal der jüngsten ${J.length} Macher: ${Su.anteil.join(" · ")} (zusammen ${Math.round(Su.ms / 60000)} min, ${HL.usdText(Su.usd)})`); // prettier-ignore
            for (const j of J) console.log(`- ${j.name}: ${HL.journalKurz(j.stufen)}\n  ${HL.lastZeile(j.name, j.last).replace(/ ROT\b/g, " über Soll")}`); // Geschichte, kein Rot dieses Rufs
            console.log(`BLICKE (A55) ${Su.blicke || "kein Lauf"} · Rufe aufgebraucht ohne Landung ${Su.aufgebraucht.length} von ${J.length}${Su.aufgebraucht.length ? ` (${Su.aufgebraucht.join(" · ")})` : ""}`); // prettier-ignore
            return null;
        }
        return console.log(HL.haushaltTafel(blatt, Date.now()).join("\n"));
    }
    // DER GRIFF DES PROZESSES (fluss 31): die Prozess-Wunden der Macher dieses Geräts jetzt — `prozess` alle, `prozess <autor>` einer
    // DER TOD DER KARTE (treiber 3, `gpuTodZuordnen`): `gpu-tod [--stunden 12]` — jedes Ereignis der Karte mit Klasse, dem Akt, der lief, und den Zeilen der Seite
    if (cmd === "gpu-tod" && SELBST) return selbsttestEnde([...gpuTodSelbsttest(), ...(gpuTodSelbsttest((ev, log) => gpuTodZuordnen(ev, log, { ...GPU_TOD, fensterS: 1e9 })).length ? [] : ["die Mutante (die Zuordnung ohne Zeit) besteht"])], "der Tod der Karte: der Fehler von nvlddmkm steht mit seiner Klasse (kein TDR), dem Akt, der lief, und der Meldung der Seite 12 s danach, der TDR 4101 heißt TDR, eine Zeile außerhalb des Fensters steht nicht; die Mutante ohne Zeit besteht nicht"); // prettier-ignore
    if (cmd === "gpu-tod") {
        const h = Number(opt("--stunden", 12));
        const ev = gpuTodLesen(h);
        const L = gpuTodLog(PORT);
        console.log(`GPU-TOD · ${ev.length} Ereignisse der Karte (nvlddmkm, Display) in ${h} h · Log der Tür :${PORT}: ${L.datei || "keins"}`);
        for (const r of gpuTodZuordnen(ev, L.zeilen)) {
            console.log(`
${new Date(r.ev.t).toISOString()} · ${r.art}
  Text: ${r.ev.text.slice(0, 300)}
  Akt: ${r.akt || "keiner mit Zeit im Log (vor treiber 3 trug „Akt N beginnt“ keine Zeit)"}`); // prettier-ignore
            for (const z of r.nah) console.log(`  ${z}`);
        }
        return null;
    }
    if (cmd === "prozess" && SELBST) return selbsttestEnde([...require("./lib/schritt.cjs").schrittSelbsttest(), ...geraetStillSelbsttest(), ...schrittNervSelbsttest(), ...(schrittNervSelbsttest(true).length ? [] : ["Mutante (der Fremde bleibt ungenannt) blieb grün — die Linse des Nervs sieht den Prozess neben der Tür nicht"])], "der Nerv nennt jeden Prozess neben der Tür mit Baum und Macher (Tür, Folge, ihr Chrome, der eigene Ruf und ein node ohne Baum nie) und legt ihn auf die Kachel seines Machers; das stille Gerät (führte Macher, schweigt > 15 min) steht an den anderen Geräten, ein Gerät ohne Macher nie; die Prozess-Wunden stehen genau über ihrer Schwelle: Werktisch 30 min ohne Studio-Zug, Rückfall 60 min ohne Tausch und Bild, IPERKA-Buchstabe ALT nach 30 min, ohne Brief gestartet; ein Name ohne Ziffer und ein Macher ohne Kontakt tragen keine"); // prettier-ignore
    if (cmd === "prozess") {
        const P = prozessJetzt();
        const wer = a[0] ? [a[0]] : Object.keys(P);
        if (!wer.some((x) => P[x])) return console.log(`PROZESS: ${a[0] ? a[0] + " trägt keine Prozess-Wunde" : "kein Macher dieses Geräts trägt eine Prozess-Wunde"}${fs.existsSync(WERK_PROZESS) ? "" : " (das Blatt des Prozesses fehlt — die Tür schreibt es ab ihrem ersten Akt mit diesem Code)"}`); // prettier-ignore
        for (const x of wer) for (const z of P[x] || []) console.log(`PROZESS ${x}: ${z}`);
        return null;
    }
    // DAS WORT UND DER FUND (scripts/lib/wort.cjs, fluss 31): `wort "…" [--an alle|<gerät>|<macher>|<buch>] [--gesetz]`, `wort --los <id>`,
    // `wort` allein (die Worte mit ihren Lesern), `fund <datei> "…"` an den, der die Datei hält
    if (cmd === "wort" && SELBST) return selbsttestEnde([...WL().wortSelbsttest(), ...(await WL().raumRufSelbsttest()).map((x) => `RAUM-RUF: ${x}`), ...(await HALTER_LIB().halterSelbsttest()).map((x) => `RAUM-HALTER: ${x}`), ...(await HALTER_LIB().handSelbsttest()).map((x) => `HAND: ${x}`), ...(await HALTER_LIB().griffSelbsttest()).map((x) => `GRIFF: ${x}`), ...HALTER_LIB().ramSelbsttest().map((x) => `RAM: ${x}`)],"zwei Geräte tragen nach je einem Austausch dieselben Worte (die Ordnung zählt nicht, ein zweiter Austausch trägt nichts Neues), ein Wort erreicht sein Buch und nie einen Fremden, ein Fund den Baum, der die Datei hält, nie den Sender; die Quittung reist, der Leitstand nennt den Leser; das Gesetz bleibt über die Lebenszeit, gelöst fällt es; das Sieb nimmt kein Wort ohne Kennung oder Text und keine Winkel; zwei Schreiber hängen an, ein Bruchstück zählt nicht"); // prettier-ignore
    if (cmd === "wort" || cmd === "fund") return wortGriff(cmd, a, autor);
    // DIE MAPPE (scripts/lib/mappe.cjs): `mappe [<macher>]` — EINE Seite aus dem Stand der Tür (HTML + PNG im Blatt-Ort), je IPERKA-Buchstabe
    // das Blatt als Tabelle, die Bilder, „Soll aus dem Brief ↔ Ist“ (was fehlt, steht ROT, nie eine Weigerung)
    if (cmd === "mappe" && SELBST) return selbsttestEnde(require("./lib/mappe.cjs").mappeSelbsttest(), "die Mappe zeichnet Σ G × E mit dem Sieger, das Soll-Ist rot je Zahl, ein fehlendes Blatt grau (freiwillig, platz5 A134), jede fehlende Forderung des Briefs ROT, die Bilder neueste zuerst ohne die Mappe selbst, keine Zeile des Machers roh"); // prettier-ignore
    // (platz1 A45b) `mappe --gegenstand <foto>,<vorher>,<nachher> [--soll "Blindpaar <Gegenstand> gegen Foto"]` — die K-Zeile
    // „<Gegenstand> im Welt-Paar am Ort“ eines Paars VOR dem Landen (dieselbe Funktion wie das Urteil, `weltPaarGegenstand`), mit der Kachel-Karte
    if (cmd === "mappe" && hat("gegenstand")) return console.log(require("./lib/mappe.cjs").weltPaarText(String(opt("--gegenstand", "")).split(","), String(opt("--soll", "") || "Blindpaar Gegenstand gegen Foto"))); // prettier-ignore
    if (cmd === "mappe") return console.log(await mappeGriff(a[0] || autor, hat("port") ? PORT : null));
    // (platz3, A67) DAS STANDBILD EINES ENTWURFS: `entwurf bild <gegenstand> [--sicht "<js>"] [--breit --hoch] [--datei]` — die Seite
    // artifacts/entwurf/<gegenstand>/index.html in ihrer Sicht, gezeichnet im Reiter der lebenden Tür (werkbank-werk-baum.cjs `entwurfBild`)
    // (platz8, A134) DER HUB: `hebe` — der Baum mit ungebuchter Arbeit auf origin/welt (werkbank-hebe.cjs; kein stash, kein Commit)
    if (cmd === "hebe" && SELBST) return selbsttestEnde(require("./lib/werkbank-hebe.cjs").hebeSelbsttest(), "die Arbeit reist sauber über die Linie (geändert, vorgemerkt, die unverfolgte im Weg beiseite beim Namen), ein Konflikt steht beim Namen, kein stash entsteht; die Mutante ohne Rückweg verliert die Arbeit und der Test sieht es"); // prettier-ignore
    if (cmd === "hebe") {
        const R = require("./lib/werkbank-hebe.cjs").hebe({ cwd: process.cwd() });
        if (!R.ok && !R.neu) throw new Absage(R.z.join("\n"), { hilfe: "" });
        for (const x of R.z) console.log(x);
        if (!R.ok) process.exitCode = 1;
        return null;
    }
    if (cmd === "entwurf" && a[0] === "saug") {
        const S = require("./lib/entwurf-saug.cjs"); // Ordner → Lücken-Liste in EINEM Ruf (SCHLANGE A69)
        if (SELBST) return selbsttestEnde(S.selbsttest().filter((f) => !f.ok).map((f) => f.name + " · ist " + f.ist), "ein Block-Entwurf trägt lehren n von m, Dreiecke je Nähe, unbesäten Zufall mit Zeile und den Abgleich ohne Hand-Eintrag; ein Entwurf ohne Block trägt dieselbe Liste aus dem Quelltext"); // prettier-ignore
        // (platz5, A147) `--matrix [g]`: jede Ursache allein über ihren Bereich, der GEMESSENE Stand je Achse und Pflicht in bindung.json
        // (platz8 A159) der Name hinter `--matrix` ist sein Wert, kein Flag-Rest: bis hier fiel er aus `a`, und `--matrix moos-b` rechnete
        // alle 22 (24 s) — der Name wählt genau EINEN Entwurf (≤ 2 s), `--alle` alle im INDEX, ein Name ohne Seite hält laut (matrixTafel)
        if (hat("matrix")) {
            const w = argv[argv.indexOf("--matrix") + 1];
            const g = a[1] || (w && !w.startsWith("--") ? w : null);
            if (!g && !hat("alle")) throw new Absage("entwurf saug --matrix <gegenstand>|--alle — die gemessene Matrix in bindung.json");
            let T;
            try {
                T = S.matrixTafel(g ? [g] : S.entwuerfe());
            } catch (e) {
                throw new Absage(String(e.message));
            }
            return console.log(T);
        }
        if (!a[1] && !hat("alle")) throw new Absage("entwurf saug <gegenstand>|--alle — die Lücken-Liste des Entwurfs gegen Studio und Welt (Leser mit Datei:Zeile)");
        // (platz2, A74) `--heben [--nach <datei>]`: das Blatt der Vorlage — reine Funktionen, PARAMETER, Zufall an p.saat, TEILE, STOFFE, ZWILLING
        if (hat("heben")) return console.log(S.hebenBericht(S.heben(a[1], { nach: argv.includes("--nach") ? argv[argv.indexOf("--nach") + 1] : null }))); // prettier-ignore
        const namen = a[1] === "--alle" || hat("alle") ? S.entwuerfe() : [a[1]];
        return console.log(namen.map((g) => S.bericht(S.saug(g))).join("\n\n"));
    }
    // (platz1, A97) DER EINBAU: `entwurf einbau <gegenstand>|--alle [--kern <datei>] [--name <NS>] [--vor <Anker>] [--gegen <ref>] [--trocken]`
    // — der KERN des Entwurfs wortgleich als Namensraum in seinen Kern (bindung.json `einbau`), der Beweis zahlengleich im selben Ruf
    if (cmd === "entwurf" && a[0] === "einbau") {
        const S = require("./lib/entwurf-saug.cjs");
        if (SELBST) return selbsttestEnde(S.selbsttest().filter((f) => !f.ok).map((f) => f.name + " · ist " + f.ist), "ein Entwurf zieht wortgleich und zahlengleich ein, ein Kern mit veränderter Konstante, ein beschatteter Name und eine Hand-Fassung ohne Marken ziehen nicht ein"); // prettier-ignore
        if (!a[1] && !hat("alle")) throw new Absage("entwurf einbau <gegenstand>|--alle [--kern <datei>] [--name <NS>] [--gegen <ref>] [--trocken] — der Kern des Entwurfs als Namensraum in seinen Kern, zahlengleich bewiesen"); // prettier-ignore
        if (a[1] === "--alle" || hat("alle")) return console.log(S.einbauAlle());
        const wert = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : undefined);
        return console.log(S.einbauBericht(S.einbau(a[1], { kern: wert("--kern"), name: wert("--name"), vor: wert("--vor"), gegen: wert("--gegen"), trocken: hat("trocken") }))); // prettier-ignore
    }
    // (platz8, A134) DIE NAHT GLIED 1 → LINIE: `entwurf hebe <gegenstand> [--zeile <id>]` hebt einen FERTIGEN Ordner des freien Entwurfs
    // (bild.jpg + index.html + rezept.md + INDEX-Zeile, brief.cjs entwurfUngehoben) aus dem Heim in diesen Baum und landet ihn als EINEN
    // Kopf — vorher lag er 134–175 min im Heim, bis eine Hand ihn kopierte. Das Heim wird nur gelesen; was nicht fertig ist, sagt ab
    // (platz51 A239) DER GRIFF ZIEHT DEN BAUM SELBST auf den Kopf der Linie (17.12. der zweite Handgriff): fetch, dann nur vorwärts
    // (`merge --ff-only`) — eigene Köpfe oder ein Konflikt mit offenen Dateien halten beim Namen, nie still
    const entwurfBaumZiehen = () => {
        const { spawnSync: sp } = require("child_process"), git = (...x) => sp("git", ["-C", root, ...x], { encoding: "utf8" }); // prettier-ignore
        // der fetch prüft nach jedem Holen die Verbindung über alle 6 592 Refs (GIT_TRACE_PERFORMANCE: rev-list --objects --not --all 6,2 s
        // von 10,4 s) — er läuft nur, wenn die Linie draußen weiter steht als origin/welt hier (ls-remote 0,9 s)
        const fern = String(git("ls-remote", "origin", "refs/heads/welt").stdout).split(/\s/)[0], hier = String(git("rev-parse", "origin/welt").stdout).trim(); // prettier-ignore
        if (!fern || fern !== hier) git("fetch", "-q", "origin", "welt");
        const hinter = +String(git("rev-list", "--count", "HEAD..origin/welt").stdout).trim() || 0, vor = +String(git("rev-list", "--count", "origin/welt..HEAD").stdout).trim() || 0; // prettier-ignore
        if (!hinter) return `steht am Kopf der Linie (${String(git("rev-parse", "--short", "HEAD").stdout).trim()})`;
        if (vor) throw new Absage(`der Baum trägt ${vor} eigene Köpfe und liegt ${hinter} hinter origin/welt — erst landen oder \`git rebase origin/welt\`, dann derselbe Ruf`); // prettier-ignore
        const m = git("merge", "--ff-only", "-q", "origin/welt");
        if (m.status) throw new Absage(`der Baum zieht nicht vorwärts auf origin/welt (${String(m.stderr).trim().split("\n")[0]}) — offene Dateien landen oder zurücknehmen, dann derselbe Ruf`); // prettier-ignore
        return `gezogen ${hinter} Köpfe vorwärts auf ${String(git("rev-parse", "--short", "HEAD").stdout).trim()}`;
    };
    // (platz51 A239, Koordinator 17.12. 14:40: „ein Griff, der die Seite der LINIE ins Heim legt, bevor ein Kritiker, Aufbereiter oder
    // Ergänzer beginnt“) `entwurf hole <g> [--sichern]` zieht den Baum und legt die Dateien der Linie ins Heim, nie über jüngere Heim-Arbeit;
    // ohne <g> die Tafel: je Entwurf in Heim und Linie, ob das Heim hinter der Linie steht oder Arbeit trägt (scripts/lib/entwurf-vorfahr.cjs)
    if (cmd === "entwurf" && a[0] === "hole") {
        const V = require("./lib/entwurf-vorfahr.cjs"), g = a[1]; // prettier-ignore
        const heim = path.dirname(require("./lib/welt-boot.cjs").klonOrt(root) || root);
        if (path.resolve(heim) === path.resolve(root)) throw new Absage(`entwurf hole: dieser Baum IST das Heim (${heim}) — der Griff läuft aus einem eigenen Baum`); // prettier-ignore
        console.log(`HOLE · BAUM ${entwurfBaumZiehen()}`);
        if (!g) {
            const T = V.vorfahrTafel(root, heim);
            for (const { g: n, U } of T) console.log(`  ${n.padEnd(24)} ${U.hinter.length ? "HINTER der Linie (" + U.hinter.map((d) => d.datei).join(", ") + ")" : "trägt die Linie"}${U.heimArbeit.length ? " · Heim-Arbeit " + U.heimArbeit.map((d) => d.datei).join(", ") : ""}`); // prettier-ignore
            return console.log(`HOLE · ${T.length} Entwürfe in Heim und Linie · das Heim hinter der Linie ${T.filter((x) => x.U.hinter.length).length} (\`entwurf hebe\` weigert sich, \`entwurf hole <g>\` legt die Linie ins Heim)`); // prettier-ignore
        }
        const r = V.hole(root, heim, g, hat("sichern"));
        if (r.fehler) throw new Absage(r.fehler);
        return console.log(`HOLE ${g} · ins Heim ${path.join(heim, V.VORFAHR.ordner, g)}: ${r.gelegt.join(" · ") || "nichts, das Heim trägt die Linie"}${r.gesichert.length ? " · Heim-Arbeit daneben " + r.gesichert.join(", ") : ""} · Basis ${V.VORFAHR.basis} · NÄCHSTER RUF: der Kritiker, Aufbereiter oder Ergänzer arbeitet an dieser Seite, danach \`entwurf hebe ${g}\``); // prettier-ignore
    }
    if (cmd === "entwurf" && a[0] === "hebe") {
        const B = require("./lib/brief.cjs"), fs = require("fs"), { execFileSync, spawnSync } = require("child_process"); // prettier-ignore
        const g = a[1];
        if (!g || !/^[a-z0-9][\w-]*$/.test(g)) throw new Absage("entwurf hebe <gegenstand> [--zeile <id>] — der fertige Ordner des freien Entwurfs aus dem Heim als ein Kopf auf die Linie"); // prettier-ignore
        const heim = path.dirname(require("./lib/welt-boot.cjs").klonOrt(root) || root);
        if (path.resolve(heim) === path.resolve(root)) throw new Absage(`entwurf hebe: dieser Baum IST das Heim (${heim}) — der Griff läuft aus einem eigenen Baum, das Heim liest er nur`); // prettier-ignore
        console.log(`HEBE ${g} · BAUM ${entwurfBaumZiehen()}`);
        // (platz51 A239, Koordinator 17.12. 14:40) DER VORFAHR: die Seite im Heim ersetzt die der Linie nur, wenn sie aus ihr entstand
        const weigert = require("./lib/entwurf-vorfahr.cjs").hebeWeigerung(root, heim, g);
        if (weigert) throw new Absage(weigert);
        let e = B.entwurfHeimLesen(heim).find((x) => x.gegenstand === g);
        // (platz4, A157) der Ergänzer schreibt keine INDEX-Zeile (fluss lag ergänzt ohne sie): `--zeile <id>` setzt sie im Baum, das Heim bleibt gelesen
        // (platz51 A239) ohne `--zeile` setzt der Griff sie selbst (`frei`): am 17.12. war die Zeile im Heim der erste von vier Handgriffen
        const zArg = argv.includes("--zeile") ? argv[argv.indexOf("--zeile") + 1] : null;
        if (e && !e.zeile) { const d = new Date(), z = zArg || "frei"; e = { ...e, zeilen: [z], zeile: `${g} · ${z} · ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}` }; } // prettier-ignore
        const fehlt =!e ? ["der Ordner"] : [...B.ENTWURF_FERTIG.filter((d) => !fs.existsSync(path.join(heim, B.ENTWURF.ordner, g, d))), ...(e.zeile && e.zeilen.length ? [] : ["die INDEX-Zeile `" + g + " · <Zeilen> · <Datum>`"])]; // prettier-ignore
        if (fehlt.length) throw new Absage(`entwurf hebe ${g}: nicht fertig im Heim ${path.join(heim, B.ENTWURF.ordner, g)} — es fehlt ${fehlt.join(", ")}`); // prettier-ignore
        const vorher = B.entwurfUngehoben(B.entwurfHeimLesen(heim), B.entwurfAmBaum(root)).length;
        // die Basis des Holens und gesicherte Heim-Arbeit (`<name>.heim-<blob>`) bleiben im Heim
        fs.cpSync(path.join(heim, B.ENTWURF.ordner, g), path.join(root, B.ENTWURF.ordner, g), { recursive: true, filter: (q) => !/(^|[\\/])(_basis\.json|[^\\/]+\.heim-[0-9a-f]{12}\.[^\\/]+)$/.test(q) }); // prettier-ignore
        // (platz51 A239) DIE AUFNAHME REIST MIT: bindung.json am sha der gehobenen Seite liegt im selben Kopf (fluss und moos-b standen
        // nach dem Heben an der Aufnahme, bis eine Hand `entwurf saug --matrix` rief, 14 s)
        try {
            console.log(require("./lib/entwurf-saug.cjs").matrixTafel([g]).split("\n")[0]);
        } catch (x) {
            console.log(`HEBE ${g} · AUFNAHME hält: ${String(x.message).split("\n")[0]} — der Ordner hebt ohne bindung.json`);
        }
        const ix = path.join(root, B.ENTWURF.ordner, B.ENTWURF.index);
        const alt = fs.existsSync(ix) ? fs.readFileSync(ix, "utf8") : "";
        if (!alt.split(/\r?\n/).some((z) => z.split(" · ")[0].trim() === g)) fs.writeFileSync(ix, alt.replace(/\s*$/, "\n") + e.zeile + "\n");
        execFileSync("git", ["-C", root, "add", "--", `${B.ENTWURF.ordner}/${g}`, `${B.ENTWURF.ordner}/${B.ENTWURF.index}`]);
        // der Kopf trägt NUR den Ordner und seine Zeile: nichts Neues → schon auf der Linie; fremd Vorgemerktes → erst landen, was es ist
        // (platz6, A161) `-z` und quotePath aus: git schreibt „Gewächshaus.jpg“ sonst als "…Gew\303\244chshaus.jpg" in Anführung — der
        // eigene Ordner (moos-b/_blick, 4 Bilder mit Umlaut) galt so als fremd und hielt den Griff
        const im = execFileSync("git", ["-C", root, "-c", "core.quotePath=false", "diff", "--cached", "--name-only", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean); // prettier-ignore
        if (!im.length) throw new Absage(`entwurf hebe ${g}: Ordner und INDEX-Zeile stehen schon so in diesem Baum (${B.ENTWURF.ordner}/${g}) — nichts zu heben`); // prettier-ignore
        const fremd = im.filter((d) => !d.startsWith(`${B.ENTWURF.ordner}/${g}/`) && d !== `${B.ENTWURF.ordner}/${B.ENTWURF.index}`);
        if (fremd.length) throw new Absage(`entwurf hebe ${g}: im Index liegt schon ${fremd.slice(0, 4).join(", ")} — der Kopf des Entwurfs trägt nur seinen Ordner und seine Zeile`); // prettier-ignore
        const nachher = B.entwurfUngehoben(B.entwurfHeimLesen(heim), B.entwurfAmBaum(root)).length;
        const wert = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : undefined);
        const msg = path.join(require("os").tmpdir(), `entwurf-hebe-${g}-${process.pid}.txt`);
        fs.writeFileSync(msg, `entwurf ${g} auf die linie (entwurf hebe): Ordner und INDEX-Zeile aus dem Heim · fertige Entwuerfe, die die Linie nicht kennt ${vorher} -> ${nachher} · ohne Studio: Werkbank-Ablage, kein Werk${wert("--zeile") ? ` · SCHLANGE ${wert("--zeile")} stufe` : ""}\n\n${e.zeile}\nGehoben aus ${heim}: ${B.ENTWURF_FERTIG.join(", ")} und die INDEX-Zeile.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n`); // prettier-ignore
        console.log(`HEBE ${g} (${e.zeilen.join(" ")}) · ${path.join(heim, B.ENTWURF.ordner, g)} → ${B.ENTWURF.ordner}/${g} · INDEX „${e.zeile}“ · ungehoben ${vorher} → ${nachher} · jetzt lande`); // prettier-ignore
        const L = spawnSync(process.execPath, [path.join(root, "scripts", "werkbank.cjs"), "lande", "-F", msg], { cwd: root, stdio: "inherit", env: process.env }); // prettier-ignore
        process.exitCode = L.status == null ? 1 : L.status;
        return;
    }
    // (platz8 A159) EIN WEG, EINE TAFEL: `entwurf integriere --alle` ist die Tafel der Kette (scripts/lib/entwurf-kette.cjs — je Entwurf
    // EINE Zeile mit Art, dem Glied, an dem er wartet, und den Teilen, die die Welt ruft, n von m), `entwurf integriere <g> [--trocken]`
    // fährt die Kette EINES Entwurfs ganz durch: Aufnahme (bindung.json am sha des Kern-Blocks, sonst misst der Griff sie neu) · Ergänzt ·
    // Eingewoben · Gerufen · Bild (je Art ein Ort aus dem Buch der Seite, das Paar gleicher Pose und Welt-Uhr, ein Ereignis am Tag seines
    // Ausbruchs). Wer vor dem Bild wartet, hält mit Glied und Grund — und läuft weiter, wenn eine Landung sein Glied ändert (`lande` →
    // kette.weiter). Der alte Weg (Einbau · Bühne · Rezept · spawn_studio · integriereFest, die Tafel integriere-stand.json) fiel beim Namen
    if (cmd === "entwurf" && a[0] === "integriere") {
        const S = require("./lib/entwurf-saug.cjs"), KE = require("./lib/entwurf-kette.cjs"), fs = require("fs"); // prettier-ignore
        if (SELBST) return selbsttestEnde([...S.selbsttest(), ...KE.selbsttest()].filter((f) => !f.ok).map((f) => f.name + " · ist " + f.ist), "die Kette zählt die Teile jeder Seite mit der Rechnung der Welt (samen-core entwurfTeile), ihr Nerv feuert an n < m hinter Gerufen und an einer Art ohne Rufer und schweigt ohne Bruch, Gerufen wartet an Seite, samen-core und Rufer"); // prettier-ignore
        if (a[1] === "--alle") return console.log(KE.tafel().text);
        const g = a[1];
        if (!g) throw new Absage("entwurf integriere <gegenstand>|--alle [--ort <id|name>] [--pose form,spieler,fuss] [--alle] [--trocken] — die Kette Aufnahme · Ergänzt · Eingewoben · Gerufen · Bild, je Entwurf EINE Zeile"); // prettier-ignore
        const t0 = Date.now(), trocken = hat("trocken"); // prettier-ignore
        const sek = (t) => ((Date.now() - t) / 1000).toFixed(1) + " s";
        // (platz51 A239) EIN GRIFF VOM HEIM BIS ZUM BILDPAAR mit der STOPPUHR JE STATION: jeder Ausgang — Bild, HALT, Absage — schließt
        // mit EINER Zeile STATIONEN (Heben · Ziehen · Aufnahme · Werktisch · Rufer · Welt-Bild · Foto · gesamt) und dem NÄCHSTEN RUF;
        // am 17.12. fielen davor vier Handgriffe an (INDEX-Zeile, Baum ziehen, `saug --matrix`, Werktisch öffnen)
        const station = {}, uhrAb = (k, t) => (station[k] = Math.round((Date.now() - t) / 100) / 10); // prettier-ignore
        let naechst = "";
        process.once("exit", (code) => { const w = ["Heben", "Ziehen", "Aufnahme", "bild.jpg", "Sonne", "Rufer", "Welt-Bild"].filter((k) => station[k] != null).map((k) => `${k} ${station[k]} s`); fs.writeSync(1, `STATIONEN ${g} · ${w.join(" · ") || "keine"} · gesamt ${sek(t0)} · NÄCHSTER RUF: ${naechst || (code ? `derselbe Ruf \`entwurf integriere ${g}\`, sobald der genannte Grund fällt` : `\`entwurf abnahme ${g} --name <wer> --grund "…"\``)}\n`); }); // prettier-ignore
        if (!fs.existsSync(path.join(root, "artifacts", "entwurf", g, "index.html"))) {
            // die Seite liegt nur im Heim: der Griff hebt sie selbst (zieht den Baum, setzt die INDEX-Zeile, misst die Aufnahme, landet)
            const heimS = path.join(path.dirname(require("./lib/welt-boot.cjs").klonOrt(root) || root), "artifacts", "entwurf", g, "index.html");
            if (!fs.existsSync(heimS)) throw new Absage(`entwurf integriere ${g}: keine Seite artifacts/entwurf/${g}/index.html, weder im Baum noch im Heim — der Name wählt genau einen Entwurf`); // prettier-ignore
            const th = Date.now(), h = require("child_process").spawnSync(process.execPath, [path.join(root, "scripts", "werkbank.cjs"), "entwurf", "hebe", g], { cwd: root, stdio: "inherit", env: process.env }); // prettier-ignore
            uhrAb("Heben", th);
            if (h.status || !fs.existsSync(path.join(root, "artifacts", "entwurf", g, "index.html"))) { naechst = `\`entwurf hebe ${g}\` nach dem Grund oben`; throw new Absage(`entwurf integriere ${g}: das Heben aus dem Heim hielt (Ausgang ${h.status})`); } // prettier-ignore
        } else {
            const tz = Date.now();
            try {
                console.log(`INTEGRIERE ${g} · BAUM ${entwurfBaumZiehen()}`);
            } catch (x) {
                console.log(`INTEGRIERE ${g} · BAUM hält: ${String(x.message).split("\n")[0]} — die Kette liest den Baum, wie er steht`);
            }
            uhrAb("Ziehen", tz);
        }
        const zeigen = (r) => `KETTE ${g} · ${r.art} · ${r.glied === "steht" ? "steht ganz" : "wartet an " + r.glied + " (" + r.grund + ")"} · Teile ${r.n} von ${r.m}${r.fehlt.length ? " (fehlt " + r.fehlt.join(", ") + ")" : ""}`; // prettier-ignore
        const ta = Date.now();
        let Z = KE.tafel([g]).zeilen[0];
        // AUFNAHME: steht bindung.json an einem alten sha des Kern-Blocks (oder fehlt), misst der Griff sie für DIESEN Entwurf neu
        if (Z.glied === "Aufnahme" && /altem sha|keine bindung/.test(Z.grund)) (console.log(S.matrixTafel([g])), (Z = KE.tafel([g]).zeilen[0]));
        uhrAb("Aufnahme", ta);
        console.log(zeigen(Z));
        if (Z.glied !== "Bild" && Z.glied !== "steht") {
            process.exitCode = 2;
            naechst = Z.glied === "Ergänzt" || /KERN-Block/.test(Z.grund) ? `der Ergänzer von ${g} (artifacts/meister-0812/freier-entwurf.md) — danach \`entwurf integriere ${g}\`` : `\`entwurf integriere ${g}\` nach einer Landung an ${Z.dateien.join(", ")}`; // prettier-ignore
            return console.log(`INTEGRIERE ${g} · HALT an ${Z.glied} · er läuft weiter, sobald eine Landung ${Z.dateien.join(", ")} ändert · ${sek(t0)}`); // prettier-ignore
        }
        // (platz3, A128) die Kette setzt in eine HEIM-Welt, nie lokal: ohne Heim des Baums und ohne `--port`/`--geraet` geht jeder Ruf an das
        // erste Gerät der Heim-Tafel, das nicht Meister ist (scripts/lib/brief.cjs HEIM — die Meister-Tür ist nie ein Heim)
        if (!trocken && !argv.includes("--port") && !argv.includes("--geraet") && !process.env.WERKBANK_PORT && !require("./lib/welt-boot.cjs").heimLesen(root)) {
            const H = require("./lib/brief.cjs").HEIM, heim = Object.keys(H.geraete).find((d) => d !== H.meister); // prettier-ignore
            process.argv.push("--geraet", heim.toLowerCase()), argv.push("--geraet", heim.toLowerCase()); // prettier-ignore
            console.error(`HEIM · der Baum trägt kein Heim — die Kette ruft die Tür von ${heim} :${H.geraete[heim]} (scripts/lib/brief.cjs HEIM)`);
        }
        // `/lesen` wie `zeig` der Kette: der Weg reist über den Raum an jedes Gerät (`/eval` nicht)
        // (platz8 A159, Koordinator 16.12.: „ein fremder tausch ist ein Platz in der Reihe, kein Bruch“) hört der Leser „Tausch läuft seit
        // n s“ oder „DIE WELT HEILT“ (die Tür: „frag nach dem Umzug neu“, werkbank-schau-selbsttest umzugLaeuftZeile), fragt er nach dem Umzug neu — wie die
        // Stimme nach dem Tausch (werkbank-strom-seite STIMME_BLICK) — höchstens 180 s, dann beim Namen; `/eval` reist nicht über den Raum
        // (platz51 A239, Koordinator 17.12. 16:43: „Form 156,8 s“ für „Form gleich … 2249 ms“) die Sekunden an der Tür sind KEINE Arbeit
        // der Station: `tuerZuletzt` trägt Warten und Grund des letzten Rufs, die Schluss-Zeile nennt sie beim Namen
        let tuerZuletzt = { ms: 0, grund: "" };
        const evalW = async (code, wie) => {
            const t0w = Date.now();
            tuerZuletzt = { ms: 0, grund: "" };
            for (;;) {
                const o = await rufe("/lesen", { code, name: wie }).catch((e) => ({ fehler: e.message }));
                const f = o && o.fehler ? String(o.fehler).split("\n")[0] : "";
                if (/^(Tausch läuft seit|DIE WELT HEILT)/.test(f) && Date.now() - t0w < 180000) { tuerZuletzt = { ms: Date.now() - t0w + 1000, grund: f.replace(/ seit \d+ s/, "").slice(0, 60) }; await new Promise((ok) => setTimeout(ok, 1000)); continue; } // prettier-ignore
                return f ? { fehler: f + (/^(Tausch läuft seit|DIE WELT HEILT)/.test(f) ? ` — nach ${Math.round((Date.now() - t0w) / 1000)} s an der Tür` : "") } : (o && o.ergebnis) || {}; // prettier-ignore
            }
        };
        // der Tag der Prozesse der Welt (`_weltTag`): ab ihm sucht das Buch das Fenster eines Ereignisses (trocken: Tag 0)
        const jetzt = trocken ? { tag: 0 } : await evalW("return { tag: r._weltTag() };", "integriere-welttag");
        // (platz8 A159) DER NERV DER SEITEN im Ergebnis: trägt die Welt diese (oder eine andere) Seite an einem anderen sha als ihre Linie, zeigt das
        // Bild die alte Seite — das Ergebnis nennt Seite, Soll und Ist, bevor es ein Bild zeigt
        const elA = trocken ? null : await rufe("/akt").catch(() => null);
        const elZ = elA ? WERKBANK_NAMEN.entwurfLinieZeile(elA.entwurfLinie, elA.welt) : null;
        if (elZ) console.log(`INTEGRIERE ${g} · ${elZ}`);
        if (jetzt.fehler) throw new Absage(`INTEGRIERE ${g} · BILD · der Tag der Welt: ${jetzt.fehler}`);
        // (platz5 A145) DER ZWEIG GELÄNDE-FORM: der Ort ist ein Eintrag des Buchs der Seite (`S.integriereGelaende`: je Art der kleinste
        // Vulkan an Land, mit Ereignis der früheste Ausbruch ab dem Tag der Welt). Der Griff reist dorthin (`reise B L`), der Rufer der Welt
        // legt (stamm/gelaende-boden.js _gelaendeFormRufen), das Paar gleicher Pose und Welt-Uhr: Form nachher, der Ruf ohne Seite (der Kegel
        // des Planeten) vorher — dann `reise heim`. Die Pose: 2,4 R vom Schlot, 0,15 D über dem Gipfel, Sichtfeld 50° (der Kegel füllt ≈ 45°
        // der Breite; Walker 1973 / Wood 1980: H/D ≈ 0,18)
        // EIN WEG FÜR JEDE SENKE (Koordinator 17.12.: „links bild.jpg selbst, rechts die Welt an `entwurfEinstellung`, Sonne im 14°-Band
        // oder ROT mit Grund — kein zweiter Zweig, der die Seite mit STUNDE und FOV fotografiert“): Gelände-Form und Art lesen dieselben
        // zwei Glieder — bild.jpg aus der Welt (dieselben Bytes wie im Baum oder HALT) und die Stunde der Welt zur Sonne der EINSTELLUNG
        const { pngLesen } = require("./lib/abnahme-urteil.cjs"), { streifen } = require("./lib/fahrt.cjs"); // prettier-ignore
        const bildJpgVon = (g) => path.join(root, "artifacts", "entwurf", g, "bild.jpg");
        // LINKS STEHT bild.jpg SELBST: die Welt reicht es (/artifacts/entwurf/<g>/bild.jpg), ihr Browser entschlüsselt es als PNG; sein
        // Seitenverhältnis ist das des Welt-Bilds → { bj, iS, B, grund }
        // (S11) dasselbe Glied liest die Felder der Seite (`kritik/<raum>-<zeit>….jpg`): `rel` relativ zum Ordner der Seite
        const bildLinks = async (g, H, rel = "bild.jpg") => {
            const nJ = fs.statSync(path.join(root, "artifacts", "entwurf", g, rel)).size;
            const bj = await evalW(`const a = await fetch("/artifacts/entwurf/${g}/${rel}", { cache: "no-store" }); if (!a.ok) return { fehler: "die Welt reicht /artifacts/entwurf/${g}/${rel} nicht (" + a.status + ")" }; const b = await a.blob(), i = await createImageBitmap(b), h = Math.min(540, i.height), w = Math.round((i.width * h) / i.height), c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(i, 0, 0, w, h); return { n: b.size, W: i.width, H: i.height, png: c.toDataURL("image/png").split(",")[1] };`, "integriere-bild").catch((e) => ({ fehler: String(e.message).split("\n")[0] })); // prettier-ignore
            const iS = bj && bj.png && bj.n === nJ ? (() => { try { return pngLesen(Buffer.from(bj.png, "base64")); } catch (e) { return null; } })() : null; // prettier-ignore
            const grund = iS ? "" : (bj && bj.fehler) || (bj && bj.n !== nJ ? `die Welt reicht ${bj.n} B, der Baum trägt ${nJ} B — zwei Fassungen des Bilds` : "die Welt entschlüsselte es nicht"); // prettier-ignore
            return { bj, iS, B: iS ? Math.round((H * bj.W) / bj.H) : 0, grund };
        };
        // DIE STUNDE DER EINSTELLUNG (platz51 A239): die Bahn der Sonne der Welt an DIESEM Ort über den ganzen Tag (S.sonneBahnSeite, in
        // der Welt gerechnet) gegen die Sonne der EINSTELLUNG (S.einstellungStunde) — ohne Bahn kein Paar, über 14° ROT beim Namen, nie
        // eine gestimmte Stunde → { h, winkel, grund, fehler }. Trägt die Seite ihre Uhr (S.einstellungUhr: `stunde` + t, Koordinator
        // 17.12. 20:51: „die Stunde ist die der EINSTELLUNG am ABEND (17,99 h; der Griff nahm 6,5 h …)“), ist SIE die Stunde, die Sonne Zeuge.
        const stundeDerEinstellung = async (E0, uhr) => {
            const bahn = await evalW(`return (${S.sonneBahnSeite.toString()})();`, "integriere-sonne").catch((e) => ({ fehler: String(e.message).split("\n")[0] })); // prettier-ignore
            const St = Array.isArray(E0.sonne) ? S.einstellungStunde(E0.sonne, bahn && bahn.tag, uhr) : { h: null, winkel: null, grund: "die EINSTELLUNG trägt keine sonne" }; // prettier-ignore
            return Object.assign({}, St, { fehler: (bahn && bahn.fehler) || "", tag: bahn && bahn.tag });
        };
        const relKB = (d) => `${path.relative(root, d).replace(/\\/g, "/")} (${Math.round(fs.statSync(d).size / 1024)} kB)`;
        const pngVon = (d) => { try { return d && fs.existsSync(d) ? pngLesen(fs.readFileSync(d)) : null; } catch (e) { return null; } }; // prettier-ignore
        // DAS GEDÄCHTNIS TRÄGT JEDE EINGABE (Koordinator 17.12.: „mein Lauf fuhr nicht, er nahm ein Paar von 18:57:31“ — der Schlüssel
        // trug Seite und EINSTELLUNG, nicht Tür, Kopf, Stunde): die Eingaben der Tür für S.paarSchluessel — Tür, Kopf ihres Codes, Kopf
        // ihrer Welt, die fremden lebenden Tausche (`fremd` jeder Antwort der Tür)
        // — /akt trägt `tuer.kopf` (der Code der Tür) und `welt` (der sha ihrer Welt) als Zeichenketten (Koordinator 17.12.: „es fehlt kopf, welt“)
        const tuerEin = { tuer: tuerOrt("/bild"), kopf: String((elA && elA.tuer && elA.tuer.kopf) || "").slice(0, 10), welt: String((elA && typeof elA.welt === "string" && elA.welt) || "").slice(0, 10), fremd: ((elA && elA.fremd) || []).map((f) => `${f.autor || "?"} ${f.datei}@${String(f.blob || "").slice(0, 8)}`) }; // prettier-ignore
        const aufWort = (a) => (a ? `Tür ${a.tuer} · Kopf ${a.kopf || "?"} · Welt ${a.welt || "?"} · Aufnahme ${new Date(a.um).toTimeString().slice(0, 8)} · Auflösung ${a.skala} (Spiel ${a.skalaSpiel}) · Luma ${a.luma ? a.luma.join(" | ") : "?"}${a.fremd && a.fremd.length ? ` · unter fremdem Tausch ${a.fremd.join(", ")}` : ""}` : "ohne Aufnahme"); // prettier-ignore
        // DER SCHUSS IN VOLLER AUFLÖSUNG (Koordinator 17.12.: „die Welt lief bei Auflösung 50 % … das Foto des Paars wird in voller
        // Auflösung geschossen“): für diesen einen Schuss trägt die Szene Skala 1 (`state.szeneSkala`, stamm/bild-kosten.js
        // _szeneSkalaSpiel), danach wieder den Wert des Spielers → { b, skala (im Schuss), spiel (vorher), fehler }
        const schussVoll = async (Q, weg = "/bild") => {
            const sk = await evalW(`const vor = r.state.szeneSkala === undefined ? "undef" : r.state.szeneSkala, wirk = r._szeneSkalaWirk(); r.state.szeneSkala = 1; return { vor, wirk, jetzt: r._szeneSkalaSpiel() };`, "integriere-skala").catch((e) => ({ fehler: String(e.message).split("\n")[0] })); // prettier-ignore
            let b;
            try {
                b = await rufe(weg, Q).catch((e) => ({ fehler: e.message }));
            } finally {
                if (sk && !sk.fehler) await evalW(`r.state.szeneSkala = ${sk.vor === "undef" ? "undefined" : JSON.stringify(sk.vor)}; return { zurueck: r._szeneSkalaWirk() };`, "integriere-skala-zurueck").catch(() => null); // prettier-ignore
            }
            return { b, skala: sk && !sk.fehler && Number.isFinite(+sk.jetzt) ? +sk.jetzt : null, spiel: sk && sk.wirk != null ? sk.wirk : "?", fehler: (sk && sk.fehler) || "" }; // prettier-ignore
        };
        // DIE AUFNAHME EINES PAARS: Auflösung und Helligkeit beider Seiten (S.lumaMittel, S.belichtungZeile) — ROT beim Namen, nichts gestimmt
        const aufnahmeVon = (iS, iW, sv, imBand, wer) => {
            const luma = [S.lumaMittel(iS), S.lumaMittel(iW)], rot = []; // prettier-ignore
            if (sv.skala == null) rot.push(`ROT ${wer} Auflösung: die Skala der Szene ließ sich für den Schuss nicht setzen (${sv.fehler || "keine Antwort"})`); // prettier-ignore
            else if (sv.skala < 1) rot.push(`ROT ${wer} Auflösung: die Szene trug im Schuss Skala ${sv.skala}, nicht 1`);
            const bel = S.belichtungZeile(luma[0], luma[1], imBand);
            if (bel) rot.push(bel.replace(/^ROT /, `ROT ${wer} `));
            return { aufnahme: Object.assign({}, tuerEin, { um: Date.now(), skala: sv.skala == null ? "?" : sv.skala, skalaSpiel: sv.spiel, luma }), rot }; // prettier-ignore
        };
        const GF = S.integriereGelaende(g, jetzt.tag);
        // (platz8 A159, Koordinator 16.12.: „jede Art nennt ihren Ort — kein Sonderfall je Entwurf“) DER ZWEIG DER ART: trägt die Seite
        // keine Gelände-Form des Planeten, aber eine Fläche oder Linie, fragt der Griff deren Rufer an der STEHENDEN Welt nach seinem Ort
        // und stellt die EINSTELLUNG der Seite dorthin (S.integriereArt / S.einstellungArtPose) — keine Reise, kein Welt-Wechsel
        const AR = !GF || GF.fehler ? S.integriereArt(g, jetzt.tag) : null;
        if (AR && AR.fehler) throw new Absage(`INTEGRIERE ${g} · ART · ${AR.fehler}`);
        if (AR) {
            const H = 720, EIN = AR.einstellung || {}, E0 = EIN.e, bildJpg = bildJpgVon(g), uhrAbS = (k, t) => (station[k] = Math.round((Date.now() - t) / 100) / 10); // prettier-ignore
            const halt = (warum) => { process.exitCode = 2; console.log(`INTEGRIERE ${g} · BILD · HALT ${AR.art} · ${warum} · ${sek(t0)}`); }; // prettier-ignore
            const eWort = E0 ? `EINSTELLUNG (${EIN.quelle || "?"}): Auge ${JSON.stringify(E0.auge)} → Ziel ${JSON.stringify(E0.ziel)}, Sichtfeld ${E0.fov}°, Sonne ${JSON.stringify(E0.sonne || null)}` : "ohne EINSTELLUNG"; // prettier-ignore
            console.log(`ART ${g} · ${AR.art} · Buch ${AR.buch || "ohne"} · ${eWort}`);
            if (AR.ursachen) console.log(S.ursachenZeile(AR.ursachen)); // A216 die Orte der Ursachen des Bilds (entwurf-saug ursachenOrt)
            if (!E0) return (naechst = `der Ergänzer von ${g} legt die EINSTELLUNG`), halt(`die Seite trägt keine EINSTELLUNG — ${(EIN.fehlt || []).join(", ") || "kein Vertrag"} · ohne Auge, Brennweite und Sonne der Seite kein Paar · Befund an den Ergänzer der Seite`); // prettier-ignore
            if (!fs.existsSync(bildJpg)) return (naechst = `der Ergänzer von ${g} legt bild.jpg`), halt(`die Seite trägt kein bild.jpg (${path.relative(root, bildJpg).replace(/\\/g, "/")}) — links steht ihr Bild, kein Foto der Seite · Befund an den Ergänzer der Seite`); // prettier-ignore
            // die Linie trägt ihren Lauf (S.einstellungLauf): ohne ihn keine Abbildung Werk → Welt, kein Ersatz-Versatz
            if (AR.art === "linie" && (!EIN.lauf || EIN.lauf.fehlt)) return (naechst = `der Ergänzer von ${g} legt KERN.ansicht „Einstellung“ mit Scheitel und Tangente`), halt(`der Lauf der EINSTELLUNG: ${(EIN.lauf && EIN.lauf.fehlt) || "nicht gerechnet"} · Befund an den Ergänzer der Seite`); // prettier-ignore
            // A216 der Ort des Paars ist der Lauf der Welt, dessen Breite der Seite entspricht (S.laufWahl über alle Läufe der Heimat), nie der nächste am Spieler
            const LDS = S.LAUF_DER_SEITE, sollBreite = EIN.lauf && Array.isArray(EIN.lauf.ufer) ? Math.round((EIN.lauf.ufer[0] + EIN.lauf.ufer[1]) * 10) / 10 : null; // prettier-ignore
            // A250 DER ORT AUS DEN URSACHEN (Koordinator 18.12.): entwurf-saug ursachenOrt ruft an den Reise-Welten des Klimas den Kern
            // samen-core entwurfOrtAusUrsachen (Breite, Gefälle, Korn der EINSTELLUNG) — Ort, Glied, Fenster; die Welt reist dorthin und
            // ruft DENSELBEN Kern im selben Fenster. Kein Ort heißt HALT am Glied Ort, nie die Heimat als Ersatz
            const OU = AR.art === "linie" ? AR.ursachen || null : null;
            if (AR.art === "linie" && !(OU && OU.ort)) return (naechst = `der Planet trägt keinen Ort aus den Ursachen von ${g}`), halt(`Glied Ort: kein Ort aus den Ursachen — ${OU ? (OU.nirgends || []).join(" · ") || "nirgends" : "ursachenOrt nicht gerechnet"} · Befund für den Ort der Seite`); // prettier-ignore
            // trocken: die Wahl des Laufs in node am Ort aus den Ursachen (die fünf besten seines Fensters) und die Pose der EINSTELLUNG an einem geraden Lauf seiner Breite am Ursprung — ohne Tür
            if (trocken) { const W = OU ? OU.wahl : null; if (W) console.log(`ORT AUS DEN URSACHEN ${W.ort} · Fenster ± ${W.halb} m um die Landung ${OU.fenster.x} ${OU.fenster.z} · Glied bei ${OU.ort.x} ${OU.ort.z}\n${S.laufWahlZeile(W)}`); return (naechst = `\`entwurf integriere ${g}\` (ohne --trocken: bild.jpg · Sonne · Rufer · Welt-Bild)`), console.log(`INTEGRIERE ${g} · BILD · trocken · ${EIN.lauf ? `Lauf ${JSON.stringify(EIN.lauf)} · ` : ""}Pose am Ort 0 0 0 ${JSON.stringify(S.einstellungArtPose(E0, { x: 0, y: 0, z: 0, tx: 1, tz: 0, breite: W && W.beste ? W.beste.breite : 2.6 }, 0, EIN.lauf))} · links bild.jpg ${relKB(bildJpg)} · ohne Tür der Welt · ${sek(t0)}`); } // prettier-ignore
            const vertrag = JSON.stringify([AR.adresse, E0.auge, E0.ziel, E0.fov, E0.sonne]);
            const vor = (KE.gedaechtnis().bild || {})[g], seiteJetzt = KE.seiteSha(g); // prettier-ignore
            const vorher = ((vor && vor.seite === seiteJetzt && Array.isArray(vor.paare) && vor.paare) || []).filter((p) => p && p.pose && p.vertrag && (p.paare || []).every((d) => fs.existsSync(path.join(root, d)))); // prettier-ignore
            const tU = Date.now(), St0 = await stundeDerEinstellung(E0, EIN.uhr);
            uhrAbS("Sonne", tU);
            if (St0.h == null) return halt(`Glied Sonne: ${St0.fehler || St0.grund}`);
            const { St, EA } = S.flaecheSonneGedreht(AR.art, E0, St0, EIN.uhr);
            if (St.gedreht != null) console.log(`  SONNE ${AR.art}: Stunde ${St.h} h (${St.quelle}), der Blick um ${St.gedreht}° um das Lot des Werks gedreht · Sonne ${St0.winkel}° → ${St.winkel}° daneben (Soll ≤ 14°)`); // prettier-ignore
            // der Schlüssel des Paars: Seite · Vertrag · Tür · Kopf · Welt · fremde Tausche · Stunde · Skala 1 (S.paarSchluessel)
            const schluesselVon = (skala) => S.paarSchluessel(Object.assign({ seite: seiteJetzt, vertrag, stunde: St.h, skala }, tuerEin)); // prettier-ignore
            const K1 = schluesselVon(1);
            const alt = K1.schluessel && vorher.find((p) => p.imBild && p.pose === AR.art && p.schluessel === K1.schluessel);
            if (alt) return console.log(`INTEGRIERE ${g} · BILD · IM BILD ${AR.art} · das Paar bild.jpg | Welt steht schon unter denselben ${K1.n} Eingaben (Seite · EINSTELLUNG · Tür · Kopf · Welt · fremde Tausche · Stunde · Auflösung): ${alt.paare.join(" · ")} · ${aufWort(alt.aufnahme)} · ${sek(t0)}`); // prettier-ignore
            if (!K1.schluessel) console.log(`  das Paar trägt ${K1.n} von ${K1.von} Eingaben (es fehlt ${K1.fehlt.join(", ")}) — es wird geschossen, nie aus dem Gedächtnis genommen`); // prettier-ignore
            const tJ = Date.now(), L = await bildLinks(g, H);
            uhrAbS("bild.jpg", tJ);
            if (!L.iS) return halt(`Glied bild.jpg: ${L.grund}`);
            const zeilen = [];
            if (St.grund) zeilen.push(`ROT ${AR.art}: die Sonne der EINSTELLUNG steht zur nächsten Stunde der Welt (${St.h} h) ${St.winkel}° daneben — ${St.grund}`); // prettier-ignore
            // DER RUFER NENNT SEINEN ORT: Fläche der Ort aus den Ursachen ihres Gesetzes (samen-core entwurfOrtAusUrsachen mit dem Leser
            // _ursache<Gesetz>(x, z) der Welt über das Gesetz des Geländes, ± 2048 m um die Mitte der Hydrosphäre, nie daheim am Auge;
            // die Wahl reist über /fahrt-ort im Schuss, EINE Ankunft), Linie der Punkt in der Mitte
            // der Bahn am Lauf der Seite (A216 S.laufWahl über die Läufe der Heimat, samen-core entwurfLinieLage dort, x/z relativ zum Fenster), stromab = der fallende Spiegel
            const tR = Date.now();
            // A250 die Linie reist an den Ort aus den Ursachen; sie wartet, bis samen-core reiseOrtFehlt null sagt (am Ort, kein Wechsel,
            // keine Reise mehr im Bau: Form → Querschnitt → Boden, die Form gerufen) — sonst rechnet die Pose am Netz der alten Form
            // (reise 44 152 HALT „laeufe 0“ nach 41,8 s); höchstens 90 s, ein HALT nennt das fehlende Glied und reist nicht heim
            if (OU) {
                const hin = await rufe("/satz", { satz: OU.wahl.ort }).catch((e) => ({ fehler: e.message }));
                if (hin && hin.fehler) return uhrAbS("Rufer", tR), halt(`Glied Reise: ${String(hin.fehler).split("\n")[0]} · ${OU.wahl.ort}`); // prettier-ignore
                const bleibt = !!(hin && hin.satz && hin.satz.bleibt);
                const da = await evalW(`const zB = ${OU.ort.b}, zL = ${OU.ort.l}, amOrt = (W) => W && W.ort && Math.abs(W.ort.breite - zB) <= 0.02 && Math.abs(W.ort.laenge - zL) <= 0.02; const SC = globalThis.__samenCore; if (typeof SC.reiseOrtFehlt !== "function") return { steht: false, fehler: "der Samen-Kern der Welt trägt reiseOrtFehlt nicht — die Welt fährt einen älteren Kern als dieser Baum" }; const fehlt = () => { const W = r.constructor._weltGesetz && r.constructor._weltGesetz(r.state.worldMeta), R = r._reiseLauf; return SC.reiseOrtFehlt({ amOrt: amOrt(W), gelaende: !!(W && W.gelaende), wechsel: !!(r._weltWechselSperre || r._weltWechselWartet), tausch: !!r._weltTausch, reise: R ? R.glieder.map((g) => g[0]).join(", ") : null, formFehlt: !!(r._gelaendeFormFehlt && r._gelaendeFormFehlt()) }); }; const t0 = Date.now(); let warum = null; return new Promise((ok) => { const sieh = () => { warum = fehlt(); return !warum ? ok(true) : (${bleibt} && /nicht am Ort/.test(warum)) || Date.now() - t0 > 90000 ? ok(false) : setTimeout(sieh, 250); }; sieh(); }).then((steht) => { const W = r.constructor._weltGesetz && r.constructor._weltGesetz(r.state.worldMeta); return { steht, wartete: Date.now() - t0, warum, ort: W && W.ort ? W.ort.breite + " " + W.ort.laenge : "kein Gesetz mit Ort" }; });`, "integriere-reise").catch((e) => ({ fehler: String(e.message).split("\n")[0] })); // prettier-ignore
                if (!da.steht) return uhrAbS("Rufer", tR), halt(`Glied Reise: die Welt stand nach ${da.wartete == null ? "?" : da.wartete} ms nicht am Ort aus den Ursachen ${OU.wahl.ort} (${da.fehler || `sie steht an ${da.ort} · ${da.warum}${bleibt ? ", die Tür sagt bleibt" : ""}`})`); // prettier-ignore
                console.log(`  REISE ${OU.wahl.ort} · die Welt steht dort nach ${da.wartete} ms · Fenster ± ${OU.fenster.halb} m um die Landung ${OU.fenster.x} ${OU.fenster.z}`); // prettier-ignore
            }
            const ruf = await evalW(`const g = ${JSON.stringify(g)}, art = ${JSON.stringify(AR.art)}, M = art === "flaeche" ? r._entwurfFlaeche : r._linieLage; let sonne = null; try { const d = r._dayNightSunDirection(globalThis.__weltLicht.sonnenWinkel(${St.h} / 24)).clone().normalize(); sonne = Math.round((Math.asin(Math.max(-1, Math.min(1, d.y))) * 1800) / Math.PI) / 10; } catch (e) {} const R = M && M.get(g); if (!R) return { fehlt: "der Rufer der Art " + art + " trägt " + g + " nicht (" + (M ? [...M.keys()].join(", ") || "leer" : "kein Rufer") + ")", sonne }; if (R.tot) return { fehlt: "das Werk " + g + " ist tot", sonne }; if (art === "flaeche") { const WO = globalThis.__samenCore.entwurfWoGesetz(R.buch, r); if (!WO) return { fehlt: "das Buch " + R.buch + " nennt kein Gesetz, dessen Leser _wo<Gesetz>(x, z, u) die Welt bietet (samen-core entwurfWoGesetz)", sonne }; if (!WO.ursache) return { fehlt: "das Gesetz " + WO.gesetz + " des Buchs " + R.buch + " trägt keinen Leser seiner Ursache _ursache<Gesetz>(x, z) in der Welt (samen-core entwurfOrtAusUrsachen)", sonne }; const H = r.state.hydrosphere, mh = H && H.ready ? (H.dim * H.cell) / 2 : 0, mitte = { x: mh ? H.originX + mh : 0, z: mh ? H.originZ + mh : 0 }, t0 = performance.now(); const OF = globalThis.__samenCore.entwurfOrtAusUrsachen(null, null, null, null, { wo: WO.ursache, mitte }); const ms = Math.round(performance.now() - t0); if (!OF.ort) return { fehlt: "kein Ort aus den Ursachen von " + WO.gesetz + " (" + OF.fehlt + ", " + OF.proben + " Orte, " + OF.ohne + " ohne Kachel, " + ms + " ms)", sonne }; const c = r.state.camera.position, GK = globalThis.__gelaendeCore; return { ort: { x: OF.ort.x, y: GK.hoehe(r._gelaende(), OF.ort.x, OF.ort.z), z: OF.ort.z }, weit: Math.round(Math.hypot(OF.ort.x - c.x, OF.ort.z - c.z)), ursachen: { gesetz: WO.gesetz, wert: OF.wert, eigen: OF.eigen, proben: OF.proben, ohne: OF.ohne, je: OF.je, ms, mitte }, buch: R.buch, sonne }; } const SC = globalThis.__samenCore, GK = globalThis.__gelaendeCore, LG = r._gelaende(), c = r.state.camera.position; if (typeof SC.entwurfGliedPose !== "function") return { fehlt: "der Samen-Kern der Welt trägt entwurfGliedPose nicht — die Welt fährt einen älteren Kern als dieser Baum", sonne }; const P = SC.entwurfGliedPose(GK, LG, ${JSON.stringify(OU && OU.wahl ? OU.wahl.beste : null)}, { hoehe: (x, z) => GK.hoehe(LG, x, z) }); if (P.fehlt) return { fehlt: P.fehlt, sonne }; return { ort: P.ort, punkte: P.punkte, weit: Math.round(Math.hypot(P.ort.x - c.x, P.ort.z - c.z)), glied: P.glied, amGlied: P.weit, wahl: ${JSON.stringify(OU ? OU.wahl : null)}, buch: R.buch, sonne };`, "integriere-art").catch((e) => ({ fehler: String(e.message).split("\n")[0] })); // prettier-ignore
            if (ruf.fehler || ruf.fehlt) return uhrAbS("Rufer", tR), (naechst = `\`entwurf integriere ${g}\`, wenn der Rufer der Welt ${g} trägt (Tür \`akt\`)`), halt(`der Rufer: ${ruf.fehler || ruf.fehlt}`); // prettier-ignore
            // die Fläche unter dem Auge der EINSTELLUNG: die Seite misst ihr Auge über IHREM BODEN (KERN.ansicht `at(x, z) + 0,85`,
            // einstellungLauf ueberBoden = auge − feld.hoehe) — also auch die Welt, nie über dem Spiegel, solange das Auge trocken bleibt
            // (Fund de8d0f9db5: max(Boden, Spiegel) hob das Auge am Ufer um die Wassertiefe, +0,28 m an beiden Seiten, 11,65 m bei 4844/3707);
            // stünde es unter dem Spiegel, steht es über ihm (augeGrund). EIN BODEN (platz51 A239, Koordinator 18.12. 21:40: „ZWEI Böden“):
            // der Boden unter dem Auge ist der des Bilds — `__augeBoden` (ausgabe-aufnahme A112: über der Decke das Gesetz, sonst der
            // gezeichnete Boden, sonst die Fläche der Voxel, die er zeichnen wird), dieselbe Funktion, mit der `bild` das Auge misst. Bis
            // hier las die Pose das Gelände (__gelaendeCore.hoehe) und hob es auf den gezeichneten Boden: am Moos B stand das kniende Auge
            // 3,4 cm über dem Gelände (42,18 m) und 0,2 m unter der Fläche der Voxel (42,41 m), das Feld sah von innen in Voxel-Stufen
            const bodenDesBilds = `(x, z) => { const B = window.__augeBoden(x, 0, z); if (!B || !Number.isFinite(B.boden)) throw new Error("__augeBoden nennt bei " + x + " " + z + " keinen Boden"); return B; }`; // prettier-ignore
            // DIE POSE HÄNGT AN EINEM VORKOMMEN (Koordinator 18.12. 17:20: „das Auge … 3,4 cm über dem Boden des ORTS, aber vor KEINEM
            // Vorkommen … Anker = sein Fuss, Auge/Ziel der EINSTELLUNG relativ dazu“): die Tür sucht am Ort aus den Ursachen die gegossene
            // Zelle, deren Drehung der des Blicks zur Sonne am nächsten steht (tuer-wege /vorkommen über `_entwurfBelagZelle`, dieselbe
            // Funktion, mit der die Welt gießt); Auge und Ziel stehen im Rahmen DIESES Werks — um seine Drehung gedreht wie belagGuss es
            // legt (x' = c·x + s·z), der Rest der Sonne steht in der Zeile
            let EP = EA, ortP = ruf.ort;
            if (AR.art === "flaeche") {
                const sw = Array.isArray(E0.sonne) && Array.isArray(St.welt) ? [E0.sonne, St.welt] : [[0, 0, 1], [0, 0, 1]]; // prettier-ignore
                // Werk UND Sonne (Koordinator 18.12. 18:06): das nächste Vorkommen, dessen Drehung in der Weite liegt, in der die Sonne
                // noch hält (einstellungDrehWeite, 14° Koenderink 2004) — in 30 m trugen 9 Zellen, die beste 58,9° daneben; 60 m tragen ≈ 4×.
                // DAS AUGE AM p DES WERKS (Koordinator 18.12. 18:44: die statische EINSTELLUNG — Auge 9 cm neben der Mitte, 3,4 cm hoch —
                // stand am Werk der Welt, R 0,463 m, IM Werk): trägt die Seite einstellung(p), stellt sie das Auge am p des gewählten Werks
                // (samen-core entwurfAugeAmP, dieselbe Funktion wie der Spiegel); dessen Blick zur Sonne wählt das Werk neu, höchstens dreimal
                let E = E0, phi = 0, tolGrad = 0, VK = null, quelleE = "Vertrag EINSTELLUNG der Seite";
                for (let n = 0; n < 3; n++) {
                    phi = S.einstellungGedreht(E, sw[0], sw[1]).phi;
                    tolGrad = S.einstellungDrehWeite(E, sw[0], sw[1]);
                    const vk = await rufe("/fahrt-ort", { x: ruf.ort.x, z: ruf.ort.z, weg: "/vorkommen", last: { g, x: ruf.ort.x, z: ruf.ort.z, phi, tolGrad, weitM: 60 } }).catch((e) => ({ fehler: e.message })); // prettier-ignore
                    VK = vk && vk.vorkommen;
                    if (!VK || VK.fehlt) return uhrAbS("Rufer", tR), halt(`Glied Vorkommen: ${(VK && VK.fehlt) || (vk && vk.fehler) || "die Tür nennt kein Vorkommen"}`); // prettier-ignore
                    if (!VK.einstellung) break;
                    E = Object.assign({}, E0, { auge: VK.einstellung.auge, ziel: VK.einstellung.ziel, fov: VK.einstellung.fov || E0.fov });
                    quelleE = `einstellung(p) der Seite am p des Werks (${VK.einstellungMs} ms, Lauf ${n + 1})`;
                    const phiE = S.einstellungGedreht(E, sw[0], sw[1]).phi, dE = Math.abs(((((VK.dreh - phiE + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI); // prettier-ignore
                    if ((dE * 180) / Math.PI <= S.einstellungDrehWeite(E, sw[0], sw[1])) break;
                }
                phi = S.einstellungGedreht(E, sw[0], sw[1]).phi;
                tolGrad = S.einstellungDrehWeite(E, sw[0], sw[1]);
                console.log(`  AUGE ${g}: ${quelleE} · Auge ${JSON.stringify(E.auge)} → Ziel ${JSON.stringify(E.ziel)}${VK.einstellung ? ` · ${VK.einstellung.ueberWerk} m über der Fläche der Seite` : ""}`); // prettier-ignore
                if (VK.einstellung && !(VK.einstellung.ueberWerk >= 0)) zeilen.push(`ROT ${AR.art}: einstellung(p) der Seite stellt das Auge am p des Werks ${VK.einstellung.ueberWerk} m unter ihre Fläche, IN das Werk — Mangel der Seite (artifacts/entwurf/${g}/index.html einstellung) · Befund an den Ergänzer`); // prettier-ignore
                const GV = S.einstellungGedreht(E, sw[0], sw[1], VK.dreh - phi);
                EP = Object.assign({}, GV.pose, { sonne: GV.sonne });
                ortP = { x: VK.fuss.x + EP.ziel[0], y: VK.fuss.y, z: VK.fuss.z + EP.ziel[2] };
                if (GV.grund && !St.grund) zeilen.push(`ROT ${AR.art}: am Vorkommen steht die Sonne ${GV.winkel}° daneben — ${GV.grund}`); // prettier-ignore
                // die Höhe des Werks im Rahmen, vorhergesagt (Lochkamera: Fuß und Scheitel über dem Auge in seinem Abstand zum Fuß, Hecht 2002 §5.2)
                const dF = Math.hypot(EP.auge[0], EP.auge[2]), eA = Number(EP.auge[1]) || 0, fovR = ((Number(E.fov) || 50) * Math.PI) / 180; // prettier-ignore
                const imRahmen = Math.round((Math.min(fovR, Math.atan2(VK.H - eA, dF) + Math.atan2(eA, dF)) / fovR) * 100);
                console.log(`  VORKOMMEN ${g}: Fuß ${VK.fuss.x} ${VK.fuss.y} ${VK.fuss.z} (${VK.ab} m vom Ort, ${VK.traeger} tragende von ${VK.zellen} Zellen, ${VK.luecke} ohne Boden, ${VK.leer} leer, ${VK.nass} unter dem Spiegel, ${VK.ms} ms) · Werk H ${VK.H} m R ${VK.R} m, Ziel ${Math.round(Math.hypot(EP.ziel[0], EP.ziel[2]) * 1000) / 1000} m vom Fuß · Drehung ${VK.abGrad}° neben dem Blick (Weite ± ${tolGrad}°), Sonne ${St.winkel}° → ${GV.winkel}° · Werk im Rahmen ≈ ${imRahmen} % (Soll 84 ± 10)`); // prettier-ignore
            }
            const p0 = S.einstellungArtPose(EP, ortP, undefined, EIN.lauf);
            const augeGrund = (b, w, u) => (Number.isFinite(w) && w > b + u - 0.1 ? w : b);
            const unter = await evalW(`const x = ${p0.welt.px}, z = ${p0.welt.pz}, B = (${bodenDesBilds})(x, z), b = B.boden, g = globalThis.__gelaendeCore.hoehe(r._gelaende(), x, z), w = r._koerperWasser(x, z, b); return { y: (${augeGrund.toString()})(b, w, ${+p0.ueber || 0}), boden: b, quelle: B.bodenQuelle, gelaende: Number.isFinite(g) ? Math.round(g * 100) / 100 : null, wasser: Number.isFinite(w) ? Math.round(w * 100) / 100 : null };`, "integriere-unter").catch((e) => ({ fehler: String(e.message).split("\n")[0] })); // prettier-ignore
            uhrAbS("Rufer", tR);
            if (!Number.isFinite(+unter.y)) return halt(`der Boden der Welt unter dem Auge (${p0.welt.px} ${p0.welt.pz}): ${unter.fehler || "das Gesetz des Geländes nennt keine Höhe"}`); // prettier-ignore
            const PZ = S.einstellungArtPose(EP, ortP, +unter.y, EIN.lauf);
            const hoehenWort = `Seite ${seiteJetzt} (artifacts/entwurf/${g} dieses Baums, ${root}) · Auge ${PZ.ueber} m über dem ${+unter.y > +unter.boden ? `Spiegel der Welt (${unter.wasser} m, das Auge stünde unter ihm)` : "Boden der Welt"} (Boden ${Math.round(unter.boden * 100) / 100} m${unter.wasser == null ? "" : `, Spiegel ${unter.wasser} m`} ${unter.quelle} wie das Bild, Gelände ${unter.gelaende == null ? "?" : unter.gelaende} m), ${PZ.ueberSpiegel} m über dem Spiegel des Laufs (${Math.round(ruf.ort.y * 100) / 100} m)`; // prettier-ignore
            console.log(`  POSE ${AR.art}: ${hoehenWort}${EIN.lauf && !EIN.lauf.fehlt ? ` · im Rahmen des Laufs: Auge s ${EIN.lauf.auge[0]} n ${EIN.lauf.auge[1]} m, Ziel s ${EIN.lauf.ziel[0]} n ${EIN.lauf.ziel[1]} m, Ufer der Seite ${EIN.lauf.ufer.join("/")} m, gedreht ${EIN.lauf.drehung}°` : ""}`); // prettier-ignore
            const ortWort = `${AR.art} bei ${Math.round(ruf.ort.x)} ${Math.round(ruf.ort.z)}${ruf.zellen ? ` (${ruf.zellen} Zellen im Fenster)` : ""}${ruf.weit ? ` (${AR.art === "linie" ? "die Lage des Laufs" : `der Ort aus den Ursachen von ${ruf.ursachen.gesetz}, Mittel ${ruf.ursachen.wert}, eigen ${ruf.ursachen.eigen}`}, ${ruf.weit} m vom Auge daheim, vor der Reise)` : ""}${ruf.punkte ? ` (Bahn ${ruf.punkte} Punkte, Breite ${ruf.ort.breite == null ? "?" : Math.round(ruf.ort.breite * 10) / 10} m)` : ""}`; // prettier-ignore
            if (ruf.ursachen) console.log(`  ORT AUS DEN URSACHEN ${ruf.ursachen.gesetz}: ${Math.round(ruf.ort.x)} ${Math.round(ruf.ort.z)} Mittel 3×3 ${ruf.ursachen.wert}, eigen ${ruf.ursachen.eigen} · ${ruf.ursachen.proben} Orte (${ruf.ursachen.ohne} ohne Kachel) um ${ruf.ursachen.mitte.x} ${ruf.ursachen.mitte.z} in ${ruf.ursachen.ms} ms · die nächsten ${JSON.stringify(ruf.ursachen.je)}`); // prettier-ignore
            // A216 EINE Zahl: Breite des Laufs am Ort des Paars zur Breite der Seite (Band ≥ LAUF_DER_SEITE.mind); reicht kein Lauf der Heimat, fehlt der WELT der Fluss
            if (ruf.wahl) {
                const zuSeite = ruf.ort.breite != null && sollBreite ? Math.round((ruf.ort.breite / sollBreite) * 1000) / 1000 : null; // prettier-ignore
                console.log(`  ${S.laufWahlZeile(ruf.wahl)}`);
                console.log(`  BREITE AM ORT DES PAARS zur Seite: ${ruf.ort.breite == null ? "?" : Math.round(ruf.ort.breite * 10) / 10} / ${sollBreite} m = ${zuSeite == null ? "?" : zuSeite} (Soll ≥ ${LDS.mind})`); // prettier-ignore
                if (!ruf.wahl.beste || ruf.wahl.beste.guete < LDS.mind) zeilen.push(`ROT ${AR.art}: der Welt fehlt der Fluss der Seite — der beste Lauf der Heimat trägt ${ruf.wahl.beste ? ruf.wahl.beste.breite : 0} m zu ${sollBreite} m der Seite (${ruf.wahl.beste ? ruf.wahl.beste.zuSeite : 0}), Ursachen ${ruf.wahl.beste ? JSON.stringify(ruf.wahl.beste.je) : "?"} (Güte ${ruf.wahl.beste ? ruf.wahl.beste.guete : 0}, Soll ≥ ${LDS.mind}) · Befund für den Ort der Seite`); // prettier-ignore
                if (!S.laufBreiteImBand(ruf.wahl)) zeilen.push(`NERV laufBreiteImBand: gewählt Breite ${ruf.wahl.beste.zuSeite} außer Band, die Liste trägt eines im Band (Soll ${LDS.mind}–${1 / LDS.mind}; samen-core laufWahl)`); // prettier-ignore
                if (!S.laufUrsacheHaelt(ruf.wahl.beste)) zeilen.push(`NERV laufUrsacheHaelt: Gefälle Glied ÷ Seite ${ruf.wahl.beste.je.S[0]} / ${ruf.wahl.beste.je.S[1]} außer Soll ${LDS.mind}–${1 / LDS.mind} — dem Fenster fehlt der Ort aus den Ursachen (samen-core laufUrsacheHaelt)`); // prettier-ignore
            }
            if (PZ.gegenLauf != null && PZ.gegenLauf > 90) zeilen.push(`ROT ${AR.art}: die EINSTELLUNG blickt ${PZ.gegenLauf}° gegen den Lauf der Welt — die Seite sieht stromab, die Welt läuft hier andersherum`); // prettier-ignore
            // GLEICHE LUFT (Koordinator 16.12.): das Welt-Bild trägt `wetter: sunny` im Akt der Stunde; die Stunde ist die der EINSTELLUNG,
            // die Auflösung 1 (schussVoll)
            const tW = Date.now(), dW = ablage(`integriere-${g}-${AR.art}-welt.png`);
            // DAS PAAR STAMMT AUS DIESEM SCHUSS (Koordinator 17.12.: das Paar von 19:50 trug Bild und ROT von 19:15): die Ablage dieses
            // Paars (Bild, `-rot`, ihre Abnahmen) fällt vor dem Schuss — was danach dort liegt, schrieb er (wie diag-zug-bild.cjs:201)
            const schussAblage = [dW, dW.replace(/\.png$/i, "-rot.png")];
            for (const x of schussAblage) for (const f of [x, x.replace(/\.png$/i, ".abnahme.json")]) fs.rmSync(f, { force: true }); // prettier-ignore
            // DER SPIELER REIST AN DEN ORT (Koordinator 17.12. 23:22: „der Griff schießt die neun Felder von einem Auge, das 11,9 km vom
            // Spieler steht“): der Weg `/fahrt-ort` der Tür trägt den Spieler an das Auge der EINSTELLUNG, wenn er außerhalb des Rings
            // der Chunks steht, wartet die Ankunft ab und schießt dann — die Zeile nennt Spieler ↔ Auge gegen den Ring
            const sv = await schussVoll({ x: PZ.welt.px, z: PZ.welt.pz, weg: "/bild", last: Object.assign({ datei: dW }, PZ.welt, { fov: E0.fov, uhr: St.h / 24, stunde: St.h, wetter: "sunny", w: L.B, h: H, wahl: 0, fuss: "false" }) }, "/fahrt-ort"); // prettier-ignore
            const b = sv.b;
            // was am Deckel offen blieb, je Stufe mit Zahl und Halter (tuer-wege ANKUNFT_AM_AUGE: „wald 196 (pflanzung.plan …)“)
            const offenWort = (of) => Object.entries(of || {}).map(([k, v]) => (v && typeof v !== "object" && v !== true ? `${k} ${v}` : k)).join(", "); // prettier-ignore
            const amOrtWort = (o, wer) => (!o || !o.amOrt ? `${wer}: die Tür nennt keinen Spieler am Ort` : `${wer}: Spieler ↔ Auge ${o.amOrt.augeM} m (Ring ${o.amOrt.ringM} m)${o.amOrt.gereist ? `, die Ankunft des Bogens, gewartet ${o.amOrt.wartS} s${o.amOrt.deckel ? ` am Deckel, offen ${offenWort(o.amOrt.offen)}` : ""}` : o.amOrt.getretenM ? `, in der Schau ${o.amOrt.getretenM} m ans Auge getreten, gewartet ${o.amOrt.wartS} s${o.amOrt.deckel ? ` am Deckel, offen ${offenWort(o.amOrt.offen)}` : ""}` : ", war schon da"}`); // prettier-ignore
            const fernAuge = (o) => !!o && !!o.amOrt && !(o.amOrt.augeM <= o.amOrt.ringM);
            const spielerZeilen = [amOrtWort(b, "Welt-Bild")];
            if (fernAuge(b)) zeilen.push(`ROT ${AR.art}: das Welt-Bild stand ${b.amOrt.augeM} m vom Spieler, außerhalb seines Rings ${b.amOrt.ringM} m — Wald, Wasser und Stufen sind dort nicht geladen`); // prettier-ignore
            uhrAbS("Welt-Bild", tW);
            // DER NERV DES FRISCHEN SCHUSSES: Bild und Abnahme des Paars tragen eine Zeit ab dem Schuss — ein älteres ist nie das Bild dieses Laufs
            const frisch = (x) => fs.existsSync(x) && fs.statSync(x).mtimeMs >= tW - 2000;
            const pW = [(b && !b.fehler && b.datei) || dW, ...schussAblage].find(frisch);
            const ab = pW && [pW, dW].map((x) => x.replace(/\.png$/i, ".abnahme.json")).find(frisch);
            const J = ab ? (() => { try { return JSON.parse(fs.readFileSync(ab, "utf8")); } catch (e) { return {}; } })() : {}; // prettier-ignore
            const altSchuss = [(b && b.datei) || "", ...schussAblage].filter((x) => x && fs.existsSync(x) && !frisch(x));
            if (altSchuss.length) zeilen.push(`ROT ${AR.art}: das Welt-Bild ist nicht aus diesem Schuss — ${altSchuss.map((x) => path.basename(x)).join(", ")} älter als der Schuss ${new Date(tW).toISOString().slice(11, 19)}`); // prettier-ignore
            // der Leib des Spielers ist nie im Paar (die Sonde stellt das Auge frei): die Abnahme misst seine Deckung im Vordergrund
            const leibIm = Object.entries(((J.sicht || {}).vordergrund || {}).leib || {}).filter(([n, d]) => /spieler/i.test(n) && d > 0); // prettier-ignore
            if (leibIm.length) zeilen.push(`ROT ${AR.art}: der Leib des Spielers steht im Paar (${leibIm.map(([n, d]) => `${n} ${Math.round(d * 1000) / 10} %`).join(", ")}) — die freie Sicht zeichnet ihn trotz der Sonde`); // prettier-ignore
            // DER NERV DER POSE misst, was sein Name sagt (Fund de8d0f9db5): ANGEKOMMEN heißt, die Kamera des Schusses steht auf der Höhe
            // der Pose (Abnahme `pose.kamera`); die Abnahme misst `augeUeberBoden` über dem GEZEICHNETEN Boden (`pose.boden`), die Pose
            // steht über dem GESETZ — liegt der gezeichnete Boden am Auge neben dem Gesetz (3648/−11123: Gesetz −1,653, gezeichnet −1,93,
            // Auge 1,13 statt 0,85), ist das der Boden der Welt, nie die Pose. Band ± max(0,2 m, 10 %) je Zeile
            const JP = J.pose || {}, istAuge = Number(JP.augeUeberBoden), istY = Number((JP.kamera || [])[1]), bildBoden = Number(JP.boden); // prettier-ignore
            const band = Math.max(0.2, 0.1 * PZ.ueber), sollAuge = Math.round((PZ.welt.py - +unter.boden) * 1000) / 1000;
            if (Number.isFinite(istY) && Math.abs(istY - PZ.welt.py) > 0.05) zeilen.push(`ROT ${AR.art}: die Kamera des Schusses steht auf ${istY.toFixed(2)} m, die Pose auf ${PZ.welt.py} m — die Pose kam nicht an`); // prettier-ignore
            else if (Number.isFinite(istAuge) && Math.abs(istAuge - sollAuge) > band) zeilen.push(`ROT ${AR.art}: das Auge steht ${sollAuge} m über dem Boden der Pose (${Math.round(unter.boden * 1000) / 1000} m ${unter.quelle}, derselbe __augeBoden wie das Bild — er kam zwischen Pose und Schuss neu), ${istAuge.toFixed(2)} m über dem gezeichneten Boden (${Number.isFinite(bildBoden) ? bildBoden : "?"} m) — der gezeichnete Boden liegt ${Number.isFinite(bildBoden) ? Math.round((unter.boden - bildBoden) * 1000) / 1000 : "?"} m neben dem Gesetz · Täter: der Boden der Welt (stamm/gelaende-boden _bodenSichtAt, die Kachel am Auge kam nach der Pose), nicht die Pose`); // prettier-ignore
            // was die Welt im Rahmen hat (Blickziel, Verdeckung) steht in der Zeile — es sperrt das Paar nicht: ob der Entwurf rechts
            // steht, zählt das Auge an bild.jpg, nicht eine Regel des Rahmens
            const zw = J.ziel || {}, si = J.sicht || {}, deck = Math.max(Number(si.deckung) || 0, Number((si.vordergrund || {}).deckung) || 0); // prettier-ignore
            const rahmen = !pW ? "" : !ab ? "keine Abnahme" : `${!zw.imBild ? "Blickziel nicht im Bild" : !zw.frei ? "Blickziel verdeckt" : "Blickziel frei"}, verdeckt ${Math.round(deck * 100)} %`; // prettier-ignore
            const iW = pW ? pngVon(pW) : null, paare = [];
            let paarD = null, aufnahme = null;
            if (!iW) zeilen.push(`HALT ${AR.art}: Welt ${(b && b.fehler) || "unlesbar"}`);
            else {
                const AN = aufnahmeVon(L.iS, iW, sv, !St.grund, AR.art);
                zeilen.push(...AN.rot), (aufnahme = AN.aufnahme);
                paarD = ablage(`integriere-${g}-${AR.art}.png`);
                fs.writeFileSync(paarD, streifen([L.iS, iW], new Set(), 540));
                const K = schluesselVon(sv.skala);
                // (Koordinator 17.12.) ein Paar mit ROT ist nie IM BILD — Pose, Lauf, Sonne, Auflösung oder Belichtung beim Namen
                paare.push({ ort: ortWort, pose: AR.art, imBild: !zeilen.some((z) => /^ROT /.test(z)), motiv: { rahmen, deckung: Math.round(deck * 100), stunde: St.h, winkel: St.winkel }, paare: [path.relative(root, paarD).replace(/\\/g, "/")], vertrag, schluessel: K.schluessel, aufnahme }); // prettier-ignore
            }
            for (const z of zeilen) console.log("  " + z);
            // DIE NEUN FELDER (S11 der Kette, Koordinator 17.12. 20:31: „`entwurf integriere` SPRINGT nicht und schießt nicht einmal, er ruft
            // die FAHRT“): je Raum (kniend die EINSTELLUNG · ganz · satellit, fahrt.cjs feldPosen) EINE Fahrt der Zeit über die Zeiten der
            // Felder der Seite (feldZeiten: Augenblick · Jahre · Jahrhunderte), in der Stunde und Öffnung der EINSTELLUNG, in voller
            // Auflösung — je Feld das Paar Seite ↔ Welt im Bogen; ein Feld zählt nur mit beiden Bildern aus diesem Lauf und GRÜN der Tür
            const FE = require("./lib/fahrt.cjs"), kritikD = path.join(root, "artifacts", "entwurf", g, "kritik"); // prettier-ignore
            const kd = fs.existsSync(kritikD) ? fs.readdirSync(kritikD) : [];
            const zeitenA = FE.feldZeiten(kd), vonW = [PZ.welt.px, PZ.welt.py, PZ.welt.pz], aufW = [PZ.welt.lx, PZ.welt.ly, PZ.welt.lz]; // prettier-ignore
            const LF = FE.feldLaenge(Number(ruf.ort.breite) || sollBreite || 0, vonW, aufW, E0.fov), PF = FE.feldPosen(vonW, aufW, LF, E0.fov); // prettier-ignore
            // DER FREIE STAND DES KNIENDEN (Fall 03:52, fahrt.cjs kniendBogen): verdeckt die Welt das Blickziel der EINSTELLUNG, tritt das
            // Auge im Bogen um das Ziel zur Seite — je Stand die Fläche der Welt darunter und EIN Schuss mit Abnahme; der erste freie fährt
            // die Felder des Knienden, ganz und satellit bleiben im Azimut der EINSTELLUNG. Frei keiner: die Pose bleibt, das ROT der Tür steht
            if (pW && ab && zw.imBild && zw.frei !== true) {
                const tK = Date.now(), ueberY = PZ.welt.py - +unter.y, KB = FE.kniendBogen(vonW, aufW), lesen = []; // prettier-ignore
                const FY = await evalW(`return ${JSON.stringify(KB.map((k) => [k.von[0], k.von[2]]))}.map(([x, z]) => { const b = (${bodenDesBilds})(x, z).boden, w = r._koerperWasser(x, z, b); return (${augeGrund.toString()})(b, w, ${+ueberY || 0}); });`, "integriere-kniend-bogen").catch(() => null); // prettier-ignore
                const vorW = (z) => (z.vor ? `verdeckt ${z.vor}${z.vorAbstand != null ? ` in ${z.vorAbstand} m` : ""}` : "verdeckt");
                for (const [i, k] of KB.entries()) {
                    const gr = `${k.grad > 0 ? "+" : ""}${k.grad}°`;
                    if (!FY || !Number.isFinite(FY[i])) { lesen.push(`${gr} ohne Fläche der Welt`); continue; } // prettier-ignore
                    const von = [k.von[0], Math.round((FY[i] + ueberY) * 100) / 100, k.von[2]], dK = ablage(`integriere-${g}-kniend-bogen${i}.png`); // prettier-ignore
                    for (const x of [dK, dK.replace(/\.png$/i, "-rot.png")]) for (const y of [x, x.replace(/\.png$/i, ".abnahme.json")]) fs.rmSync(y, { force: true }); // prettier-ignore
                    const sk = await schussVoll({ datei: dK, px: von[0], py: von[1], pz: von[2], lx: aufW[0], ly: aufW[1], lz: aufW[2], fov: E0.fov, uhr: St.h / 24, stunde: St.h, wetter: "sunny", w: 480, h: 270, wahl: 0, fuss: "false" }); // prettier-ignore
                    const aK = [(sk.b && sk.b.datei) || dK, dK, dK.replace(/\.png$/i, "-rot.png")].map((x) => x.replace(/\.png$/i, ".abnahme.json")).find((x) => fs.existsSync(x)); // prettier-ignore
                    const zK = aK ? (() => { try { return JSON.parse(fs.readFileSync(aK, "utf8")).ziel || {}; } catch (e) { return {}; } })() : {}; // prettier-ignore
                    lesen.push(`${gr} ${!aK ? "ohne Abnahme" : !zK.imBild ? "Blickziel nicht im Bild" : zK.frei === true ? "frei" : vorW(zK)}`);
                    if (zK.imBild && zK.frei === true) { PF.kniend = { von, auf: PF.kniend.auf, d: PF.kniend.d, grad: k.grad }; break; } // prettier-ignore
                }
                uhrAbS("Stand kniend", tK);
                console.log(`  STAND kniend: das Blickziel der EINSTELLUNG ${vorW(zw)} — im Bogen um das Ziel (±14°, je 7°) ${lesen.join(" · ")} · ${PF.kniend.grad != null ? `die Felder des Knienden fahren ${PF.kniend.grad > 0 ? "+" : ""}${PF.kniend.grad}° gedreht` : "frei keiner, die Pose der EINSTELLUNG bleibt"}`); // prettier-ignore
            }
            const tF = Date.now(), felder = [], kachelH = 240, uhrRaum = {}, vorderZeilen = [], vorderSeite = {}; // prettier-ignore
            const wF = Math.round((360 * L.bj.W) / L.bj.H);
            // DER VORDERGRUND DER SEITE (Koordinator 18.12.: „rot nur, wenn die Welt deutlich mehr verdeckt als die Seite“): dieselben drei
            // Posen im Rahmen der Seite, ihr Anteil aus ihrem Grund (entwurf-saug grundDesLaufs, fahrt.cjs vordergrundSeite) — ohne Grund
            // der Seite bleibt das ROT der Tür, wie es ist
            const PS = typeof EIN.grund === "function" ? FE.feldPosen(E0.auge.map(Number), E0.ziel.map(Number), LF, E0.fov) : null; // prettier-ignore
            if (!PS) console.log(`  VORDERGRUND DER SEITE: die Seite nennt keinen Grund im Rahmen der EINSTELLUNG (${AR.art}) — das ROT der Tür steht ohne Vergleich`); // prettier-ignore
            // `augenblick` (tuer-wege fahrt): die Fahrt des Rests misst ihre Felder gegen das Maß der ersten Zeit (σ, fahrt.cjs feldTraegt)
            const fahrQR = (raum, werte, augenblick) => ({ achse: `zeit=${werte[0]}a>${Math.max(werte[0] + 1, werte[werte.length - 1])}a:${Math.max(2, werte.length)}`, werte, von: PF[raum].von.join(","), auf: PF[raum].auf.join(","), stunde: St.h, fov: E0.fov, wetter: "sunny", fuss: "false", w: wF, h: 360, ...(EIN && EIN.jahr ? { saison: EIN.jahr.phase } : {}), ...(augenblick !== undefined ? { augenblick } : {}) }); // prettier-ignore
            // DAS GEDÄCHTNIS DES FELDS (Koordinator 18.12. 11:22: „ein Absturz beim Zusammensetzen darf keine Fahrt kosten“): trägt die
            // Platte je Zeit das Bild mit dem Schlüssel aus Kopf der Welt, Seiten der Linie, Raum und ganzer Frage, setzt der Bogen daraus
            // zusammen (fahrt.cjs feldAusPlatte, ganz oder nichts); sonst fährt er und legt neben jedes Bild sein Gedächtnis
            const feldD = (raum, j) => ablage(`integriere-${g}-${raum}-${FE.FELDER.zeit[j]}.png`), gedD = (d) => d.replace(/\.png$/i, ".feld.json"); // prettier-ignore
            // abstieg19 (Koordinator 18.12. 12:50): der Schlüssel trägt auch den Stand der Tür — ihren Code, jeden Tausch der Welt und jeden
            // fremden Text ihrer Wege; ein Feld aus einem anderen Stand ist ein anderes Feld und wird gefahren
            const stTuer = elA ? await rufe("/status").catch(() => null) : null;
            const platte = {};
            for (const raum of FE.FELDER.raum) {
                const schl = FE.feldSchluessel(elA && elA.welt, elA && elA.entwurfLinie, g, raum, fahrQR(raum, zeitenA), FE.feldTuerStand(elA, stTuer)); // prettier-ignore
                const ausPlatte = FE.feldAusPlatte(schl, zeitenA, (j) => { const d = feldD(raum, j); try { return { m: JSON.parse(fs.readFileSync(gedD(d), "utf8")), da: fs.existsSync(d), datei: d, um: fs.statSync(d).mtimeMs }; } catch (e) { return null; } }); // prettier-ignore
                if (ausPlatte) console.log(`  AUS DER PLATTE ${raum}: ${ausPlatte.length} Felder zu Kopf ${String(elA.welt).slice(0, 10)} und dieser Pose — keine Fahrt`); // prettier-ignore
                platte[raum] = { schl, ausPlatte };
            }
            // DER BOGEN IST EIN ABSTIEG (Koordinator 18.12. 11:50, Schöpfer 11:45: „du springst noch immer oft an orte … viele bilder ungeladen“):
            // EINE Fahrt mit den Augen aller Räume — EINE Ankunft am Auge des ersten Raums, in derselben Schau tritt der Spieler an jedes
            // weitere Auge: Satellit → ganz → kniend (fahrt.cjs abstieg, das Grobe zuerst, das Auge sinkt); bis hier fuhr jeder Raum seine
            // eigene Fahrt, jede reiste hin und heim (Reisen je Bogen 3)
            // JE RAUM EIN AKT (Koordinator 18.12.: „kniend und ganz werden nie gefahren“): in EINEM Akt zehrte der Satellit die Frist auf, die
            // Fahrt des Knienden bekam 4,6 s (Rest 16,6 s − Reserve 12 s < 142,1 s) und schnitt 0 · 2 · 300 a nach 0 s — jeder Raum ruft
            // seine eigene Fahrt im Abstieg (das Grobe zuerst), jede mit dem vollen Rest ihres Akts
            const augenRaum = (rs) => rs.map((r) => ({ raum: r, von: PF[r].von.join(","), auf: PF[r].auf.join(",") }));
            const brauchen = FE.abstieg(FE.FELDER.raum.filter((r) => !platte[r].ausPlatte));
            const tA0 = Date.now(), akte = {}; // prettier-ignore
            for (const r of brauchen) akte[r] = await schussVoll(Object.assign(fahrQR(r, zeitenA), { augen: augenRaum([r]) }), "/fahrt");
            const reisen = brauchen.filter((r) => akte[r].b && ((akte[r].b.amOrt || {}).gereist || akte[r].b.schau)).length;
            console.log(`  ABSTIEG: ${brauchen.join(" → ") || "kein Raum, alle aus der Platte"} · Akte ${brauchen.length} · ${Math.round((Date.now() - tA0) / 100) / 10} s · Reisen je Bogen ${reisen}${brauchen.filter((r) => akte[r].b && akte[r].b.fehler).map((r) => ` · DIE TÜR ${r}: ${akte[r].b.fehler}`).join("")}`); // prettier-ignore
            for (const raum of FE.FELDER.raum) {
                const po = PF[raum], tR0 = Date.now(); // prettier-ignore
                const vS = PS ? FE.vordergrundSeite(EIN.grund, PS[raum].von, PS[raum].auf, E0.fov, L.bj.W / L.bj.H) : null; // prettier-ignore
                if (vS) vorderSeite[raum] = vS.anteil;
                const fahrQ = (werte, augenblick) => Object.assign(fahrQR(raum, werte, augenblick), { augen: augenRaum([raum]) });
                const { schl, ausPlatte } = platte[raum];
                const top = akte[raum] || { b: null }, tAo = (top.b && top.b.amOrt) || {};
                const auge = top.b && top.b.augen && top.b.augen[raum];
                // die Ankunft (Reise, Warten am Ort) trägt der Akt des Raums selbst
                const fo = ausPlatte ? { b: null } : auge ? { b: Object.assign({}, auge, { amOrt: Object.assign({}, auge.amOrt, { gereist: !!(tAo.gereist || top.b.schau), wartS: +tAo.wartS || 0, offen: tAo.offen || {}, deckel: !!tAo.deckel }) }) } : { b: { fehler: (top.b && top.b.fehler) || `die Fahrt des Raums gab kein Auge ${raum} zurück` } }; // prettier-ignore
                const W = (fo.b && fo.b.fahrt) || {}, fehlerF = (fo.b && fo.b.fehler) || (fo.b && !fo.b.fahrt ? "die Tür gab keine Fahrt zurück" : ""); // prettier-ignore
                // die Bilder sofort in die Ablage des Felds: die Tür überschreibt `fahrt-<port>-zeit-<i>.png` mit der nächsten Fahrt; die Zeit
                // des Schritts (nicht sein Platz) nennt das Feld — ein gebrochener Schritt trägt seine Zeit und seinen Bruch
                const sichern = (s) => {
                    const j = zeitenA.indexOf(s.x);
                    if (j < 0 || !s.datei || !fs.existsSync(s.datei)) return Object.assign({}, s, { datei: null, fehlt: s.fehler ? `den Bruch des Schritts: ${s.fehler}` : s.datei || "kein Bild" }); // prettier-ignore
                    const d = feldD(raum, j), um = fs.statSync(s.datei).mtimeMs; // prettier-ignore
                    fs.copyFileSync(s.datei, d);
                    if (schl) fs.writeFileSync(gedD(d), JSON.stringify({ schluessel: schl, s: Object.assign({}, s, { datei: undefined, amOrtFahrt: (fo.b && fo.b.amOrt) || null }) }));
                    return Object.assign({}, s, { datei: d, um });
                };
                const sR = ausPlatte || (W.schritte || []).map(sichern);
                // JEDES FELD WIRD GEFAHREN (Koordinator 17.12.: „dein Griff fährt das Feld trotzdem und legt das rote Bild“): schneidet der
                // Deckel der Tür (30 s) die Fahrt, fährt der Griff den Rest als eigene Fahrt ab derselben Uhr — kein höherer Deckel; das
                // Rote des Schritts bleibt stehen; nachgefahren wird nur, was die Tür schon fahren konnte
                const tuerRufe = ausPlatte ? [] : [fo.b || {}];
                const gefahren = (s) => !s.fehler;
                const augenblick = (sR.find((s) => s.x === zeitenA[0] && s.bild) || {}).bild || null;
                const offenZ = () => zeitenA.filter((x) => !sR.some((s) => gefahren(s) && s.x === x));
                for (let n = 0; sR.some(gefahren) && offenZ().length && n < zeitenA.length; n++) {
                    const frA = await schussVoll(fahrQ(offenZ(), augenblick), "/fahrt");
                    const fr = { b: frA.b && frA.b.augen && frA.b.augen[raum] ? frA.b.augen[raum] : frA.b };
                    const sr = ((fr.b && fr.b.fahrt) || {}).schritte || [];
                    tuerRufe.push(fr.b || {});
                    if (!sr.some(gefahren)) break;
                    for (const s of sr) sR.push(Object.assign(sichern(s), { nachgefahren: true }));
                }
                uhrAbS(`Fahrt ${raum}`, tR0);
                // DIE UHR JE STATION (Koordinator 18.12.: „nenne im Bogen je Station die Sekunden“): Warten am Ort (Reise und Deckel der
                // Tür, amOrt.wartS) · Schuss (die Schritte der Fahrt) · Tür (der Rest des Rufs) — die Seite misst der Bogen
                const ao = (fo.b && fo.b.amOrt) || {}, r1 = (x) => Math.round(x * 10) / 10; // prettier-ignore
                // (Abstieg) die Sekunden des Raums in der EINEN Fahrt sind Warten und seine Schüsse, dazu der Nachgang des Raums
                const aoW = ao.gereist ? +ao.wartS || 0 : ao.getretenM ? +ao.trittS || 0 : 0; // die Ankunft oder der Tritt ans Auge in der Schau
                const uR = { gesamt: r1((Date.now() - tR0) / 1000 + aoW + sR.filter((s) => !s.nachgefahren).reduce((a, s) => a + (+s.s || 0), 0)), warten: r1(aoW), schuss: r1(sR.reduce((a, s) => a + (+s.s || 0), 0)), seite: 0 }; // prettier-ignore
                uR.tuer = r1(Math.max(0, uR.gesamt - uR.warten - uR.schuss));
                uhrRaum[raum] = uR;
                // (S11) kniend und ganz höchstens im Ring um den Spieler — der Satellit ist der Zoom über seinem Ort
                spielerZeilen.push(ausPlatte ? `Feld ${raum}: aus der Platte, kein Weg der Tür` : amOrtWort(fo.b, `Feld ${raum}`));
                const oF = ausPlatte ? { amOrt: ausPlatte[0].amOrtFahrt } : fo.b;
                const rotFern = raum !== "satellit" && fernAuge(oF) ? `das Auge stand ${oF.amOrt.augeM} m vom Spieler, außerhalb seines Rings ${oF.amOrt.ringM} m` : null; // prettier-ignore
                if (rotFern) console.log(`  ROT ${raum}: ${rotFern}`);
                // DIE ANTWORT DER TÜR (Koordinator 18.12. „ES FÄHRT NICHT“: „kein Schritt“ ohne Grund ist fail-soft) — je Ruf, was er sagte
                const tuerGrund = tuerRufe.map((b, n) => FE.tuerAntwort(b, n + 1, raum)).filter(Boolean).join(" | ");
                console.log(`  FAHRT ${raum}: ${amOrtWort(fo.b, "am Ort").replace(/^am Ort: /, "")} · ${raum === "kniend" ? (po.grad != null ? `die EINSTELLUNG ${po.grad > 0 ? "+" : ""}${po.grad}° um das Ziel` : "die EINSTELLUNG") : `${po.d} m vom Ziel`} · Zeiten ${zeitenA.join(" · ")} a · ${sR.filter((s) => !s.fehler).map((s) => `${s.s} s${s.rot ? " ROT" : ""}${s.nachgefahren ? " nach" : ""}${s.nachgeschossen ? ` zweiter Schuss ${s.nachgeschossen.wartS} s` : ""}${s.traegt && s.traegt.q != null ? ` σ-Quote ${s.traegt.q}` : ""}`).join(" · ") || "kein Schritt"}${tuerGrund ? ` · DIE TÜR: ${tuerGrund}` : ""}`); // prettier-ignore
                // (A239) DIE GÜSSE DES KNIENDEN (Koordinator 18.12.: „der Bogen der Welt nennt dieselben vier“ wie der Spiegel, skelett.js
                // stand.gusse): je Legen der Fläche am Auge des Felds D · Nähe · Budget · Blätter, gelegt und im Blick — baut der Guss am
                // Auge nicht, gibt der Rufer Budget 0, oder steckt das Auge im Rasen (nah: Abstand · Fuß unter dem Auge · Höhe)
                if (raum === "kniend" && !ausPlatte) {
                    const GW = await evalW(`const a = ${JSON.stringify(po.von)}, aus = []; for (const R of (r._entwurfFlaeche || new Map()).values()) if (String(R.g).startsWith(${JSON.stringify(g)})) for (const s of R.verlauf || []) if (s.auge && s.auge.length === 3 && Math.hypot(s.auge[0] - a[0], s.auge[1] - a[1], s.auge[2] - a[2]) <= 0.25) aus.push({ g: R.g, werke: s.werke, imBlick: s.imBlick, nah: s.nah, gusse: s.gusse || null }); return { aus };`, "integriere-kniend-guesse").catch((e) => ({ fehler: e.message })); // prettier-ignore
                    console.log(`  GÜSSE kniend (Welt): ${FE.guesseZeile(GW)}`);
                    // (A239) EIN BODEN: das Auge der Felder über dem Boden des Bilds (`__augeBoden`, derselbe wie die Pose) — je gefahrenem Feld
                    const BK = await evalW(`return window.__augeBoden(${po.von.map(Number).join(", ")});`, "integriere-kniend-boden").catch((e) => ({ fehler: String(e.message).split("\n")[0] })); // prettier-ignore
                    const KBo = FE.kniendBoden(BK, sR.filter((s) => s.datei).length);
                    console.log(`  ${KBo.ueber < KBo.n ? "ROT " : ""}BODEN kniend: ${KBo.zeile}`);
                }
                FE.FELDER.zeit.forEach((zeit, j) => {
                    const sf = FE.seiteFeld(kd, raum, zeit), s = sR.find((x) => x.x === zeitenA[j] && x.datei) || sR.find((x) => x.x === zeitenA[j]) || null; // prettier-ignore
                    const VU = vS && s && s.rot ? FE.vordergrundUrteil(String(s.rot), vS.anteil) : null; // prettier-ignore
                    if (VU && VU.zeile) vorderZeilen.push(`${raum}·${zeit}: ${VU.zeile}`);
                    const f = { raum, zeit, a: zeitenA[j], seite: sf && sf.datei, welt: null, um: null, rot: [VU ? VU.rot || "" : s && s.rot ? String(s.rot) : "", rotFern || ""].filter(Boolean).join(" · ") || null, fehler: s ? "" : `nicht gefahren — ${tuerGrund || fehlerF || "die Tür nannte keinen Grund"}`, jahr: (s && s.jahr) || null }; // prettier-ignore
                    if (s && s.datei) (f.um = s.um), (f.welt = s.datei), (f.ausPlatte = !!s.ausPlatte);
                    else if (s) f.fehler = `die Tür nennt ${s.fehlt}`;
                    // (A239) das Warten des Felds beim Namen (fahrt.cjs schrittWarten, von der Tür je Schritt gerechnet)
                    if (s && s.warten) (f.warten = s.warten), console.log(`    WARTEN ${raum}·${zeit}: ${s.warten.zeile}`);
                    felder.push(f);
                });
            }
            // (A239, Koordinator 18.12. 03:20: „ein Feld zählt nur mit BEIDEN Seiten“) die Seite wird VOR dem Urteil gelesen — bis hier
            // stand ihr Bruch erst nach dem Urteil in `fehler`, das Feld ohne linkes Bild zählte im Paar; dazu die Helligkeit beider
            // Bilder (fahrt.cjs feldHelligkeit: das dunkle Ankunftsbild gegen Seite und Geschwister)
            for (const f of felder) {
                const tS = Date.now(), sL = f.seite ? await bildLinks(g, kachelH, `kritik/${f.seite}`) : null; // prettier-ignore
                uhrRaum[f.raum].seite = Math.round((uhrRaum[f.raum].seite + (Date.now() - tS) / 1000) * 10) / 10;
                // Seite und Welt im EINEN Rahmen (fahrt.cjs feldRahmen, der Selbsttest ruft denselben Weg über require)
                FE.feldRahmen(f, sL && sL.iS ? sL.iS : null, f.welt ? pngVon(f.welt) : null);
                if (f.seite && !f.iS) f.seiteFehlt = sL.grund || "die Welt reichte es nicht";
                (f.lumaS = S.lumaMittel(f.iS)), (f.lumaW = S.lumaMittel(f.iW));
            }
            FE.feldHelligkeit(felder, (s, w) => S.belichtungZeile(s, w, !St.grund));
            // (platz51 A239) DIE ZEIT IM PAAR: je Spalte der Jahres-Bruchteil der Welt gegen den der Seite (fahrt.cjs jahrImPaar, ein Kalendertag)
            const JS = FE.jahrSpalten(felder.map((f) => ({ x: f.a, jahr: f.jahr })), zeitenA);
            console.log(`  JAHR IM PAAR: ${EIN && EIN.jahr ? `Seite φ ${EIN.jahr.phase} (${EIN.jahr.quelle}) · ${zeitenA.map((z) => { const j = (felder.find((f) => f.a === z && f.jahr) || {}).jahr; return `${z} a ${j ? `Welt φ ${j.welt} (${j.abTage} d${j.haelt ? "" : " ROT"})` : "—"}`; }).join(" · ")} → ${JS.halten} von ${JS.von} Spalten im selben Bruchteil` : "die Seite nennt kein Jahr (weder t mit Jahreslänge noch Tag im Jahr noch eine Größe der Jahreszeit) — die Welt fährt in ihrem Bruchteil"}`); // prettier-ignore
            const rahmenF = felder.filter((f) => f.rahmen);
            if (rahmenF.length) console.log(`  EIN RAHMEN: ${rahmenF.length} von ${felder.length} Feldern auf den Rahmen des schmaleren Bilds geschnitten (${[...new Set(rahmenF.map((f) => f.rahmen))].join(" · ")}) — Seite und Welt bei gleicher Höhe und gleichem Öffnungswinkel`); // prettier-ignore
            const FU = FE.felderUrteil(felder, tF - 2000);
            // der Bogen: je Raum eine Reihe, je Zeit Seite | Welt; ein Feld außerhalb des Paars rot umrandet an seiner Welt-Kachel
            const reihen = [], rotF = new Set(), inschrift = {}; // prettier-ignore
            for (const [k, raum] of FE.FELDER.raum.entries()) {
                const reihe = [];
                for (const [j, zeit] of FE.FELDER.zeit.entries()) {
                    const f = felder.find((x) => x.raum === raum && x.zeit === zeit);
                    reihe.push(f.iS, f.iW);
                    if (!f.imPaar) rotF.add(`${k}:${2 * j + 1}`);
                    if (f.warten) inschrift[`${k}:${2 * j + 1}`] = f.warten.kurz;
                }
                reihen.push(reihe);
            }
            const bogenD = ablage(`integriere-${g}-felder.png`);
            const uhrWort = (r) => { const u = uhrRaum[r] || {}; return `Warten ${u.warten} · Schuss ${u.schuss} · Tür ${u.tuer} · Seite ${u.seite} s`; }; // prettier-ignore
            const brocken = FE.FELDER.raum.flatMap((r) => ["warten", "schuss", "tuer", "seite"].map((k) => [`${r} ${k === "tuer" ? "Tür" : k[0].toUpperCase() + k.slice(1)}`, (uhrRaum[r] || {})[k] || 0])).sort((a, b) => b[1] - a[1])[0]; // prettier-ignore
            const beschrift = { seiten: L.bj.W / L.bj.H, zeilen: FE.FELDER.raum.map((r) => `${r}\n${r === "kniend" ? "Einstellung" : `${Math.round(PF[r].d)} m`} · ${(uhrRaum[r] || {}).gesamt} s`), spalten: FE.FELDER.zeit.map((z, j) => `${z} ${zeitenA[j]} a`), paar: ["Seite", "Welt"], inschrift }; // prettier-ignore
            fs.writeFileSync(bogenD, FE.bogen(reihen, rotF, kachelH, beschrift));
            console.log(`  FELDER IM PAAR ${FU.n} von ${FU.von} · L ${Math.round(LF)} m (${Number(ruf.ort.breite) || sollBreite ? `λ = ${FE.FELDER.lambdaW} × Breite` : "10 Rahmen der EINSTELLUNG"}) · Ganz ${PF.ganz.d} m · Satellit ${PF.satellit.d} m · Zeiten ${zeitenA.join(" · ")} a · Bogen ${relKB(bogenD)} · ${Math.round((Date.now() - tF) / 100) / 10} s`); // prettier-ignore
            for (const z of FU.rot) console.log(`    FELD ROT ${z}`);
            console.log(`  LUMA JE FELD (Welt | Seite): ${felder.map((f) => `${f.raum}·${f.zeit} ${f.lumaW ?? "—"} | ${f.lumaS ?? "—"}`).join(" · ")}`); // prettier-ignore
            console.log(`  UHR JE STATION: ${FE.FELDER.raum.map((r) => `${r} ${uhrWort(r)}`).join(" | ")} · größter Brocken ${brocken[0]} ${brocken[1]} s`); // prettier-ignore
            console.log(`  VORDERGRUND DER SEITE: ${PS ? FE.FELDER.raum.map((r) => `${r} ${(vorderSeite[r] * 100).toFixed(1)} %`).join(" · ") : "ohne Grund der Seite"} · Band rot über max(${FE.VORDERGRUND.soll * 100} %, Seite × ${1 + FE.VORDERGRUND.weber})${vorderZeilen.length ? ` · ${vorderZeilen.join(" · ")}` : ""}`); // prettier-ignore
            if (paare.length) paare[paare.length - 1].felder = { n: FU.n, von: FU.von, bogen: path.relative(root, bogenD).replace(/\\/g, "/") }; // prettier-ignore
            const alle = [...vorher.filter((p) => p.imBild && p.pose !== AR.art), ...paare];
            KE.bildMerken(g, alle.filter((p) => p.imBild).length ? 1 : 0, 1, alle);
            console.log(zeigen(KE.tafel([g]).zeilen[0]));
            const imBild = !!paarD && !zeilen.some((z) => /^(ROT|HALT) /.test(z));
            console.log(`INTEGRIERE ${g} · BILD · ${imBild ? "IM BILD" : "HALT"} ${ortWort} · ${aufWort(aufnahme)} · ${eWort} · Pose Welt ${JSON.stringify(PZ.welt)}${PZ.gegenLauf != null ? `, ${PZ.gegenLauf}° zum Lauf` : ""}, ${hoehenWort} · Stunde ${St.h} (Sonne ${St.winkel}° neben der Seite) · Welt im Rahmen ${rahmen || "keins"} · Paar bild.jpg ${L.bj.W}×${L.bj.H} | Welt ${L.B}×${H}: ${paarD ? relKB(paarD) : "keins"} · Felder im Paar ${FU.n} von ${FU.von}: ${relKB(bogenD)} · ${spielerZeilen.join(" · ")} · ${sek(t0)} — wartet auf das Auge: \`entwurf abnahme ${g} --name <wer> --grund "…"\``); // prettier-ignore
            if (!imBild) process.exitCode = 2;
            return;
        }
        if (!GF) throw new Absage(`INTEGRIERE ${g} · BILD · die Seite nennt keine Gelände-Form mit Buch — ${KE.BILD_GRIFF.gelaendeform} kennt nur diesen Zweig`); // prettier-ignore
        if (GF.fehler) throw new Absage(`INTEGRIERE ${g} · GELÄNDE-FORM · ${GF.fehler}`);
        for (const s of GF.spaeter || []) console.log(`  RUHT ${s.name} ${s.id} bei ${s.breite} ${s.laenge}: bricht erst am Tag ${s.tag} aus (+${s.in}) — gerufen werden ${GF.phaseSeite ? "zuerst die Orte nahe der Phase der Seite (der Akt springt die Welt-Uhr dorthin)" : "nur Orte, die am Tag der Welt ausbrechen"}`); // prettier-ignore
        const orteWort = GF.orte.map((o) => `${o.name} ${o.id} bei ${o.breite} ${o.laenge} (R ${o.R} m, H ${o.H} m${o.phaseAbstand != null ? `, Phasen-Abstand ${o.phaseAbstand}` : ""}${o.in != null ? `, Ausbruch am Tag ${o.tag} in ${o.in} Tagen, Fenster bis +${o.bis}` : ""}${o.uhr ? `, Uhr ${JSON.stringify(o.uhr.eingang)} → ${o.uhr.traeger.join("/") || "keine Zahl"}${o.uhr.nicht.length ? " FEHLT " + o.uhr.nicht.join("/") : ""}` : ""})`).join(" · "); // prettier-ignore
        console.log(`GELÄNDE-FORM ${g} · Buch ${GF.buch}: ${GF.eintraege} Einträge, ${GF.gebunden} an Land gebunden${GF.ereignis ? ` · Ereignis: Fenster ab Tag ${Math.round(jetzt.tag * 10) / 10}` : ""} · Orte ${orteWort || "keiner"}`); // prettier-ignore
        // A216 die Orte der Ursachen des Bilds (entwurf-saug ursachenOrt, ≈ 20 s) stehen NACH dem Paar (platz51 A239), ohne Reise gleich hier
        const ursachenSagen = () => GF.ursachen && console.log(S.ursachenZeile(GF.ursachen));
        if (trocken || !GF.orte.length) {
            ursachenSagen();
            if (!GF.orte.length) process.exitCode = 2;
            return console.log(`INTEGRIERE ${g} · BILD · ${trocken ? "trocken · ohne Tür" : GF.ereignis ? "kein Ausbruch an Land in " + 900 + " Tagen" : "kein Ort an Land"} · ${sek(t0)}`); // prettier-ignore
        }
        // (platz51 A239, Koordinator 17.12.: „Das Paar beweist die Form, nicht den Entwurf … links bild.jpg, rechts der Einbau mit denselben
        // Ursachen, Auge, Brennweite, Stunde“) DAS PAAR IST DIE EINSTELLUNG DER SEITE: links ihr Bild selbst (bild.jpg, nie ein Foto der
        // Seite), rechts die Welt aus dem Auge der EINSTELLUNG (samen-core entwurfEinstellung, der EINE Leser) mit ihrem Sichtfeld, zur
        // Stunde, deren Sonne der Sonne der EINSTELLUNG am nächsten steht (≤ 14°, Koenderink et al. 2004), am Tag, an dem das Ereignis
        // läuft. Ohne EINSTELLUNG kein Paar und keine Reise: der Befund gehört dem Ergänzer der Seite (welt-pruef „kein Vertrag der
        // Einstellung“). Der Griff urteilt nicht über das Bild, er endet bei „IM BILD, wartet auf das Auge“ (`entwurf abnahme <g> …`)
        const H = 720, EIN = GF.einstellung || {}, E0 = EIN.e, k = "einstellung", bildJpg = bildJpgVon(g); // prettier-ignore
        // DER ORT, DER SCHON EIN PAAR HAT, BLEIBT (Koordinator 16.12.: „was schon ein Paar hat, wird nicht wiederholt“): GESCHICHTE am sha der
        // Seite (KE.bildMerken) und am Vertrag des Orts — Adresse, Uhr und EINSTELLUNG —; nur die Orte, die fehlen, gehen in die Welt
        // EIN RUF = EIN ORT: ohne Wahl der erste Ort des Buchs, `--ort <id|name>` wählt einen, `--alle` jeden
        const wertVon = (k) => (argv.includes(k) ? String(argv[argv.indexOf(k) + 1] || "") : "");
        const ortWahl = wertVon("--ort");
        const orte = !E0 || !fs.existsSync(bildJpg) ? [] : hat("alle") ? GF.orte : ortWahl ? GF.orte.filter((o) => String(o.id) === ortWahl || o.name === ortWahl) : GF.orte.slice(0, 1); // prettier-ignore
        if (E0 && fs.existsSync(bildJpg) && !orte.length) throw new Absage(`INTEGRIERE ${g} · --ort ${ortWahl}: kein Ort der Seite trägt diesen Namen — ${GF.orte.map((o) => o.id).join(", ")}`); // prettier-ignore
        const vertragVon = (o, k) => JSON.stringify([o.adresse, o.uhr && o.uhr.eingang, o.posen && o.posen[k], E0 && E0.sonne]);
        const vor = (KE.gedaechtnis().bild || {})[g], seiteJetzt = KE.seiteSha(g); // prettier-ignore
        // das Gedächtnis je Ort UND Pose; ein Eintrag ohne Pose (vor dem Vertrag `boden+N`) zeigte kein Motiv auf beiden Seiten und fällt
        const vorher = ((vor && vor.seite === seiteJetzt && Array.isArray(vor.paare) && vor.paare) || []).filter((p) => p && p.pose && p.vertrag && (p.paare || []).every((d) => fs.existsSync(path.join(root, d)))); // prettier-ignore
        // der Schlüssel des Paars je Ort und Pose (S.paarSchluessel): Seite · Vertrag des Orts · Tür · Kopf · Welt · fremde Tausche ·
        // Sonne der EINSTELLUNG (die Stunde ist ihre Funktion am Ort des Vertrags im Gesetz des Welt-Kopfs) · Skala 1
        const schluesselVon = (o, k, skala) => S.paarSchluessel(Object.assign({ seite: seiteJetzt, vertrag: vertragVon(o, k), stunde: E0 && E0.sonne ? JSON.stringify([E0.sonne, GF.einstellung && GF.einstellung.uhr]) : null, skala }, tuerEin)); // prettier-ignore
        const schon = new Map(vorher.filter((p) => p.imBild && p.schluessel).map((p) => [p.ort + "|" + p.pose + "|" + p.schluessel, p])); // prettier-ignore
        const zeilen = [], paare = []; // prettier-ignore
        if (!E0) zeilen.push(`HALT ${g} · die Seite trägt keine EINSTELLUNG — ${(EIN.fehlt || []).join(", ") || "kein Vertrag"} · ohne Auge, Brennweite und Sonne der Seite kein Paar und keine Reise · Befund an den Ergänzer der Seite (welt-pruef: „kein Vertrag der Einstellung“)`); // prettier-ignore
        else if (!fs.existsSync(bildJpg)) zeilen.push(`HALT ${g} · die Seite trägt kein bild.jpg (${path.relative(root, bildJpg).replace(/\\/g, "/")}) — links steht ihr Bild, kein Foto der Seite · Befund an den Ergänzer der Seite`); // prettier-ignore
        for (const o of orte) {
            const ts = Date.now();
            if (!o.posen) { zeilen.push(`HALT ${o.name} ${o.id} · die EINSTELLUNG kam am Ort nicht an (entwurf-saug.cjs einstellungPose)`); continue; } // prettier-ignore
            const ohneGrund = [o.posen[k]].find((p) => !p || p.fehlt);
            if (ohneGrund !== undefined) { zeilen.push(`HALT ${o.name} ${o.id} · die Pose hat keinen Anker am Schlot — ${(ohneGrund && ohneGrund.fehlt) || "keine Pose"}`); continue; } // prettier-ignore
            const K1 = schluesselVon(o, k, 1), z0 = zeilen.length, alt = K1.schluessel && schon.get(`${o.name} ${o.id}|${k}|${K1.schluessel}`); // prettier-ignore
            if (alt) { paare.push(alt); zeilen.push(`IM BILD ${o.name} ${o.id} · das Paar bild.jpg | Welt steht schon unter denselben ${K1.n} Eingaben (Seite · Vertrag · Tür · Kopf · Welt · fremde Tausche · Sonne · Auflösung): ${alt.paare.join(" · ")} · ${aufWort(alt.aufnahme)}`); continue; } // prettier-ignore
            if (!K1.schluessel) zeilen.push(`das Paar ${o.name} ${o.id} trägt ${K1.n} von ${K1.von} Eingaben (es fehlt ${K1.fehlt.join(", ")}) — es wird geschossen, nie aus dem Gedächtnis genommen`); // prettier-ignore
            const ks = [k];
            // DER NERV DER UHR (entwurf-saug.cjs uhrKommtAn): kommt eine Zahl der Uhr in der Seite nicht an, bricht das Paar beim Namen
            const U = o.uhr || { keine: true, nicht: [], traeger: [] };
            if (U.keine || U.nicht.length || !U.traeger.length) { zeilen.push(`HALT ${o.name} ${o.id} · die Uhr der Welt (Stunde ${S.GELAENDE_ORT.stunde}) kommt in der Seite nicht an — ${U.keine ? "keine Größe der Seite trägt die Achse Tageszeit (WELT.GROESSEN)" : U.nicht.length ? "die Seite liest " + U.nicht.join(", ") + " nicht aus ihrer Adresse" : "die Stunde ändert keine Zahl des Kerns"}`); continue; } // prettier-ignore
            // DIE STATIONEN MIT SEKUNDEN (A239): jede Station misst ihre eigene Uhr, EINE Schluss-Zeile je Ort nennt sie (bild.jpg · Reise · Form · Sonne · Welt-Bild · heim)
            const uhr = { Vorlauf: Math.round((ts - t0) / 100) / 10 }, uhrWie = {}, stopp = (k, t) => (uhr[k] = Math.round((Date.now() - t) / 100) / 10); // prettier-ignore
            const zeitZeile = () => `ZEIT ${o.name} ${o.id} · ${Object.entries(uhr).map(([k, v]) => `${k} ${String(v).replace(".", ",")} s${uhrWie[k] ? " (" + uhrWie[k] + ")" : ""}`).join(" · ")} · zusammen ${String(Math.round((Date.now() - ts) / 100) / 10).replace(".", ",")} s`; // prettier-ignore
            // DER VERLANGTE ORT (A239, Lauf 17.12.: die Welt stand vom Vortag an einem anderen Ort, `fertig` nahm ihn nach 0 ms — Abstand
            // Buch ↔ Schlot 4676,6 km): die Reise rundet auf 0,01° (stamm/feld-leben.js `reise B L`), der Griff wartet, bis Breite UND Länge
            // des Gesetzes der Welt auf ± 0,02° (≈ 2 km) am Eintrag des Buchs stehen — sonst HALT mit dem Glied „Reise“ und dem Satz der Tür
            // LINKS STEHT bild.jpg SELBST (Koordinator 17.12.: Seite 15,3 + Foto 17,1 s für ein Bild, das nicht der Entwurf war): bildLinks
            const tJ = Date.now(), { bj, iS, B, grund: jGrund } = await bildLinks(g, H); // prettier-ignore
            stopp("bild.jpg", tJ);
            if (!iS) { zeilen.push(`HALT ${o.name} ${o.id} · Glied bild.jpg: ${jGrund}`, zeitZeile()); continue; } // prettier-ignore
            const zB = Math.round(o.breite * 100) / 100, zL = Math.round(o.laenge * 100) / 100, tR = Date.now(); // prettier-ignore
            const hin = await rufe("/satz", { satz: `reise ${o.breite} ${o.laenge}` }).catch((e) => ({ fehler: e.message }));
            const tuerSatz = (h) => { const e = (h && h.satz) || {}; return [(e.zeilen || []).map((z) => z.t || z.k).join(" ") || (e.bleibt ? "bleibt " + e.bleibt : ""), e.nachher ? "nachher " + [].concat(e.nachher).slice(-2).join(" ") : ""].filter(Boolean).join(" · ") || "die Tür schweigt"; }; // prettier-ignore
            if (hin && hin.fehler) { stopp("Reise", tR); zeilen.push(`HALT ${o.name} ${o.id} · Glied Reise: ${String(hin.fehler).split("\n")[0]} · Tür: ${tuerSatz(hin)}`, zeitZeile()); continue; } // prettier-ignore
            // der Ruf nach der Reise wartet, bis der Welt-Wechsel steht (stamm/gelaende-boden.js _gelaendeFormRufen liest das Gesetz der
            // Reise-Welt aus state.worldMeta — vor dem Ende des Wechsels hält er mit „keine Reise-Welt“): die Seite selbst wartet, ≤ 30 s
            // DIE POSE MIT DER LAGE DES WERKS (Koordinator 17.12. 20:51: „Bilde Auge und Ziel mit DERSELBEN Lage ab, mit der der Lauf das
            // Werk setzt (Anker am Schlot), nie über dem Grund“): der Lauf legt die Seite mit ihrem Schlot auf den Schlot der Welt
            // (stamm/gelaende-boden.js anker.feld0) → y_Welt = Schlot der Welt + (y_Seite − Schlot der Seite); die Tür bekommt die
            // absolute Höhe (werkbank-starte prüft das Auge gegen den Boden), die Welt nennt ihren Abstand zum Grund als Soll des Nervs
            const P = JSON.stringify(Object.fromEntries(ks.map((k) => [k, o.posen[k]])));
            // die Posen in der Welt als EIN Text (vor der Stunde und nach dem Drehen derselbe): Auge und Ziel am Schlot der gelegten Form,
            // dazu ihr Abstand zum Grund der Welt (das Soll des Nervs). Auge und Ziel bleiben UM den Schlot (f.x, f.z) der gelegten Form
            // gezählt, den Ort der Welt setzt EINE Stelle: der Schuss Q (nach.fx + auge) — zweimal gesetzt stand das Auge 272 m neben
            // seinem Grund (Nerv 17.12. 21:36: 1458,9 m gegen 1625,35 m)
            const posenWeltJs = (PJ) => `(() => { const L = r._gelaende(), f = L.erbgut.terme[0].form, GK = globalThis.__gelaendeCore; if (!f) return null; const gr = (a, b) => GK.hoehe(L, f.x + a, f.z + b), hs = gr(0, 0), posen = {}; for (const [k, p] of Object.entries(${PJ})) { const sy = Math.sin(p.richtung), cy = Math.cos(p.richtung), A = p.zielAb, zr = p.zielRichtung == null ? p.richtung : p.zielRichtung, sz = Math.sin(zr), cz = Math.cos(zr); const aY = hs + p.augeAmSchlot, zY = hs + p.zielAmSchlot; posen[k] = { richtung: p.richtung, schlotXZ: [Math.round(f.x * 10) / 10, Math.round(f.z * 10) / 10], auge: [sy * p.D, aY, cy * p.D], ziel: [sz * A, zY, cz * A], ueberWelt: Math.round((aY - gr(sy * p.D, cy * p.D)) * 100) / 100, zielUeberWelt: Math.round((zY - gr(sz * A, cz * A)) * 100) / 100, fussY: (gr(cy * A, -sy * A) + gr(-cy * A, sy * A)) / 2 }; } return posen; })()`; // prettier-ignore
            // die Tür sagt, die Welt BLEIBT (reise.meer · reise.schon · reise.daheim, tuer-wege SATZ_BLEIBT): kein Wechsel kommt — der Griff
            // prüft den Ort einmal statt 30 s zu warten, und ein HALT reist nicht heim (der Spieler bleibt, wo er stand)
            const bleibt = !!(hin && hin.satz && hin.satz.bleibt), tF = Date.now(); // prettier-ignore
            const nach = await evalW(`const zB = ${zB}, zL = ${zL}, amOrt = (W) => W && W.ort && Math.abs(W.ort.breite - zB) <= 0.02 && Math.abs(W.ort.laenge - zL) <= 0.02; const fertig = () => { const W = r.constructor._weltGesetz && r.constructor._weltGesetz(r.state.worldMeta); return !r._weltWechselSperre && !r._weltWechselWartet && !r._weltTausch && amOrt(W) && W.gelaende; }; const t0 = Date.now(); return new Promise((ok) => { const sieh = () => (fertig() ? ok(true) : Date.now() - t0 > ${bleibt ? 0 : 30000} ? ok(false) : setTimeout(sieh, 250)); sieh(); }).then((steht) => { if (!steht) { const W = r.constructor._weltGesetz && r.constructor._weltGesetz(r.state.worldMeta); return { reiseHalt: true, wartete: Date.now() - t0, stand: "die Welt stand nach " + (Date.now() - t0) + " ms nicht am verlangten Ort " + zB + " " + zL + " (" + ((r._weltWechselWartet && r._weltWechselWartet.was) || (r._weltWechselSperre ? "Sperre" : r._weltTausch ? "Tausch" : W && W.ort ? "die Welt steht an " + W.ort.breite + " " + W.ort.laenge : "kein Gesetz mit Ort")) + ")" }; } const w = Date.now() - t0, imFlug = !!r._gelaendeFormLauf; let lauf = 0, tRuf = 0; return Promise.resolve(r._gelaendeFormLauf).then(() => ((lauf = Date.now() - t0 - w), (tRuf = Date.now()), r._gelaendeFormRufen())).then((s) => { const teile = { lauf, imFlug, ruf: Date.now() - tRuf, glied: String(r._gelaendeFormGlied || ""), rufGlieder: String(r._formRufGlieder || "") }; const L = r._gelaende(), f = L.erbgut.terme[0].form, GK = globalThis.__gelaendeCore, Q = r.constructor._weltGesetz(r.state.worldMeta), ort = Q && Q.ort ? [Q.ort.breite, Q.ort.laenge] : null; if (!f) return { stand: s, wartete: w, ort, teile }; const hs = GK.hoehe(L, f.x, f.z), posen = ${posenWeltJs(P)}; return { stand: s, wartete: w, quelle: f.quelle, schlot: Math.round(hs), posen, fx: f.x, fz: f.z, ort, teile }; }); });`, "integriere-gelaende"); // prettier-ignore
            // (platz8 A159) der Grund am Ort aus dem, was der Ruf ohnehin trägt: die Welt ruft die Form nicht · das Werk steht nicht am Buch
            const wMs = Number(nach.wartete) || 0, fMs = Date.now() - tF; // prettier-ignore
            uhr.Reise = Math.round((tF - tR + Math.min(wMs, fMs)) / 100) / 10;
            uhr.Form = Math.round(Math.max(0, fMs - wMs) / 100) / 10;
            // DIE GLIEDER DER FORM (A239): Tür (der Ruf wartete an einer heilenden / tauschenden Welt) · Lauf (der Ruf der Reise war im
            // Flug, sein Glied aus der Welt: Warten · Ruf · Seiten · Faden · Planet · Werker) · Ruf (der eigene, „Form gleich …“) · Rest
            // (Weg der Tür hin und zurück) — die Sekunden, die keins der drei trägt, sind der Weg
            const T = nach.teile || {}, sS = (ms) => String(Math.round((Number(ms) || 0) / 100) / 10).replace(".", ","); // prettier-ignore
            // (platz51 A239, Koordinator 17.12.: die Spalte endete „Gitte]“) die Glieder fallen ganz oder gar nicht: geschnitten wird an
            // ihrer Grenze „ · “, der Rest steht als Zahl — nie ein halbes Wort
            const ganz = (s, n) => { const g = String(s).replace(/^\s*·\s*/, "").split(" · "); let o = "", i = 0; for (; i < g.length && (o + g[i]).length <= n; i++) o += (i ? " · " : "") + g[i]; return (o || g[0]) + (i < g.length - (o ? 0 : 1) ? ` · ${g.length - Math.max(i, 1)} Glieder mehr` : ""); }; // prettier-ignore
            if (nach.teile || tuerZuletzt.ms) uhrWie.Form = [tuerZuletzt.ms ? `Tür ${sS(tuerZuletzt.ms)} s ${tuerZuletzt.grund}` : "", `Lauf ${sS(T.lauf)} s${T.imFlug ? " [" + ganz(T.glied || "ohne Glied", 200) + "]" : " (stand schon)"}`, `Ruf ${sS(T.ruf)} s${T.rufGlieder ? " [" + ganz(T.rufGlieder, 200) + "]" : ""}`, `Weg ${sS(Math.max(0, fMs - wMs - (tuerZuletzt.ms || 0) - (T.lauf || 0) - (T.ruf || 0)))} s`].filter(Boolean).join(" · "); // prettier-ignore
            if (nach.reiseHalt) { zeilen.push(`HALT ${o.name} ${o.id} · Glied Reise: ${nach.stand} · Tür: ${tuerSatz(hin).slice(0, 240)}`); const tH = Date.now(); if (!bleibt) await rufe("/satz", { satz: "reise heim" }).catch(() => null); stopp("heim", tH); zeilen.push(zeitZeile()); continue; } // prettier-ignore
            const GR = S.integriereGrund(o, nach.fehler || nach.posen ? nach : Object.assign({}, nach, { fx: NaN }), GF.rKm);
            if (nach.fehler || !nach.posen) { zeilen.push(`HALT ${o.name} ${o.id} · ${GR.grund}`); const tH = Date.now(); await rufe("/satz", { satz: "reise heim" }).catch(() => null); stopp("heim", tH); zeilen.push(zeitZeile()); continue; } // prettier-ignore
            if (GR.grund) zeilen.push(`ROT ${o.name}: ${GR.grund}`);
            const formDa = String(nach.quelle).includes(`:${o.id}:`);
            if (!formDa) zeilen.push(`ROT ${o.name}: die Welt legte ${nach.quelle}, das Buch nannte ${o.id} — der Fang des Orts (planet-core VULKAN_ORT_GESETZ) traf einen anderen Eintrag`); // prettier-ignore
            // DIE STUNDE DER EINSTELLUNG (platz51 A239): die Bahn der Sonne der Welt an DIESEM Ort über den ganzen Tag (S.sonneBahnSeite, in
            // der Welt gerechnet) gegen die Sonne der EINSTELLUNG (S.einstellungStunde) — ohne Bahn kein Paar, über 14° ROT beim Namen, nie
            // eine gestimmte Stunde
            const tU = Date.now(), St = await stundeDerEinstellung(E0, GF.einstellung && GF.einstellung.uhr);
            stopp("Sonne", tU);
            if (St.h == null) { zeilen.push(`HALT ${o.name} ${o.id} · Glied Sonne: ${St.fehler || St.grund}`); const tH = Date.now(); await rufe("/satz", { satz: "reise heim" }).catch(() => null); stopp("heim", tH); zeilen.push(zeitZeile()); continue; } // prettier-ignore
            // DAS LICHT WIE LINKS (Koordinator 17.12. 21:19): die Stunde bleibt, die EINSTELLUNG dreht um das Lot des Ankers, bis das Azimut
            // ihrer Sonne das der Welt-Sonne ist (S.einstellungGedreht) — die Welt rechnet die gedrehte Pose über IHREM Grund neu
            let DR = St.welt ? S.einstellungGedreht(o.posen[k], E0.sonne, St.welt) : null;
            if (DR && DR.phi) { const ng = await evalW(`return ${posenWeltJs(JSON.stringify({ [k]: DR.pose }))};`, "integriere-gedreht").catch((e) => ({ fehler: String(e.message).split("\n")[0] })); if (ng && !ng.fehler && ng[k]) nach.posen = ng; else { zeilen.push(`HALT ${o.name} ${o.id} · die gedrehte Pose kam in der Welt nicht an — ${(ng && ng.fehler) || "keine Form"}`); const tH = Date.now(); await rufe("/satz", { satz: "reise heim" }).catch(() => null); stopp("heim", tH); zeilen.push(zeitZeile()); continue; } } // prettier-ignore
            // DER BERG GLEICH GROSS IM RAHMEN, VOM GESUCHTEN STAND (Koordinator 17.12. 21:36 und 22:00, S.einstellungImRahmen · S.standStrahl ·
            // S.vordergrundUnten · S.einstellungStand): ein Kameramann sucht seinen Stand — auf dem Bogen ±14° um das Lot des Ankers (das Band
            // der Sonne, Koenderink 2004) und im Abstand ±20 % misst je Stand der Grund entlang des Blickstrahls je 50 m bis 30 km (die Seite aus
            // ihrem Grund in node, die Welt aus ihrem in der Welt) den freien Anteil des Kegels vom Fuß bis zum Schlot, und je Meter vor dem Auge,
            // ob der untere Rand des Rahmens 3–30 m vor ihm Grund trifft; der Abstand skaliert mit Schlot über dem Fuß (Welt ÷ Seite), das Auge
            // steht über dem Grund der Welt genau unter ihm, der Schlot an derselben Stelle des Rahmens
            // DER STRAHL ÜBER DEM KRONENDACH (Koordinator 17.12. 23:06, S.standStrahl): die Welt ist eine FUNKTION — dicht getastet (Ring 1:
            // Bogen je 1° × Abstand je 2 % = 609 Stände) liest der Fern-Wirt je Stand den Blickstrahl vom Auge zum Schlot je 5 m auf den
            // ersten 300 m, dann je 200 m: die Kronen-Deckung des Walds (phyto-wald forestKronenDeckung, dasselbe Feld wie der Kronen-Ring),
            // den Grund und die Siedlung aus ihren Rändern (forestOrtAbstand); das Kronendach steht auf der Wipfel-Höhe der höchsten Wald-Art
            // (gelaende-fern `_fernJahrArten`, dieselbe Zahl, mit der die Krone gebaut wird). Je Punkt des Kegels (Schlot und Flanke abwärts)
            // ist der Strahl frei, wenn er überall über dem Dach läuft und der Punkt im Rahmen steht; gereiht nach dem Soll (Schlot und die
            // oberen 6 frei) · Zahl freier Punkte · Grund unten im Rahmen (S.einstellungReihe); trägt Ring 1 keinen, weitet Ring 2
            // (Koordinator 17.12. 23:22: „jede Zeile nennt den GESCHOSSENEN Stand, ein Rot gilt nur für ihn“) RAHMEN, Berg, SONNE und ihr
            // Rot sind Funktionen des Stands (`standZeilen`) und stehen erst nach dem Schuss — über den, den die Welt nahm
            let reiheW = null, standZeilen = null;
            {
                const gS = GF.einstellung && GF.einstellung.grund, st = 50, n = 601, v0 = o.posen[k], rad = Math.PI / 180, TS = S.STRAHL_TAST; // prettier-ignore
                const sp = typeof gS === "function" ? Array.from({ length: n }, (_, i) => gS(Math.sin(v0.richtung) * i * st, Math.cos(v0.richtung) * i * st)) : null; // prettier-ignore
                const poseVon = (s) => { const P = s.RA.pose; return Object.assign({}, nach.posen[k], { richtung: s.R.pose.richtung, auge: [P.auge[0], P.auge[1] + s.dy, P.auge[2]], ziel: [P.ziel[0], P.ziel[1] + s.dy, P.ziel[2]], ueberWelt: P.ueberWelt }); }; // prettier-ignore
                const HKA = await evalW(`return r._fernJahrArten().hoehe;`, "integriere-kronen-hoehe").catch((e) => ({ fehler: String(e.message).split("\n")[0] })); // prettier-ignore
                const HK = Array.isArray(HKA) && HKA.length && HKA.every(Number.isFinite) ? Math.round(Math.max(...HKA) * 10) / 10 : NaN; // prettier-ignore
                if (!Number.isFinite(HK)) zeilen.push(`ROT ${o.name}: die Wipfel-Höhe der Wald-Arten kam nicht aus der Welt (${(HKA && HKA.fehler) || "keine Zahl"}) — ohne Kronendach ist kein Strahl frei`); // prettier-ignore
                const geprueft = [], schon = new Set(), tK = Date.now(); // prettier-ignore
                let SW = { stand: null, n: 0, soll: 0, grund: "kein Stand geprüft" }, ringW = null, orte = null, kpFehler = null; // prettier-ignore
                for (const RG of S.STAND_RINGE) {
                    if (RG.ring > 1 && (!DR || SW.soll > 0)) break;
                    ringW = RG;
                    const richt = (DR ? Array.from({ length: 2 * RG.grad + 1 }, (_, i) => i - RG.grad) : [0]).map((g) => Object.assign({ grad: g }, DR ? S.einstellungGedreht(v0, E0.sonne, St.welt, g * rad) : { pose: v0, winkel: St.winkel, grund: St.grund })).filter((R) => R.grad === 0 || (RG.sonne ? Number(R.winkel) <= RG.sonne : !R.grund)); // prettier-ignore
                    const wps = await evalW(`const L = r._gelaende(), f = L.erbgut.terme[0].form, GK = globalThis.__gelaendeCore; if (!f) return null; return ${JSON.stringify(richt.map((R) => R.pose.richtung))}.map((ri) => { const s = Math.sin(ri), c = Math.cos(ri), w = []; for (let i = 0; i < ${n}; i++) w.push(Math.round(GK.hoehe(L, f.x + s * i * ${st}, f.z + c * i * ${st}) * 100) / 100); return w; });`, "integriere-stand").catch(() => null); // prettier-ignore
                    const kand = [];
                    richt.forEach((R, ri) => { const wp = wps && wps[ri], R0 = S.einstellungImRahmen(R.pose, sp, wp, st); if (!R0.pose || !R0.pose.imRahmen) return; for (const f of RG.fakt) { if (schon.has(R.grad + "|" + f)) continue; schon.add(R.grad + "|" + f); const RA = f === 1 ? R0 : S.einstellungImRahmen(R.pose, sp, wp, st, R0.D * f); if (RA.pose && RA.pose.imRahmen) kand.push({ ring: RG.ring, grad: R.grad, f, R, RA, wp }); } }); // prettier-ignore
                    if (!kand.length) continue;
                    const fe = await evalW(`const L = r._gelaende(), f = L.erbgut.terme[0].form, GK = globalThis.__gelaendeCore; if (!f) return null; return ${JSON.stringify(kand.map((c) => [c.RA.pose.auge[0], c.RA.pose.auge[2], Math.sin(c.R.pose.richtung), Math.cos(c.R.pose.richtung)]))}.map(([x, z, s, c]) => { const w = []; for (let i = 0; i <= 60; i++) w.push(Math.round(GK.hoehe(L, f.x + x - s * i, f.z + z - c * i) * 100) / 100); return w; });`, "integriere-stand-fein").catch(() => null); // prettier-ignore
                    kand.forEach((c, i) => { const w = fe && fe[i]; if (!w || !Number.isFinite(w[0])) return; const P = c.RA.pose, aY = w[0] + P.ueberWelt, vv = [P.ziel[0] - P.auge[0], P.ziel[1] - P.auge[1], P.ziel[2] - P.auge[2]]; c.dy = aY - P.auge[1]; c.gAuge = w[0]; c.aY = aY; c.unten = S.vordergrundUnten(w, aY, Math.atan2(vv[1], Math.hypot(vv[0], vv[2])) - (Number(v0.fov) * rad) / 2); }); // prettier-ignore
                    const KP = await evalW(`const L = r._gelaende(), f = L.erbgut.terme[0].form; if (!f) return { fehler: "ohne Form kein Strahl" }; const P = ${JSON.stringify(kand.map((c) => [Math.round(c.RA.pose.auge[0] * 10) / 10, Math.round(c.RA.pose.auge[2] * 10) / 10, Math.round(c.R.pose.richtung * 1e5) / 1e5, Math.round(c.RA.D)]))}, T = ${JSON.stringify(TS)}, q = []; for (const [x, z, ri, D] of P) { const s = Math.sin(ri), c = Math.cos(ri), dd = []; for (let d = T.nah; d <= T.nahBis; d += T.nah) dd.push(d); for (let d = T.nahBis + T.fern; d < D - T.rand; d += T.fern) dd.push(d); for (const d of dd) q.push(f.x + x - s * d, f.z + z - c * d); } const p = new Float64Array(q), n = p.length / 2, PC = globalThis.__phytoCore, RR = typeof r._ortRaender === "function" ? r._ortRaender() : null; return r._fernAuftrag("teile", { punkte: p }).then((A) => { const deck = [], g = [], bau = []; for (let i = 0; i < n; i++) { deck.push(Math.round(A.teile[i * 8 + 6] * 100) / 100); g.push(Math.round(A.law[i] * 10) / 10); bau.push(RR && RR.length && PC && PC.forestOrtAbstand(RR, p[i * 2], p[i * 2 + 1]) < 0 ? 1 : 0); } return { deck, g, bau, orte: RR ? RR.length : 0 }; });`, "integriere-stand-strahl").catch((e) => ({ fehler: String(e.message).split("\n")[0] })); // prettier-ignore
                    const dd = kand.map((c) => S.strahlTaster(Math.round(c.RA.D))), nP = dd.reduce((a, x) => a + x.length, 0); // prettier-ignore
                    const kpOk = KP && !KP.fehler && Array.isArray(KP.deck) && KP.deck.length === nP;
                    if (!kpOk) kpFehler = (KP && KP.fehler) || `der Strahl kam mit ${KP && KP.deck ? KP.deck.length : 0} statt ${nP} Punkten`;
                    else orte = KP.orte;
                    let o0 = 0;
                    kand.forEach((c, i) => { const o1 = o0; o0 += dd[i].length; if (c.dy == null || !kpOk) return; const ri = c.R.pose.richtung, D = c.RA.D, T = dd[i].map((d, j) => ({ d, g: KP.g[o1 + j], deck: KP.deck[o1 + j], bau: KP.bau[o1 + j] })); c.wp.forEach((y, j) => { const d = D - j * st; if (d > TS.nahBis && d < D) T.push({ d, g: y, deck: 0, bau: 0 }); }); const P = poseVon(c); c.kg = S.kegelPunkte(c.wp, st, D); c.imR = c.kg.map(([q, y]) => S.imRahmen(P.auge, P.ziel, [Math.sin(ri) * q, y, Math.cos(ri) * q], v0.fov, B / H)); Object.assign(c, S.standStrahl(c.aY, T, c.kg.map(([q, y]) => ({ d: D - q, y })), HK, c.imR)); c.imBand = !c.R.grund; geprueft.push(c); }); // prettier-ignore
                    SW = S.einstellungStand(geprueft);
                }
                stopp("Stand-Feld", tK);
                const c = SW.stand, amLot = geprueft.find((x) => x.grad === 0 && x.f === 1); // prettier-ignore
                const fp = (x) => (x ? `${x.frei} von ${x.n}` : "—"), gr = (x) => `${x.grad > 0 ? "+" : ""}${x.grad}° ×${x.f}`; // prettier-ignore
                if (kpFehler) zeilen.push(`ROT ${o.name}: der Wald und die Bauten im Blickstrahl kamen nicht aus der Welt (${kpFehler})`); // prettier-ignore
                // der Befund von node über ALLE Stände (SW.grund) ist ein Wort im RAHMEN, kein Rot: Richter des geschossenen Stands ist die Welt
                standZeilen = (s, schluessel) => {
                    const RA = s ? s.RA : S.einstellungImRahmen(v0, sp, null, st);
                    const z = [`RAHMEN ${o.name}: Ring ${ringW ? ringW.ring : "—"} (Bogen ±${ringW ? ringW.grad : 0}° je 1° um das Lot des Ankers × Abstand ${ringW ? `${Math.round((ringW.fakt[0] - 1) * 100)} … +${Math.round((ringW.fakt[ringW.fakt.length - 1] - 1) * 100)} %` : "—"}, Sonne ${ringW && ringW.sonne ? `bis ${ringW.sonne}°` : "im Band 14°"} neben der Seite) · ${SW.n} Stände getastet · Kronendach = Grund + ${HK} m (Wipfel der höchsten Wald-Art, Wald ab 10 % Deckung) und Bauten 10 m${orte != null ? ` aus ${orte} Rändern` : ""} · je Stand der Strahl vom Auge zu Schlot und Flanke, getastet je ${TS.nah} m bis ${TS.nahBis} m, dann je ${TS.fern} m und der Grund je ${st} m · ${SW.soll} Stände mit Schlot und den oberen ${S.STRAHL_SOLL} frei${SW.grund ? ` (node: ${SW.grund})` : ""} · node reihte vorn ${c ? gr(c) : "keinen"} · geschossen ${s ? gr(s) : "keiner"} · freie Flanken-Punkte ${fp(s)} (Schlot ${s && s.schlot ? "frei" : "verdeckt"}, ${s ? s.oben : 0} vom Schlot abwärts, im Rahmen ${s ? s.imRahmen : 0}; am Lot ${fp(amLot)}) · Grund unten im Rahmen ${s && s.unten != null ? s.unten + " m" : "keiner"} vor dem Auge · Schlot über dem Fuß Seite ${RA.hSeite} m · Welt ${RA.hWelt} m · Abstand ${Math.round(v0.D)} -> ${RA.D} m (×${RA.k}) · Auge ${v0.ueber} m über dem Grund der Welt · ${schluessel}`]; // prettier-ignore
                    if (RA.grund) z.push(`ROT ${o.name}: der Berg steht nicht gleich groß im Rahmen — ${RA.grund}`);
                    return z;
                };
                // DIE REIHE FÜR DEN RICHTER DER WELT (Koordinator 17.12. 22:46, S.einstellungReihe): node wählt — der beste Stand geht zum
                // Schuss, ein zweiter (eine andere Richtung des Bogens) nur, wenn die Welt sein Blickziel verdeckt nennt; mit jedem Stand gehen
                // die Punkte seines Kegels, die im Rahmen stehen (S.imRahmen: kamera-nah wertet `imBild` über ALLE Punkte, ein Fuß unter dem
                // Rahmen ließ den Schuss ungemessen), die Welt prüft jeden gegen ihre Tiefe. Das Drehen um das Lot rollt das Auge nie
                const kegelVon = (s) => s.kg.filter((_, j) => s.imR[j]).map(([q, y]) => [Math.round((nach.fx + Math.sin(s.R.pose.richtung) * q) * 10) / 10, y, Math.round((nach.fz + Math.cos(s.R.pose.richtung) * q) * 10) / 10]); // prettier-ignore
                reiheW = S.einstellungReihe(geprueft, 2).map((s) => ({ s, pose: poseVon(s), kegel: kegelVon(s) }));
                if (c) { if (DR) DR = c.R; nach.posen = Object.assign({}, nach.posen, { [k]: poseVon(c) }); } // prettier-ignore
                else zeilen.push(`ROT ${o.name}: kein Stand kam mit seinem Grund aus der Welt an — die Pose bleibt am Abstand der Seite`); // prettier-ignore
            }
            // DER KLARE ABEND (Koordinator 17.12. 22:00, S.einstellungTag): die Decke der Welt ist eine Funktion der Welt-Uhr (bild-himmel
            // `_wolkenAmOrt` über Saat, Ort und t; das Wort der Front `_wetterAmOrt` je Zug WETTER_ZUG_SEK) — je Tag des Fensters des
            // Ausbruchs (o.in … o.bis) zur selben Sonnen-Stunde die Decke am Schlot der Welt (dieselbe Rechnung wie der Sprung der Tür,
            // strom-wache uhrHin: Tage · tagS + der Rest bis zur Stunde), gewählt der klarste Tag; der Akt springt dorthin
            const tageF = [];
            for (let d = o.in || 0; d <= Math.max(o.in || 0, o.bis == null ? 0 : o.bis); d++) tageF.push(d);
            const tWo = Date.now(), DW = await evalW(`const st = r.state, K = r._kalender(), Z = AnazhRealm.WETTER_ZUG_SEK, fr = (((${St.h} / 24 - st.timeOfDay) % 1) + 1) % 1; return ${JSON.stringify(tageF)}.map((d) => { const t = d > 0 ? st.spielZeit + (d + fr) * K.tagS : st.spielZeit, w = r._wolkenAmOrt(${nach.fx}, ${nach.fz}, t); return { tag: d, deckung: Math.round(Number(w.deckung) * 1000) / 1000, name: w.name, wort: r._wetterAmOrt(${nach.fx}, ${nach.fz}, Math.floor(t / Z) * Z), saat: AnazhRealm._saatJe(r), welttag: Math.floor(t / K.tagS), t: Math.round(t) }; });`, "integriere-wolke").catch((e) => ({ fehler: String(e.message).split("\n")[0] })); // prettier-ignore
            stopp("Decke", tWo);
            // DIE PHASE (Koordinator 17.12. 23:22: „gesucht ist der Abend gleicher Sonnenhöhe, an dem die Welt der Seite bei t 5024 s am
            // nächsten steht (Säulenhöhe, Glut), dann das Wetter“): je Tag die Phase des Ausbruchs der Welt zur Stunde (GF.zurStunde, eine
            // reine Funktion der Seite über die Welt-Zeit), gewählt unter den Tagen nahe der Phase der Seite der klarste
            if (Array.isArray(DW)) for (const d of DW) { try { d.phase = GF.zurStunde(Object.assign({}, o, { in: d.tag }), St.h).phase; } catch (e) { d.phase = null; } } // prettier-ignore
            const TW = Array.isArray(DW) ? (GF.phaseSeite ? S.einstellungPhaseTag(DW, GF.phaseSeite) : S.einstellungTag(DW)) : { wahl: null, n: 0, grund: (DW && DW.fehler) || "keine Antwort" }; // prettier-ignore
            const PS = GF.phaseSeite, PW = TW.wahl && TW.wahl.phase, phaseWort = PS ? `Phase Seite (t ${PS.t} s) Säule ${PS.bildH} m, Glut ${PS.glut} ↔ Welt ${PW ? `(t ${PW.t} s) Säule ${PW.bildH} m, Glut ${PW.glut} · Säule Welt ÷ Seite ${Math.round((PW.bildH / Math.max(1, PS.bildH)) * 100) / 100} · Abstand ${TW.abstand} · ${TW.inPhase} von ${TW.n} Tagen in der Phase` : "ohne Zahl"}` : ""; // prettier-ignore
            // DER SCHLÜSSEL DES STANDS (Koordinator 17.12. 22:46: „bei gleicher Welt-Uhr muss derselbe Lauf denselben Stand geben — nenne
            // im RAHMEN den Schlüssel“): Saat der Welt, Ort des Schlots, Welt-Tag und Stunde des Schusses — jede Eingabe der Wahl
            const SK = TW.wahl || (Array.isArray(DW) ? DW[0] : null);
            const schluesselWort = `Schlüssel: Saat ${SK ? SK.saat : "—"}, Ort x ${Math.round(nach.fx)} z ${Math.round(nach.fz)}, Welt-Tag ${SK ? SK.welttag : "—"} (t ${SK ? SK.t : "—"} s), Stunde ${St.h} h`; // prettier-ignore
            const tagW = TW.wahl ? TW.wahl.tag : o.in || 0, okta = (x) => (x ? `${x.wort}, ${x.name}, ${Math.round(x.deckung * 80) / 10}/8 Okta` : "ohne Zahl"); // prettier-ignore
            const deckeWort = `Decke am Schlot: ${TW.n} Tage des Ausbruchs (Tag +${o.in || 0} … +${Math.max(o.in || 0, o.bis || 0)}) zur Sonnen-Stunde geprüft, gewählt Tag +${tagW} (${okta(TW.wahl)}; am ersten Tag ${okta(Array.isArray(DW) ? DW[0] : null)})`; // prettier-ignore
            let sonneW = DR ? DR.winkel : St.winkel, sonneG = DR ? DR.grund : St.grund; // prettier-ignore
            const sonneZeilen = () => [`SONNE ${o.name}: Stunde ${St.h} h (${St.quelle}) · vor dem Drehen ${St.winkel}° neben der Welt-Sonne · gedreht ${DR ? DR.gedrehtGrad : 0}° um das Lot des Ankers (der geschossene Stand) · danach ${sonneW}° · Höhe Seite ${St.hoehe}° ↔ Welt ${St.hoeheWelt}° · ${phaseWort ? phaseWort + " · " : ""}${deckeWort} · Schlot der Welt x ${(nach.posen[k].schlotXZ || []).join(" z ")}`, ...(sonneG ? [`ROT ${o.name}: die Sonne der EINSTELLUNG steht zur Stunde der Welt (${St.h} h) am geschossenen Stand ${sonneW}° daneben — ${sonneG}`] : [])]; // prettier-ignore
            if (TW.grund) zeilen.push(`ROT ${o.name}: der Abend der EINSTELLUNG ist nicht klar — ${TW.grund} · das Bild schießt in GLEICHER LUFT (wetter sunny), die Decke steht nicht im Paar`); // prettier-ignore
            // DIESELBEN URSACHEN: die Welt zur Stunde und am Tag des Paars neben der Seite an ihrer EINSTELLUNG (t und `aktiv`) — trägt die
            // Welt den Ausbruch nicht, steht es in der Zeile beim Namen; gestimmt wird nichts
            let zs;
            try { zs = GF.zurStunde(Object.assign({}, o, { in: tagW }), St.h); } catch (e) { zs = { fehler: String(e.message).split("\n")[0] }; } // prettier-ignore
            const ursWort = zs.fehler ? `Ursachen zur Stunde ohne Zahl (${zs.fehler})` : `Ursachen Welt t ${zs.t} s, aktiv ${zs.aktiv} | Seite t ${zs.seite ? zs.seite.t : "–"} s, aktiv ${zs.seite ? zs.seite.aktiv : "–"}`; // prettier-ignore
            // das Ereignis: die Welt am Tag des Ausbruchs (der Akt springt die Welt-Uhr um `tage` und stellt sie zurück, werkbank-starte
            // uhrHin); GLEICHE LUFT (platz8 A159, Koordinator 16.12.: die Welt stand im Dunst, die Seite klar): das Wetter klar im Bild-Akt
            const welt = {}, motiv = {}, schuss = {}, tW = Date.now(); // prettier-ignore
            // DER RICHTER DES STANDS IST DIE WELT — mit dem EHRLICHEN Maß (Koordinator 17.12. 22:46: „‚verdeckt 3 %‘ bei einem Rahmen
            // voller Laub LÜGT … das eine ehrliche Maß ist ‚Blickziel frei‘ plus der Anteil des Kegels, den die Tiefe der Welt im Rahmen
            // wirklich zeigt“): die Abnahme zählte `__nahDeckung` nur bis 2 m und den Vordergrund nur bis 8 m (ausgabe-aufnahme
            // abnahmeMessen) — der Wald 30 m vor dem Auge fiel durch. Jetzt prüft die Welt neben dem Blickziel die Punkte des Kegels vom
            // Schlot abwärts gegen ihre Tiefe (kamera-nah: Boden, Leib und Satz — jeder Zeichner vor dem Punkt zählt); der Anteil bis zum
            // ersten verdeckten Punkt ist der sichtbare Kegel (S.kegelSichtbar)
            const schiesse = async (k, it, d) => {
                const v = o.posen[k], ps = it.pose, kg = Array.isArray(it.kegel) ? it.kegel : [];
                const Q = Object.assign({ px: nach.fx + ps.auge[0], py: Math.round(ps.auge[1] * 100) / 100, pz: nach.fz + ps.auge[2], lx: nach.fx + ps.ziel[0], ly: Math.round(ps.ziel[1] * 100) / 100, lz: nach.fz + ps.ziel[2], fov: v.fov, uhr: St.h / 24, stunde: St.h, wetter: "sunny", w: B, h: H, wahl: 0, fuss: "false" }, kg.length ? { punkte: kg } : {}, tagW > 0 ? { tage: tagW } : {}); // prettier-ignore
                for (const x of [d, d.replace(/\.png$/i, "-rot.png")]) for (const y of [x, x.replace(/\.png$/i, ".abnahme.json")]) if (fs.existsSync(y)) fs.unlinkSync(y); // prettier-ignore
                const sv = await schussVoll(Object.assign({ datei: d }, Q)), b = sv.b; // prettier-ignore
                const p = [(b && !b.fehler && b.datei) || d, d.replace(/\.png$/i, "-rot.png")].find((x) => fs.existsSync(x));
                const ab = p && [p, d].map((x) => x.replace(/\.png$/i, ".abnahme.json")).find((x) => fs.existsSync(x));
                const J = ab ? (() => { try { return JSON.parse(fs.readFileSync(ab, "utf8")); } catch (e) { return {}; } })() : {}; // prettier-ignore
                const zw = J.ziel || {}, si = J.sicht || {}, gf = (zw.gestalt || []).map((x) => String(x).match(/gelände-form[^%]*?(\d+) %/)).find(Boolean); // prettier-ignore
                const kegel = ab && zw.imBild ? S.kegelSichtbar(zw, kg.length) : null, zielVor = !!(zw.vor && !/^an Punkt \d+ /.test(zw.vor)); // prettier-ignore
                const M = { form: gf ? +gf[1] : null, kegel: Number.isFinite(kegel) ? Math.round(kegel * 100) : null, ziel: !ab ? "keine Abnahme" : !zw.imBild ? "Blickziel nicht im Bild" : zielVor ? "Blickziel verdeckt" : "" }; // prettier-ignore
                return { sv, p, J, ab, M, kegel: Number.isFinite(kegel) ? kegel : NaN, frei: !!(ab && zw.imBild && zw.frei === true), imBild: !!zw.imBild, vor: zw.vor || null, vorAbstand: zw.vorAbstand }; // prettier-ignore
            };
            const iStand = zeilen.length;
            let sGes = null;
            for (const k of ks) {
                const v = o.posen[k];
                const d = ablage(`integriere-${g}-${o.name}-${o.id}-${k}-welt.png`);
                const reihe = reiheW && reiheW.length ? reiheW : [{ s: null, pose: nach.posen[k] }];
                const gelesen = [];
                for (let i = 0; i < reihe.length; i++) {
                    const L = await schiesse(k, reihe[i], i ? d.replace(/\.png$/i, `-s${i}.png`) : d);
                    gelesen.push(L);
                    if (L.frei || L.kegel >= S.KEGEL_SOLL) break;
                }
                const SD = S.standDerWelt(gelesen.map((L) => ({ kegel: L.kegel, frei: L.frei })));
                const wi = SD.wahl ? SD.wahl.i : gelesen.length - 1, L = gelesen[wi], ps = reihe[wi].pose; // prettier-ignore
                nach.posen = Object.assign({}, nach.posen, { [k]: ps });
                if (reihe[wi].s && DR) DR = reihe[wi].s.R;
                if (reihe[wi].s) sGes = reihe[wi].s;
                const gr = (s) => `${s.grad > 0 ? "+" : ""}${s.grad}° ×${s.f}`, pz = (x) => (Number.isFinite(x) ? Math.round(x * 100) + " %" : "ohne Zahl"); // prettier-ignore
                if (reihe[wi].s) zeilen.push(`STAND ${o.name} ${k}: ${gelesen.length} ${gelesen.length > 1 ? "Schüsse" : "Schuss"} — ${gelesen.map((x, j) => `${gr(reihe[j].s)} Kegel im Rahmen sichtbar ${x.ab ? pz(x.kegel) : "ohne Abnahme"} vom Schlot abwärts (${reihe[j].kegel.length} Punkte im Rahmen; ${x.frei ? "Blickziel und Kegel frei" : x.vor ? `verdeckt ${x.vor}${x.vorAbstand != null ? ` in ${x.vorAbstand} m` : ""}` : x.ab && !x.imBild ? "ein Punkt außerhalb des Rahmens" : "ungemessen"}) · frei über dem Kronendach (node) ${reihe[j].s.frei} von ${reihe[j].s.n}`).join(" · ")} · geschossen ${gr(reihe[wi].s)} (Sonne ${reihe[wi].s.R.winkel}° neben der Seite, Grund unten ${reihe[wi].s.unten == null ? "keiner" : reihe[wi].s.unten + " m"})`); // prettier-ignore
                if (SD.grund) zeilen.push(`ROT ${o.name} ${k}: der Stand — ${SD.grund}`);
                if (!(ps.ueberWelt >= 0.5)) zeilen.push(`ROT ${o.name} ${k}: mit dem Anker am Schlot steht das Auge ${ps.ueberWelt} m über dem Grund der Welt (Seite ${v.ueber} m) — der Grund der Welt ist nicht der Grund der Seite; die Pose bleibt`); // prettier-ignore
                // DAS BILD UND SEINE AKTE SIND VON DIESEM SCHUSS (Koordinator 17.12. 21:19: „dein NERV lügt“): `schiesse` löscht Name und Akte
                // vor jedem Schuss; über den Raum kommt das Bild als eigene Datei an (welt-boot `fernDatei`), ihr Pfad steht in der Antwort
                schuss[k] = L.sv;
                welt[k] = L.p || { fehler: (L.sv.b && L.sv.b.fehler) || "kein Bild" };
                // DER NERV DER POSE: die Welt misst die Höhe des Auges über ihrem Boden selbst (Abnahme `pose.augeUeberBoden`); weicht sie
                // von der Höhe ab, die der Anker am Schlot dort über IHREM Grund setzt (Band ± max(1 m, 5 %)), kam die Pose nicht an — ROT beim Namen
                const ist = Number((L.J.pose || {}).augeUeberBoden), soll = ps.ueberWelt;
                if (Number.isFinite(ist) && Number.isFinite(soll) && Math.abs(ist - soll) > Math.max(1, 0.05 * soll)) zeilen.push(`ROT ${o.name} ${k}: das Auge der Welt steht ${ist.toFixed(1)} m über ihrem Boden, der Anker am Schlot ${soll} m — die Pose kam nicht an`); // prettier-ignore
                // was die Welt im Rahmen hat (Gestalt der Gelände-Form, Verdeckung) steht in der Zeile
                motiv[k] = L.M;
            }
            stopp("Welt-Bild", tW);
            if (DR) { sonneW = DR.winkel; sonneG = DR.grund; } // prettier-ignore
            zeilen.splice(iStand, 0, ...(standZeilen ? standZeilen(sGes, schluesselWort) : []), ...sonneZeilen());
            const neu = [], fehlt = [];
            for (const k of ks) {
                const iW = typeof welt[k] === "string" ? pngVon(welt[k]) : null, M = motiv[k] || { ziel: "kein Bild" }; // prettier-ignore
                if (!iW) { fehlt.push(`${k}: Welt ${(welt[k] && welt[k].fehler) || "unlesbar"}`); continue; } // prettier-ignore
                const AN = aufnahmeVon(iS, iW, schuss[k], !St.grund, `${o.name} ${k}`);
                zeilen.push(...AN.rot);
                const dP = ablage(`integriere-${g}-${o.name}-${o.id}-${k}.png`);
                fs.writeFileSync(dP, streifen([iS, iW], new Set(), 540));
                neu.push({ k, d: path.relative(root, dP).replace(/\\/g, "/"), M, aufnahme: AN.aufnahme, schluessel: schluesselVon(o, k, schuss[k].skala).schluessel }); // prettier-ignore
            }
            // HEIM (Koordinator 17.12.: die Meister-Welt starb auf dem Heimweg an V8-OOM, der Griff sagte „heim ja“): heilt oder stirbt die
            // Welt auf dem Heimweg, ist der Ort nicht IM BILD — HALT mit dem Satz der Tür, das Glied gehört der Reise
            const tH = Date.now(), heim = await rufe("/satz", { satz: "reise heim" }).catch((e) => ({ fehler: e.message })); // prettier-ignore
            stopp("heim", tH);
            const heimRot = heim && heim.fehler ? String(heim.fehler).split("\n")[0] : /heilt|gestorben|OOM|Out of memory/i.test(JSON.stringify(heim || {})) ? `die Welt heilt auf dem Heimweg — ${tuerSatz(heim).slice(0, 240)}` : ""; // prettier-ignore
            if (heimRot) zeilen.push(`ROT ${o.name}: Glied heim (Reise, nicht der Griff): ${heimRot}`);
            // IM BILD heißt: die Form des genannten Eintrags gelegt (`:id:`), das Ereignis läuft am Tag des Bilds (die Naht nennt „EREIGNIS g:
            // läuft“), die Welt ruft jedes Teil der Seite (n von m in der Naht), die Sonne hält, die Welt kam heil heim und das Paar liegt
            // DER TAG DES BILDS, NICHT DER DER ANKUNFT (Koordinator 17.12. 23:50: „die Prüfung liest den Tag des Beginns, nicht den
            // geschossenen“): die Naht sprach bei der Ankunft; springt der Schuss die Uhr um `tagW`, läuft das Ereignis dort, wo dasselbe
            // Gesetz der Welt (`K.aktiv(p, p.t)`, studio-bruecke.js _entwurfEreignisRufen) zur Uhr des Schusses > 0 steht — `zs` ist es
            const tagBild = Math.round(((o.tag || 0) - (o.in || 0) + tagW) * 10) / 10, amSchuss = tagW > 0 && !zs.fehler && zs.aktiv != null ? zs.aktiv > 0 : null; // prettier-ignore
            const stand0 = String(nach.stand), naht = stand0.match(/die Welt ruft (\d+) von (\d+) Teilen/); // prettier-ignore
            const stand = amSchuss == null ? stand0 : stand0.replace(/EREIGNIS ([^:·]*): [^·]*/, (m, g) => `EREIGNIS ${g} am Tag des Bilds ${tagBild} (+${tagW}): ${amSchuss ? "läuft" : "ruht"} (aktiv ${zs.aktiv}, t ${Math.round(zs.t / 3600)} h) — bei der Ankunft ${m.slice(m.indexOf(": ") + 2).trim()} `); // prettier-ignore
            const laeuft = !GF.ereignis || (amSchuss == null ? /EREIGNIS [^·]*: läuft/.test(stand0) : amSchuss), teile = naht ? +naht[1] === +naht[2] : !GF.ereignis; // prettier-ignore
            if (!laeuft) zeilen.push(`ROT ${o.name}: das Ereignis läuft am Tag ${amSchuss == null ? o.tag : tagBild} nicht in der Welt — ${amSchuss == null ? stand0.split(" · EREIGNIS")[1] || "die Naht schweigt" : `das Gesetz der Welt K.aktiv steht zur Uhr des Schusses auf ${zs.aktiv}`}`); // prettier-ignore
            // (Koordinator 17.12.) ein Paar mit ROT ist nie IM BILD — Pose, Auflösung, Belichtung eingeschlossen
            const ortGut = formDa && !GR.grund && laeuft && teile && !St.grund && !heimRot && !zeilen.slice(z0).some((z) => /^ROT /.test(z)); // prettier-ignore
            for (const x of neu) paare.push({ ort: `${o.name} ${o.id}`, pose: x.k, tag: o.tag, imBild: ortGut, motiv: x.M, paare: [x.d], vertrag: vertragVon(o, x.k), schluessel: x.schluessel, aufnahme: x.aufnahme }); // prettier-ignore
            const imBild = ortGut && !fehlt.length && neu.length === ks.length, paar = neu.map((x) => x.d), v0 = o.posen[k], pW = nach.posen && nach.posen[k]; // prettier-ignore
            zeilen.push(`${imBild ? "IM BILD" : "HALT"} ${o.name} ${o.id} · ${stand} · die Reise-Welt stand nach ${nach.wartete} ms · Schlot ${nach.schlot} m, Abstand Buch ↔ Schlot ${GR.km == null ? "ohne Ort" : GR.km + " km"} · Teile ${naht ? naht[1] + " von " + naht[2] : "ohne Naht"} · EINSTELLUNG (${EIN.quelle || "?"}) wie geschossen: Auge ${pW && pW.auge ? Math.round(Math.hypot(pW.auge[0], pW.auge[2]) * 10) / 10 : v0.D} m vom Schlot (Seite ${v0.D} m), +${pW && pW.ueberWelt != null ? pW.ueberWelt : v0.ueber} m über dem Grund der Welt, Sichtfeld ${v0.fov}°, Stunde ${St.h} (Sonne ${sonneW}° neben der Seite, gedreht ${DR ? DR.gedrehtGrad : 0}°)${tagW > 0 ? `, Tag ${Math.round(((o.tag || 0) - (o.in || 0) + tagW) * 10) / 10} (+${tagW})` : ""} · ${ursWort} · Welt im Rahmen ${neu.map((x) => "Form " + x.M.form + " %, Kegel sichtbar " + (x.M.kegel == null ? "ohne Zahl" : x.M.kegel + " %") + (x.M.ziel ? ", " + x.M.ziel : "")).join("; ") || "keins"} · Paar bild.jpg ${bj.W}×${bj.H} | Welt ${B}×${H}: ${paar.map((d) => relKB(path.join(root, d))).join(" · ") || "keins"} · ${neu.map((x) => aufWort(x.aufnahme)).join(" · ") || aufWort(null)}${fehlt.length ? " · fehlt " + fehlt.join(" · ") : ""} · heim ${heimRot ? "HALT " + heimRot : "ja"} · ${sek(ts)}`, zeitZeile()); // prettier-ignore
        }
        for (const z of zeilen) console.log("  " + z);
        ursachenSagen();
        // das Gedächtnis trägt die Paare früherer Rufe an anderen Orten und Posen weiter (ein Ruf = ein Ort, eine Pose)
        const jetztK = new Set(paare.map((p) => p.ort + "|" + p.pose));
        const alle = [...vorher.filter((p) => p.imBild && !jetztK.has(p.ort + "|" + p.pose)), ...paare];
        const n = new Set(alle.filter((p) => p.imBild).map((p) => p.ort)).size, np = alle.filter((p) => p.imBild).length; // prettier-ignore
        // das Bild ist GESCHICHTE am sha der Seite (artifacts/werkbank/entwurf-kette.json) — die Tafel liest es, kein zweites Gedächtnis
        KE.bildMerken(g, n, GF.orte.length, alle);
        console.log(zeigen(KE.tafel([g]).zeilen[0]));
        console.log(`INTEGRIERE ${g} · BILD · Paare mit Motiv auf beiden Seiten ${np} an ${n} von ${GF.orte.length} Orten — wartet auf das Auge: \`entwurf abnahme ${g} --name <wer> --grund "…"\` · ${sek(t0)}`); // prettier-ignore
        if (!paare.some((p) => p.imBild)) process.exitCode = 2;
        return;
    }
    if (cmd === "entwurf" && a[0] === "abnahme") {
        if (!a[1] || !require("fs").existsSync(path.join(root, "artifacts", "entwurf", a[1], "index.html"))) throw new Absage(`entwurf abnahme <gegenstand> --name <wer> --grund "…" — keine Seite artifacts/entwurf/${a[1]}/index.html`); // prettier-ignore
        const r = require("./lib/entwurf-kette.cjs").abnahme(a[1], opt("--name", ""), opt("--grund", ""));
        if (r.fehler) throw new Absage(`entwurf abnahme ${a[1] || "<gegenstand>"} --name <wer> --grund "…" · ${r.fehler}`);
        return console.log(r.text);
    }
    if (cmd === "entwurf" && SELBST) return selbsttestEnde(WERKBANK_NAMEN.entwurfSelbsttest(),"die Sicht läuft nach dem Laden im Namensraum der Seite vor </body>, jede Seite zeigt die Leinwand allein, jede three-Seite trägt den Rahmen (rahmenAbstand) vor ihrem ersten Skript, ein </script> in der Sicht hält an"); // prettier-ignore
    // (platz2, A71) `entwurf blaetter [<gegenstand>]`: je Ordner, ob Foto, Maske und Bühne aus EINER Kamera stammen, oder der Bruch beim
    // Namen (entwurf-saug.cjs `entwurfBlaetter`) — die Zeile, die `entwurf bild <g>` heilt
    if (cmd === "entwurf" && a[0] === "blaetter") {
        const S = require("./lib/entwurf-saug.cjs"), fs = require("fs"); // prettier-ignore
        const ord = path.join(root, "artifacts", "entwurf");
        const namen = a[1] ? [a[1]] : fs.readdirSync(ord).filter((n) => fs.existsSync(path.join(ord, n, "index.html")));
        const z = namen.map((g) => {
            const d = path.join(ord, g);
            const k = S.entwurfBlaetter(d);
            const art = k.art || "?";
            const was = k.eine ? "EINE KAMERA" + (k.mittePx ? ` · Mitte des Werks bei ${k.mittePx.join(",")} px in der Maske ${k.buehne.maske.umriss.map((v, i) => Math.round(v * (i % 2 ? k.bild.H : k.bild.W))).join(",")}` : "") : !k.buehne && art === "ohne" ? "BÜHNE FEHLT: die Seite trägt weder three noch WebGL (Art ohne) — kein Werk, keine Kamera zu lesen" : `ZWEI KAMERAS: ${k.gruende.join(" · ")}`; // prettier-ignore
            return { eine: k.eine, zeile: `${g.padEnd(10)} ${art.padEnd(7)} Foto ${k.bild ? `${k.bild.W}x${k.bild.H}` : "-"} · ${was}` };
        });
        return console.log(`ENTWURF BLÄTTER · eine Kamera ${z.filter((x) => x.eine).length} von ${z.length}\n${z.map((x) => x.zeile).join("\n")}`);
    }
    // `entwurf bild --alle` (A78 → A78b): am Werktisch dieses Baums oder am Gerät des Studios — entwurfAlle, werkbank-werk-baum.cjs
    if (cmd === "entwurf" && a[0] === "bild" && hat("alle")) return console.log(await WERKBANK_NAMEN.entwurfAlle({ port: hat("port") ? PORT : null })); // prettier-ignore
    if (cmd === "entwurf") {
        if (a[0] !== "bild") throw new Absage('entwurf bild <gegenstand> [--sicht "<js der Seite>"] [--ohne-boden] [--kamera "x,y,z>tx,ty,tz[,fov]"] [--breit 1280 --hoch 900] [--datei <bild.jpg|png>] [--adresse "typ=…&ansicht=…&cam=…" --nur-foto] · entwurf bild --alle · entwurf abnahme <gegenstand> --name <wer> --grund "…"'); // prettier-ignore
        return console.log(await WERKBANK_NAMEN.entwurfBild(a[1], { adresse: opt("--adresse", ""), nurFoto: hat("nur-foto"), sicht: opt("--sicht", ""), breit: opt("--breit", 0), hoch: opt("--hoch", 0), datei: opt("--datei", ""), ohneBoden: hat("ohne-boden"), neuKiste: hat("neu-kiste"), kamera: opt("--kamera", ""), port: hat("port") ? PORT : null })); // prettier-ignore
    }
    if (cmd === "schritt" || cmd === "schritte") {
        rufGlied("Wunden-Kopf");
        const tuer = hat("port") ? PORT : Number(klonWert("werkbank.welt")) || PORT;
        const S = require("./lib/schritt.cjs");
        if (cmd === "schritte") return console.log(S.schritteTafel((await werkbankRuf(tuer, "/akt", undefined, undefined, null, { stand: true })).schritte)); // prettier-ignore (A39c)
        if (!autor) throw new Absage("schritt: WERKBANK_AUTOR=<name> — der Stand gehört einem Macher");
        if (hat("an")) return wortGriff("wort", a, autor); // die Zeile an einen Macher IST das Wort (über alle Geräte, quittiert)
        // der Buchstabe urteilt beim Rufer, vor jeder Tür (werk 8; Fund Radeon 7.12. 08:06: ohne Argument fragte der Ruf die Tür und stürzte
        // mit Stapel ab — „schritt: weder Buchstabe noch Zug noch Landung“)
        if (!/^[IPERKA]$/i.test(String(a[0] || ""))) throw new Absage(`schritt: ${a[0] ? `„${a[0]}“ ist kein Buchstabe` : "der Buchstabe fehlt"} — einer von I P E R K A, dann die Zeile`, { hilfe: [hilfeZu("schritt"), ...Object.entries(S.BLATT_FORM).map(([b, f]) => `  --blatt ${b}: "${f}"`)].join("\n") }); // prettier-ignore
        // DER NERV LÄUFT NEBEN DEM GRIFF (platz6, A21): Tür und Prozesse lesen sich, während Blatt, Journal und Brief rechnen
        const nervLos = nervLesen(tuer);
        // (platz5, A32) DIE RATSCHE LÄUFT NEBEN DEM NERV: E · R · K · A legen den berührten Stand als Kopf in `origin/<platz>-<zeile>`
        const ratscheLos = "ERKA".includes(String(a[0]).toUpperCase()) ? S.ratscheLegen(root, autor, String(a[0]).toUpperCase(), String(opt("--blatt", null) || a[1] || ""), undefined, String(a[0]).toUpperCase() === "A") : null; // prettier-ignore
        // (platz3, A22b) DAS WISSEN AM ORT LÄUFT NEBEN DEM NERV: ein K mit Blatt liest die Dateien seines Orts (Zeile 5 des Briefs und was
        // der Baum über der Linie ändert, EIN git-Ruf `diff --merge-base`) und ihre Köpfe async, während Tür und Prozesse antworten — bis
        // hier standen vier git-Rufe sync nach dem Blatt und hielten den Faden (das Glied Blatt 0,9–1,4 s, der Sockel des Nervs mit ihm)
        const kOrt = String(a[0]).toUpperCase() === "K" && hat("blatt") ? kOrtLos(autor) : null;
        // A NENNT DAS URTEIL (lauf1, `landeUrteil`; davor die Richtung, tuer7): A sperrt nie — die Antwort sagt GRÜN (landet, die Zeile ist
        // zu), STUFE (landet, die Zeile bleibt oben offen) oder VERWORFEN (der Zug geht zurück, der Pfad ins Erbe der Zeile)
        if (String(a[0]).toUpperCase() === "A" && /\d$/.test(autor)) {
            const u = await urteilVon(autor, tuer);
            // (platz7 A29) A sperrt nur an einer Lücke von I bis K — ihr Tor hat sie genannt (Shingo 1986); die Lücken der Karte A hält `lande`
            const vorA = S.torLuecken("K", (u && u.urteil === "HALT" && u.fehlt) || []);
            if (vorA.length) throw new Absage(`TOR A (Shingo 1986: die Lücke hält an der Station, an der sie entsteht) — ${vorA.length} Lücke${vorA.length === 1 ? "" : "n"} vor A, dasselbe Urteil wie \`lande\`; reiche nach: ${vorA.join(" · ")}`, { hilfe: "" }); // prettier-ignore
        }
        // (lauf1) DAS ERBE IM E: ein verworfener Pfad ist ROT, bevor der Entwurf gewählt ist (`eErbeNein`; eine Zeile ruht nie)
        if (String(a[0]).toUpperCase() === "E" && /\d$/.test(autor)) {
            const nein = await eErbeNein(autor, tuer);
            if (nein) throw new Absage(nein);
        }
        // DAS BLATT DES SCHRITTS (`--blatt <datei.json | {…}>`, scripts/lib/schritt.cjs BLATT): I Pflichtenheft · P Morphkasten · E Nutzwert
        // · K Soll-Ist als Daten — die Tür normt es, die Kachel des Machers zeichnet es an jedem Gerät
        const blattArg = opt("--blatt", null);
        let blatt;
        if (blattArg) {
            // JSON (`{…}` oder eine Datei) oder das Blatt in EINER Zeile (werk 15, `blattText`: „a | b ; c | d“ — kein Schreib-Akt je Blatt)
            const B = String(a[0] || "").toUpperCase();
            const datei = !/^\s*\{/.test(blattArg) && !/[|;\n]/.test(blattArg) && fs.existsSync(path.resolve(blattArg));
            const text = datei ? fs.readFileSync(path.resolve(blattArg), "utf8") : blattArg;
            if (/^\s*\{/.test(text)) {
                try {
                    blatt = JSON.parse(text);
                } catch (e) {
                    throw new Absage(`schritt --blatt: kein JSON (${String(e.message).slice(0, 120)})`);
                }
            } else {
                const t = S.blattText(B, text);
                if (t.fehler) throw new Absage(t.fehler);
                blatt = t.roh;
            }
            // (werkzeug2 A55) DIE KARTE FÜLLT SICH: „auto“ oder eine leere Karte der Welt → Referenz (das Foto des I) · vorher (`vorherFest`) ·
            // nachher (das jüngste LEBENDE Bild im Abnahme-Buch des Machers — ein schwarzes füllt als kein Bild, nie als Beleg); der Macher
            // tippt nur, was nur er weiß — ein getipptes Bild bleibt
            // (platz3 A62, FUND f585098556) ein Kopf ohne Buch der Welt hat kein Bild der Welt zu zeigen (schritt.cjs `briefAmKopf`)
            const karteN = B === "A" ? S.karteBilder(S.briefSicht(S.briefAmKopf(briefDesRufers(autor), require("./lib/mappe.cjs").kopfDateien(root)))) : 0; // prettier-ignore
            if (B === "A" && blatt && typeof blatt === "object") {
                const fs = require("fs"), path = require("path"), M = require("./lib/mappe.cjs"); // prettier-ignore
                const sp = S.spiegelLies(root, autor);
                let ref = null, vor = null, nach = null; // prettier-ignore
                try { ref = M.refVon(root, sp && sp.e && sp.e.blaetter ? sp.e.blaetter.I : null).foto; } catch { ref = null; } // prettier-ignore
                try { const j = JSON.parse(fs.readFileSync(M.vorherDatei(root, autor), "utf8")); vor = j && j.bild ? path.join(root, j.bild) : null; } catch { vor = null; } // prettier-ignore
                try { const z = require("./lib/werkbank-lande-abnahme.cjs").abnahmeBuchLesen(autor).filter((x) => x.bild && x.abnahme && x.lebt !== false && x.schwarz !== true).pop(); const s = z ? String(z.abnahme).replace(/\.abnahme\.json$/, "") : ""; nach = [s, `${s}.jpg`, `${s}.png`].find((p) => p && /\.(?:jpe?g|png)$/i.test(p) && fs.existsSync(p)) || null; } catch { nach = null; } // prettier-ignore
                blatt = { ...blatt, bilder: S.karteFuellen(blatt.bilder, [ref, vor, nach, null], karteN) };
            }
            // (platz2 A55) DAS SOLL-IST FÜLLT SICH wie die Karte: eine Zelle „auto“ oder „-“ → Soll aus der Forderung des I, vorher aus dem
            // Messer-Stand (genommen vor dem ersten Tausch), nachher aus demselben Messer jetzt gelesen; eine Zelle ohne Quelle weigert sich beim Namen
            let kMesser = null;
            if (B === "K" && blatt && typeof blatt === "object" && Array.isArray(blatt.zeilen)) {
                const ms = messerLies(root, autor);
                kMesser = ms.stand ? ms.stand.messer : null;
                const Z = blatt.zeilen.filter(Array.isArray);
                const meint = (kMesser || []).filter((m) => Z.some((z) => S.messerVon(z[0], [m])));
                if (meint.length || Z.some((z) => z.slice(1, 4).some((c) => S.KARTE_AUTO.test(String(c == null ? "" : c).trim())))) {
                    const jetzt = {};
                    for (const m of meint) {
                        const w = await messerNehmen(root, m[1]);
                        if (w && "wert" in w) jetzt[m[0]] = w.wert;
                    }
                    // die Forderungen: die M des I (Spiegel der Tür) und das Soll der Zeile aus dem Brief (`landeSoll`, Posten {name, soll})
                    const sp = S.spiegelLies(root, autor);
                    const iZ = sp && sp.e && sp.e.blaetter && sp.e.blaetter.I && Array.isArray(sp.e.blaetter.I.zeilen) ? sp.e.blaetter.I.zeilen : [];
                    let ls = [];
                    try { ls = require("./lib/brief.cjs").landeSoll(root, autor).map((p) => ["M", String(p.name || ""), String(p.soll || "")]); } catch { ls = []; } // prettier-ignore
                    const kf = S.kFuellen(Z, ms.stand, jetzt, { zeilen: [...iZ, ...ls] });
                    if (kf.fehlt.length) throw new Absage(`K · auto ohne Quelle: ${kf.fehlt.join(" · ")} — tippe das Soll oder nenne die Forderung im I`, { hilfe: "" }); // prettier-ignore
                    if (kf.abweich.length) console.log(`K · EINE QUELLE JE ZAHL, der Messer gewinnt: ${kf.abweich.join(" · ")}`);
                    blatt = { ...blatt, zeilen: kf.zeilen };
                    if (kf.gefuellt || kf.abweich.length) console.log(`K FÜLLT SICH · ${kf.gefuellt} Zellen aus I und Messer: ${kf.zeilen.map((z) => z.join(" | ")).join(" ; ")}`); // prettier-ignore
                }
            }
            const n = S.blattNorm(B, blatt, B === "A" ? { karte: karteN } : {}); // das Urteil vor dem Ruf: der Fehler steht beim Macher, nie still an der Tür; (platz7 A29) die Karte A aus dem Brief
            if (n.fehler) throw new Absage(n.fehler);
            // (werkzeug2 A37) TOR P NENNT DEN MESSER JEDER ZAHL: jede Zahl der Zeile und der Sprosse (das Soll des Laufs, brief.cjs `landeSoll`)
            // trägt im Blatt P ihre Zeile „Messer | …“, sonst weigert sich P beim Namen der Zahl; das Blatt legt die Messer für den ersten Tausch
            if (B === "P" && /\d$/.test(autor) && n.blatt) {
                const fehlt = S.messerLuecken(require("./lib/brief.cjs").landeSoll(root, autor), n.blatt.messer);
                if (fehlt.length) throw new Absage(`TOR P · P ohne Messer: ${fehlt.join(" · ")} — je Zahl der Zeile und der Sprosse eine Zeile „${S.MESSER_FORM}“ neben dem Kasten; der erste Tausch nimmt mit ihr das Vorher selbst (A37; iSixSigma 2024: die Baseline liegt VOR der Änderung)`, { hilfe: "" }); // prettier-ignore
                const ms = messerLies(root, autor);
                if (ms.lauf) messerFest(root, autor, { lauf: ms.lauf, messer: n.blatt.messer || [], vorher: (ms.stand && ms.stand.vorher) || {}, um: Date.now() });
            }
            // K OHNE SPROSSE WEIGERT SICH (tuer5, `kOhneSprosse`): der Ort des Kopfs — Zeile 5 seines Briefs und was sein Baum über der Linie
            // ändert — berührt Sprossen der Wortliste (`ortWissen`); nennt das Soll-Ist keine davon (und keine Zeile „ohne Sprosse | <Grund>“),
            // bucht `lande` nichts: die Weigerung nennt das Angebot mit Wort und Soll, bevor die Tür das Blatt nimmt
            if (B === "K") {
                const ow = await (kOrt || kOrtLos(autor));
                rufNeben("Ort", ow.ms, `${ow.dateien.length} Dateien, ${ow.koepfe.length} Köpfe, neben dem Nerv`);
                const nein = S.kOhneSprosse(n.blatt.zeilen, ow.sprossen);
                if (nein) throw new Absage(nein, { hilfe: "" });
                // (platz2 A88) der Zeuge der Platzhalter-Zahl: ein Wort der Sprosse, vorher = nachher — still bis zum Bruch, hält nie
                const ph = S.platzhalterZahl(n.blatt.zeilen, ow.sprossen, null, kMesser); // (platz2 A55) ein Wort mit Messer ist gemessen
                if (ph) console.log(ph);
                console.log(`SPROSSE AM ORT · ${ow.sprossen.length ? ow.sprossen.map(S.sprosseText).join(" | ") : `keine an ${ow.dateien.length} Dateien`}`);
            }
            // (platz1 A62) die Grenze der Größen beim Schreiben, bevor ein Macher an der zehnten eine echte Zeile streicht
            if (B === "K" && n.blatt.grenze) console.log(`GRENZE · ${n.blatt.grenze}`);
            // DIE REFERENZ IST EINE ZEILE EINES INDEX (platz8 9.12., Schlange A18): REF nennt eine Zeile unter referenz/anker, sonst weist
            // der Ruf ab und nennt die Anker, die zum Ort des Briefs passen (`refNein`, scripts/lib/referenz.cjs) — passt keiner, ist der
            // Weg `referenz neu`, kein Verbot. Das Blatt reist mit URL, Lizenz und Maß seiner Zeile zur Tür (die Kachel und die Mappe tragen sie)
            if (B === "I") {
                const RF = require("./lib/referenz.cjs");
                const br = briefDesRufers(autor) || {};
                // (platz1 A62, Fund 37e266e90b) EINE ZEILE OHNE GEGENSTAND TRÄGT KEINE REFERENZ statt eines fremden Fotos: trägt die Karte des
                // Briefs kein Weltbild (`karteBilder` 0, die Werkbank selbst), nimmt der Griff „REF | -“ — die Mappe zeigte sonst ein Stage-Gate-Bild
                const ohneGegenstand = /^[-–—]?$/.test(String(n.blatt.referenz || "").trim()) && S.karteBilder(S.briefSicht(br)) === 0;
                if (ohneGegenstand) {
                    blatt = { ...blatt, referenz: null, ohneGegenstand: true };
                    console.log(`REF · keine — die Zeile trägt keinen Gegenstand (die Karte ohne Weltbild) · PROFI ${n.blatt.profi.filter(Boolean).join(" — ")}`); // prettier-ignore
                }
                const nein = ohneGegenstand ? null : RF.refNein(root, n.blatt.referenz, `${(br.fuenf && br.fuenf.gesetz) || ""} ${br.ort || ""} ${(br.fuenf && br.fuenf.ort) || ""} ${a[1] || ""}`);
                if (nein) throw new Absage(nein, { hilfe: "" });
            }
            if (B === "I" && !blatt.ohneGegenstand) {
                const RF = require("./lib/referenz.cjs");
                const br = briefDesRufers(autor) || {};
                const z = RF.refZeile(root, n.blatt.referenz);
                blatt = { ...blatt, referenz: z.name, ref: { url: z.url, lizenz: z.lizenz, mass: z.mass || z.wahrheit || "" } };
                console.log(`REF · ${z.name} · ${z.lizenz || "ohne Lizenz"} · ${z.mass || z.wahrheit || "ohne Maß"} · PROFI ${n.blatt.profi.filter(Boolean).join(" — ")}`);
                // (platz3, A18a) DIE BILDKARTE DER WIRKLICHKEIT liegt beim Macher (scripts/lib/mappe.cjs `wirklichkeitKarte`): die Anker seines
                // Gegenstands mit Pfad und gelesener Zahl, kein Suchen — fehlt jeder Anker mit Zahl, bestellt der Griff ihn bei Grok
                const M = require("./lib/mappe.cjs");
                const sI = { werktisch: (br.fuenf && br.fuenf.werktisch) || "", studio: br.studio, blaetter: { I: n.blatt } };
                const wk = M.wirklichkeitKarte(M.gegenstandText(sI), RF.indexLesen(root), { draussen: M.gegenstandDraussen(sI, RF) });
                for (const x of M.wirklichkeitText(wk)) console.log(x);
                if (wk.bestellung) {
                    try {
                        const b = RF.bestelle(root, wk.bestellung.was, { mass: wk.bestellung.mass, von: autor, puls: true });
                        console.log(`  BESTELLT Punkt ${b.punkt} (Platz ${b.oben} der Reihe) — die Zeile landet mit deinem Kopf, Grok liest referenz/REIHE.csv von oben`); // prettier-ignore
                    } catch (e) {
                        console.log(`  BESTELLUNG ROT: ${String(e.message).slice(0, 160)}`);
                    }
                }
            }
            // DIE KARTE STEHT AUF DER PLATTE (werk19): jedes ihrer vier Bilder steht, sonst weist der Ruf ab; sie geht ins Abnahme-Buch des
            // Baums — `lande` liest sie dort neben dem Studio-Zug (ein Leser, ein Buch)
            if (B === "A") {
                // DER PFAD AM BAUM (platz6 A21a, Fund 7: `lande` im Faden des Wächters las studio-4477.jpg in AnazhRealm-mp, platz7 landete ohne
        // Akte): ein Bild des Blatts steht ABSOLUT im Baum des Machers — der Leser rechnet nie mit dem Ort seines Prozesses
                // DAS BILD DER FREMDEN TÜR (platz6 A21a, Fund 8): steht ein Pfad nicht, nimmt die Karte das fern-Bild, das blick dort beim
                // selben Namen in den Baum legte, samt seiner Abnahme — die Hand-Kopie Bild + Abnahme fällt
                const gefunden = n.blatt.bilder.map((p) => require("./lib/mappe.cjs").karteBildFinden(p, { baum: root }));
                const fehlt = gefunden.filter((g) => !g.pfad);
                if (fehlt.length) throw new Absage(`schritt A --blatt: ${fehlt.length} von ${gefunden.length} Bildern der Karte stehen nicht — gesucht: ${fehlt.map((g) => g.gesucht.join(" und ")).join(" · ")}`); // prettier-ignore
                for (const g of gefunden) if (g.aus === "fern") console.log(`  KARTE nimmt das Bild der fremden Tür: ${g.pfad}${g.abnahme ? " (mit Abnahme)" : " (ohne Abnahme)"}`); // prettier-ignore
                n.blatt.bilder = gefunden.map((g) => g.pfad);
                abnahmeBuchen({ art: "karte", bilder: n.blatt.bilder.map((p) => path.resolve(p)), noten: n.blatt.zeilen.filter((z) => z[0] === "N").map((z) => z.slice(1)), lehre: n.blatt.lehre, ...(n.blatt.reflexion ? { reflexion: n.blatt.reflexion } : {}) }); // prettier-ignore
                // DER FEHLENDE GRIFF IST EIN FUND (werk21): die dritte Zeile der Reflexion geht von selbst an das Buch werk (die Werkbank)
                if (n.blatt.reflexion && n.blatt.reflexion.griff) {
                    const W = WL();
                    W.wortAnhaengen([{ w: W.wortNeu({ von: autorName() || "?", geraet: W.geraetHier(), an: ["werk"], text: `GRIFF FEHLTE (${autorName() || "?"}): ${n.blatt.reflexion.griff}`, datei: "scripts/werkbank.cjs" }, Date.now()) }]); // prettier-ignore
                }
                // DIE LEHRE REIST (werk20): als Wort ins Protokoll des Geräts, der Wächter trägt es zu allen — jeder neue Brief liest die
                // jüngsten fünf (scripts/lib/brief.cjs `lehrenZeilen`); an „lehre“ adressiert, legt es sich vor niemandes Antwort
                if (n.blatt.lehre) {
                    const W = WL();
                    W.wortAnhaengen([{ w: W.wortNeu({ von: autorName() || "?", geraet: W.geraetHier(), an: ["lehre"], text: `LEHRE ${autorName() || "?"}: ${n.blatt.lehre}` }, Date.now()) }]); // prettier-ignore
                }
            }
        }
        // DIE TOKENS JE STUFE REISEN MIT DER KARTE (werk26; Fund kachel1 c2a13ed5): das Journal liest der Rufer aus seinem Transkript
        // (`journalVon`) und legt es VOR dem Ruf in das Blatt A — [Buchstabe, s, Tokens aus] je Stufe; der Macher schreibt keine Zahl selbst
        rufGlied("Blatt");
        const HH = require("./lib/haushalt.cjs");
        const J = HH.journalVon(autor);
        rufGlied("Journal");
        if (blatt && String(a[0]).toUpperCase() === "A" && !J.fehlt && !Array.isArray(blatt.journal)) blatt.journal = J.stufen.filter((s) => S.SCHRITT.buchstaben.includes(s.b)).map((s) => [s.b, Math.round((s.bis - s.von) / 1000), s.aus]); // prettier-ignore
        // DER NERV (werkbank1): die Zeile der Welt und die Prozesse neben der Tür, je Ruf — die Kachel ihres Machers trägt sie ROT
        const nerv = await nervLos;
        nervDrucken(nerv);
        rufGlied("Nerv", `gelesen in ${(nerv.ms / 1000).toFixed(1)} s neben dem Griff`);
        const brief = S.briefAmKopf(briefDesRufers(autor), require("./lib/mappe.cjs").kopfDateien(root)); // (platz3 A62) die Tür rechnet die Karte aus dem Brief
        rufGlied("Brief");
        // (platz5 A35) HEIM STUMM: schweigt die Tür, weil hinter ihrem Raum kein Wächter steht, schreibt der Rufer das Blatt mit DERSELBEN
        // Funktion der Tür (`schrittFort`, dasselbe Ereignis wie werkbank-starte.cjs /schritt) in den Spiegel seines Baums — laut, nie still
        const o = await werkbankRuf(tuer, "/schritt", { buchstabe: a[0], zeile: a[1] || "", ...(blatt ? { blatt } : {}), ...(brief ? { brief } : {}), ...(nerv.ungelesen ? {} : { nerv: nerv.fremd.map((p) => ({ autor: p.autor, zeile: p.zeile })) }) }).catch((e) => { // prettier-ignore
            const grund = S.heimStumm(e && e.message);
            if (!grund) throw e;
            const sp = S.spiegelSchritt(root, autor, { buchstabe: a[0], zeile: a[1] || "", ...(blatt ? { blatt } : {}), ...(brief && Number.isFinite(brief.um) ? { briefUm: brief.um } : {}), ...(brief ? { karte: S.karteBilder(S.briefSicht(brief)) } : {}) }, grund); // prettier-ignore
            if (!sp.fehler) console.log(`SPIEGEL · die Tür :${tuer} schweigt (${grund}) — das Blatt steht im Spiegel deines Baums (${sp.spiegel.datei}); \`lande\` liest es, ein Tausch dort bleibt verweigert`); // prettier-ignore
            return sp;
        });
        // (werk 7) ein Sprung über ein Blatt ist die Weigerung der Tür beim Namen (bis platz5 A134 `sprungFehlt`; seither ist kein Blatt Pflicht) mit den Zeilen, die nachreichen — die
        // Antwort des Machers, nie ein Hinweis neben einem gesetzten Buchstaben (der frühere „METHODE: … ohne …“ fiel)
        if (o.fehler && blatt && String(a[0]).toUpperCase() === "A" && /zeigt das Bild/.test(o.fehler)) throw new Absage(`schritt A: die Karte steht im Abnahme-Buch (\`lande\` liest sie), die Tür :${tuer} fährt Code vor werk19 und trägt sie erst nach ihrem Neustart in die Kachel — ${o.fehler}`); // prettier-ignore
        if (o.fehler) throw new Absage(o.fehler);
        rufGlied("Tür");
        if (ratscheLos) console.log((await ratscheLos).text), rufGlied("Ratsche");
        console.log(S.schritteTafel({ [autor]: o.schritt }).split("\n").slice(1).join("\n").trim());
        // (platz1, A98b) DAS URTEIL VON A ÜBER DEM EBEN GELEGTEN BLATT: bis hier rechnete es vor dem Post über der alten Karte A und sagte
        // HALT an einer OHNE-Zeile, die das neue Blatt schon trug — der Macher reichte nach, was stand (Rufe K→gelandet > 30)
        if (String(a[0]).toUpperCase() === "A" && /\d$/.test(autor)) {
            const u = await urteilVon(autor, tuer, null, o.schritt ? { schritte: { [autor]: o.schritt } } : null);
            if (u && u.urteil === "VERWORFEN") console.log(`A geht — URTEIL VERWORFEN: ${u.grund}. Nimm deinen Tausch zurück (\`tausch <datei> --zurueck\`), \`lande\` verweigert; im Erbe der Zeile steht „${u.verworfen.slice(0, 240)}“`); // prettier-ignore
            else if (u && u.urteil === "HALT") console.log(`A geht — URTEIL HALT, \`lande\` verweigert: ${S.schlussZeile(u)}`); // (platz3)
            else if (u) console.log(`A geht — URTEIL ${u.urteil}: ${u.urteil === "GRÜN" ? "landet mit `lande -m \"…\"`, die Zeile der Schlange ist zu" : "landet als STUFE mit `lande -m \"…\"`, die Zeile bleibt oben offen, dein Nachher ist ihr Vorher"} (${u.zeile})`); // prettier-ignore
            console.log(require("./lib/werkbank-lande-befehl.cjs").WEITER); // (platz8 A134) nach A geht der Lauf weiter, die RENTE fiel
        }
        // (platz3) VOR DEM LANDEN EINE ZEILE: nach jedem K urteilt der Rufer wie `lande` (Blätter der Tür + Mappe des Laufs) und nennt, was zum
        // Schluss der Zeile fehlt — der Macher liest es in SEINER Antwort, nie erst in der Weigerung
        // (platz7 A29) DAS TOR DER STATION: nach jedem Blatt von I, P, E, K rechnet der Rufer die Lücken wie `lande` (EINE Funktion,
        // `laufLuecken` in scripts/lib/schritt.cjs) und sagt ab, sobald eine ihrer Station oder einer früheren steht — das Blatt steht, der
        // Macher reicht nach, bevor er weitergeht (Shingo 1986; bis hier nannte erst `lande` sie, bei Ruf 77–100)
        const B0 = String(a[0]).toUpperCase();
        if ("IPEK".includes(B0) && blatt && /\d$/.test(autor)) {
            // (platz3, A22b) der Stand ist der, den die Tür eben auf /schritt zurückgab (dasselbe `schrittBild`) — kein zweites /akt
            const u = await urteilVon(autor, tuer, null, o.schritt ? { schritte: { [autor]: o.schritt } } : null);
            rufGlied("Urteil");
            if (u && B0 === "K") console.log(u.urteil === "GRÜN" ? `ZUM SCHLUSS DER ZEILE: nichts fehlt — GRÜN (${u.grund}); \`schritt A\`, dann \`lande\`` : S.schlussZeile(u)); // prettier-ignore
            // (platz3 A66) jede Zeile, die das Urteil nicht zählt, mit Grund und der Schreibweise, die zählt — dieselbe Liste wie `lande`
            if (u && B0 === "K") for (const z of u.ungezaehlt || []) console.log(z);
            // (werkzeug2 A61) eine Bildzeit ohne gemessene Streuung hört die Schreibweise dort, wo sie geschrieben wird
            const streuSatz = B0 === "K" && S.streuHinweis(((((o.schritt || {}).blaetter || {}).K || {}).zeilen) || []);
            if (streuSatz) console.log(streuSatz);
            // (platz1, A98) die Formen von ZU, die der Lauf noch nicht trägt — an jeder Station, vor dem Bau; ohne sie landet er STUFE
            const zuS = S.zuSatz(u);
            if (zuS) console.log(zuS);
            const tor = S.torLuecken(B0, (u && u.fehlt) || []);
            if (tor.length) throw new Absage(`TOR ${B0} (Shingo 1986: die Lücke hält an der Station, an der sie entsteht) — ${tor.length} Lücke${tor.length === 1 ? "" : "n"}, dasselbe Urteil wie \`lande\`; das Blatt steht, reiche nach: ${tor.join(" · ")}`, { hilfe: "" }); // prettier-ignore
            // (platz1 A45 Punkt 2) das bestandene E legt sein Vorher als Geschichte in den Baum — das Nachher erbt es (`blickMitVorher`)
            const vf = B0 === "E" && o.schritt ? require("./lib/mappe.cjs").vorherFest(root, autor, o.schritt) : null;
            if (vf) console.log(`VORHER DES LAUFS: ${vf} — jedes \`blick\` ohne eigene Pose nimmt es als --wie (Uhr, Pose, Welt-Ort)`);
        }
        // (tuer3) A schließt den Platz des Baums: die Heim-Datei fällt, die Heim-Tür eines anderen Geräts trägt A für seinen Gast
        if (String(a[0]).toUpperCase() === "A") {
            const p = await platzEnde(root, `A: ${String(a[1] || "").slice(0, 120)}`, autor);
            if (p) console.log(`PLATZ · ${p}`);
        }
        // DAS REFERENZBILD IST DAS BILD DES MACHERS AN I (werk26; Fund kachel1 c2a13ed5): „REF | <bild>“ (ein Pfad oder ein Name aus
        // referenz/, derselbe Griff wie `studio … --neben`) steht frisch als `bild-referenz-<autor>` in der Ablage des Baums — der Wächter
        // trägt das jüngste Bild des Baums zur Kachel (`werkBaumStand` → `werk-blatt`), sie zeigt es neben dem Pflichtenheft
        if (blatt && String(a[0]).toUpperCase() === "I" && blatt.referenz) console.log(await referenzAlsBild(String(blatt.referenz).trim(), autor));
        // DAS JOURNAL DER EBEN GESCHLOSSENEN STUFE (werk21, scripts/lib/haushalt.cjs `journalVon`): aus dem Transkript des Machers, dessen
        // Ruf diesen Schritt trägt — der Macher sieht seine Strömung am Wechsel, nie erst am Ende; er schreibt keine Zahl selbst
        if (J.fehlt) console.log(`JOURNAL: ${J.fehlt}`);
        else if (String(a[0]).toUpperCase() === "A") for (const s of J.stufen) console.log(`JOURNAL ${HH.journalZeile(s)}`); // an A das ganze Journal: reflektiert wird gegen Zahlen
        else if (J.stufen.length >= 2) console.log(`JOURNAL ${HH.journalZeile(J.stufen[J.stufen.length - 2])}`);
        return null;
    }
    // DAS WISSEN AM ORT (tuer5, `ortWissen`): ohne Tür, zwei git-Rufe — die Sprossen und Lehren der Dateien (oder eines gelandeten Kopfs)
    if (cmd === "ort") {
        const t = Date.now();
        const S = require("./lib/schritt.cjs");
        const kopf = opt("--kopf", "");
        const dateien = kopf ? gitRuf("show", "--name-only", "--format=", kopf).stdout.split("\n").map((d) => d.trim()).filter(Boolean) : a.filter((x) => !String(x).startsWith("--") && x !== kopf); // prettier-ignore
        if (!dateien.length) throw new Absage("ort: die Dateien fehlen — `ort <datei> …` oder `ort --kopf <hash>`");
        const ow = await require("./lib/brief.cjs").ortWissen(root, dateien);
        console.log(`ORT ${dateien.join(" · ")}${kopf ? ` (Kopf ${kopf.slice(0, 10)})` : ""}`);
        for (const x of ow.sprossen) console.log(`  SPROSSE ${S.sprosseText(x)} · „${x.richter.slice(0, 120)}“`);
        for (const z of require("./lib/brief.cjs").lehrenZeilen([], ow.lehren)) console.log(`  ${z}`);
        return console.log(`ORT · ${ow.sprossen.length} Sprossen, ${ow.lehren.length} Lehren aus ${ow.koepfe.length} Köpfen binnen ${S.ORT.tage} Tagen · ${Date.now() - t} ms`); // prettier-ignore
    }
    // DER VERTRAGS-AKT EINES KERNS in einem Griff (`kopfBefehl`): Goldens und Umschlag prägen, die geänderten Fälle beim Namen
    if (cmd === "kopf") return kopfBefehl(a);
    if (cmd === "praege" && SELBST) {
        // die Fälle (rein): ein Muster trägt die Fälle des Manifests, ein Winter seinen Sommer (Sommer zuerst), ein Unfall bricht beim Namen
        const v = ["birke-s7-L0-summer", "birke-s7-L0-winter", "birke-s7-L1-summer", "erle-s7-L0-summer", "totholz-s12345-L2-winter"];
        const f = [];
        const p1 = praegeFaelle(["birke-*-L0-*", "totholz-s12345-L2-winter"], v).map((x) => x.f).join();
        if (p1 !== "birke-s7-L0-summer,totholz-s12345-L2-summer,birke-s7-L0-winter,totholz-s12345-L2-winter") f.push(`Muster und Winter: ${p1}`);
        try {
            praegeFaelle(["birke"], v);
            f.push("ein Wort ohne Saat und Stufe brach nicht");
        } catch {
            /* gewollt */
        }
        return selbsttestEnde(f, "praege: ein Muster trägt genau die Fälle des Manifests, ein Winter prägt seinen Sommer zuerst mit, ein Name ohne Saat und Stufe bricht beim Namen"); // prettier-ignore
    }
    if (cmd === "praege") return praegeBefehl(a);
    // DER ABDRUCK (w28-funktion-welt): ohne laufende Werkbank — er bootet seine eigene Null-Welt
    if (cmd === "abdruck") return abdruckBefehl();
    // DIE OFFENE WELT FOLGT DEM MAIN (welt-folgt-main-1): die Schleife neben der laufenden Werkbank
    if (cmd === "folge") return folgeBefehl();
    // DER GRIFF DES MACHERS (`landeBefehl`): EIN Akt vom Index bis welt
    if (cmd === "lande" && SELBST) return selbsttestEnde(landeSelbsttest(), "die Basis des Machers ist der älteste Stand seiner Sitzung (über ein reset hinweg), eigene Köpfe nennt sein Reflog, eine fremde zurückgenommene Zeile steht mit Datei · Kopf · Autor (--nimmt nimmt sie), ein Betreff ohne Zahl, mit Siegel-Wort oder Batterie-Marke fällt; ein Rennen ist nur, was die Linie abweist, nie ein roter Haken; eine umgezogene, anders gesetzte oder verwandelte fremde Zeile ist kein Rückbau; main folgt der Linie nur vorwärts, nie mit Gewalt");
    if (cmd === "lande") return landeBefehl();
    if (cmd === "zeugen") return zeugenGriff();
    // DIE ROTEN DER LINIE MIT IHREM TÄTER (`linieRote`, fluss 29): aus den Urteilen nach Inhalt, kein Lauf — dieselbe Liste trägt der
    // Wächter als Wunde zum Gerät des Täters
    if (cmd === "taeter" && SELBST) return selbsttestEnde(rotTaeterSelbsttest(), "der Täter eines stehenden Rots ist der jüngste Kopf an seiner Spur, vor dem das Urteil grün lag (sicher) oder fehlte (vermutet); lag es davor rot, geht der Gang weiter zurück; ein Kopf außerhalb der Spur ist nie Täter; ein baum-Urteil geht über jeden Kopf"); // prettier-ignore
    if (cmd === "taeter") {
        const t = Date.now();
        const r = linieRote(String(opt("--von", "origin/welt")));
        if (hat("json")) return console.log(JSON.stringify(r));
        // ein Vermerk heißt nie ROT/❌ (scripts/lib/urteil-zeile.cjs) — die Liste ist kein Urteil dieses Befehls
        for (const x of r) console.log(`rot ${nervGlied(x.cmd)} ·${x.taeter.kopf ? `Täter ${x.taeter.kopf.slice(0, 10)} ${x.taeter.an}: ${x.taeter.s.slice(0, 70)} (${x.taeter.grund})` : `OHNE TÄTER: ${x.taeter.grund}`} · ${x.satz.replace(/[❌⛔]\s*/g, "").replace(/(?<![A-Za-zÄÖÜäöüß])ROT(?![A-Za-zÄÖÜäöüß])/g, "rot").slice(0, 140)}`); // prettier-ignore
        return console.log(`TÄTER · ${r.length} Rote an der Linie, ${r.filter((x) => x.taeter.kopf).length} mit Täter (${r.filter((x) => x.taeter.sicher).length} sicher) · ${Date.now() - t} ms`); // prettier-ignore
    }
    // DIE TÜR ÜBERGIBT SICH (`uebergabe --port P`): ihr Nachfolger mit dem neuen Code übernimmt den lebenden Browser, die Welt lädt nicht
    if (cmd === "uebergabe" && SELBST) return selbsttestEnde(require("./lib/tuer-uebergabe.cjs").uebergabeSelbsttest(), "genau EIN Übergeber je Tür (frei · besetzt · verwaist · eigen), die Tür gibt nur an das Kind ihrer Epoche ab (Fall 8.12. 23:52: das zweite Kind abgewiesen), die wartende Reihe reist als Brücke an den Nachfolger statt die Übergabe abzuweisen (Fall :4851 15.12.: 6 Köpfe Rückstand, die Mutante „ruf erneut“ weckt den Nerv), die Vormerkung lässt hinter dem Halter nur die Übergabe ein und fällt 3 s nach dem letzten Blick, die Sperre an der Platte hält zwei Nehmer auseinander und fällt verwaist"); // prettier-ignore
    if (cmd === "uebergabe") return console.log(await tuerUebergeben());
    if (cmd === "dort" && SELBST) return selbsttestEnde(wacheBefehlSelbsttest(), "der Befehl am fremden Gerät trägt nie das Gerät des Rufers, nennt die Tür des Wächters, wenn keine genannt ist, und nimmt keinen Dienst, keinen Code, keine leere Zeile"); // prettier-ignore
    if (cmd === "dort") {
        // `dort --geraet <g> <befehl …>`: der Befehl läuft am Gerät <g> (sein Wächter, `wacheBefehl`), Ausgabe und Ausgang kommen zurück
        if (!hat("geraet")) throw new Absage("dort: `--geraet <omen|gtx|radeon>` nennt das Gerät, an dem der Befehl läuft", { hilfe: "" }); // prettier-ignore
        const b = await dortBefehl(argv.slice(1).filter((x, i, a) => x !== "--geraet" && a[i - 1] !== "--geraet"));
        if (b.aus) process.stdout.write(b.aus);
        if (b.err) process.stderr.write(b.err);
        console.error(`DORT · werkbank.cjs ${b.argv.join(" ")} · Ausgang ${b.code} · ${b.ms} ms`);
        return void (process.exitCode = b.code);
    }
    // DAS URTEIL DER WELT JE KOPF (`urteilBefehl`): was die Folge beim Tausch dieses Kopfs spürte, zurück an den Autor
    if (cmd === "urteil") return urteilBefehl(a[0]);
    // DER NERV: `nerv [a,b|lerne]` feuert die berührten Glieder der Statik und spricht ihr Rot in die offene Welt
    // `nerv --selbsttest` (fluss 24): bis hier überlas der Nerv den Schalter und feuerte echt — der Läufer aller Glieder und zwei fremde
    // ROT-Zeilen im Bruch-Buch der Meister-Welt. Jetzt: die reinen Glieder des Nervs ohne Port, und die Schranke jedes Selbsttests
    if (cmd === "nerv" && SELBST) return selbsttestEnde(await nervSelbsttest(), "der Nerv malt seinen Streifen nur an eigene Bücher, nennt Autor und Baum, und ein Selbsttest erreicht keine lebende Tür (die Schranke in werkbankRuf fällt vor dem ersten Byte, die eigene Attrappe antwortet)"); // prettier-ignore
    if (cmd === "nerv") return nervBefehl(a[0] && !String(a[0]).startsWith("--") ? a[0] : "");
    // DER REFLEX OHNE WELT (koordinator 4.12.: kein Macher fährt mehr `check:vorab` ganz — 1,8 GB Spitze, Minuten): dieselbe Wahl wie am
    // Tausch (`reflexPlan`: die Glieder der Vorab-Statik, deren Feld die Bücher berührt, ein Selbsttest nur an seinem Prüfer), binnen
    // REFLEX.fristMs; ohne Bücher die geänderten des Baums. Rot = Exit 1
    if (cmd === "reflex") {
        const dateien = a.length ? a : [...gitText("diff", "--name-only", "HEAD").split("\n"), ...gitText("ls-files", "-o", "--exclude-standard").split("\n")].filter(Boolean); // prettier-ignore
        if (!dateien.length) return console.log("REFLEX: kein Buch bewegt — nichts zu prüfen");
        const reflex = reflexStart(dateien, { fristMs: REFLEX.handMs });
        reflex.was = `ohne Welt (${dateien.length} Bücher)`;
        const r = await reflex.bericht;
        if (r.rot.length) process.exitCode = 1;
        return;
    }
    // DIE TAFEL DER SPROSSEN: nur, was die Gesetze selbst sagen — der Stand (`_sprossenStand`, stamm/dienst.js `_sprosse`) und ihre
    // Zeilen im Bruch-Buch; kein Mess-Code. Eine Sprosse, deren Gesetz noch nicht sprach (kein Fall, kein Takt), steht nicht da
    // DIE SPROSSEN AM BUCH (`karte --buch <datei>`, ohne Welt): je Sprosse, die das Buch trägt (Gesetz-Zeile `_sprosse`) oder deren Front
    // es nennt, die Maß-Namen, die ihr Gesetz tragen muss — gelesen aus der EINEN Wortliste der Punkte-Maschine (`plan/worte.json`, von
    // `punkte.cjs worte` aus dem Richter der Karte 2), nie eine zweite; je Wort, ob das Buch es schon schreibt. So weiß der Macher vor dem
    // ersten Tausch, welches Wort seiner Sprosse fehlt
    // DER BLICK DES SPIELERS (`blickBefehl`): der Frame der Welt mit bekannter Kamera, erst wenn sie steht. Der frühere Blick ohne Akt
    // (Bildschirm-Abzug über den DevTools-Port, ohne Pose und ohne `_weltOffen`) fiel als Befehl — er bleibt allein der Bild-Posten der
    // Folge (`blickNehmen`), dessen Bild ein Urteil ohne Namen sieht, nie ein Befund des Machers
    if (cmd === "schau" && SELBST) return selbsttestEnde([...schauSelbsttest(), ...WERKBANK_NAMEN.schauDingSelbsttest().map((x) => "Nerv des Dings: " + x)], "der Nerv des Dings feuert am Haus ohne Gestalt und am Auge über 58,6 m, schweigt am guten Haus und an der benannten Absage; die Schau wartet, bis jede Stufe leer ist oder ihre Ruhe (ein Viertel des Deckels, höchstens 8 s, an der Reise 2 s) ohne neues Minimum trug (nie bis zum Deckel an einer Welt, die nie ganz steht), eine wieder geöffnete Stufe beginnt ihre Ruhe neu; das Bild vom 6.12. 18:13 (der Wagen hinter dem Auge) ist ein Wurf, der Blick auf ihn nicht, ein Auge 181 m neben dem Ort fällt, am Ort nie; die Glieder lesen sich in einer Zeile; der EINE Finder findet jede Art in jedem Weg (Leib, Satz, Feld, Gespann, Instanz, Bestand) beim deutschen, Kern- und Seelen-Namen und den Bewohner ohne Leib an seinem Ort zur Stunde"); // prettier-ignore
    // DIE PACHT DER TÜR (A48, scripts/lib/tuer-wege.cjs `gliedWahl`): `paar auf` hält die Tür für das eigene Paar, bevor das Vorher fällt,
    // `paar zu` gibt sie frei (sonst schließen `tausch --zurueck` oder die Frist); `paar --selbsttest` spielt den 11.12. nach
    if (cmd === "paar" && SELBST) {
        const P = require("./lib/tuer-wege.cjs").paarSelbsttest();
        console.log(`PAAR 11.12. 17:10–17:40 nachgespielt: verlorene Nachher ohne Pacht ${P.ohne.verloren} → mit Pacht ${P.mit.verloren} · Wartezeit eines Paars im Mittel ${P.ohne.wartenMittelS.toFixed(1)} → ${P.mit.wartenMittelS.toFixed(1)} s (längster Akt ${P.ohne.wartenMaxS} → ${P.mit.wartenMaxS} s, längster Leser mit Pacht ${P.mit.lesenMaxS} s) · NERV gliedHaelt: Mutante ${P.mutante.nerv}, mit Pacht ${P.mit.nerv}`); // prettier-ignore
        return selbsttestEnde(P.fehler, "die Pacht der Tür (A48): ohne Pacht verliert die Reihe vom 11.12. ihr Nachher, mit Pacht nie; ein Paar wartet im Mittel ≤ 120 s; die Gnade lässt den Fremden nach 1 s ein (16.12.: das Paar lebt nur, solange ein Prozess seine Akte am Stück fährt; leere Tür je Paar 90 → 1 s), die Frist hält ≤ 240 s; tausch --zurueck schließt; die Folge öffnet nie; die MUTANTE (die Wahl übergeht die Pacht) weckt den Nerv gliedHaelt; (A60) der Leser (bild, schirm, Lese-eval und der Blick, wie er an der Tür ankommt: eval blick-spieler; ein schreibendes eval und ein Weg /blick, den es nicht gibt, warten) geht durch die fremde Pacht und vor den Tausch, Schreiber und Schau warten, die Tür selbst bleibt vorn; das Buch nennt „Reihe X s · Halter <Macher> <Akt>“, der Nerv reiheHaelt feuert am Leser hinter der Pacht; (A60) die Schussfrist des Bilds gilt an jeder Welt und endet vor der Frist des Halters (Rest − 12 s), der Nerv bildFristHaelt feuert am Bild über Frist + Reserve; (B3d) die Schau stellt nur (ihr Plateau ist die Ankunft), ihr getragener Schuss wartet keine zweite Ruhe, der Nerv schauHaelt feuert an der Schau über 10 s mit dem längsten Glied; (A127) die Schau des Auto-Ziels („schau auto-ziel“) liest und geht durch die fremde Pacht, jede andere Schau wartet, der Nerv leserSchauHaelt feuert am Heim, das fiel"); // prettier-ignore
    }
    if (cmd === "paar") {
        const o = await rufe("/paar", { zu: argv[1] === "zu" });
        console.log(o && o.fehler ? `paar: ${o.fehler}` : `paar ${o.paar} · ${o.autor || "?"} — die Pacht hält die Tür bis zur Gnade (90 s nach dem letzten eigenen Akt, höchstens 240 s)`); // prettier-ignore
        return;
    }
    if (cmd === "fahrt" && SELBST) return selbsttestEnde([...FAHRT_LIB().fahrtSelbsttest(), ...(await require("./lib/tuer-wege.cjs").wegeSelbsttest()).map((x) => "Wege der Tür: " + x), ...tuerWegeSelbsttest().map((x) => "Lader: " + x)], "die Wege der Tür (reise1): die Reise ist EINE Schau mit zwei Schirmen ohne HUD, die Fahrt am Ort je Schritt ein Bild im Akt, am fernen Ort EINE Schau, die Bahn folgt dem Ding mit seiner Kennung; der Lader lädt einen getauschten Text, hält die vorige Fassung bei einem Wurf und lässt den Stempel ohne die heißen Wege; die Achse liest abstand (log), takt, regler:<id> und jede andere mit --stelle, weist Unsinn ab; der Sprung steht nach Iglewicz-Hoaglin (M > 3,5) bei der Reihe, die einmal springt, nie bei der fließenden und nie unter dem Boden des Bilds; die MUTANTE Mittel+σ verpasst ihn; ΔBild, die Fahrt mit Sprung beim Namen und der Streifen mit rotem Rand lesen sich"); // prettier-ignore
    if (cmd === "fahrt") return fahrtBefehl(a);
    if (cmd === "reise") return reiseBefehl(a);
    if (cmd === "dsl") return WERKBANK_NAMEN.dslBefehl(a);
    if (cmd === "satz") return WERKBANK_NAMEN.satzBefehl(a);
    if (cmd === "blick" && SELBST) return selbsttestEnde(blickSelbsttest(),"der Blick gibt kein Bild, solange ein Feld von _weltOffen() offen ist (die Felder beim Namen), ein Bild nur aus der stehenden Welt, und sein Code liest sich"); // prettier-ignore
    if (cmd === "blick") {
        // (platz1 A45 Punkt 2) das Nachher eines Laufs erbt das Vorher seines E — dieselbe Funktion wie die Hand (scripts/lib/mappe.cjs `blickMitVorher`)
        const M = require("./lib/mappe.cjs");
        const au = autorName();
        const v = M.blickMitVorher(process.argv.slice(2), { autor: au, baum: root, seit: M.laufSeit(au, null) });
        if (v.argv !== process.argv.slice(2)) process.argv.splice(2, Infinity, ...v.argv);
        if (v.vorher) console.log(`BLICK wie das Vorher deines E: ${v.vorher} (Uhr, Pose, Welt-Ort; \`--frei\` blickt ohne)`);
        // (A87) die Zeile des Laufs trägt das Feld „ohne Welt“: die Antwort sagt es vorn
        const ohneW = require("./lib/schritt.cjs").ohneWeltHinweis(briefDesRufers(au));
        if (ohneW) console.log(ohneW);
        return blickBefehl();
    }
    if (cmd === "teilen" && SELBST) return selbsttestEnde(teilenSelbsttestGanz(), "das Urteil des Teilens nennt out of sync, ein Werk ohne Pixel, Teilen → Bild über 5 s und jede Spur beim Namen; der Empfang nimmt nur einen Werk-Code als JSON-Text, und beide Codes lesen sich"); // prettier-ignore
    if (cmd === "teilen") return teilenBefehl(a);
    if (cmd === "karte" && hat("buche")) throw new Absage("karte --buche fiel (buch8 8.12.): die Karte bucht bei `lande` aus der Mappe — für einen gelandeten Kopf `karte --mappe <macher> [--kopf <hash>]`"); // prettier-ignore
    if (cmd === "karte" && hat("mappe")) return karteMappeBefehl(String(opt("--mappe", "") || "").replace(/^--.*$/, "") || autorName());
    if (cmd === "karte" && hat("buch")) {
        const d = String(opt("--buch", "")).replace(/\\/g, "/");
        if (!d) throw new Absage("karte --buch <datei>: welches Buch?");
        const K = karteStand();
        const W = K.lies("plan/worte.json");
        if (!W) throw new Error(`karte --buch: ${K.ref} trägt plan/worte.json nicht — die Wortliste der Punkte-Maschine fehlt`);
        let text = "";
        try {
            text = fs.readFileSync(path.join(root, d), "utf8");
        } catch {
            throw new Absage(`karte --buch: das Buch ${d} liegt nicht im Baum`);
        }
        const { gesetz, front } = leiternAmBuch(d, K.fronten);
        const je = new Map(W.sprossen.map((s) => [`${s.leiter}#${s.n}`, s]));
        const ziele = [...gesetz.map((x) => ({ l: x.l, n: x.n, wo: `Gesetz-Zeile :${x.zeile}` })), ...front.map((f) => ({ l: f.l, n: f.front, wo: "Wort der Front" }))];
        console.log(`KARTE AM BUCH ${d} (Stand ${K.ref} vor ${K.alterMin ?? "?"} min, Wortliste ${W.sprossen.length} Sprossen): ${ziele.length} Sprossen`);
        for (const z of ziele.filter((z, i, a) => a.findIndex((y) => y.l === z.l && y.n === z.n) === i)) {
            const s = je.get(`${z.l}#${z.n}`);
            const worte = s ? s.woerter.map((w) => `${text.includes(w.wort) ? "trägt" : "FEHLT"} ${w.wort} (${w.richtung} ${w.soll}${w.einheit ? " " + w.einheit : ""})`) : [];
            console.log(`  ${z.l} S${z.n} (${z.wo}): ${!s ? "nicht in der Wortliste" : worte.length ? worte.join(" · ") : `kein eindeutiges Maß — ${s.grund || "der Richter nennt keins"}`}`);
        }
        return;
    }
    if (cmd === "karte") {
        const t = await nebenRuf(
            "const S = r._sprossenStand || new Map(); const jetzt = r.state.spielZeit; return { sprossen: [...S].map(([id, s]) => ({ id, ...s, seitS: Math.round(jetzt - s.seit) })), bruch: __bruchZeilen().filter((z) => z.startsWith('SPROSSE ') || z.startsWith('TÜR:') || z.includes('FOLGE HÄLT')), sprosse: typeof r._sprosse };"
        );
        const k = t && t.ergebnis;
        if (!k) throw new Error(`karte: die offene Welt an Port ${PORT} antwortet nicht — ${String((t && t.fehler) || "leer").slice(0, 200)}`);
        if (k.sprosse !== "function") throw new Error("karte: die Welt trägt `_sprosse` nicht (stamm/dienst.js) — kein Gesetz kann seine Sprosse nennen");
        console.log(`KARTE an Port ${PORT}: ${k.sprossen.length} Sprossen sprechen aus ihrem Gesetz`);
        // DER KOPF DER WELT gegen die Linie (`/akt` welt): wie weit die Welt hinter origin/welt steht, in Köpfen
        const weltKopf = (await rufe("/akt").catch(() => ({}))).welt;
        gitRuf("fetch", "-q", "origin", "welt");
        const linie = gitKennung("origin/welt");
        const hinter = weltKopf && linie ? gitDa("rev-list", "--count", `${weltKopf}..${linie}`).stdout.trim() : "";
        console.log(`  WELT an ${weltKopf ? weltKopf.slice(0, 8) : "? (die Werkbank führt ihren Kopf erst nach dem Neustart)"}, Linie an ${linie.slice(0, 8)}${hinter !== "" ? `, ${hinter} Köpfe hinter` : ""}`);
        for (const s of k.sprossen) {
            const m = s.masse.map((x) => `${x.wort} ${x.wert === null ? "ohne Zahl" : x.wert} (${x.richtung} ${x.soll})`).join(" · ");
            const akt = s.akt ? ` · Akt ${s.akt.nr} ${s.akt.autor} ${String(s.akt.was).slice(0, 40)}` : "";
            console.log(`  ${s.schweigt ? "STILL" : s.rot.length ? "ROT " : "GRÜN"} ${s.id}: ${m}${s.wo ? " · am Ort " + s.wo : ""}${s.schweigt ? " · " + s.schweigt : s.orte > 1 ? " · schlechtester von " + s.orte + " Orten" : s.raum === "ort" && s.orte === 1 ? " · 1 Ort (die Mindestzahl hält das Buch)" : ""} · so seit ${s.seitS} s${akt}`);
        }
        for (const z of k.bruch) console.log("  BRUCH-BUCH: " + z.slice(0, 300));
        return endeMit("", !k.sprossen.some((s) => s.rot.length));
    }
    // WER: die verbundenen Macher, erkannt aus der Linie (`macherDerLinie`) und der Tür der offenen Welt (`/akt`: frei, kein Akt) —
    // Name · Gerät · Bereich · letzter Schub · letzter Akt · Ziel · still seit; die Gäste der Sitzung, wenn die Tür binnen 1,5 s frei ist
    if (cmd === "wer") {
        if (!process.env.WERKBANK_AUTOR) process.env.WERKBANK_AUTOR = "wer"; // der Blick auf die Gäste ist ein Akt beim Namen
        const L = MACHER_LINIE;
        const macher = macherDerLinie();
        const tuer = await rufe("/akt").catch((e) => ({ fehler: e.message }));
        const je = tuer.je || null;
        const gast = await werkbankRuf(PORT, "/lesen", { code: "const P = r.state.p2p && r.state.p2p.peers; return P ? [...P].map(([id, e]) => ({ id: String(id).slice(0, 10), name: e.soulName || e.avatarName || null, rolle: e.worldRole, regtS: e.lastMovedAt ? Math.round((performance.now() - e.lastMovedAt) / 1000) : null })) : [];" }, AbortSignal.timeout(1500)).catch(() => null); // prettier-ignore
        const min = (ms) => Math.round((Date.now() - ms) / 60000);
        console.log(`WER an der Linie ${L.von} (Schub binnen ${L.aktivH} h) und an der Tür :${PORT}: ${macher.length} Macher beim Namen`);
        for (const k of macher.sort((a, b) => a.vorMin - b.vorMin)) {
            const akt = je && je[k.name];
            const imGang = [tuer.halter, ...(tuer.reihe || [])].find((x) => x && x.autor === k.name);
            const geraet = akt || imGang ? `Tür :${PORT}` : `fern (kein Akt an der Tür :${PORT}${je ? "" : " seit ihrem Start lesbar"})`;
            const bereich = [...k.buecher].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([d, n]) => `${d} ${n}`).join(", ");
            const aktText = akt ? `Akt ${akt.nr} ${akt.was} vor ${min(akt.seit)} min` : imGang ? `Akt ${imGang.nr} ${imGang.was} jetzt` : "—";
            const still = Math.min(k.vorMin, akt ? min(akt.seit) : Infinity, imGang ? 0 : Infinity);
            console.log(`  ${k.name} · ${geraet} · Bereich ${bereich} · Schub vor ${k.vorMin} min „${k.betreff.slice(k.name.length + 2, k.name.length + 92)}“ · ${aktText} · Ziel ${k.ziel ? k.ziel.l + (k.ziel.n ? " S" + k.ziel.n : "") : "—"}${still > L.stillMin ? ` · STILL seit ${still} min` : ""}`); // prettier-ignore
        }
        const ohne = Object.keys(je || {}).filter((n) => !macher.some((k) => k.name === n));
        if (ohne.length) console.log(`  an der Tür ohne Schub auf der Linie: ${ohne.map((n) => `${n} (Akt ${je[n].nr}, vor ${min(je[n].seit)} min)`).join(" · ")}`); // prettier-ignore
        if (!je) console.log(`  die Tür :${PORT} führt ihr Gedächtnis je Autor erst nach dem Neustart ihrer Werkbank — jetzt: ${tuer.halter ? `Akt ${tuer.halter.nr} ${tuer.halter.autor} · ${tuer.halter.was}` : "frei"}, Reihe ${(tuer.reihe || []).length}`); // prettier-ignore
        const g = gast && gast.ergebnis;
        console.log(g ? `  Gäste der Sitzung: ${g.length ? g.map((x) => `${x.id} ${x.name || "ohne Namen"} (${x.rolle || "?"}, regte sich vor ${x.regtS ?? "?"} s)`).join(" · ") : "keine"}` : `  Gäste der Sitzung: nicht gelesen — die Tür hält einen Akt (${tuer.halter ? tuer.halter.autor + " · " + tuer.halter.was : "?"})`); // prettier-ignore
        return;
    }
    // ZIEL: die nächste offene Front im Bereich des Machers (`frontBereich`), mit ihrem Wort; die Front im letzten Betreff eines
    // ANDEREN Machers ist vergeben, die im eigenen läuft und kommt zuerst
    if (cmd === "ziel") {
        const wer = autorName();
        if (!wer) throw new Absage("ziel: `--autor <name>` (dein Präfix auf der Linie)");
        const macher = macherDerLinie();
        if (!macher.some((k) => k.name === wer)) throw new Absage(`ziel: „${wer}“ schob binnen ${MACHER_LINIE.aktivH} h nicht auf ${MACHER_LINIE.von} — kein Bereich erkannt (Macher: ${macher.map((k) => k.name).join(", ")})`); // prettier-ignore
        const fronten = frontenLesen();
        const je = fronten.map((f) => ({ f, b: frontBereich(f, macher) }));
        const vergeben = new Map(macher.filter((k) => k.ziel && k.name !== wer).map((k) => [k.ziel.l, k.name]));
        const eigen = macher.find((k) => k.name === wer);
        const meine = je.filter((x) => x.b.macher === wer && !vergeben.has(x.f.l));
        const z = meine.find((x) => eigen.ziel && x.f.l === eigen.ziel.l) || meine[0];
        const zahl = (m) => je.filter((x) => x.b.macher === m).length;
        console.log(`FRONTEN mit Bereich ${je.filter((x) => x.b.macher).length} von ${fronten.length} (${macher.map((k) => `${k.name} ${zahl(k.name)}`).join(", ")}) · ohne Buch im Wort ${je.filter((x) => !x.b.macher && !x.b.buecher.length).length} · Buch ohne Macher ${je.filter((x) => !x.b.macher && x.b.buecher.length).length}`); // prettier-ignore
        if (!z) return endeMit(`ZIEL für ${wer}: keine offene Front in deinem Bereich (${zahl(wer)} erkannt, vergeben an andere: ${[...vergeben].map(([l, m]) => l + " → " + m).join(", ") || "keine"})`, false); // prettier-ignore
        const f = z.f;
        // das Wort der Front trägt ihr Urteil (ROT/GRÜN): hier ist es ein Auftrag, kein Urteil dieses Befehls — klein geschrieben
        const klein = (s) => String(s || "").replace(/(ROT|GRÜN)(?![a-zäöü])/g, (w) => w.toLowerCase());
        console.log(`ZIEL für ${wer}${eigen.ziel && f.l === eigen.ziel.l ? " (läuft, dein letzter Schub)" : ""}: ${f.l} S${f.front} · gebucht ${f.heute} von ${f.n} · Ursache ${klein(f.ursache)}`); // prettier-ignore
        console.log(`  Wort: ${klein(f.wert) || "—"}`);
        console.log(`  Bereich: ${z.b.warum}${z.b.buecher.length ? " · Bücher " + z.b.buecher.join(", ") : ""} · weitere offen in deinem Bereich: ${meine.length - 1}`); // prettier-ignore
        return;
    }
    if (cmd === "status") o = await rufe("/status");
    // `akt [--geraet <name>]` (netz1): wer die Tür jetzt hält, wer wartet, welchen Kopf die Welt trägt, ob sie lebt und die letzten Tausche
    else if (cmd === "akt") {
        const t = await rufe("/akt");
        // `tuer` (tuer10): der Prozess der Tür, der Kopf und Stempel des Codes, den er trägt, und seine letzte Übernahme — ob eine Übergabe den
        // neuen Code brachte, steht hier, nicht nur im Log des fremden Geräts (eine Tür vor tuer10 nennt nur die Übernahme)
        // `glied` (A48b): das offene Paar der Tür (`gliedBild`: Halter, Akte, Rest in s) — zwischen zwei Akten ist `halter` leer und die Tür doch nicht frei
        o = { halter: t.halter || null, glied: t.glied || null, reihe: t.reihe || [], welt: t.welt || null, tuer: { ...(t.tuer || {}), uebernahme: t.uebernahme || null }, lebt: !!t.lebt, bild: t.bild || null, tausch: (t.tausch || []).slice(-5), ...(t.fern ? { fern: t.fern } : {}) }; // prettier-ignore
        // DIE HEILUNG DER TÜR (platz2, A5): Treppe, stehender Ladeschirm, die hängende Ankunft und das Gedächtnis des Falls — wer die Welt
        // jetzt heilt oder warum keiner, in derselben Antwort
        o.heilung = { treppe: t.treppe || null, ladeschirm: (t.ladeschirm && t.ladeschirm.jetzt) || null, heilt: t.heilt || null, tot: t.tot || null, ankunftHaengt: t.ankunftHaengt || null, fall: t.schwarzHeil || null }; // prettier-ignore
        // (platz8, A159) DER NERV DER SEITEN: jede Entwurf-Seite im Gedächtnis der Welt an einem anderen sha als die Linie, an der sie steht —
        // Seite, Soll, Ist; leer = jede Seite trägt die Linie
        o.entwurfLinie = t.entwurfLinie || [];
        // (platz54, A250) DER HEAP DER WELT: der Käfig aus Seite und Fäden gegen seine Grenze, die Seite allein, die Spur je Tausch seit dem
        // Laden (nach dem Collector desselben Tauschs) — die Wache liest ihn in jedem Takt, auch während ein Akt die Tür hält
        o.heap = (t.speicher && t.speicher.heap) || null;
        if (o.heap && o.heap.mb > 0) console.error(`HEAP :${PORT} ${o.heap.mb} von ${o.heap.limitMb} MB (${o.heap.prozent} %${o.heap.seiteMb != null ? `, Seite ${o.heap.seiteMb}` : ""}) vor ${o.heap.vorS} s${o.heap.faeden && o.heap.faeden.length ? ` · Fäden ${WERKBANK_NAMEN.heapFaedenZeile(o.heap.faeden)}` : ""} · Spur je Tausch: ${(o.heap.spur || []).map((s) => `${s.was} (${s.autor}) ${s.mb}`).join(" → ") || "keine"}`); // prettier-ignore
        const el = WERKBANK_NAMEN.entwurfLinieZeile(o.entwurfLinie, t.welt);
        if (el) console.error(el);
        // (platz5, A207) DIE ZEIT-TAFEL der Welt als Text (stamm/dirigent-regler.js `zeitTafel`): wohin ein Bild seine Zeit gibt, je Spalte
        const zt = await werkbankRuf(PORT, "/lesen", { code: "return typeof r._zeitTafel === 'function' ? r._zeitTafel() : null", name: "akt-zeit" }, AbortSignal.timeout(3000)).catch((e) => ({ fehler: e.message })); // prettier-ignore
        const T = zt && zt.ergebnis;
        if (!T) console.error(`ZEIT-TAFEL fehlt an :${PORT}: ${(zt && zt.fehler) || "die Welt trägt kein _zeitTafel"}`);
        if (T && T.text) [console.log(T.text.join("\n")), (o.zeitTafel = { n: T.n, grafik: T.grafik.benannt, prozessor: T.prozessor.benannt })]; // prettier-ignore
    } else if (cmd === "umstellen") {
        // die Stelle fällt schon am Rufer (wie `bild`): ohne `--ort` sind x und z Zahlen. „umstellen stadt-voll“ (das `--ort` vergessen)
        // setzte den Spieler an NaN NaN — die Seite hing 600 s („Messort NaN NaN: der Ring 4“) und stand danach nie (Meister 4.12., dreimal)
        if (opt("--ort") == null && !([0, 1].every((i) => a[i] != null && Number.isFinite(Number(a[i])))))
            throw new Absage("umstellen: der Ort fehlt oder ist keine Zahl (" + a.slice(0, 2).join(" ") + ") — `umstellen <x> <z>` oder `umstellen --ort <id>`; die Welt bleibt unberührt");
        o = await umstellen({ x: a[0], z: a[1], ort: opt("--ort"), pose: opt("--pose"), sicht: opt("--sicht"), datei: opt("--datei") });
        if (o && o.schauS != null) process.exit(schauDruck(o, "schirm") ? 1 : 0); // ein Macher an der geteilten Welt: die Tür fuhr es als Schau
    }
    else if (cmd === "schau") {
        // DIE SCHAU (takt 8, `/schau`): `schau --ort <id> [--pose p] [--sicht s] | <x> <z> [--warte s] [--stufen boden,bauten,leute,wagen]
        // [-- eval "<code>" | bild px py pz lx ly lz … | schirm]` — hin, warten, bis die Stufen der Ankunft stehen, der innere Akt, zurück
        const k = argv.indexOf("--");
        const vorn = a.indexOf("--") < 0 ? a : a.slice(0, a.indexOf("--"));
        // jedes Ding-Ziel (`--ziel "werk <wort>"` A76a, `lava` · `bau 1` · `wagen 3` A59) findet seinen Ort in der Seite, die Tür fragt sie nach seiner Lage
        if (opt("--ort") == null && opt("--ziel") == null && !([0, 1].every((i) => vorn[i] != null && Number.isFinite(Number(vorn[i])))))
            throw new Absage("schau: der Ort fehlt oder ist keine Zahl — `schau <x> <z>` oder `schau --ort <id>`; die Welt bleibt unberührt");
        const hinten = k < 0 ? [] : argv.slice(k + 1);
        const pos = hinten.slice(1).filter((x, i, arr) => !x.startsWith("--") && !(i > 0 && arr[i - 1].startsWith("--")));
        const innen = { eval: () => ({ weg: "/eval", last: { code: pos[0] } }), bild: () => ({ weg: "/bild", last: bildLast(pos) }), schirm: () => ({ weg: "/schirm", last: { regler: opt("--regler"), datei: opt("--datei") } }), dsl: () => ({ weg: "/dsl", last: { worte: pos } }) }; // prettier-ignore
        if (hinten[0] && !innen[hinten[0]]) throw new Absage(`schau: der innere Akt „${hinten[0]}“ ist keiner von eval · bild · schirm · dsl`);
        // A92: `--ziel <gegenstand>` (artifacts/entwurf) nimmt die EINE Antwort der Tafel GEGENSTAND (werkbank-ort.cjs): der Ort aus der
        // Saat → die Tür reist in seine Welt, schaut dort und macht das Bild an seiner Pose · die Tat → ihr Griff, mit Ding-Art die
        // Schau auf das Ding · kein Gesetz → der Kern und die fehlende Funktion beim Namen
        let zielS = opt("--ziel"), sx = vorn[0], sz = vorn[1], innenS = hinten[0] ? innen[hinten[0]]() : null; // prettier-ignore
        let zielOrt = null, ortZeile = null; // prettier-ignore
        const ga = zielS != null ? require("./lib/werkbank-ort.cjs").gegenstandAntwort(zielS) : null;
        if (ga && ga.art === "gesetz") throw new Absage(`schau --ziel ${zielS}: ${ga.text}`);
        if (ga && ga.art === "tat") {
            console.log(`TAT ${zielS}: ${ga.text}`);
            if (!ga.ding) process.exit(0);
            zielS = ga.ding;
            // A152: trägt der Gegenstand einen Welt-Ort (der Vulkan als Form des Geländes), reist der EINE Griff selbst dorthin
            if (ga.welt) await WERKBANK_NAMEN.weltReisen(ga.welt, "schau");
        }
        if (ga && ga.art === "ort") {
            const r = require("./lib/werkbank-ort.cjs").ortFinde(zielS);
            [zielOrt, ortZeile] = [zielS, r.mass];
            console.log(`ORT ${zielS}: Welt ${r.welt} · Pose ${r.pose} · ${r.mass} · ${r.ms} ms`);
            await WERKBANK_NAMEN.weltReisen(r.welt, "schau");
            const p = r.pose.split(/[,>]/);
            [sx, sz, zielS] = [p[0], p[2], null];
            // A96: der Gegenstand ist Gelände — ohne Gestalt, die die Seite sammeln könnte; benannt stand er „fehlt“ in jeder der 42 Posen
            // der Blick-Wahl. Unbenannt ist der Beweis die Tiefe am Punkt; den Wald vor dem Auge misst der Griff selbst (waldOberflaeche)
            if (!innenS) innenS = { weg: "/bild", last: Object.assign(bildLast(p), { ziel: undefined }) };
        }
        // A96: das Meereis ist eine Funktion aus Ort UND Jahreszeit — der Griff nennt das Eis seines Winters, die Bühne stellt ihn, das
        // Bild trägt denselben Winter (bis hier stellte /schau den Winter und das Bild stand wieder im Sommer)
        const saison = saisonWort() || (zielOrt && /^eis/.test(zielOrt) ? "winter" : null);
        if (zielOrt && innenS && innenS.last && saison) innenS.last.saison = saison;
        // (platz6 A134) `--planet` gilt auf jedem Weg zum Bild: der Seed der Tür vor dem Zug, Absage statt Bild am falschen Ort
        if (innenS && innenS.weg === "/bild") await WERKBANK_NAMEN.planetStellen("schau");
        o = await rufe("/schau", { ort: opt("--ort"), pose: opt("--pose"), sicht: opt("--sicht"), x: sx, z: sz, warteS: opt("--warte"), stufen: opt("--stufen") ? opt("--stufen").split(",") : null, ziel: zielS, innen: innenS, stunde: stundeWort(), saison, ...WERKBANK_NAMEN.sprungWort() }); // prettier-ignore
        stundeZeile(o);
        const schauRot = schauDruck(o, hinten[0]);
        if (ortZeile) {
            const w = require("./lib/werkbank-ort.cjs").sichtWiderspruch(ortZeile, JSON.stringify((o && o.innen) || {}));
            console.log(`WIDERSPRUCH Griff ↔ Welt: ${w} (Griff und Blick-Wahl der Welt messen beide Gelände und Wald)`);
            if (w) console.log(`NERV sichtWiderspruch: ${zielOrt}: der Griff sagt frei, die Abnahme nennt Gelände als Täter — 0 → ${w}, Schwelle 5 %, Täter scripts/lib/werkbank-ort.cjs`); // prettier-ignore
        }
        if (hinten[0] === "bild" && (!schauRot || WERKBANK_NAMEN.rotBildAus(o && o.innen && o.innen.fehler))) await bildBeleg(o && o.innen); // ein rotes Bild bucht seinen Grund (A134), nie einen Beleg
        process.exit(schauRot ? 1 : 0);
    }
    else if (cmd === "erdbau" && a[0] === "speicher") {
        // DIE HERKUNFT ÜBERLEBT DAS LADEN (platz4, FUND 132f6b5557): `erdbau speicher [--faden <datei>]` — ohne Welt, in Millisekunden nach
        // dem Laden der Klasse: der Stamm des Baums im vm (`stammLib.ladeKlasse`), die Gesetze des Speicher-Fadens aus seinem Text (die
        // Seite trägt kein `new Function`, ihre CSP verbietet es), dann `_editSpeicherSelbsttest` (Pack → Faden → Leser → Heil: Autor,
        // Akt, Kennung gleich; ein alter Stand beim Namen; der Nerv) und seine Mutanten. `--faden` nimmt einen anderen Text (das Vorher).
        const vm = require("vm");
        const K = stammLib.ladeKlasse(root);
        Object.assign(K.ctx, { atob, btoa });
        const datei = opt("--faden") || path.join(root, "speicher-faden.js");
        const G = new (vm.runInContext("Function", K.ctx))("self", "indexedDB", `${fs.readFileSync(datei, "utf8")}\nreturn { editsNeu, editsAnhaengen, editsJson };`)({}, undefined); // prettier-ignore
        const [f, m] = [K.AnazhRealm._editSpeicherSelbsttest(G), K.AnazhRealm._editSpeicherMutanten(G)];
        console.log(`ERDBAU SPEICHER ${path.relative(root, datei)}: ${f.length ? `ROT ${f.length} — ${f.join(" · ")}` : "5 Edits mit Autor, Akt und Kennung gleich nach dem Laden, der alte Stand beim Namen, der Nerv feuert"} · Mutanten ${m.length ? `ROT — ${m.join(" · ")}` : "2 von 2 rot"}`); // prettier-ignore
        process.exit(f.length || m.length ? 1 : 0);
    }
    else if (cmd === "erdbau" && a[0] === "probe") {
        // DIE PROBEGRUBE (relief6): `erdbau probe <x> <z> [--r 3.5] [--datei <pfad ohne .png>] [--bleibt]` — der Spaten gräbt (der EINE
        // Weg des Spielers, `_erdbauAkt`), zwei FESTE Blicke in 1920×1080 (`-rand`: der Rand von oben, 11 m über dem Gesetz;
        // `-wand`: die Wand aus der Grube, das Auge 1,6 m über der Sohle), dazu die Zahlen des gezeichneten Netzes (`erdbauProbe`:
        // Rand und Ring der Decke je Richtung gegen das Gesetz, die Horizonte an der Wand), danach ebnet er zurück auf das Gesetz.
        // So steht jedes Boden-Bild unter gleichem Blick, vorher wie nachher.
        const [x, z, rr] = [Number(a[1]), Number(a[2]), Number(opt("--r", 3.5))];
        if (!Number.isFinite(x) || !Number.isFinite(z) || !(rr > 0))
            throw new Absage("erdbau probe <x> <z> [--r 3.5] [--datei pfad] [--bleibt] — die Welt bleibt unberührt");
        // DAS MASS DER WAND (relief7): je Pixel des Bilds „Wand aus 2 m“ der Strahl des Auges auf den Zylinder der Grube (r um die
        // Mitte) → die Tiefe unter dem Gesetz; je Horizont (Kerne wie `erdbauProbe`) aus der Luma: SÄULEN (das Profil der Spalten-
        // Mittel ohne Licht-Gang, quadratisch, über 15 px geglättet — Läufe über +2 % des Mittels, je ≥ 10 px), STRECKUNG (die
        // Gradienten-Energie waagrecht ↔ senkrecht im 3×3-Mittel, Abstand 2 px: ein senkrecht gestrecktes Muster trägt nur waagrechte
        // Gradienten), KORN (das Band 3 px … 49 px ≈ 1 … 14 cm aus 2 m, Steine 2–20 cm nach FAO 2006 Tab. 27) gegen das RAUSCHEN
        // (Pixel − 3×3-Mittel), beide in % des Mittels.
        const erdbauWandMass = (pfad, K) => {
            const b = AU.pngLesen(require("fs").readFileSync(pfad));
            const [W, H, B8] = [b.W, b.H, b.u8];
            const L = new Float64Array(W * H);
            for (let i = 0; i < W * H; i++) L[i] = 0.2126 * B8[4 * i] + 0.7152 * B8[4 * i + 1] + 0.0722 * B8[4 * i + 2]; // prettier-ignore
            const box = (Q, rad) => {
                const S = new Float64Array((W + 1) * (H + 1));
                for (let y = 0; y < H; y++)
                    for (let x0 = 0, zs = 0; x0 < W; x0++) (zs += Q[y * W + x0]), (S[(y + 1) * (W + 1) + x0 + 1] = S[y * (W + 1) + x0 + 1] + zs); // prettier-ignore
                const O = new Float64Array(W * H);
                for (let y = 0; y < H; y++)
                    for (let x0 = 0; x0 < W; x0++) {
                        const [a0, a1, b0, b1] = [Math.max(0, x0 - rad), Math.min(W, x0 + rad + 1), Math.max(0, y - rad), Math.min(H, y + rad + 1)]; // prettier-ignore
                        O[y * W + x0] = (S[b1 * (W + 1) + a1] - S[b0 * (W + 1) + a1] - S[b1 * (W + 1) + a0] + S[b0 * (W + 1) + a0]) / ((a1 - a0) * (b1 - b0)); // prettier-ignore
                    }
                return O;
            };
            const [L1, L24] = [box(L, 1), box(L, 24)];
            const th = Math.tan(((K.fov || 75) * Math.PI) / 360);
            const [fx, fz] = K.dir;
            const tiefe = new Float64Array(W * H).fill(NaN);
            for (let py = 0; py < H; py++)
                for (let px = 0; px < W; px++) {
                    const nx = ((px + 0.5) / W) * 2 - 1;
                    if (Math.abs(nx) > 0.8) continue;
                    const ny = 1 - ((py + 0.5) / H) * 2;
                    const [dx, dy, dz] = [fx - fz * nx * th * (W / H), ny * th, fz + fx * nx * th * (W / H)];
                    const [ox, oz] = [K.auge[0] - K.mitte[0], K.auge[2] - K.mitte[1]];
                    const qa = dx * dx + dz * dz, qb = 2 * (ox * dx + oz * dz), qc = ox * ox + oz * oz - K.r * K.r; // prettier-ignore
                    const t = (-qb + Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa);
                    if (t > 0) tiefe[py * W + px] = K.gy - (K.auge[1] + t * dy);
                }
            const kern = { Ah: [0.07, 0.15], Bv: [0.25, 0.42], Cv: [0.6, 1.3], R: [1.65, 2.3] };
            const aus = {};
            for (const [hz, [t0h, t1h]] of Object.entries(kern)) {
                const imBand = (i) => tiefe[i] >= t0h && tiefe[i] <= t1h;
                let [n, s, ex, ey, sk, sk2, sr, sr2] = [0, 0, 0, 0, 0, 0, 0, 0];
                const spalte = new Float64Array(W), zahl = new Float64Array(W); // prettier-ignore
                for (let py = 2; py < H - 2; py++)
                    for (let px = 2; px < W - 2; px++) {
                        const i = py * W + px;
                        if (!imBand(i)) continue;
                        n++;
                        s += L[i];
                        spalte[px] += L[i];
                        zahl[px]++;
                        const [k1, k2] = [L1[i] - L24[i], L[i] - L1[i]];
                        [sk, sk2, sr, sr2] = [sk + k1, sk2 + k1 * k1, sr + k2, sr2 + k2 * k2];
                        if (imBand(i - 2) && imBand(i + 2) && imBand(i - 2 * W) && imBand(i + 2 * W)) {
                            ex += (L1[i + 2] - L1[i - 2]) ** 2;
                            ey += (L1[i + 2 * W] - L1[i - 2 * W]) ** 2;
                        }
                    }
                if (n < 500) {
                    aus[hz] = { n, fehlt: "das Band liegt nicht im Bild" };
                    continue;
                }
                const mittel = s / n;
                const xs = [], ys = []; // prettier-ignore
                for (let px = 0; px < W; px++) if (zahl[px] >= 10) xs.push(px), ys.push(spalte[px] / zahl[px]);
                // quadratischer Licht-Gang (Normalgleichungen 3×3)
                const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], v = [0, 0, 0]; // prettier-ignore
                for (let k = 0; k < xs.length; k++) {
                    const u = (xs[k] - W / 2) / W, f = [1, u, u * u]; // prettier-ignore
                    for (let i = 0; i < 3; i++) {
                        v[i] += f[i] * ys[k];
                        for (let j = 0; j < 3; j++) M[i][j] += f[i] * f[j];
                    }
                }
                const det = (A) => A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]); // prettier-ignore
                const D0 = det(M) || 1;
                const c = [0, 1, 2].map((j) => det(M.map((row, i) => row.map((e, k) => (k === j ? v[i] : e)))) / D0);
                const rest = ys.map((y0, k) => { const u = (xs[k] - W / 2) / W; return y0 - (c[0] + c[1] * u + c[2] * u * u); }); // prettier-ignore
                const glatt = rest.map((_, k) => { let [q, m2] = [0, 0]; for (let j = Math.max(0, k - 7); j <= Math.min(rest.length - 1, k + 7); j++) (q += rest[j]), m2++; return q / m2; }); // prettier-ignore
                const a2 = 0.02 * mittel;
                let [saeulen, lauf, zeichen] = [0, 0, 0];
                for (const e of glatt) {
                    const zz = e > a2 ? 1 : e < -a2 ? -1 : 0;
                    if (zz === 1) lauf++;
                    else {
                        if (lauf >= 10 && zeichen !== 1) saeulen++;
                        if (lauf >= 10) zeichen = 1;
                        if (zz === -1) zeichen = -1;
                        lauf = 0;
                    }
                }
                if (lauf >= 10 && zeichen !== 1) saeulen++;
                const sdR = Math.sqrt(glatt.reduce((q, e) => q + e * e, 0) / Math.max(1, glatt.length));
                const sd = (s1, s2) => Math.sqrt(Math.max(0, s2 / n - (s1 / n) ** 2));
                const korn = (100 * sd(sk, sk2)) / mittel, rauschen = (100 * sd(sr, sr2)) / mittel; // prettier-ignore
                aus[hz] = {
                    n,
                    luma: +mittel.toFixed(1),
                    saeulen,
                    saeulenSdPct: +((100 * sdR) / mittel).toFixed(2),
                    streckung: +(ex > ey ? Math.sqrt(ex / Math.max(ey, 1e-9)) : -Math.sqrt(ey / Math.max(ex, 1e-9))).toFixed(2), // prettier-ignore
                    kornPct: +korn.toFixed(2),
                    rauschenPct: +rauschen.toFixed(2),
                    kornZuRauschen: +(korn / Math.max(rauschen, 1e-6)).toFixed(2),
                };
            }
            return aus;
        };
        const t0 = Date.now();
        const g = await evalRuf(`const t = performance.now(); const akt = r._erdbauAkt("carve", ${x}, r.hoeheMitHerkunft(${x}, ${z}).y, ${z}, ${rr});
            return { getan: akt ? akt.getan : null, ms: +(performance.now() - t).toFixed(1), gesetz: r.bodenProfilAn(${x}, ${z}, 0).gesetz };`); // prettier-ignore
        const G0 = g && g.ergebnis;
        if (!G0 || !G0.getan) throw new Error("erdbau probe: der Spaten grub nicht (" + JSON.stringify(g).slice(0, 200) + ")");
        const gy = G0.gesetz;
        // das Netz trägt die Grube erst nach dem Bau des Chunks: warten, bis die gezeichnete Mitte unter dem halben Maß liegt (≤ 60 s)
        // (relief7: der Leser gibt 1e9 statt Infinity — JSON trug Infinity als null, `null < y` war wahr, und die Bilder fielen,
        // bevor der Chunk die Grube trug: Probe −139,5/−204, 6.12., Netz der Nähe 0 Dreiecke)
        const tief = `let y = 1e9; const s = r._voxelChunkConfig(0).span;
            for (const e of r.state.voxelChunks.values()) { const m = e && e.mesh; if (!m || !m.geometry || e.lod !== 0) continue;
              if (m.userData.voxelChunkX !== Math.floor(${x} / s) || m.userData.voxelChunkZ !== Math.floor(${z} / s)) continue;
              const P = m.geometry.attributes.position.array;
              for (let i = 0; i < P.length; i += 3) if ((P[i] - ${x}) ** 2 + (P[i + 2] - ${z}) ** 2 < 1.5 && P[i + 1] < y && P[i + 1] > ${gy - rr - 1}) y = P[i + 1]; }
            return y;`;
        let ty = 1e9;
        for (let k = 0; k < 60 && !(ty < gy - rr / 2); k++) {
            ty = Number((await evalRuf(tief)).ergebnis);
            if (!(ty < gy - rr / 2)) await new Promise((res) => setTimeout(res, 1000));
        }
        if (!(ty < gy - rr / 2)) {
            await evalRuf(`r._erdbauAkt("ebne", ${x}, ${gy}, ${z}, ${rr}); return 1;`);
            throw new Error(`erdbau probe: der Chunk der Stufe 0 trug die Grube nach 60 s nicht (Sohle im Netz ${ty}) — steht (${x}, ${z}) im Ring der Stufe 0 um den Spieler? Die Grube ist geebnet`); // prettier-ignore
        }
        G0.sohleNetz = +ty.toFixed(3);
        G0.bauS = +((Date.now() - t0) / 1000).toFixed(1);
        const datei = opt("--datei");
        const bilder = {};
        // DIE WAND AUS 2 M (relief7): das Auge 0,9 m unter dem Gesetz, 2 m vor der Wand, waagrecht — der Blick eines Spielers, der in
        // der Grube steht und die Wand ansieht; das Bild deckt Decke, Ah, Bv, Cv und den R bis 2,4 m. Die Wand ist die, die der Sonne
        // zugewandt ist (die Sonne im Rücken des Auges: kein Schlagschatten des Rands schneidet die Horizonte, die Säulen des Netzes
        // stehen nicht hinter einer Schatten-Kante), `--blick <grad>` setzt die Richtung fest (0 = +x, 90 = +z)
        const sonne = (await evalRuf(`let s = null; r.state.scene.traverse((o) => { if (!s && o.isDirectionalLight) { const p = o.position.clone().sub(o.target.position); s = [p.x, p.z]; } }); return s;`)).ergebnis; // prettier-ignore
        const blick = opt("--blick") != null ? (Number(opt("--blick")) * Math.PI) / 180 : sonne ? Math.atan2(-sonne[1], -sonne[0]) : 0; // prettier-ignore
        const dir = [Math.cos(blick), Math.sin(blick)];
        G0.blickGrad = +((blick * 180) / Math.PI).toFixed(1);
        const auge2 = [x + dir[0] * (rr - 2), gy - 0.9, z + dir[1] * (rr - 2)];
        if (datei) {
            const schuss = (p, n) => rufe("/bild", Object.assign(bildLast(p), { datei: `${datei}-${n}.png`, w: 1920, h: 1080, wahl: 0 })); // prettier-ignore
            bilder.rand = await schuss([x + 1.5, gy + 11, z + 7.5, x, gy - 1, z], "rand");
            bilder.wand = await schuss([x - rr * 0.35, gy - rr + 1.6, z - rr * 0.2, x + rr, gy - 1.6, z + rr * 0.25], "wand");
            bilder.wand2 = await schuss([...auge2, x + dir[0] * rr, gy - 0.9, z + dir[1] * rr], "wand2m");
            const fov = (await evalRuf(`return r.state.camera.fov;`)).ergebnis;
            try {
                bilder.wand2.mass = erdbauWandMass(`${datei}-wand2m.png`, { auge: auge2, dir, fov, mitte: [x, z], r: rr, gy });
            } catch (e) {
                bilder.wand2.mass = { fehler: String((e && e.message) || e) };
            }
        }
        const m = await evalRuf(`return typeof r.erdbauProbe === "function" ? r.erdbauProbe(${x}, ${z}, ${rr}) : "erdbauProbe fehlt am Kopf der Welt";`); // prettier-ignore
        o = { graben: G0, bilder, zahlen: m && m.ergebnis };
        if (!hat("bleibt")) {
            const e = await evalRuf(`const akt = r._erdbauAkt("ebne", ${x}, ${gy}, ${z}, ${rr}); return { getan: akt ? akt.getan : null, feld: r.bodenProfilAn(${x}, ${z}, 0).feld };`); // prettier-ignore
            o.geebnet = e && e.ergebnis;
        }
        o.s = +((Date.now() - t0) / 1000).toFixed(1);
    } else if (cmd === "erdbau") {
        // DER ERDBAU ALS AKT (relief5): `erdbau <graben|fuellen|ebnen|zeige> <x> <z> [--r 3.5] [--datei f.png] | erdbau zurueck <kennung>` — der EINE Weg des
        // Spielers (`_erdbauAkt`: der DSL-Op, er reist zu den Mitspielern) an der stehenden Welt, davor und danach der Boden-Leser
        // (`bodenProfilAn`: Horizont, Decke, Belag, Stoff unter dem Fuß); mit `--datei` das Bild schräg in die Grube (die Kamera
        // r + 3 m vom Mittelpunkt, 3,2 m über dem Gesetz, der Blick auf die Wand gegenüber). `zeige` setzt nichts, es liest und sieht.
        // DIE RÜCKNAHME (vorlauf2): `erdbau zurueck <kennung>` nimmt EIN Ereignis aus der Geschichte des Bodens (`_editZuruecknehmen`;
        // Aufschütten wäre ein drittes Ereignis, keine Rücknahme) — die Kennung nennt `erdbau zeige` (die Edits im Umkreis 25 m mit
        // Kennung, Autor und Akt) und das Wort der Wache an den Täter
        if (a[0] === "zurueck") {
            if (!/^[0-9a-f]{8}$/.test(a[1] || "")) throw new Absage("erdbau zurueck <kennung> — 8 Hex, aus `erdbau zeige <x> <z>`; die Welt bleibt unberührt");
            o = await evalRuf(`const z = r._editZuruecknehmen(${JSON.stringify(a[1])}); return z.ok ? { ...z, edit: { ...z.edit, kennung: ${JSON.stringify(a[1])} } } : z;`);
        } else {
        const art = { graben: "carve", fuellen: "fill", ebnen: "ebne", zeige: null }[a[0]];
        const [x, z, rr] = [Number(a[1]), Number(a[2]), Number(opt("--r", 3.5))];
        if (art === undefined || !Number.isFinite(x) || !Number.isFinite(z) || !(rr > 0))
            throw new Absage("erdbau <graben|fuellen|ebnen|zeige> <x> <z> [--r 3.5] [--datei f.png] | erdbau zurueck <kennung> — die Welt bleibt unberührt");
        o = await evalRuf(
            `const P = (b) => ({ gesetz: +b.gesetz.toFixed(3), feld: +b.feld.toFixed(3), tief: +b.tief.toFixed(3), decke: +b.decke.toFixed(3), horizont: b.horizont, stoff: b.stoff, gestein: b.gestein, pflaster: +b.belag.pflaster.toFixed(3), kontakt: b.kontakt });
            const vor = P(r.bodenProfilAn(${x}, ${z}, 0));
            const akt = ${JSON.stringify(art)} ? r._erdbauAkt(${JSON.stringify(art)}, ${x}, r.hoeheMitHerkunft(${x}, ${z}).y, ${z}, ${rr}) : null;
            const E = r.state.worldMeta.voxelEdits || [];
            const nah = E.filter((e) => Math.hypot(e.x - ${x}, e.z - ${z}) < 25).map((e) => ({ kennung: r.constructor.editKennung(e), autor: e.autor || null, akt: Number.isInteger(e.akt) ? e.akt : null, mode: e.mode, r: e.r, x: +e.x.toFixed(2), y: +e.y.toFixed(3), z: +e.z.toFixed(2) }));
            return { getan: akt ? akt.getan : null, vor, nach: P(r.bodenProfilAn(${x}, ${z}, 0)), edits: E.length, nah, ohneAutor: E.filter((e) => !e.autor).length };`
        );
        const v = o && o.ergebnis && o.ergebnis.vor;
        if (v && opt("--datei")) {
            const d = rr + 3;
            o.bild = await rufe("/bild", bildLast([x + d * 0.7, v.gesetz + 3.2, z + d * 0.7, x - rr * 0.35, v.gesetz - rr * 0.6, z - rr * 0.35])); // prettier-ignore
        }
        }
    } else if (cmd === "bild" && SELBST) {
        selbsttestEnde(AA.reglerSelbsttest(), "der Griff `bild --regler voll` gibt die Welt zurück, wie er sie fand: Decke, loadScale, Fehler des PID und Laub-Dichte; ohne Schuld rührt die Heilung nichts an; die Mutante „nur die Decke zurück“ (der Griff bis karte4 9.12.) besteht nicht"); // prettier-ignore
        selbsttestEnde(gpuSelbsttestAlle(), "die GPU des Akts: die gesunde Schlange ist grün und nennt ihre längste Arbeit mit Aufrufen, Dreiecken, MB und neuen Pipelines, das verlorene Gerät, „Device is lost“ im Akt und ein Auftrag, der die GPU über TdrDelay 2 s hielt, sind ROT, die Schlange über 2 s steht als Zeile mit ihrer Dauer (TdrDelay gilt je Paket), der Auftrag über 500 ms steht ÜBER DEM BAND, der Faden, der hielt, heißt so; zwei Mutanten bestehen nicht (ohne Gerät, das Rot der Schlange)"); // prettier-ignore
        selbsttestEnde(boeSelbsttest(), "die Zeit-Linse (`--zeit`) misst ΔY² im Nah-Feld, nennt die Böe der Mess-Wiese GRÜN, Wind 0 am Rausch-Boden, einen Sinus je Schicht an der Laufzeit und ein Bild ohne Nah-Feld beim Namen ROT; das Ende des Befehls nennt die Zeit eines Orts unter `zeit` ROT beim Namen");
        // DIE BILD-LINSEN (w28-linse-wahr): Leib vor der Linse, leeres Ziel, Inhalt des Orts, Leinwand, der Punkt, der durchfällt, die Ratsche,
        // der Leib ganz (leib-nah-ganz)
        selbsttestEnde(await AA.bildLinsenSelbsttest(), "die Bild-Linsen nennen den Leib vor der Linse, das leere Ziel, Gras in Magenta, die hochgerechnete Leinwand, den Fuß unter dem Bild, den Baum des Samens ohne Stufe, den Baum, der nach dem Sprung im Saum seines Orts fällt, und den nahen Leib ohne sein Teil ROT beim Namen, jede Mutante von main besteht nicht");
        selbsttestEnde(await SP.fensterSelbsttest(), "`/fenster` antwortet am gleichen Fenster ohne Takt, auch wenn die Welt nicht steht, und lässt sie nach einem Wechsel des Schirms an ihm leben; die Mutanten (main 01a6714a, der Stand vor w28-probe-schirm) bestehen nicht");
        process.exit(0);
    } else if (cmd === "horizont") {
        // `horizont <bild.png> --auge-km <h>` (horizont1): derselbe Leser wie `bild … --horizont` an einem gespeicherten Bild (das Vorher
        // eines Zugs) — Bildwinkel und Achse aus seiner abnahme.json (bildPoseLesen, nie in der Hand), Radius und Meer aus der Welt
        const km = Number(opt("--auge-km"));
        if (!a[0] || !fs.existsSync(path.resolve(a[0])) || !(km >= 0)) throw new Absage("horizont <bild.png> --auge-km <h> — ein gespeichertes Bild mit seiner abnahme.json, die Augenhöhe über dem Meer in km"); // prettier-ignore
        const b = bildPoseLesen(path.resolve(a[0])).blick || [1, 0, 0];
        const meer = (await rufe("/lesen", { code: "return r.state.waterLevel" })).ergebnis;
        if (!argv.includes("--horizont")) argv.push("--horizont");
        const y = meer + km * 1000;
        await horizontZeile(path.resolve(a[0]), [0, y, 0, 1000 * b[0], y + 1000 * b[1], 1000 * b[2]]);
        process.exit(0);
    } else if (cmd === "bild" && opt("--portraet") != null) o = await portraet(opt("--portraet"));
    else if (cmd === "bild") {
        // die Pose fällt schon am Rufer (er trägt das Werkzeug seines Baums, die offene Welt das ihres Starts): ohne `--gesicht`/`--arm`
        // sind Ort und Ziel in x und z Zahlen, die Höhen genannt. A53: ohne Pose nimmt `bild` die der Zeile im Brief (Feld „Pose“), und
        // trägt die Zeile ein Feld „Welt“, reist die Tür vorher selbst dorthin (weltReisen) — ohne Feld bleibt alles wie vorher
        // (A65) das Bild einer stehenden Tür sagt es vorn: `/akt` ist frei an der Tür, `antwortLesen` misst ihren Weltkopf gegen die Linie
        await rufe("/akt").catch(() => null);
        const ortB = WERKBANK_NAMEN.briefOrt();
        if (ortB.pose && !a.length && opt("--gesicht") == null && opt("--arm") == null && opt("--folge") == null) a.push(...ortB.pose.split(/[,>]/));
        if (opt("--gesicht") == null && opt("--arm") == null && opt("--folge") == null && !([0, 2, 3, 5].every((i) => a[i] != null && Number.isFinite(Number(a[i]))) && a[1] != null && a[4] != null))
            throw new Absage("bild: die Pose fehlt oder ist keine Zahl (" + a.slice(0, 6).join(" ") + ") — `bild px py pz lx ly lz` (Höhe absolut oder `boden+5` über dem Boden, Ort `--planet B_L`) oder `--gesicht`/`--arm`/`--folge`; die Welt bleibt unberührt");
        // (A127) amOrt reist an die Welt der Zeile; mit `--wo` fährt es das Bild als Schau zur Uhr des Treffers und bringt Welt und Spieler heim
        // (A134) die Pose geht als Wörter mit: `boden+5` ist Höhe über dem Boden, `--planet B_L` der verlangte Ort — gestellt nach der Reise
        const posePlain = opt("--gesicht") == null && opt("--arm") == null && opt("--folge") == null;
        o = await WERKBANK_NAMEN.amOrt(ortB, "bild", bildLast(a), posePlain ? a.slice(0, 6) : null);
        stundeZeile(o);
        // die Kamera stand jenseits der geladenen Welt: die Tür fuhr das Bild als Schau — die Antwort des Bilds ist ihr innerer Akt
        if (o && o.schauS != null) {
            if (schauDruck(o, "bild")) (await bildBeleg(o.innen && WERKBANK_NAMEN.rotBildAus(o.innen.fehler) ? o.innen : null), process.exit(1));
            o = o.innen;
        }
        await bildBeleg(o, a);
    } else if (cmd === "methode")
        o = await rufe("/methode", { name: a[0], terrain: hat("terrain"), quelle: opt("--quelle") });
    else if (cmd === "tausch" && SELBST) {
        // DER EIGENE BLOB, DER LEBT (`tausch --aus --selbsttest`, ohne Welt): die Griffe der Texte, der lebende fremde Blob je Datei über
        // einen Tag (laden, Tausch aus dem Baum, fremde Probe, Rücktausch, Folge), die Zeile der Tür, der Beleg des Bilds, der Baum der Quelle
        if (process.argv.includes("--aus")) {
            const f = [...tauschAusSelbsttest(), ...(await kaltTauschSelbsttest()).map((x) => "KALT: " + x)];
            for (const m of ["ohne Fracht", "je Buch", "ohne Rand", "nur Seite", "Linie im Fenster", "je Datei", "nach dem Abruf", "blind"]) if (!(await kaltTauschSelbsttest(m)).length) f.push(`die Mutante „${m}“ bleibt grün — der Fall misst nichts`); // prettier-ignore
            if (!tauschAusSelbsttest("bleibt").length) f.push("die Mutante „bleibt“ (ein fremder Blob überlebt jeden späteren Tausch) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Stoff blind").length) f.push("die Mutante „Stoff blind“ (eine Pipeline im Fehler zeichnet still) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Rest ab Probe").length) f.push("die Mutante „Rest ab Probe“ (der Schuss erbt die Frist, die Hin und Boden verbrauchten) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Blob ewig").length) f.push("die Mutante „Blob ewig“ (ein nackter Tausch hält die geteilte Tür still) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Linie hält").length) f.push("die Mutante „Linie hält“ (ein gelandeter Blob hält die Tür) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Heap stumm").length) f.push("die Mutante „Heap stumm“ (die Welt stirbt an ihrer Grenze, ohne sie zu nennen) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Seite allein").length) f.push("die Mutante „Seite allein“ (die Fäden füllen den Käfig, die Wache liest nur die Seite) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Fäden namenlos").length) f.push("die Mutante „Fäden namenlos“ (die Zeile nennt die Summe der Fäden, nie wer sie hält) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("landet nie").length) f.push("die Mutante „landet nie“ (ein gelandeter Blob bleibt fremd) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Rücktausch blind").length) f.push("die Mutante „Rücktausch blind“ (ein Rücktausch beim Namen nimmt den fremden lebenden Blob mit) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("überschreibt").length) f.push("die Mutante „überschreibt“ (die Tür sieht keinen lebenden Halter) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("bodenblind").length) f.push("die Mutante „bodenblind“ (die Wache sieht die Chunks und den Fern-Ring nicht als Ableitung) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("eine Datei").length) f.push("die Mutante „eine Datei“ (A63: die Tür nimmt die eine Datei eines fremden Zugs an, der Rest steht halb) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("je Akt").length) f.push("die Mutante „je Akt“ (A63: `--auf` nimmt nur den Akt der getroffenen Datei, der nachgetauschte Akt des Halters steht halb) bleibt grün — der Fall misst nichts"); // prettier-ignore
            for (const m of ["Rückzug je Datei", "Rückzug kalt", "Stück-Text", "Fracht blind", "Linie reißt"]) if (!tauschAusSelbsttest(m).length) f.push(`die Mutante „${m}“ (A134: der Rückzug nimmt nur die genannte Datei · ein Seiten-Gedächtnis wirft, kalt reist nicht, das Zurückgenommene bleibt — halb) bleibt grün — der Fall misst nichts`); // prettier-ignore
            if (!tauschAusSelbsttest("blind").length) f.push("die Mutante „blind“ (A134: das Bild unter dem Tausch eines anderen zählt als Beleg) bleibt grün — der Fall misst nichts"); // prettier-ignore
            for (const m of ["Wurf nahm nichts", "Zeuge blind"]) if (!tauschAusSelbsttest(m).length) f.push(`die Mutante „${m}“ (A134, Akt 7622: der Kern, der nach dem Namensraum warf, fällt aus dem Rücktausch · der Zeuge sieht den halben Zug nicht) bleibt grün — der Fall misst nichts`); // prettier-ignore
            if (!tauschAusSelbsttest("absage").length) f.push("die Mutante „absage“ (A134: der Griff am lebenden Zug wartet nie, er endet an HALTER) bleibt grün — der Fall misst nichts"); // prettier-ignore
            for (const m of ["urteilt offen", "wachsen zählt"]) if (!tauschAusSelbsttest(m).length) f.push(`die Mutante „${m}“ (A31b: die Wache urteilt die offene Ableitung · A48c: Wachsen als Fortschritt) bleibt grün — der Fall misst nichts`); // prettier-ignore
            // DER ZUG AUS KERN UND BUCH (zug1, `zugOrdnung`): Kerne → Pflicht → Bücher; die Mutante „buch vor kern“ (der Fall der Nacht) fällt
            f.push(...zugOrdnungSelbsttest().map((x) => "ZUG: " + x));
            if (!zugOrdnungSelbsttest("buch vor kern").length) f.push("die Mutante „buch vor kern“ (das Buch läuft vor dem Kern, den es liest) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!zugOrdnungSelbsttest("leser vor träger").length) f.push("die Mutante „leser vor träger“ (B20: das Buch liest ein Glied, bevor sein Träger tauscht) bleibt grün — der Fall misst nichts"); // prettier-ignore
            // DER ZUG KOMMT GANZ AN ODER GAR NICHT (ankunft2, A23): die vier Fälle des 9.12., je Mutante ROT am alten Verhalten
            f.push(...zugGanzSelbsttest().map((x) => "GANZ: " + x));
            const mGanz = ["je Datei", "zurück wie hin", "exit vor Beleg", "stumm"].map((m) => [m, zugGanzSelbsttest(m).length]);
            for (const [m, n] of mGanz) if (!n) f.push(`die Mutante „${m}“ bleibt grün — der Fall misst nichts`);
            console.log(`ZUG GANZ (A23): vier Fälle des 9.12. — Mutanten ROT: ${mGanz.map(([m, n]) => `„${m}“ ${n}`).join(" · ")}`);
            // DER KALTE ZUG VOR DER TÜR UND DER CODE DER TÜR (ankunft2, A23 Lauf 2): der Fall 18:56, der Nerv, `/akt` tuer.linie
            f.push(...zugKaltSelbsttest().map((x) => "KALT VOR DER TÜR: " + x));
            const mKalt = ["alt", "blind", "gehalten", "modul", "stoss am Rand"].map((m) => [m, zugKaltSelbsttest(m).length]);
            for (const [m, n] of mKalt) if (!n) f.push(`die Mutante „${m}“ bleibt grün — der Fall misst nichts`);
            console.log(`KALT VOR DER TÜR (A23): der Fall 18:56, Nerv, Code der Tür — Mutanten ROT: ${mKalt.map(([m, n]) => `„${m}“ ${n}`).join(" · ")}`);
            // DAS GLIED VOR DER TÜR (platz7, A23 Lauf 3): der Fall 17:10, das genommene Glied, der Nerv, echte Köpfe und die Gegenprobe der Linie
            const sG = zugGliedSelbsttest(null, { linie: Number(opt("--linie") || 0) });
            f.push(...sG.map((x) => "GLIED: " + x));
            const mGlied = zugGliedSelbsttest("alt").length;
            if (!mGlied) f.push("die Mutante „alt“ (kein Glied-Urteil) bleibt grün — der Fall misst nichts");
            console.log(`GLIED VOR DER TÜR (A23): der Fall 17:10 — Mutante „alt“ ROT ${mGlied} · ${(sG.info || []).join(" · ")}`);
            const kk =kerneKalt(jsonLesen("cores.manifest.json"), (s) => (fs.existsSync(path.join(root, s)) ? fs.readFileSync(path.join(root, s), "utf8") : "")); // prettier-ignore
            console.log(`KERNE, DIE HEUTE NUR KALT REISEN (Bindungen auf oberster Ebene, ihr Tausch lädt die Welt EINMAL): ${kk.length ? kk.join(" · ") : "keiner"}`); // prettier-ignore
            selbsttestEnde(f, "tausch --aus: der Zug aus Kern und Buch geht in EINER Reihe (Naht, Kerne in der Folge ihres Lesens, die Pflicht, die Bücher; Mutante „buch vor kern“ fällt); je Datei lebt der fremde Blob genau bis zum nächsten Tausch derselben Datei (Rücktausch, Folge, fremde Probe), ein Laden spielt ihn wieder ein (die Geschichte der Tür); Wurf, Naht HALB, schwarze Mitte und Bildzeit über dem Band tauschen zurück; die Tür nennt ihn mit Autor, Baum und Alter; der Beleg des Bilds trägt nur, was die Welt von diesem Autor zuletzt trägt; die Griffe der Texte sind dieselben wie die der Probe; KALT: der Seiten-Server liefert nach einem kalten Tausch von foundry-core.js genau dessen Blob, die Linie gewinnt, sobald sie die Datei bewegt, die Heilung nimmt die Fracht, der Beleg steht im Abnahme-Buch und `lande` nimmt ihn mit dem Bild danach, `--zurueck` einer Datei lässt jede andere stehen (Mutanten „ohne Fracht“ und „je Buch“ fallen)"); // prettier-ignore
            process.exit(0);
        }
        // DAS RAUSCHBAND DES ZEUGEN (`tausch --rausch --selbsttest`, werk25): die gespielten Reihen vom 7.12. an 4496
        if (process.argv.includes("--rausch")) {
            const f = rauschSelbsttest();
            if (!rauschSelbsttest("fest").length) f.push("die Mutante „fest“ (der Richter ohne Rauschband) bleibt grün — der Fall misst nichts");
            if (!rauschSelbsttest("eine Hälfte").length) f.push("die Mutante „eine Hälfte“ (ein Ausschlag zählt) bleibt grün — der Fall misst nichts");
            f.push(...zeugenSelbsttest().map((x) => "ZEUGEN: " + x));
            if (!zeugenSelbsttest("jede Lesung").length) f.push("die Mutante „jede Lesung“ (Antwort und Nachreicher zählen denselben Augenblick zweimal) bleibt grün — der Fall misst nichts"); // prettier-ignore
            selbsttestEnde(f, "das Rauschband der Wache: fünf falsche Rot vom 7.12. (_leuchtTakt im Rauschen von dirigent-kern, tickDayNight in bild-himmel, das Glied des Lesers akt:werk24, die Bildzeit 36 → 93 ms in der Spanne der Bildrate, die Aufrufe +12 % im Band) schreiben im Band keine Zeile; das echte Rot (ein Buch 0,5 → 8 ms in beiden Hälften, die Aufrufe 178 → 420) bleibt Rot des Buchs; ein Ausschlag in einer Hälfte schweigt; ohne Geschichte urteilt die feste Untergrenze; die stehenden Brüche BANK, FEUCHTE, VERKEHR und ein Nerv tragen ihre Datei an den Halter"); // prettier-ignore
            process.exit(0);
        }
        // DIE EINE REGEL ALLEIN (`tausch --regel --selbsttest`, das Glied der Statik): die Klasse des Baums im vm, ohne den Reflex der Kette —
        // sein Feld ist der Stamm, die Kerne und die Werkbank, nie jedes Skript der Kette
        if (process.argv.includes("--regel")) {
            // die Strömung von innen (werk20) gehört zum Tausch: ihr Kern urteilt mit, die drei Täter des 7.12. und das reine Rauschen
            selbsttestEnde([...stammRegelSelbsttest(process.env.STAMM_REGEL_GEGEN ? stammLib.teileVon(root, process.env.STAMM_REGEL_GEGEN) : null), ...SW_LIB().stromWacheSelbsttest()], "die Strömung von innen: reines Rauschen 0 Zeilen, Himmel, Schatten, Haupt-Faden, Ton-Stufe je EINE; die EINE Regel der Fäden: ein Kommentar baut nichts neu, Leeren ist kein Bauen, ein Bauer der Welt kommt am Ort neu an, ein Bauer der Seite lädt laut beim Namen; die Kreatur tauscht am Ort: kein Glied eines Buchs stamm/kreatur-*.js greift die Seite, Geburt, Wiederkehr und Abräumen leitet `_tiereNeu` ab, die Symphonie schweigt beim Massen-Spawn (8 von 8 Leibern still)"); // prettier-ignore
            process.exit(0);
        }
        // DER REFLEX AM TAUSCH ohne Welt: die Wahl der Glieder (Feld, Zeit, Lint und Format des Buchs allein), die gekippten Sprossen,
        // und an der echten Kette: die vier Klassen vom 4.12. (P-Ferne, WANDUHR, Schwere als Literal, Golden) stehen am Tausch ihres Buchs
        const f = [];
        const soll = (ist, s, was) => JSON.stringify(ist) === JSON.stringify(s) || f.push(`${was}: ${JSON.stringify(ist)}, Soll ${JSON.stringify(s)}`);
        // DIE MASSE IN DER ANTWORT (fluss 39, `masseWechsel`): das bewegte Maß der eigenen Leiter steht, das fremde schweigt, das ruhende auch
        const mv = [["mensch.fahrzeug.form S3", [["werke", 0, "n"], ["huelle", 0.5, ""]]], ["holz.k S1", [["x", 1, ""]]]];
        const mn = [["mensch.fahrzeug.form S3", [["werke", 2, "n"], ["huelle", 0.5, ""]]], ["holz.k S1", [["x", 2, ""]]]];
        soll(masseWechsel(mv, mn, new Set(["mensch.fahrzeug.form"])), ["MASS mensch.fahrzeug.form S3: werke 0 → 2 n"], "die Maße der eigenen Leiter");
        soll(masseWechsel(mv, mn, new Set()).length, 2, "ohne Leiter im Buch stehen alle bewegten Maße");
        soll(masseWechsel(mv, mv, null), [], "ruhende Maße schweigen");
        // DER SCHWERE GRIFF WARTET (fluss 39, welt-boot `griffAufWelt`): lädt die Welt des Geräts, wartet er und sagt es vorn; ein altes
        // Blatt, eine stehende Welt und die Tür selbst warten nie
        const WB = require("./lib/welt-boot.cjs");
        const jt = 1.8e12;
        soll(WB.griffWartetAuf({ um: jt - 5e3, welt: { tuer: 4490, zustand: { wort: "lädt", grund: "Heilung" } } }, jt), { wort: "lädt", grund: "Heilung", tuer: 4490 }, "die ladende Welt hält den Griff"); // prettier-ignore
        soll([WB.griffWartetAuf({ um: jt - 200e3, welt: { zustand: { wort: "heilt" } } }, jt), WB.griffWartetAuf({ um: jt, welt: { zustand: { wort: "steht" } } }, jt)], [null, null], "ein altes Blatt und eine stehende Welt halten nie"); // prettier-ignore
        const folgeBlatt = [{ um: jt, welt: { zustand: { wort: "heilt", grund: "V8-OOM" } } }, { um: jt + 5e3, welt: { zustand: { wort: "lädt" } } }, { um: jt + 10e3, welt: { zustand: { wort: "steht" } } }]; // prettier-ignore
        let uhr = jt, gelesen = 0;
        const gw = await WB.griffAufWelt("mint-asset-goldens.cjs", () => folgeBlatt[Math.min(gelesen++, 2)], async (ms) => void (uhr += ms), () => uhr);
        soll(gw, { s: 10, steht: true }, "der Mint wartet, bis die Welt steht");
        soll(await WB.griffAufWelt("werkbank.cjs", () => folgeBlatt[0], async () => {}, () => jt), null, "die Tür selbst wartet nie");
        const sk = { "check:vorab": "node --check a.js && node scripts/x.cjs && node scripts/lang.cjs && node scripts/frei.cjs", lint: "eslint stamm a.js" };
        const rx = { "node --check a.js": "liest: a.js", "node scripts/x.cjs": "liest: stamm/", "node scripts/lang.cjs": "liest: stamm/", "eslint stamm a.js": "liest: stamm/ a.js" }; // prettier-ignore
        const p = reflexPlan(["stamm/b.js"], sk, rx, { "node scripts/lang.cjs": 30000 }, 12000);
        soll(p.kurz, ["eslint stamm/b.js", "prettier --check stamm/b.js", "node scripts/x.cjs", "node scripts/frei.cjs"], "das Buch des Stamms feuert sein Feld, das Glied ohne Feld, Lint und Format des Buchs allein");
        soll(p.lang, ["node scripts/lang.cjs"], "das lange Glied steht bei den langen");
        soll(reflexPlan(["b.json"], sk, rx, {}, 12000).kurz, ["node scripts/frei.cjs"], "ein Blatt ohne Feld: nur das Glied, das git fragt");
        // (platz1 9.12., A21) die Glieder starten als Prozess, nie über eine Shell; eine Kette mit Shell-Zeichen bleibt bei ihr
        const ba = (c, w) => { const a = befehlArgv(c, w); return a && [a[0] === process.execPath ? "node" : a[0], ...a[1].map((x) => path.relative(root, x).replace(/\\/g, "/") || x)]; }; // prettier-ignore
        soll(ba("node scripts/x.cjs --selftest"), ["node", "scripts/x.cjs", "--selftest"], "node startet direkt");
        soll(ba("eslint stamm/b.js"), ["node", "node_modules/eslint/bin/eslint.js", "stamm/b.js"], "eslint über seinen JS-Einstieg, nie den .cmd-Shim");
        soll([ba("node --check a.js && node b.js"), ba("git status"), ba("node x.js | head")], [null, null, null], "Shell-Zeichen und fremde Programme bleiben bei der Shell"); // prettier-ignore
        soll(ba("node scripts/bump-version.cjs %O %A", (w) => w.replace("%O", "a b").replace("%A", "c")), ["node", "scripts/bump-version.cjs", "a b", "c"], "der Treiber ersetzt je Wort, ein Pfad mit Leerzeichen bleibt EIN Argument"); // prettier-ignore
        // eslint nur über die Bücher der Liste des Lint-Glieds: ein Node-Buch (scripts/) und ein Kern außerhalb der Liste nie (OMEN A 4.12.)
        soll(reflexPlan(["stamm/b.js", "scripts/lib/c.cjs", "stadt-core.js", "a.js"], sk, rx, {}, 12000).kurz[0], "eslint stamm/b.js a.js", "eslint nur über die Liste des Lint-Glieds"); // prettier-ignore
        soll(sprossenWechsel([["a S1", ""], ["b S2", ""]], [["a S1", "x"], ["b S2", ""], ["c S1", ""]]), ["SPROSSE a S1: GRÜN → ROT (x)", "SPROSSE c S1: ohne Zeile → GRÜN"], "die gekippten Sprossen"); // prettier-ignore
        const pkg = jsonLesen("package.json");
        const echt = (d) => reflexPlan([d], pkg.scripts, pkg.reflexe, {}, Infinity).kurz.map(gliedName);
        for (const [d, g, klasse] of [
            ["stamm/vegetation-wiese.js", "diag-profiband --nur-wiese", "P-Ferne"],
            ["stamm/kreatur-fauna.js", "diag-wetter-wache --quelle", "WANDUHR"],
            ["stamm/kreatur-fauna.js", "diag-pipeline-constitution", "Schwere als Literal"],
            ["fachwerk-core.js", "diag-settlement --nur-golden", "Golden der Siedlung"],
        ])
            if (!echt(d).includes(g)) f.push(`${klasse}: der Tausch von ${d} feuert ${g} nicht (${echt(d).join(", ")})`);
        // DIE STRÖMUNG BEIM TAUSCH (fluss 32): der Fall 8356b048 (162 → 297 Aufrufe, 233 529 → 597 865 Dreiecke — die Folge nannte ihn
        // erst nach der Landung) steht ROT mit der Gruppe, die stieg; dieselbe Arbeit ist GRÜN; ein Neu-Laden urteilt nicht an der Arbeit;
        // Bücher und Stocker stehen beim Namen
        const L = (o) => ({ dc: 162, dreiecke: 233529, ms: 30, bilder: 20, fensterMs: 1000, buecher: [["siedlung-menge", 1.2]], stocker: 4, stockerZeilen: ["STOCKER 61 ms: alt"], klassen: { "tier:reh": [10, 20000] }, blick: [0, 0, 0, 0, 0, 0, 1], geladen: 1, ...o }); // prettier-ignore
        const sp = stromUrteil(L(), L({ dc: 297, dreiecke: 597865, buecher: [["siedlung-menge", 4.8]], stocker: 6, stockerZeilen: ["STOCKER 61 ms: alt", "STOCKER 80 ms: bewohner (siedlung-menge) 30.1"], klassen: { "tier:reh": [10, 20000], "bewohner-satz": [28, 364336] } })); // prettier-ignore
        if (!(sp.rot.length === 1 && /162 → 297 Zeichen-Aufrufe, 233529 → 597865 Dreiecke je Bild · gestiegen im Blick: bewohner-satz \(neu\) \+364336/.test(sp.rot[0]))) f.push(`Strömung: der Sprung von 8356b048 steht nicht ROT mit der Gruppe — ${JSON.stringify(sp.rot)}`); // prettier-ignore
        if (!sp.zeilen.some((z) => /ms je Buch: siedlung-menge 1.2 → 4.8 \(\+3.6\)/.test(z)) || !sp.zeilen.some((z) => /Stocker \+2: STOCKER 80 ms: bewohner \(siedlung-menge\)/.test(z))) f.push(`Strömung: Buch oder Stocker fehlt beim Namen — ${sp.zeilen.join(" | ")}`); // prettier-ignore
        // DIE GLIEDER DES BUCHS (fluss 37, die Lesung des OMEN von Hand 4,77 → 2,19 ms): das eigene Buch nennt seine fünf teuersten Glieder
        // vorher → nachher, auch wenn es nicht wanderte; ein gewandertes Buch ebenso; ein Buch ohne Glied im Bild schweigt
        const gv = { "siedlung-verkehr": [["_verkehrSchritt", 4.77], ["_verkehrGespannTakt", 1.4], ["_verkehrNachKamera", 1.1], ["_tickVerkehr", 0.53], ["_verkehrFahrplanSchritt", 0.13], ["_verkehrSitz", 0.06], ["_verkehrRest", 0.01]], "siedlung-menge": [["_mengeTakt", 1.2]] }; // prettier-ignore
        const gn = { ...gv, "siedlung-verkehr": [["_verkehrSchritt", 2.19], ...gv["siedlung-verkehr"].slice(1)], "siedlung-menge": [["_mengeTakt", 4.8]] }; // prettier-ignore
        const sg = stromUrteil(L({ glieder: gv }), L({ glieder: gn, buecher: [["siedlung-menge", 4.8]] }), {}, null, ["siedlung-verkehr", "vehicle-core"]).zeilen; // prettier-ignore
        const gz = sg.filter((z) => z.startsWith("  Glieder "));
        if (gz.join(" | ") !== "  Glieder siedlung-verkehr: _verkehrSchritt 4.77 → 2.19 · _verkehrGespannTakt 1.40 → 1.40 · _verkehrNachKamera 1.10 → 1.10 · _tickVerkehr 0.53 → 0.53 · _verkehrFahrplanSchritt 0.13 → 0.13 (+1) |   Glieder siedlung-menge: _mengeTakt 1.20 → 4.80") f.push(`Strömung: die Glieder je Buch stehen nicht beim Namen — ${gz.join(" | ")}`); // prettier-ignore
        // derselbe Sprung, doch der Diff des Tauschs nennt die Gruppe nicht (der Tausch desselben Inhalts, 6.12. 13:31): OFFEN, nie ROT
        const sk2 = stromUrteil(L(), L({ dc: 297, dreiecke: 597865, klassen: { "tier:reh": [10, 20000], "nahWiese:Lf": [28, 364336] } }), {}, stromKann(""));
        if (sk2.rot.length || !sk2.zeilen.some((z) => /^ {2}OFFEN .*nahWiese:Lf.*ohne Täter/.test(z))) f.push(`Strömung: der Tausch ohne Zeile der Gruppe steht ROT statt OFFEN — ${JSON.stringify(sk2)}`); // prettier-ignore
        if (!stromUrteil(L(), L({ dc: 297, dreiecke: 597865, klassen: { "bewohner-satz": [28, 364336] } }), {}, stromKann("+    const satz = 'bewohner-satz';")).rot.length) f.push("Strömung: der Diff nennt die Gruppe, der Sprung steht nicht ROT"); // prettier-ignore
        if (stromUrteil(L(), L({ dc: 165, dreiecke: 240000 })).rot.length) f.push("Strömung: ± 3 % Arbeit (das Rauschen des Schattens) steht ROT");
        const sl = stromUrteil(L(), L({ dc: 297, geladen: 2 }), { neuGeladen: true, neuLaden: "index.html" });
        if (sl.rot.length || !/Neu-Laden ja — index.html/.test(sl.zeilen[0])) f.push(`Strömung: ein Neu-Laden urteilt an der Arbeit oder nennt den Grund nicht — ${sl.zeilen[0]}`); // prettier-ignore
        if (!stromUrteil(L(), L({ bilder: 0 })).rot.some((z) => /das Bild nach dem Tausch STEHT/.test(z))) f.push("Strömung: ein Bild, das nach dem Tausch steht, ist nicht ROT");
        if (!/ungemessen — die Tür fährt Code vor fluss 32/.test(stromDerTuer({ ms: 1 }, { ms: 1 }).zeilen[0])) f.push("Strömung: die alte Tür steht nicht beim Namen");
        // DAS MASS EINES GLIEDS (fluss 38): der Kipp über 3,3 ms ist ROT, wenn der Diff das Glied nennt, sonst OFFEN; ein Glied, das schon
        // riss, ein Glied am Rand (+ 10 %) und der Schirm schweigen
        const gm = (a, b, diff) => folgeUrteil({ ms: 30, dc: 100, dreiecke: 1e5, glieder: { v: a } }, { ms: 30, dc: 100, dreiecke: 1e5, glieder: { v: b } }, ["abc12345 x: y"], diff == null ? null : kopfKann(diff)); // prettier-ignore
        const g1 = gm([["_verkehrSchritt", 2.19]], [["_verkehrSchritt", 4.77]], "+    _verkehrSchritt(dt) {");
        if (!(g1.rot.length === 1 && /^GLIED _verkehrSchritt \(v\) reißt sein Maß: 2\.19 → 4\.77 ms .*Täter-Kopf abc12345/.test(g1.rot[0]))) f.push(`Glied-Maß: der Kipp mit Zeile im Diff steht nicht ROT am Kopf — ${JSON.stringify(g1)}`); // prettier-ignore
        const g2 = gm([["_verkehrSchritt", 2.19]], [["_verkehrSchritt", 4.77]], "+ anderes");
        if (g2.rot.length || !g2.offen.some((z) => /ohne Täter/.test(z))) f.push(`Glied-Maß: ohne Zeile im Diff nicht OFFEN — ${JSON.stringify(g2)}`);
        for (const [a, b, was] of [[[["x", 4]], [["x", 9]], "schon gerissen"], [[["x", 3.2]], [["x", 3.4]], "am Rand"], [[["schirm", 1]], [["schirm", 20]], "der Schirm"]]) if (gm(a, b, null).rot.length) f.push(`Glied-Maß: ${was} steht ROT`); // prettier-ignore
        // DIE ABLEITUNG (fluss 38, fluss 40): die Antwort liest sofort — geschlossen → Zeile; nachher offen → OFFEN mit Nachreicher, nie
        // ROT; nach der Frist des Nachreichers (`spaet`) noch offen → ROT; vorher offen → das Urteil steht an einer Welt im Bau
        const L0 = { gewartetMs: 0, baut: [] };
        if (ableitungUrteil(L0, L0).zeile !== "Ableitung geschlossen (die Zahl darüber steht an der ganzen Welt)") f.push("Ableitung: die geschlossene Zeile fehlt"); // prettier-ignore
        if (ableitungUrteil(L0, { gewartetMs: 50000, baut: [] }, true).zeile !== "Ableitung geschlossen nach 50 s (die Zahl darüber steht an der ganzen Welt)") f.push("Ableitung: die geschlossene Zeile des Nachreichers fehlt"); // prettier-ignore
        const ab1 = ableitungUrteil(L0, { gewartetMs: 0, baut: ["huellen 2"] });
        if (ab1.rot || !ab1.imBau || !ab1.nachreichen || !/nachher baut die Welt noch \(huellen 2\).*Nachreicher/.test(ab1.zeile)) f.push(`Ableitung: nachher offen in der Antwort steht nicht OFFEN mit Nachreicher — ${JSON.stringify(ab1)}`); // prettier-ignore
        if (!/schließt nach dem Tausch nicht: nach 240 s offen \(bauten 3\)/.test(ableitungUrteil(L0, { gewartetMs: 240000, baut: ["bauten 3"] }, true).rot || "")) f.push("Ableitung: nach der Frist des Nachreichers offen steht nicht ROT"); // prettier-ignore
        if (!ableitungUrteil({ gewartetMs: 0, baut: ["wald 2"] }, L0).imBau || ableitungUrteil(null, {}).imBau) f.push("Ableitung: vorher offen steht nicht im Bau, oder die alte Welt"); // prettier-ignore
        // DIE ANTWORT WARTET NIE (fluss 40): die Stimme des Tauschs liest ohne `ableitungAbwarten` — die Mutante „wartet wieder“ fällt hier
        if (/ableitungAbwarten/.test(String(weltStimme)) || /ableitungAbwarten/.test(String(unterStimme))) f.push("die Antwort des Tauschs wartet wieder das Ende der Ableitung ab (≤ 240 s) — das trägt der Nachreicher"); // prettier-ignore
        // KEIN TAUSCH HINTERLÄSST EINEN PROZESS (fluss 41): das Nachreichen lebt in der Tür — die Mutante „startet wieder einen node“ fällt hier
        if (/\bspawn\w*\(/.test(String(nachreichImpuls) + String(nachreichLauf) + String(unterStimme)) || NERV_DIENST.test("werkbank.cjs nachreich 1")) f.push("das Nachreichen startet wieder einen Prozess neben der Tür (oder der Nerv nimmt ihn als Dienst aus) — es gehört in die Tür, `/nachreich`"); // prettier-ignore
        // DER NACHREICHER (fluss 40): DASSELBE Urteil wie die Antwort; grün kein Wort, ROT ein Wort mit dem ersten Riss
        const sv = { bruch: [], bruchSeit: [], t: 1, wurf: null, ableitung: L0 };
        const ng = nachreichZeilen("tausch x.js", 61, tauschUrteil(sv, { ...sv, t: 2, ableitung: { gewartetMs: 60000, baut: [] } }, {}, null, [], "fluss40", true)); // prettier-ignore
        const nr = nachreichZeilen("tausch x.js", 245, tauschUrteil(sv, { ...sv, t: 2, ableitung: { gewartetMs: 240000, baut: ["huellen 2"] } }, {}, null, [], "fluss40", true)); // prettier-ignore
        if (ng.wort || !/^NACHGEREICHT tausch x\.js · 61 s nach dem Tausch · GRÜN/.test(ng.log[0])) f.push(`Nachreicher: grün trägt ein Wort oder keine Zeile — ${JSON.stringify(ng)}`); // prettier-ignore
        if (!/^NACHGEREICHT tausch x\.js · 245 s nach dem Tausch, an der geschlossenen Welt ROT: die Ableitung schließt nach dem Tausch nicht/.test(nr.wort || "")) f.push(`Nachreicher: ROT trägt kein Wort — ${JSON.stringify(nr)}`); // prettier-ignore
        // der Vorversuch an der Meister-Welt 20:34 (tausch stamm/daten.js): das Rot des eigenen Reflexes fiel binnen Sekunden ins Bruch-Buch
        // und stand beim Nachreicher als Riss — die Zeilen des Nervs sind seine Stimme, ein Wurf daneben bleibt ROT
        const nb = { ...sv, t: 2, bruch: ["NERV diag-x: ❌ ROT [Akt 900088 · fluss40 · lesen]", "LOOP: x wirft"], bruchSeit: [3, 3], ableitung: { gewartetMs: 240000, baut: ["huellen 2"] } }; // prettier-ignore
        const un = tauschUrteil({ ...sv, ableitung: { gewartetMs: 0, baut: ["dorf 12"] } }, nb, {}, null, [], "fluss40", true);
        if (un.rot.length !== 1 || !/LOOP: x wirft/.test(un.rot[0]) || !/vorher baute die Welt noch \(dorf 12\) · nachher nach 240 s noch offen \(huellen 2\)/.test(un.strom.zeilen[1])) f.push(`Nachreicher: Nerv-Zeile als Riss, Wurf verloren oder das Nachher der Ableitung fehlt — ${JSON.stringify(un.rot)} ${un.strom.zeilen[1]}`); // prettier-ignore
        // DER ZUSTAND DER WELT (fluss 38, `weltZustand` aus `/akt`) und DIE GLIEDER IM STAND (`gliederStand`)
        const j = Date.parse("2026-12-06T18:40:30Z");
        const zs = [
            [null, "schweigt"],
            [{ heilt: { grund: "DAS BILD IST TOT", seitS: 12 }, bild: { lade: 3 } }, "heilt"],
            [{ bild: { tot: "kein neues Bild seit 21 s" } }, "tot"],
            [{ bild: { lade: 25 }, ladungen: { letzte: [{ um: "2026-12-06T18:40:10Z", klasse: "Schwund nach dem Tausch", text: "x", autor: "folge" }] } }, "lädt"],
            [{ bild: { lade: 25, ruht: null }, ladungen: { letzte: [{ um: "2026-12-06T17:00:00Z", klasse: "alt" }] } }, "lädt"],
            [{ bild: { lade: null, ruht: "ein Akt hält die Tür" } }, "ruht"],
            [{ bild: { lade: null, bilder: 9 } }, "steht"],
        ].map(([a]) => weltZustand(a, j));
        soll(zs.map((z) => z.wort), ["schweigt", "heilt", "tot", "lädt", "lädt", "ruht", "steht"], "die Wörter des Zustands");
        if (!/Schwund nach dem Tausch: x \(folge\)/.test(zs[3].grund) || !/ohne Ladung der Tür/.test(zs[4].grund)) f.push(`Zustand: der Grund des Ladens — ${zs[3].grund} | ${zs[4].grund}`); // prettier-ignore
        soll(gliederStand({ a: [["x", 0.01]], b: [["y", 1], ["z", 2]], c: [["w", 5]] }), [["c", [["w", 5]]], ["b", [["z", 2], ["y", 1]]]], "die Glieder im Stand (teuerste Bücher, ohne Glied unter dem Rand)"); // prettier-ignore
        f.push(...stammRegelSelbsttest(process.env.STAMM_REGEL_GEGEN ? stammLib.teileVon(root, process.env.STAMM_REGEL_GEGEN) : null)); // prettier-ignore
        selbsttestEnde(f, "die Strömung beim Tausch nennt das Delta der Datei (Aufrufe, Dreiecke, ms je Buch, Stocker mit Täter, Leben, Neu-Laden mit Grund) und der Sprung von 8356b048 steht ROT mit der Gruppe, bevor er landet; der Reflex wählt am Tausch die Glieder der Vorab-Statik, deren Feld das Buch trägt, und Lint und Format des Buchs allein; ein Langes steht beim Namen; P-Ferne, WANDUHR, Schwere als Literal und das Golden der Siedlung feuern am Tausch ihres Buchs; die EINE Regel der Fäden: ein Kommentar baut nichts neu, Leeren ist kein Bauen, ein Bauer der Welt kommt am Ort neu an, ein Bauer der Seite lädt laut beim Namen; die Kreatur tauscht am Ort: kein Glied eines Buchs stamm/kreatur-*.js greift die Seite, Geburt, Wiederkehr und Abräumen leitet `_tiereNeu` ab, die Symphonie schweigt beim Massen-Spawn (8 von 8 Leibern still)"); // prettier-ignore
        process.exit(0);
    } else if (cmd === "tausch") {
        // der Exit des Tauschs IST sein Urteil (das Rot der Welt, die Naht, der Fehler der Tür): die Urteils-Wache liest seinen Bericht
        // nicht als Urteil — der Reflex, ein fremder Akt, eine Wunde sind Zeugen (werk25, scripts/lib/urteil-zeile.cjs `urteiltSelbst`)
        require("./lib/urteil-zeile.cjs").urteiltSelbst();
        // (A87) die Zeile des Laufs trägt das Feld „ohne Welt“: die Antwort sagt es vorn
        const ohneW = require("./lib/schritt.cjs").ohneWeltHinweis(briefDesRufers(autorName()));
        if (ohneW) console.log(ohneW);
        // `tausch <datei|kern>`: die Datei nennt ihren Kern über das Manifest (cores.manifest.json `scripts`)
        const w = String(a[0] || "");
        // DER TAUSCH EINES WEGS DER TÜR (reise1, `tuerWegeLader`): `tausch scripts/lib/tuer-wege.cjs [scripts/lib/fahrt.cjs] --aus <baum>`
        // trägt den Code der Tür in die laufende Tür, `--zurueck` nimmt die Platte der Tür zurück — die Welt bleibt unberührt
        const heiss = [w, ...a.slice(1)].map((x) => String(x).replace(/\\/g, "/"));
        if (heiss.some((d) => TUER_HEISS.includes(d))) {
            const fremdeBuecher = heiss.filter((d) => !TUER_HEISS.includes(d));
            if (fremdeBuecher.length) throw new Absage(`tausch: ${fremdeBuecher.join(", ")} ist kein Weg der Tür — die Wege der Tür (${TUER_HEISS.join(", ")}) tauschen ohne die Bücher der Welt`); // prettier-ignore
            const zurueck = hat("zurueck");
            if (!zurueck && opt("--aus") == null) throw new Absage("tausch <weg der Tür>: --aus <baum> (dein Stand) oder --zurueck (die Platte der Tür)");
            const quelle = zurueck ? null : tauschAusBaum(opt("--aus"), root);
            const tuerTexte = Object.fromEntries(heiss.map((d) => [d, zurueck ? null : fs.readFileSync(path.join(quelle, d), "utf8")]));
            o = await rufe("/tausch", { tuer: tuerTexte, zurueck, ...(quelle ? { aus: { baum: path.basename(quelle) } } : {}), ...aufWort() });
            console.log(o.fehler ? `TAUSCH DER TÜR ROT: ${o.fehler}` : `TAUSCH DER TÜR ${zurueck ? "zurück auf die Platte" : `aus ${path.basename(quelle)}`}: ${o.bauten.map((x) => `${x.datei} ${x.sha}`).join(" · ")} · die Wege ${o.wege.join(" ")} leben (geladen ${o.ladungen}×)${o.fremd.length ? ` · fremd ${o.fremd.map((x) => `${x.datei} von ${x.autor}`).join(", ")}` : ""} · ${o.ms} ms`); // prettier-ignore
            if (o.fehler) process.exitCode = 1;
            return;
        }
        const zeile = jsonLesen("cores.manifest.json").find((c) => c.id === w || c.scripts.includes(path.basename(w)));
        // ein Buch des Stamms (heiss-tausch-2): `tausch stamm/<buch>.js` — die Seite tauscht sein Gesetz, sein Zustand bleibt
        const wb = w.replace(/\\/g, "/");
        // ein Buch der Wurzel (kein Kern des Manifests) prüft die Seite selbst an ihren Skripten (stammTausch)
        const buch = !zeile && (STAMM_BUCH.test(wb) || /^[\w-]+\.js$/.test(wb) || seitenTeile().some((re) => re.test(wb))) ? wb : null;
        if (!zeile && !buch) throw new Absage(`tausch: „${w}" ist weder ein Kern des Manifests (cores.manifest.json) noch ein Buch des Stamms`);
        if (buch && kaltBuecher().includes(buch) && opt("--aus") == null && !hat("zurueck")) kaltNein(`tausch: ${buch} tauscht nur kalt (die Naht des Tauschs selbst, stamm/studio-bruecke.js stammTausch) — keine Tür genommen; ${KALT_WEG}`); // prettier-ignore
        // DER TAUSCH TRÄGT NUR DEN KOPF DER WELT (koordinator 4.12.: WIP im Baum der Meister-Welt hielt die Folge viermal an einem Tag):
        // eine Datei dieses Baums, die vom Kopf der Welt abweicht, geht als PROBE in die Welt (Inhalt im Akt, der Kopf kommt zurück)
        const akt0 = await rufe("/akt").catch(() => ({}));
        rufGlied("/akt");
        const weltKopf = akt0.welt || "HEAD";
        // DER EIGENE BLOB IN DIE LAUFENDE WELT (huelle 7.12., `tauschAus`): `--aus <baum>` trägt den Stand eines Baums hinein und lässt ihn
        // dort, `--zurueck` holt den Kopf der Welt zurück — beides ohne Probe
        // DER ZUG MEHRERER BÜCHER (werk23, die Antwort von ATOMAR rät ihn): `tausch <a> <b> … --aus <baum>` trägt alle Bücher in EINEM Akt
        // (die Tür tauscht sie atomar, `tauschArgs`) — ein Buch, das eine Methode nimmt, reist mit ihren Lesern
        // DER ZUG AUS KERN UND BUCH (zug1, `zugOrdnung`; tiere1 9.12.: `tausch tetrapoda-core.js stamm/kreatur-leben.js` fiel hier mit „mehrere
        // Griffe nur als Bücher des Stamms“, Kern und Buch gingen als zwei Akte, dazwischen nahm SCHWARZ HEILT den Kern zurück, das Buch warf):
        // jeder Griff ist ein Kern des Manifests (beim Namen oder bei einer seiner Dateien) oder ein Buch — die Tür reiht sie (Kerne, Pflicht,
        // Bücher) und tauscht sie in EINEM Akt; ohne `--aus` trägt der Zug den Kopf der Welt aller seiner Dateien (bis hier fiel jedes `mit`
        // ohne `--aus` still aus dem Ruf)
        const mit = a.slice(1).map((x) => String(x).replace(/\\/g, "/"));
        const M0 = jsonLesen("cores.manifest.json");
        const griffVon = (g) => {
            const z = M0.find((c) => c.id === g || c.scripts.includes(path.basename(g)));
            if (z) return { zeile: z, dateien: g === z.id ? z.scripts : [z.scripts.find((s) => s === path.basename(g))] };
            return STAMM_BUCH.test(g) || /^[\w-]+\.js$/.test(g) || seitenTeile().some((re) => re.test(g)) ? { buch: g, dateien: [g] } : null;
        };
        const fremdMit = mit.filter((x) => !griffVon(x));
        if (fremdMit.length) throw new Absage(`tausch: ${fremdMit.join(", ")} ist weder ein Kern des Manifests (cores.manifest.json) noch ein Buch des Stamms`); // prettier-ignore
        const zugGriffe = mit.length ? [griffVon(wb), ...mit.map(griffVon)] : null;
        const zugDateien = zugGriffe ? [...new Set(zugGriffe.flatMap((g) => g.dateien))] : null;
        // DAS AUSCHECKEN IM MOMENT DER TAT (netz1, `halterNein`): hält ein anderer lebender Macher eines der Bücher früher offen, verweigert der
        // Tausch beim Namen des Halters — auch der Kopf der Welt überschriebe seinen Blob dort; nur `--zurueck` (der Kopf der Welt zurück) ist frei
        if (!hat("zurueck")) {
            const nein = halterNein(`tausch ${wb}${mit.length ? " " + mit.join(" ") : ""}`, zugDateien || (buch ? [buch] : zeile.scripts));
            if (nein) throw new Absage(nein, { hilfe: "" });
        }
        // (werkzeug2 A37) DER ERSTE TAUSCH NIMMT DAS VORHER SELBST: ein Lauf mit Soll tauscht erst, wenn jeder Messer seines Blatts P ein Vorher
        // trägt — fehlt es, nimmt dieser Tausch es VOR dem Werk (lies an der Tür, Beleg im Baum), sonst weigert er sich beim Namen des Messers
        // (B3d Ruf 105/106, B19 Ruf 108 endeten ohne Landung, weil das Vorher nach dem Tausch nicht mehr zu haben war)
        if (!hat("zurueck") && /\d$/.test(autor) && require("./lib/brief.cjs").landeSoll(root, autor).length) {
            const ms = messerLies(root, autor);
            if (ms.lauf) {
                if (!ms.stand) throw new Absage(`ERSTER TAUSCH OHNE MESSER · der Lauf ${ms.lauf} nennt im Blatt P keinen Messer — kein Buch getauscht; reiche P nach: schritt P --blatt "<Kasten> ; Vorversuch | … ; ${S0().MESSER_FORM}" (A37)`, { hilfe: "" }); // prettier-ignore
                const v = { ...(ms.stand.vorher || {}) };
                const nein = [];
                for (const m of ms.stand.messer.filter((x) => !v[x[0]])) {
                    const r = await messerNehmen(root, m[1]);
                    if (r.nein) nein.push(`${m[0]} (${r.nein})`);
                    else v[m[0]] = { um: Date.now(), wert: r.wert };
                }
                messerFest(root, autor, { ...ms.stand, vorher: v });
                if (nein.length) throw new Absage(`ERSTER TAUSCH OHNE VORHER · ${nein.join(" · ")} — kein Buch getauscht; der Messer liest nicht, heile seine Zeile im Blatt P (A37)`, { hilfe: "" }); // prettier-ignore
                const bruch = S0().messerHaelt({ ...ms.stand, vorher: v }, Date.now());
                if (bruch) throw new Absage(bruch, { hilfe: "" });
                const neu = ms.stand.messer.filter((x) => !(ms.stand.vorher || {})[x[0]]);
                if (neu.length) console.log(`VORHER DES LAUFS · ${neu.map((x) => `${x[0]} = ${JSON.stringify(v[x[0]].wert).slice(0, 60)}`).join(" · ")} — genommen vor dem Werk (${messerDatei(root, autor).replace(/\\/g, "/").replace(`${root.replace(/\\/g, "/")}/`, "")})`); // prettier-ignore
            }
        }
        if (opt("--aus") != null || hat("zurueck")) return void (await tauschAus({ buch, zeile, akt0, weltKopf, mit, wort: wb, zugDateien }));
        if (zugGriffe) {
            const ab = zugDateien.filter((d) => werkBlob(fs.readFileSync(path.join(root, d))) !== gitKennung(`${weltKopf}:${d}`));
            if (ab.length) throw new Absage(`tausch: ${ab.join(", ")} weicht vom Kopf der Welt ${weltKopf.slice(0, 8)} ab — ohne Angabe tauscht der Zug nur ihren Kopf; dein Stand geht heiß und BLEIBT mit \`werkbank tausch ${[wb, ...mit].join(" ")} --aus .\``); // prettier-ignore
            const zug = [...new Map(zugGriffe.map((g) => (g.zeile ? [g.zeile.id, { kern: g.zeile.id }] : [g.buch, { datei: g.buch }]))).values()];
            const reflex = reflexStart(zugDateien);
            reflex.was = `tausch ${[wb, ...mit].join(" ")}`;
            const getragen = (d) => [...(akt0.tausch || [])].reverse().find((t) => t.datei === d)?.blob || gitKennung(`${weltKopf}:${d}`); // prettier-ignore
            const kann = stromKann(zugDateien.map((d) => tauschDiff(getragen(d), d)).join("\n"));
            o = await unterStimme(reflex.was, () => rufe("/tausch", { zug, ...aufWort(), ...kaltWort() }), reflex, kann, zugDateien.map((d) => path.basename(d).replace(/\.js$/, "")), urteilLeitern(zugDateien.map((d) => ausDatei(path.join(root, d))))).catch(async (e) => { // prettier-ignore
                await reflex.bericht;
                throw e;
            });
            if (o.fehler) {
                console.log(JSON.stringify(o, null, 1));
                process.exit(1);
            }
            console.log(`TAUSCH ZUG an ${tuerOrt("/tausch")}: ${(o.zug || []).map((z) => `${z.kern} ${z.ms} ms`).join(" → ")} · EIN Akt, ${o.takte} Takt · ${((o.stehtMs || 0) / 1000).toFixed(1)} s`); // prettier-ignore
        } else {
        const ab =(buch ? [buch] : zeile.scripts).filter((d) => werkBlob(fs.readFileSync(path.join(root, d))) !== gitKennung(`${weltKopf}:${d}`)); // prettier-ignore
        if (ab.length)
            throw new Absage(`tausch: ${ab.join(", ")} weicht vom Kopf der Welt ${weltKopf.slice(0, 8)} ab — ohne Angabe tauscht die Welt nur ihren Kopf; dein Stand geht heiß und BLEIBT mit \`werkbank tausch ${w} --aus .\` (zurück: \`--zurueck\`), oder hin und zurück als Probe: \`werkbank probe ${ab.join(" ")}\` (die Antwort trägt Strom, Glieder und Maße vorher → nachher; ein Bild: \`-- bild …\`)`); // prettier-ignore
        // der Reflex am Tausch (er spricht binnen REFLEX.fristMs, der Nerv feuert nach ihm, `reflexEnde`)
        rufGlied("Prüfung");
        const reflex = reflexStart(buch ? [buch] : zeile.scripts);
        reflex.was = `tausch ${buch || zeile.id}`;
        rufGlied("Reflex-Plan");
        // was der Tausch berühren kann (`stromKann`): je Datei der Diff der Fassung, die die Welt trug (ihr letzter Tausch seit dem Laden,
        // `/akt` tausch, sonst ihr Kopf), gegen den Kopf, den sie jetzt nimmt
        const getragen = (d) => [...(akt0.tausch || [])].reverse().find((t) => t.datei === d)?.blob || gitKennung(`${weltKopf}:${d}`); // prettier-ignore
        const kann = stromKann((buch ? [buch] : zeile.scripts).map((d) => tauschDiff(getragen(d), d)).join("\n"));
        // antwortet die Welt nicht, spricht der Reflex trotzdem, bevor der Fehler fällt (das Urteil des Buchs hängt nicht an der Welt)
        const eigen = (buch ? [buch] : zeile.scripts).map((d) => path.basename(d).replace(/\.js$/, ""));
        const leitern = urteilLeitern((buch ? [buch] : zeile.scripts).map((d) => ausDatei(path.join(root, d))));
        rufGlied("Diff und Leitern");
        o = await (buch ? unterStimme(`tausch ${buch}`, () => rufe("/tausch", { datei: buch, ...aufWort(), ...kaltWort() }), reflex, kann, eigen, leitern) : unterStimme(`tausch ${zeile.id}`, () => rufe("/tausch", { kern: zeile.id, ...aufWort(), ...kaltWort() }), reflex, kann, eigen, leitern)).catch(async (e) => { // prettier-ignore
            await reflex.bericht;
            throw e;
        });
        if (o.fehler || (o.alt && o.alt.length)) {
            console.log(JSON.stringify(o, null, 1));
            process.exit(1);
        }
        }
    }
    else if (cmd === "eval" && SELBST) {
        // DER NAME DES eval-TEXTS (w28-seiten-stille, `eval --selbsttest`, ohne Welt): drei Rufer, drei Namen; derselbe Rahmen wie /eval (WW.evalRumpf)
        // nennt im Stapel `werkbank/eval/<Name>.js:<Zeile>` und baut auch über einem Text, der mit einem Zeilen-Kommentar endet — der
        // alte Rahmen (`{ ${code} })();` auf EINER Zeile) brach dort mit „Unexpected end of input"
        const f = [];
        const soll = (b, n) => evalName(b) === n || f.push(`evalName(${JSON.stringify(b).slice(0, 70)}) = ${evalName(b)}, Soll ${n}`);
        soll({ code: "return (async function startDorfInnen(o) { })(r, T, {})" }, "werkbank/eval/startDorfInnen.js");
        soll({ name: "g5.js:startDorfInnen", code: "return 1" }, "werkbank/eval/g5.js_startDorfInnen.js");
        soll({ code: "return 1 + 1" }, "werkbank/eval/ruf-1.js");
        const code = "return (function probe() { throw new Error('stelle'); })() // ein Kommentar am Ende";
        const stapel = await Promise.resolve()
            .then(() => new Function("r", "T", "__wirtMarke", WW.evalRumpf(code, evalName({ code })))(null, null, null))
            .then(() => "kein Wurf", (e) => String(e && e.stack));
        if (!/at probe \(werkbank\/eval\/probe\.js:\d+:\d+\)/.test(stapel)) f.push("der Stapel nennt die Stelle nicht: " + stapel.split("\n").slice(0, 2).join(" | "));
        let alt = "baut";
        try { new Function("r", "T", "__wirtMarke", "return (async () => { void __wirtMarke; " + code + " })();"); } catch (e) { alt = e.message; } // prettier-ignore
        if (alt === "baut") f.push("die Mutante (der alte Rahmen) baut über dem End-Kommentar — der Fall misst nichts");
        // DIE WACHE DES HAUPT-FADENS (fluss 28, `tuerWache`): der haltende Macher-Akt endet an der Grenze, die Folge nie, der atmende
        // Akt bleibt, die Wunde steht beim Täter — und beide Mutanten fallen hier ROT
        f.push(...(await tuerWacheSelbsttest()).map((x) => "Wache " + x));
        for (const m of ["schneidet nie", "Dauer statt Lebenszeichen", "schneidet den Wartenden"]) if (!(await tuerWacheSelbsttest(m)).length) f.push(`Wache: die Mutante „${m}“ bleibt grün — der Fall misst nichts`); // prettier-ignore
        selbsttestEnde(f, "der eval-Text der Werkbank trägt seinen Namen in jedem Stapel (werkbank/eval/probe.js), der alte Rahmen bricht am End-Kommentar (" + alt + "); die Wache schneidet den Macher-Akt, der den Haupt-Faden über " + WACHE.grenzeMs / 1000 + " s hält, nie die Folge, nie den atmenden Akt, nie den Leser, der neben einem Tausch eines anderen Akts wartet");
        return;
    } else if (cmd === "hand") {
        // DIE HAND DES SPIELERS ALS AKT (nexus 4): `hand [n] [--ziel x,z] [--um m] [--rechts [--sprint]]` — n Klicks der linken Hand durch den EINEN Dispatcher
        // des Spiels (`tryMouseBreak`: Hieb · Abbau · Pflücken · Graben, je nach Ziel am Fadenkreuz und Gerät in der Hand), der Blick
        // des Spielers je Klick auf den Boden um das Ziel (`--ziel`, sonst der Spieler) im Kreis `--um` m (sonst 3), damit jede Grube
        // neu ist; `--rechts` klickt die rechte Hand (`tryMousePlace`: Aufschütten, mit gehaltenem Sprint `--sprint` das Ebnen zurück auf die
        // Fläche des Gesetzes — so schließt der Spieler seine Grube). Kein Sonder-Weg: dieselbe Tat, die ein Klick setzt — Narbe, Tat im Gedächtnis der Welt, Buch des Spielers. Zurück:
        // die Verben, die Taten der Welt vorher → nachher und die Lesung des Nexus danach (`leistung.nexus`).
        const n = Math.max(1, Math.min(24, Number(a[0]) || 1));
        const zielW = opt("--ziel");
        const ziel = zielW ? zielW.split(",").map(Number) : null;
        if (ziel && !(ziel.length === 2 && ziel.every(Number.isFinite))) throw new Absage(`hand: --ziel erwartet x,z, nicht „${zielW}“`);
        const um = Number(opt("--um", "3"));
        const rechts = argv.includes("--rechts"), sprint = argv.includes("--sprint");
        o = await evalRuf(`return (async function hand(r, n, ziel, um, rechts, sprint) {
            const st = r.state, pm = st.playerMesh.position, bild = () => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
            const taten = () => (st.worldMeta.taten || []).length;
            const [vorher, blick, verben, lauf] = [taten(), [st.yaw, st.pitch], [], st.verbTafel && st.verbTafel.sprint];
            const [zx, zz] = ziel || [pm.x, pm.z];
            try {
                for (let i = 0; i < n; i++) {
                    const w = (i / n) * 2 * Math.PI, x = zx + um * Math.sin(w), z = zz + um * Math.cos(w);
                    const c = st.camera.position, y = r.getTerrainHeightAt(x, z);
                    st.yaw = Math.atan2(x - c.x, z - c.z);
                    st.pitch = Math.atan2(y - c.y, Math.hypot(x - c.x, z - c.z));
                    await bild();
                    const hit = r._raycastWorldHit(30);
                    if (rechts && st.verbTafel) st.verbTafel.sprint = sprint;
                    const ok = rechts ? r.tryMousePlace() : r.tryMouseBreak();
                    const verb = rechts ? (sprint ? "ebnen" : "aufschuetten") : st.player._mausVerb;
                    verben.push({ verb, ok: !!ok, an: hit.hit ? [Math.round(hit.x), Math.round(hit.z)] : null, boden: +r.getTerrainHeightAt(x, z).toFixed(2) });
                }
            } finally {
                [st.yaw, st.pitch] = blick;
                if (rechts && st.verbTafel) st.verbTafel.sprint = lauf;
            }
            return { verben, taten: [vorher, taten()], nexus: r._nexusKennwert() };
        })(r, ${n}, ${JSON.stringify(ziel)}, ${um}, ${rechts}, ${sprint})`);
    } else if (cmd === "eval") {
        o = await evalRuf(a[0]);
        // DAS LESEN GEHÖRT NEBEN DIE REIHE (fluss 24; Meister 5.12.: Lese-evals von 0,3 s warteten 18–41 s hinter probe und bild): wartete
        // ein eval spürbar und lief kurz, sagt die Antwort den Griff, der neben der Reihe läuft — die Art erklärt der Rufer, nie die Tür
        if (o && o.wartete > 2000 && o.ms - o.wartete < 1500) console.error(`TÜR: dein eval wartete ${(o.wartete / 1000).toFixed(1)} s in der Reihe und lief ${((o.ms - o.wartete) / 1000).toFixed(1)} s — liest er nur, ruf \`lies "<code>"\`: er läuft neben jedem Akt`); // prettier-ignore
    }
    // `lies "<code>"` (auch `lesen`): ein eval, der die Welt nur LIEST — neben dem haltenden Akt, nie in der Reihe (Leser/Schreiber
    // getrennt: SQLite WAL „readers do not block writers and a writer does not block readers“; CDP: Runtime.evaluate neben einem
    // laufenden Bild). Die Art steht am Griff, nie geraten am Text
    else if (cmd === "lesen" || cmd === "lies") {
        // `lies "<code>" --uhr <h>` liest die Welt zur Stunde h (werk23, `UHR_WEG`): ein Akt der Tür, die Uhr danach wie vorher + Lauf
        o = await rufe("/lesen", { code: a[0], ...(stundeWort() != null ? { stunde: stundeWort() } : {}), ...(saisonWort() ? { saison: saisonWort() } : {}) });
        stundeZeile(o);
        if (o && o.lies) console.error(`LIES ${tuerOrt("/lesen")} dein ${o.lies.n}. Lese-Ruf an dieser Tür, zusammen ${o.lies.ms} ms der Welt (\`/akt\` → lesen)`);
    }
    // `lebewesen tier|leib [<art|name>] [--sied <Siedlung>]` (werk 31): DER EINE FINDER als Lese-Ruf — jedes Tier in jedem Weg der Welt
    // (Leib, Satz, Feld, Gespann, Instanz, Bestand), jeder Bewohner an seinem Leib oder Ort zur Stunde, nächste zuerst, je Weg gezählt;
    // derselbe Text, den Schau und Porträt fahren (scripts/lib/lebewesen.cjs)
    else if (cmd === "lebewesen") {
        if (!/^(tier|leib|leichnam)$/.test(a[0] || "")) throw new Absage("lebewesen tier|leib|leichnam [<art|name|beruf>] [--sied <Siedlung>] — der EINE Finder der Lebewesen (deutsch, Kern oder Seele), `leichnam` die Toten mit Stunde und Gradtagen"); // prettier-ignore
        const frage = { art: a[0], wer: a.slice(1).join(" "), sied: opt("--sied") || null };
        const code = `const L = (${LEBEWESEN})(r, ${JSON.stringify(frage)}, r.state.playerMesh.position); const je = {}; for (const k of L) je[k.namen[2] || k.namen[0]] = (je[k.namen[2] || k.namen[0]] || 0) + 1; const wege = {}; for (const k of L) wege[k.weg] = (wege[k.weg] || 0) + 1; const schilder = L.map((k) => k.name); return { n: L.length, ohneOrt: L.ohneOrt || 0, doppelt: L.doppelt || [], bruch: L.kennungBruch || [], schildDoppelt: schilder.filter((x, i) => schilder.indexOf(x) !== i).length, je, wege, erste: L.slice(0, 12).map((k) => [k.name, k.weg, k.abstandM + " m", Math.round(k.x) + " " + Math.round(k.z), k.nah ? "nah" : k.steht ? "gezeichnet" : "ungezeichnet", k.fell == null ? "" : k.fell ? "Fell an" : "Fell aus", k.drinnen ? "drinnen" : ""].filter(Boolean).join(" · ")), schau: ${frage.wer ? `(() => { const D = (${SCHAU_DING_TEXT})(${JSON.stringify(`${frage.sied ? frage.sied + ":" : ""}${frage.art} ${frage.wer}`)}); delete D.ding; return D; })()` : "null"} };`; // prettier-ignore
        const L = await rufe("/lesen", { code, name: "lebewesen" });
        if (!L || !L.ergebnis) throw new Error(`lebewesen: die Seite antwortete nicht — ${String((L && L.fehler) || JSON.stringify(L)).slice(0, 300)}`);
        const E = L.ergebnis;
        console.log(`LEBEWESEN ${frage.art} „${frage.wer || "alle"}“${frage.sied ? ` in ${frage.sied}` : ""}: ${E.n} gefunden · je Art ${Object.entries(E.je).map(([k, n]) => `${k} ${n}`).join(", ") || "—"} · je Weg ${Object.entries(E.wege).map(([k, n]) => `${k} ${n}`).join(", ") || "—"}${E.ohneOrt ? ` · ${E.ohneOrt} ohne Ort in diesem Takt (die Frist der Ketten, BEWOHNER.woMs — der nächste Takt rechnet sie)` : ""}`); // prettier-ignore
        // DIE EINE IDENTITÄT (werk 32): je Kennung eine Zeile — was die Welt doppelt führt (zwei Leiber einer Kennung, eine Zahl in
        // zwei Listen) und jeder Leib, dessen Kennung nicht die seines Tiers ist, steht ROT beim Namen
        console.log(`  IDENTITÄT: ${E.n} Zeilen je eine Kennung · doppelt geführt ${E.doppelt.length}${E.doppelt.length ? " ROT — " + E.doppelt.slice(0, 4).join(" · ") : ""} · Schilder doppelt ${E.schildDoppelt} · Kennung gebrochen ${E.bruch.length}${E.bruch.length ? " ROT — " + E.bruch.slice(0, 3).join(" · ") : ""}`); // prettier-ignore
        for (const z of E.erste) console.log("  " + z);
        // das Ding der Schau aus DEMSELBEN Text, den die Tür fährt (`schau … --ziel "<art> <wer>"`): Name, Weg, Stufe und die Pose am Lebewesen
        if (E.schau) console.log(`  SCHAU --ziel: ${E.schau.fehler || `${E.schau.name} · ${E.schau.weg} · ${E.schau.steht ? "steht (feine Stufe)" : E.schau.gezeichnet ? "gezeichnet, ohne feine Stufe — die Schau tritt an die Pose" : "ungezeichnet — die Schau geht hin"} · Pose ${Object.values(E.schau.pose).join(" ")}`}`); // prettier-ignore
        return;
    }
    else if (cmd === "probe" && SELBST) {
        selbsttestEnde([...gpuSelbsttestAlle(), ...stichSeiteSelbsttest(), ...probeInnenBildSelbsttest().map((x) => "Bild des inneren Akts: " + x)], "das Bild des inneren Akts kommt heim, wie tief die Schau es legt (o.innen.datei · o.innen.innen.datei), mit dem Sprung der Uhr · der Sammler der Seite nur am Wachsen (stichSeiteWahl, Nerv stichSeiteNerv) · die GPU des Akts:die gesunde Schlange ist grün und nennt ihre längste Arbeit mit Aufrufen, Dreiecken, MB und neuen Pipelines, das verlorene Gerät, „Device is lost“ im Akt und ein Auftrag, der die GPU über TdrDelay 2 s hielt, sind ROT, die Schlange über 2 s steht als Zeile mit ihrer Dauer (TdrDelay gilt je Paket), der Auftrag über 500 ms steht ÜBER DEM BAND, der Faden, der hielt, heißt so; zwei Mutanten bestehen nicht (ohne Gerät, das Rot der Schlange)"); // prettier-ignore
        process.exit(0);
    } else if (cmd === "probe") {
        require("./lib/urteil-zeile.cjs").urteiltSelbst(); // der Exit der Probe ist ihr Urteil (wie am Tausch)
        // `probe <datei …> [--port n] [-- bild px py pz lx ly lz … | schirm | karte]`: der Inhalt der Dateien aus DIESEM
        // Baum geht in die Welt, der innere Akt fährt, der Kopf der Welt kommt zurück — EIN Türhalt (der Server, `/probe`)
        // DIE PROBE IST KEIN MESS-GRIFF MEHR (fluss 39; einheit 10 fragte 6.12. mit 9 `probe -- eval` je 10–14 s, zwei Tausche je Frage):
        // ihre Antwort trägt Strom, Glieder je Buch und die Maße der Sprossen vorher → nachher (`stromDerTuer`, `masseWechsel`); was
        // dort fehlt, wird ein Maß der Sprosse (`_sprosse`) oder ein Glied (`perfSense`) — der innere Akt `eval` fiel, `bild` und `schirm` bleiben
        const k = argv.indexOf("--");
        const dateien = (k < 0 ? argv.slice(1) : argv.slice(1, k)).filter((x) => !x.startsWith("--") && fs.existsSync(path.join(root, x))).map((x) => x.replace(/\\/g, "/")); // prettier-ignore
        if (!dateien.length) throw new Absage("probe: keine Datei dieses Baums genannt — `probe stamm/<buch>.js` (oder `-- bild …`)");
        const kaltHier = dateien.filter((d) => kaltBuecher().includes(d));
        if (kaltHier.length) kaltNein(`probe: ${kaltHier.join(", ")} tauscht nur kalt (die Naht des Tauschs selbst, stamm/studio-bruecke.js stammTausch) — keine Tür genommen; ${KALT_WEG}`); // prettier-ignore
        const hinten = k < 0 ? [] : argv.slice(k + 1);
        const pos = hinten.slice(1).filter((x, i, arr) => !x.startsWith("--") && !(i > 0 && arr[i - 1].startsWith("--")));
        // DAS PAAR DER PROBE (platz8 A159, Fund platz7 867bceaaf3: `probe … -- bild` legte kein Bild in den Baum, das Paar kostete wieder
        // `tausch` und zurück): vorher dieselbe Pose an der stehenden Welt, nachher der innere Akt auf dem Tausch — beide als Datei dieses
        // Baums (über den Raum reist jede heim, scripts/lib/wort.cjs `rufDatei`), ein rotes als `<datei>-rot.png`
        const paarStamm = hinten[0] === "bild" ? (typeof opt("--datei") === "string" ? path.resolve(opt("--datei")).replace(/\.png$/i, "") : ablage(`${process.env.WERKBANK_AUTOR || "probe"}-probe-${Date.now()}`)) : null; // prettier-ignore
        const paarDatei = (n) => `${paarStamm}-${n}.png`;
        const innen = { bild: () => ({ weg: "/bild", last: { ...bildLast(pos), datei: paarDatei("nachher") } }), schirm: () => ({ weg: "/schirm", last: { regler: opt("--regler"), datei: opt("--datei") } }), karte: () => null, dsl: () => ({ weg: "/dsl", last: { worte: pos } }) }; // prettier-ignore
        if (hinten[0] === "eval") throw new Absage("probe -- eval: die Probe ist kein Mess-Griff (fluss 39) — ihre Antwort trägt Strom, Glieder und die Maße der Sprossen vorher → nachher; was dort fehlt, setze als Maß deiner Sprosse (`_sprosse`) oder als Glied, dann nennt `probe <datei>` es — keine Tür genommen"); // prettier-ignore
        if (hinten[0] && !innen[hinten[0]]) throw new Absage(`probe: der innere Akt „${hinten[0]}“ ist keiner von bild · schirm · karte · dsl`);
        if (hinten[0] === "bild") await WERKBANK_NAMEN.planetStellen("probe"); // (platz6 A134) `--planet` vor dem Tausch, wie am Bild
        const M = jsonLesen("cores.manifest.json");
        const mit = dateien.some((d) => M.some((c) => c.scripts.includes(d))) && !dateien.includes("cores.manifest.json") ? ["cores.manifest.json"] : [];
        let texte = Object.fromEntries(zugReihe([...dateien, ...mit], jsonLesen("cores.manifest.json")).map((d) => [d, fs.readFileSync(path.join(root, d), "utf8")]));
        rufGlied("Texte");
        const reflex = reflexStart(dateien);
        reflex.was = `probe ${dateien.join(" ")}`;
        rufGlied("Reflex-Plan");
        // das Vorher: dieselbe Pose an der Welt ohne den Tausch; ein rotes Vorher ist ein Befund, kein Halt — es steht als `-rot.png` im Paar
        const paarDa = (d) => [d, d.replace(/\.png$/i, "-rot.png")].find((x) => fs.existsSync(x)) || null;
        if (paarStamm) for (const n of ["vorher", "nachher"]) for (const d of [paarDatei(n), paarDatei(`${n}-rot`)]) fs.rmSync(d, { force: true }); // prettier-ignore
        const vorherBild = paarStamm ? await rufe("/bild", { ...bildLast(pos), datei: paarDatei("vorher") }).catch((e) => ({ fehler: e.message })) : null; // prettier-ignore
        if (vorherBild && vorherBild.fehler) console.log(`  VORHER ROT: ${String(vorherBild.fehler).split("\n")[0].slice(0, 300)}`);
        // antwortet die Welt nicht, spricht der Reflex trotzdem, bevor der Fehler fällt (wie am Tausch)
        const t0 = Date.now(); // vom Ruf bis zur Zeile der Strömung (wie am Tausch, `unterStimme`)
        // (platz5 A134, Fund 22c7737cb2) die Linie der Probe ist die Spitze, die `lande` holt (`linieHolen`), ihre Blobs aus diesem Baum
        const fernL = WERKBANK_NAMEN.linieHolen((...a) => gitRuf(...a), ["welt"]);
        if (fernL.fehler || !fernL.spitze.welt) throw new Absage(`probe: die Linie kommt nicht (${fernL.fehler || "die Ferne nennt welt nicht"}) — keine Tür genommen`); // prettier-ignore
        // EIN RUF TRÄGT DEN GANZEN ZUG (platz5 A134, `probeRestNachAnkunft`): kommt ein Kern am Ort neu an, bucht der Ruf die Ankunft
        // und fährt im selben Ruf die Probe des Rests (die Leser des Zugs) — getauscht und im Abnahme-Buch wie jede Probe
        const angekommen = [];
        for (;;) {
            const linie = WERKBANK_NAMEN.probeLinieWort(fernL.spitze.welt, Object.keys(texte));
            const probeRuf = () => rufe("/probe", { texte, linie, baum: path.basename(root), innen: hinten[0] ? innen[hinten[0]]() : null, ...aufWort() }); // prettier-ignore
            o = await probeRuf().catch(async (e) => {
                await reflex.bericht;
                throw e;
            });
            // DIE PROBE MISST VON DER LINIE (platz6 A117, `probeQuer`): die Tür rechnet `von` und die Linie aus EINER Rechnung und nimmt nichts,
            // wo die Welt quer trägt (A116: b54f6fa6 statt 9baf13fc, drei Proben ohne Beleg) — der Rufer zieht das Quere mit den Texten am Kopf
            // ihrer Linie zurück und ruft die Probe EINMAL neu; ihr `von` ist dann die Linie, und `probe <d> -- bild` ist der EINE Griff
            if (o.quer && o.quer.length) {
                const linieText = (d) => { const g = gitDa("show", `${o.kopf}:${d}`); if (g.status !== 0) throw new Absage(`probe: ${d} am Kopf der Linie ${String(o.kopf).slice(0, 8)} fehlt diesem Baum — \`git fetch origin welt\`, dann noch einmal`); return g.stdout; }; // prettier-ignore
                // (platz1) der Zug trägt sein Ziel wie jeder Zug (werkbank-lande-abnahme.cjs `probeZugWort`, die Wache liest `tauschOhneZiel`)
                const zl = await rufe("/tausch", { ...WERKBANK_NAMEN.probeZugWort(o.quer, linieText, path.basename(root)), ...aufWort(), ...kaltWort() });
                console.log(`PROBE VON DER LINIE · die Tür trug ${o.quer.map((q) => `${q.d} ${String(q.von).slice(0, 8)}`).join(", ")} — der Zug zog sie auf die Linie ${String(o.kopf).slice(0, 8)}${zl.fehler ? ` · ROT: ${zl.fehler}` : ""}`); // prettier-ignore
                if (zl.fehler) throw new Absage(`probe: der Zug auf die Linie brach (${zl.fehler}) — keine Probe gefahren; der Beleg verlangt Linie → Kopf`); // prettier-ignore
                o = await probeRuf();
                if (o.quer && o.quer.length) throw new Absage(`probe: nach dem Zug trägt die Welt noch quer (${o.fehler}) — keine Probe gefahren`);
            }
            rufTuer(o, t0);
            const rest = o.ankunft && !o.rueckRot ? WERKBANK_NAMEN.probeRestNachAnkunft(texte, [...angekommen, ...o.ankunft.dateien], M) : {};
            const weiter = Object.keys(rest).length > 0 && Object.keys(rest).length < Object.keys(texte).length;
            const v = o.vorher || {};
            const n = o.nachher || null;
            console.log(`PROBE ${dateien.join(" ")} aus ${o.baum} am Kopf der Welt ${o.kopf}: getauscht ${(o.tausch || []).join(" · ") || "nichts"} · zurück ${(o.zurueck || []).join(" · ") || "nichts"} · ${o.probeMs} ms im Akt`); // prettier-ignore
            // je Schritt seine Zeit und die Ruhe der Welt in den Zügen (Hülle 21): wo die Probe wartet, steht beim Namen
            if (o.schritte) console.log(`  SCHRITTE ${o.schritte.map(schrittText).join(" · ")} — die Welt ruhte ${(o.stehtMs / 1000).toFixed(1)} s (nur in den Zügen)${o.quittung && o.quittung.ms != null ? ` · Quittung der Fäden ${o.quittung.ms} ms` : ""}${o.boden && o.boden.zeile ? ` · ${o.boden.zeile}` : ""}`); // prettier-ignore
            if (n) console.log(`  Bildzeit ${v.ms} → ${n.ms} ms (Median von 15 Takten)`);
            // was die Naht vor jedem Griff hergab (takt 12, `tauschAbschied`): je hin und zurück belegt vor → nach dem Collector
            if (o.abschied) console.log(`  Speicher hergegeben vor dem Griff: ${o.abschied.map((x) => `${x.wo} ${x.vorMb} → ${x.nachMb} MB (${x.ms} ms)`).join(" · ")}`); // prettier-ignore
            const strom = n ? stromDerTuer(v, n, stromKann(gitDa("diff", "-U3", o.kopf, "--", ...Object.keys(texte)).stdout)) : null;
            for (const z of strom ? strom.zeilen : []) console.log("  " + z.replace(/^STROM(?= ·)/, `STROM probe · ${((Date.now() - t0) / 1000).toFixed(1)} s`));
            for (const z of n ? sprossenWechsel(v.sprossen || [], n.sprossen || []) : []) console.log("  " + z);
            const masse = (s) => (s.sprossenJe || []).map(([id, x]) => [id, ((x && x.masse) || []).map((m) => [m[0], m[1], ""])]); // die Maße der Stimme der Tür (`seitenStimmeSeite`)
            for (const z of n ? masseWechsel(masse(v), masse(n), urteilLeitern(Object.values(texte))) : []) console.log("  " + z);
            const rot = [...(n ? [...stimmeNeu(v, n), ...strom.rot] : []), ...((o.gpu && o.gpu.rot) || []).map((z) => `GPU · ${z}`)];
            for (const z of rot) console.log("  ROT: " + z.split("\n")[0].slice(0, 300));
            if (o.innen) console.log("  " + hinten[0] + ": " + JSON.stringify(o.innen.ergebnis !== undefined ? o.innen.ergebnis : o.innen).slice(0, 2000));
            const innenBild = probeInnenBild(o);
            if (innenBild.stunde) console.log(`  UHR des inneren Akts: ${innenBild.stunde.zeile || JSON.stringify(innenBild.stunde).slice(0, 300)}`);
            if (hinten[0] === "bild" && innenBild.datei) nahtZeile(innenBild.datei);
            if (paarStamm) {
                const pv = paarDa(paarDatei("vorher")), pn = paarDa(paarDatei("nachher")); // prettier-ignore
                const rel = (d) => (d ? path.relative(root, d).replace(/\\/g, "/") : "fehlt");
                console.log(`  PAAR · Bilder ${[pv, pn].filter(Boolean).length} von 2 · vorher ${rel(pv)} · nachher ${rel(pn)}`);
            }
            rufGlied("Urteil");
            if (!weiter) await reflexEnde(reflex.was, reflex, n ? v : null, n);
            rufGlied("Reflex-Ende");
            // DER BELEG DER PROBE (werk 2, das Abnahme-Buch): nur eine grüne Probe, die tauschte, trägt ihre Blobs; ihr Bild ist das des
            // inneren Akts, solange die Welt sie trug — sein `*.abnahme.json` legt die Tür neben das Bild
            if (!o.fehler && !o.rueckRot && !rot.length && !(o.innen && o.innen.fehler) && (o.tausch || []).length) {
                const bild = hinten[0] === "bild" ? innenBild.datei : null;
                const traegt = Object.fromEntries(Object.entries(texte).map(([d, t]) => [d, werkBlob(Buffer.from(t, "utf8"))]));
                abnahmeBuchen({ art: "probe", tuer: PORT, welt: o.kopf, traegt, lebt: true, patch: abnahmePatchGetauscht(traegt, o.kopf), ...(o.von ? { von: o.von } : {}), ...(bild && { bild, abnahme: bild.replace(/\.png$/i, "") + ".abnahme.json" }) }); // prettier-ignore
                console.log(`  ABNAHME-BUCH: ${Object.keys(texte).join(", ")} getauscht${bild ? `, Bild ${bild}` : " — ohne Bild: `lande` nimmt den Kopf erst mit `probe … -- bild …`"}`); // prettier-ignore
            }
            // EIN NEUES GESETZ HAT KEIN VORHER (platz5 A134, Koordinator 14.12.: „der Beleg ist das Studio-Bild und der Selbsttest des
            // Namensraums, nie eine Probe gegen nichts“): kommt ein Kern am Ort neu an, bucht die Probe den Befund mit den Blobs — die Wand
            // (`landeAbnahme`) verlangt für sie das Studio-Bild statt des Welt-Paars
            if (o.ankunft && !o.rueckRot) {
                const traegt = Object.fromEntries(Object.entries(texte).filter(([d]) => o.ankunft.dateien.includes(d)).map(([d, t]) => [d, werkBlob(Buffer.from(t, "utf8"))])); // prettier-ignore
                abnahmeBuchen({ art: "ankunft", tuer: PORT, welt: o.kopf, ankunft: traegt, grund: o.ankunft.grund });
                console.log(`  ANKUNFT: ${o.ankunft.grund} — kein Vorher in derselben Welt; gebucht: ${Object.keys(traegt).join(", ")} — \`lande\` nimmt als Beleg das Studio-Bild dieses Blobs (\`studio <name> sieh\`)${weiter ? ` · derselbe Ruf tauscht und bucht den Rest des Zugs: ${Object.keys(rest).join(", ")}` : ""}`); // prettier-ignore
                if (!weiter) return;
                angekommen.push(...o.ankunft.dateien);
                texte = rest;
                continue;
            }
            if (o.fehler || o.rueckRot || rot.length || (o.innen && o.innen.fehler)) {
                if (o.fehler) console.log("  ROT: " + o.fehler);
                if (o.innen && o.innen.fehler) console.log("  ROT im Akt: " + o.innen.fehler);
                const rb = o.innen && (o.tausch || []).length && WERKBANK_NAMEN.rotBildAus(o.innen.fehler);
                if (rb) abnahmeBuchen({ art: "bild-rot", tuer: PORT, welt: o.kopf, rotBild: rb.rotBild, rot: rb.rot, rotTraegt: Object.fromEntries(Object.entries(texte).map(([d, t]) => [d, werkBlob(Buffer.from(t, "utf8"))])) }); // prettier-ignore
                if (o.rueckRot) console.log("  ROT: " + o.rueckRot);
                process.exit(1);
            }
            return;
        }
    }
    else if (cmd === "pop" && SELBST) return selbsttestEnde([...treueLichtSelbsttest(), ...wurfWechselSelbsttest(), ...kachelLochSelbsttest(), ...groesseWechselSelbsttest(), ...standKontrolleSelbsttest()], "die Treue des Gangs nennt den Lichtmesser beim Namen: den Boden von main (0,3866915 ↔ 0,386436), die Belichtung des Schusses davor und ein Bild ohne `info.licht`; gleiches Licht ist leer — der Wurf der Stufe nennt das getauschte Büschel, nie das, das die Ferne mit dem Auge dazu baut — das Loch der Kachel nennt die, die fehlt und wiederkommt, und die, die bei stehender Welt wegbleibt; nie die am Ring und nie die Kachel der Ferne unter dem Auge — die Größe der Ferne nennt das Büschel, das am Neubau springt (0,4 → 2,5) und die Fracht ohne Zahl, nie das dazu gebaute — die Kontrolle im Stand nennt die Welt, die ohne das Lebende popt, und den blinden Griff");
    else if (cmd === "pop") {
        // DER POP UNTER BEWEGUNG (`popGang`) an der Mess-Wiese im Ego-Auge, 1920 × 1080 — `--eigen` in eigener Welt (`gate:pop`, der
        // Messplatz des GPU-Probe-Dienstes); die Zahl misst, der Richter ist die Station lod.K2#1. Je Schritt die Pop-Pixel, `*` ein
        // Stufen-Wechsel, `+n@d` n Karten-Dinge zum ersten Mal gezeichnet, das nächste in d m
        const halt = await eigeneWelt(["--ort", "wiese"]); // frisch an der Mess-Wiese, wie die Station
        try {
            await rufe("/fenster", { w: 1920, h: 1080 });
            await umstellen({ ort: "wiese", sicht: "ego" });
            o = ergebnis(await evalRuf(`return await (${popGang})(${treueLicht}, ${wurfWechsel}, ${kachelLoch}, ${groesseWechsel});`));
            o.block = ergebnis(await evalRuf(`return await (${SICHT.blockTreue})();`)); // die Blöcke des letzten Bilds (sicht-linse)
            o.bank = await rufe("/gpu-bank", {}); // die GPU-Zeit je Bild am Ende des Gangs (`gpuBank`)
            // DER BAUM VOR DEM ORT (w28-ort-vor-wald): der Sprung an den Messort dorf (590 m, der Dorf-Zug lebt — an der Wiese ruhte er,
            // dort stand kein Ort und kein Wald), dann warten, bis die Orte liegen (`__baumFallWarten`): jeder Baum des Walds, der
            // danach im Laub-Rand fällt, stand vor dem Grund seines Orts — der Pop, den kein Schritt erklärt (`baumFallUrteil`)
            ergebnis(await evalRuf("return __baumFallHaken();"));
            const ab = ergebnis(await evalRuf("return performance.now();"));
            await umstellen({ ort: "dorf" });
            const w = ergebnis(await evalRuf("return await __baumFallWarten();"));
            o.baumFall = Object.assign(ergebnis(await evalRuf(`return __baumFall(${ab});`)), w);
        } finally {
            halt?.();
        }
        const je = (o.schritte || []).map((s) => s.pop + (s.wechsel ? "*" : "") + (s.ein.length ? `+${s.ein.length}@${Math.min(...s.ein)}` : ""));
        if (typeof o.fehler === "string") console.log(`lod.K2#1 ROT — der Gang brach: ${o.fehler}`.slice(0, 590));
        if (je.length) console.log(`lod.K2#1 ${o.anteilJeSekunde <= 0.05 ? "GRÜN" : "ROT"} ${o.anteilJeSekunde} % Pop-Pixel/s (${o.popPixel} px) · ${je.join("/")} · Laub ${o.laub} · dc, Dreiecke ${o.kosten.at(-1)} · GPU ${o.bank.gpuJeFrameMs} ms, CPU ${o.bank.cpuJeFrameMs} ms je Bild`);
        const B = o.block || {}, rot = (B.rot || []).concat(B.fehler ? [B.fehler] : [], B.glieder > 0 ? [] : ["LEER: kein Glied einer Arena der Wahl im Hauptbild"], /^BLIND|^$/.test(B.selbsttest || "") ? [`SELBSTTEST ${B.selbsttest || "fehlt"}`] : []);
        console.log(rot.length ? `BLOCK-TREUE ROT:\n  ${rot.join("\n  ")}` : `BLOCK-TREUE GRÜN ${B.glieder} Blöcke treu · Selbsttest nennt ${B.selbsttest}`);
        // DAS URTEIL TRÄGT DEN EXIT (w28-probe-urteil): „lod.K2#1 ROT“ stand im Log, `fehler` setzte nur die Block-Treue — GRÜN über ROT
        const pop = je.length && !(o.anteilJeSekunde <= 0.05) ? [`lod.K2#1 ROT ${o.anteilJeSekunde} % Pop-Pixel/s > 0,05`] : [];
        // DER WURF DER STUFE beim Namen (`wurfWechsel`): je neu gebaute Kachel die getauschten Büschel (Schritt:Familie:Kachel −weg/+dazu)
        const L = o.wurf || [];
        if (!Array.isArray(o.wurf)) pop.push("DER WURF DER STUFE: ungemessen");
        else if (L.length) pop.push(`DER WURF DER STUFE: ${L.length} neu gebaute Kacheln werfen an denselben Zellen andere Büschel (${L.slice(0, 4).join(", ")}) — der Wurf liest die Stufe der Chunks`); // prettier-ignore
        console.log(L.length ? `WURF ROT ${L.length} Kacheln` : Array.isArray(o.wurf) ? "WURF GRÜN: jede neu gebaute Kachel wirft dieselben Büschel" : "WURF ungemessen");
        // DIE KACHEL FÄLLT ERST MIT IHREM NACHFOLGER (`kachelLoch`): jede Kachel, die einen Takt fehlte (Schritt:Familie:Kachel ×Takte),
        // im Gang und unter dem Zwang; ein Zwang, den keine Kachel hörte, maß nichts
        const [Z, LO] = [o.zwang || {}, o.loch];
        const je2 = (n) => (LO || []).filter((x) => x.includes(n)).length;
        if (!Array.isArray(LO)) pop.push("DAS LOCH DER KACHEL: ungemessen");
        else if (!Z.ruhe) pop.push("DAS LOCH DER KACHEL: ungemessen — die Welt kam vor dem Zwang nicht zur Ruhe (360 Takte)");
        else if (!(Z.gezwungen > 0)) pop.push(`DAS LOCH DER KACHEL: ungemessen — der Zwang erreichte 0 von ${Z.kacheln} Kacheln`);
        else if (!Z.danach) pop.push("DAS LOCH DER KACHEL: ungemessen — die Welt kam nach dem Zwang nicht zur Ruhe (480 Takte)");
        else if (LO.length) pop.push(`DAS LOCH DER KACHEL: ${LO.length} Kacheln fielen vor ihrem Nachfolger (Nähe ${je2(":n:")}, Ferne ${je2(":f:")}, Streu ${je2(":s:")} — ${LO.slice(0, 5).join(", ")})`); // prettier-ignore
        console.log(!Array.isArray(LO) || !Z.ruhe || !(Z.gezwungen > 0) || !Z.danach ? "LOCH ungemessen" : LO.length ? `LOCH ROT ${LO.length} Kacheln (Nähe ${je2(":n:")}, Ferne ${je2(":f:")}, Streu ${je2(":s:")}) · Zwang ${Z.gezwungen} von ${Z.kacheln}` : `LOCH GRÜN: keine Kachel fehlte einen Takt · Zwang ${Z.gezwungen} von ${Z.kacheln} Kacheln`); // prettier-ignore
        // DIE GRÖSSE DER FERNE AM NEUBAU (`groesseWechsel`): je neu gebauter Kachel der Ferne die Büschel, deren Größe im Stoff springt
        // (Schritt:Kachel:Zelle alt→neu); ohne eine neu gebaute Kachel im Bestand beider Schüsse maß die Linse nichts
        const GR = o.groesse || {};
        if (!(GR.kacheln > 0) || !(GR.bueschel > 0)) pop.push("DIE GRÖSSE DER FERNE: ungemessen — keine neu gebaute Kachel der Ferne stand in beiden Schüssen im Bestand");
        else if (GR.sprung.length) pop.push(`DIE GRÖSSE DER FERNE: ${GR.sprung.length} von ${GR.bueschel} Büscheln springen am Neubau ihrer Kachel (${GR.sprung.slice(0, 4).join(", ")}) — das Gesetz der Ferne liest, was der Neubau ändert`); // prettier-ignore
        console.log(!(GR.kacheln > 0) || !(GR.bueschel > 0) ? "GRÖSSE ungemessen" : GR.sprung.length ? `GRÖSSE ROT ${GR.sprung.length} von ${GR.bueschel} Büscheln` : `GRÖSSE GRÜN: ${GR.bueschel} Büschel in ${GR.kacheln} neu gebauten Kacheln der Ferne halten ihre Größe`); // prettier-ignore
        // DIE KONTROLLE IM STAND (`standKontrolle`): ohne das Lebende popt die stehende Welt 0 Pixel; mit ihm die Zahl, die es je Paar trägt
        const sU = standKontrolle(o.stand);
        if (sU) pop.push(sU);
        console.log(sU ? `STAND ROT: ${sU}` : `STAND GRÜN: 0 px ohne das Lebende (${o.stand.versteckt} Dinge) · mit ihm ${o.stand.mit} px je Paar — es steht in keinem Schuss des Gangs`);
        if (rot.length) pop.push("BLOCK-TREUE ROT"); // ein fremder Block, ein blinder Selbsttest oder kein geprüftes Glied
        // der Baum vor dem Ort nach dem Sprung: ohne seinen Befund (der Gang brach davor) ist er ungemessen — ROT, nie still
        const bf = o.baumFall ? AA.baumFallUrteil(o.baumFall) : { rot: ["BAUM VOR DEM ORT: ungemessen — kein Sprung"], zeile: "" };
        console.log(`lod.K2#1 Baum vor dem Ort ${bf.rot.length ? "ROT" : "GRÜN"}: ${bf.rot.length ? bf.rot.join(" · ") + " — " : ""}${bf.zeile}`); // prettier-ignore
        pop.push(...bf.rot);
        if (pop.length && typeof o.fehler !== "string") o.fehler = pop.join(" · ");
    }
    else if (cmd === "bedienung") o = await rufe("/bedienung", { runden: opt("--runden", 3), staffel: opt("--staffel") });
    else if (cmd === "licht" && hat("tag")) {
        // DIE TAG-ACHSE (S7, W7): je Messort (`--orte`, Standard der Spawn und die Mess-Wiese in Ego; die Sicht nach dem
        // Doppelpunkt, `wiese:third`) die Uhr-Kurve aus dem Ausgabe-Pfad (`__tagKurve`), ihre Nachtastung (`tagFeinUhren`) und ihr
        // Urteil `tagKurveUrteil` (licht-linsen.cjs); `--kurz` und `--eigen` die Wand der Karte, `--ordner d` die Bilder,
        // `--datei f.json` die Messung.
        const halt = await eigeneWelt();
        const welt = {};
        const kurve = (uhren, png, taeter) => evalRuf(`return await __tagKurve(${JSON.stringify({ uhren, png, taeter })});`);
        try {
            for (const wahl of String(opt("--orte", "genesis,wiese")).split(",")) {
                const [ort, sicht = "ego"] = wahl.split(":");
                await umstellen({ ort, sicht });
                const a = await kurve(hat("kurz") ? LL.TAG_UHREN_KURZ : LL.TAG_UHREN, !!opt("--ordner"));
                const m = (welt[wahl] = ergebnis(a));
                for (const z of m.zeilen || []) {
                    if (z.png) pngDatei(path.resolve(opt("--ordner"), `tag-${wahl.replace(":", "-")}-${z.uhr}.png`), z.png);
                    delete z.png;
                }
                const f = m.zeilen && (await kurve(LL.tagFeinUhren(m.zeilen), false)).ergebnis;
                if (f) (m.fein = f.zeilen), Object.assign(m.schreiber, f.schreiber);
                // DER TÄTER-PASS (licht-stetig): an beiden Uhren jedes reißenden Schritts das Bild in seine Beiträge zerlegt
                // (`teile`: Sonne, Wurf, Himmel, Sterne, Lampen unter der gehaltenen Kamera) — das Urteil nennt den Träger der Stufe
                const tu = LL.tagTaeterUhren((m.zeilen || []).concat(m.fein || []));
                const t = tu.length && (await kurve(tu, false, true)).ergebnis;
                if (tu.length) m.taeter = (t && t.zeilen) || []; // ohne Zeilen nennt die Wand die Stufe „ohne Täter-Pass“
                if (t) Object.assign(m.schreiber, t.schreiber);
            }
        } finally {
            if (halt) await halt();
        }
        dateiAb(welt);
        const u = LL.tagKurveUrteil(welt);
        console.log(JSON.stringify(u.kurven, null, 1));
        // je Ort die sechs Zahlen und sein Urteil in EINER Zeile (der Probe-Post liest die Zeilen mit ROT/GRUEN)
        for (const [ort, z] of Object.entries(u.zahlen)) console.log(`TAG ${ort} ${u.befunde.some((b) => b.includes(` ${ort}: `)) ? "ROT" : "GRUEN"}: ${z}`);
        urteilEnde("TAG-ACHSE", u);
    } else if (cmd === "licht" && hat("kontakt")) {
        // DER KONTAKT-SCHATTEN (schatten.K1): `kontaktSicht` an der Platte saat-s7-platte der Prüfbühne je Uhr, das Urteil `kontaktUrteil`
        // (Staffel 1 am Fuß; `--zuwachs` dazu Staffel 2, der Zuwachs je m — der Richter des Gesetzes im `_schattenFilter`: die Text-Probe
        // des Radius fiel mit w12-kontakt-zuwachs, unter der alten Summe der Radien misst der Zuwachs am Mittag 0,503 cm je m, ROT beim
        // Namen). Bühne und Platte stehen EINMAL vor den Uhren (die Uhr springt in der Sicht): je Uhr zwei Umstellen kosteten an der
        // Radeon drei kalte Ringe, 17,9 s
        const fehl = LL.kontaktSelbsttest();
        console.log(`KONTAKT Selbsttest ${fehl.length ? "ROT: " + fehl.join(" | ") : "4/4"}`);
        if (fehl.length || SELBST) process.exit(fehl.length ? 1 : 0);
        const welt = {};
        const P = require("../spec/pruefbuehne/welt.json").architectures.find((a) => a.id === "saat-s7-platte");
        await umstellen({ ort: "buehne", sicht: "ego" });
        await umstellen({ x: P.position.x, z: P.position.z - 8 });
        for (const uhr of opt("--uhr", "0.5").split(",").map(Number)) {
            const o = { uhr, png: !!opt("--bilder"), platte: P.id };
            const m = (welt[uhr] = ergebnis(await evalRuf(`return await (${LL.kontaktSicht})(${JSON.stringify(o)});`)));
            for (const [pose, p] of Object.entries(m?.posen || {}))
                if (p.png) pngDatei(path.resolve(opt("--bilder"), `kontakt-${uhr}-${pose}.png`), p.png), delete p.png;
        }
        const rot = Object.entries(welt).flatMap(([uhr, m]) => LL.kontaktUrteil(m, hat("zuwachs")).befunde.map((b) => `Uhr ${uhr} ${b}`));
        console.log(JSON.stringify(welt, null, 1));
        endeMit(`KONTAKT ${rot.length ? "ROT: " + rot.join(" | ") : "GRUEN"}`, !rot.length);
    } else if (cmd === "licht" && hat("nacht")) {
        // DIE NACHT-LICHTER (erleben.bild.nacht S1 · S2): je Ort und Sicht `nachtSicht` an der Pose des Spiels um Mitternacht — der
        // Bodenfleck je sichtbarer Quelle in 50 m mit Karte und ohne (der Pool allein), die Kelvin-Farbe je Quelle, die Kosten einer
        // Schrift der Karte; das Urteil `nachtUrteil`, je Ort EINE Zeile `NACHT <ort> ROT|GRUEN:`. `--selbsttest` ohne Welt.
        const fehl = LL.nachtSelbsttest();
        console.log(`NACHT Selbsttest ${fehl.length ? "ROT: " + fehl.join(" | ") : "10/10"}`);
        if (fehl.length || SELBST) process.exit(fehl.length ? 1 : 0);
        const halt = await eigeneWelt();
        const welt = {};
        try {
            const orte = /^[a-z]/.test(opt("--nacht", "")) ? opt("--nacht").split(",") : ["stadt-voll:third", "dorf:third", "wiese:third"];
            for (const wahl of orte) {
                const [ort, sicht = "ego"] = wahl.split(":");
                await umstellen({ ort, sicht });
                const m = (welt[wahl] = ergebnis(await evalRuf(`return await (${LL.nachtSicht})(${JSON.stringify({ png: !!opt("--bilder") })});`)));
                if (m.png) pngDatei(path.resolve(opt("--bilder"), `nacht-${wahl.replace(":", "-")}.png`), m.png), delete m.png;
            }
        } finally {
            if (halt) await halt();
        }
        dateiAb(welt);
        const u = LL.nachtUrteil(welt);
        console.log(JSON.stringify(welt, null, 1));
        for (const [ort, z] of Object.entries(u.zahlen)) console.log(`NACHT ${ort} ${u.befunde.some((b) => b.startsWith(`${ort}: `)) ? "ROT" : "GRUEN"}: ${z}`);
        urteilEnde("NACHT", u);
    } else if (cmd === "licht" && hat("naesse")) {
        // DIE NÄSSE (wetter.K2): Selbsttest Basis, Nässe ohne Dach, Regen im Haus und nasse Punkte unter dem Dach bei Median 1 (die
        // Gefache von main 5fb21e29: 5 716 von 13 141), nasser Marktstand, helles Regenbild ROT
        const m = (aussen, innen, regenbild, ri = 0, dach = 2, nass = 0) => ({ aussen: { n: 400, verhaeltnis: aussen }, innen: { n: 400, verhaeltnis: innen, nass }, dicht: 1, glanz: 16, regen: { innen: ri, aussen: 9 }, dachBauten: { n: 2, trocken: dach }, regenbild });
        const f = [
            [LL.naesseUrteil({ wiese: m(1.0, null, 1.08) }).befunde.join(), /wiese Nässe porös draußen 1 außerhalb.*Regenbild 1\.08/],
            [LL.naesseUrteil({ dorf: m(0.62, 0.64, 0.7) }).befunde.join(), /dorf innen unter dem Dach 0\.64 außerhalb/],
            [LL.naesseUrteil({ dorf: m(0.62, 1, 0.7, 7, 0, 0.435) }).befunde.join(), /Dach 0\.435 außerhalb.*7 Regen-Punkte innen.*trocken 0\/2/],
            [LL.naesseUrteil({ wiese: m(0.66, null, 0.7), dorf: m(0.62, 1.01, 0.7) }).urteil, "GRUEN"],
            [LL.naesseUrteil({}).urteil, "ROT"],
        ];
        // DAS GESETZ AM STAMM (planet.kopplung.wetter-welt#3): die Formel des Stoffs unter der Zahlen-Algebra im Band von Lekner &
        // Dorf; die Mutante „Albedo zum Quadrat“ (das Gesetz bis main 9502aa0e) ist ROT beim Namen `_naesseGesetz`
        const NG = LL.naesseGesetzAusStamm(root);
        const quadrat = (A, albedo, rauh, metall, w) => ({ faktor: A.mix(A.k(1), albedo, A.mul(w, A.sub(A.k(1), metall))) });
        f.push([LL.naesseGesetzBefunde(NG.gesetz, NG.naesse).join(" | "), ""]);
        f.push([LL.naesseGesetzBefunde(quadrat, NG.naesse).join(" | "), /^_naesseGesetz: Albedo 0\.02 nass × 0\.02, Lekner–Dorf 0\.4\d+.*Luma porös nass\/trocken 0\.2\d* außerhalb/]); // prettier-ignore
        for (const b of LL.naesseGesetzBefunde(NG.gesetz, NG.naesse)) console.log(`NÄSSE GESETZ ROT: ${b}`);
        const fehl = istSoll(f);
        console.log(`NÄSSE Selbsttest: ${f.length - fehl.length}/${f.length}`);
        if (fehl.length || SELBST) process.exit(fehl.length ? 1 : 0);
        const halt = await eigeneWelt();
        const welt = {};
        try {
            // je Ort die Sicht nach dem Doppelpunkt (`wiese:third`, sonst Ego): im Dorf stellt die Probe die Kamera an die Schwelle
            for (const wahl of /^(wiese|dorf)/.test(opt("--naesse", "")) ? opt("--naesse").split(",") : ["wiese", "wiese:third", "dorf"]) {
                const [ort, sicht = "ego"] = wahl.split(":");
                await umstellen({ ort, sicht });
                const lauf = (o) => evalRuf(`return await (${LL.naesseSicht})(${JSON.stringify(o)});`);
                let dach;
                // DIE STÄNDE DES DORFS: am Ort wählt der Spieler das Haus (das nächste mit Hülle und Tür, seine Schwelle) und den
                // nächsten Dach-Bau, dann tritt er an den Dach-Bau (der Dach-Pool trägt die Dächer um ihn) und an die Schwelle. Bis
                // 30.10. kehrte er dazwischen an den Ort zurück, nur um das Haus zu wählen — ein Umstellen mehr, dasselbe Haus
                if (ort === "dorf") {
                    const s = (await lauf({ ort, haus: true })).ergebnis.schwelle;
                    const z = (await lauf({ ort, dach: "ziel" })).ergebnis.ziel;
                    if (z) await umstellen({ x: z[0] + 3, z: z[1] + 3 });
                    dach = z ? (await lauf({ ort, dach: "pruefen" })).ergebnis : { n: 0, trocken: 0 };
                    await umstellen({ x: s[0], z: s[2] });
                }
                const a = await lauf({ ort, png: !!opt("--bilder") });
                welt[wahl] = Object.assign(ergebnis(a), dach && { dachBauten: dach });
                for (const [i, png] of (welt[wahl].png || []).entries())
                    pngDatei(path.resolve(opt("--bilder"), `naesse-${wahl}-${["klar", "frisch", "nass"][i]}.png`), png);
                delete welt[wahl].png;
            }
        } finally {
            if (halt) await halt();
        }
        dateiAb(welt);
        const u = LL.naesseUrteil(welt);
        console.log(JSON.stringify(welt, null, 1));
        urteilEnde("NÄSSE", u);
    } else if (cmd === "licht" && hat("tafeln")) {
        // DIE TAFELN DER ATMOSPHÄRE SIND GEZEICHNET (w28-tafel-ganz): in der Welt am Messort Genesis das Ist jeder Tafel, die Probe der
        // verzögerten Pipeline von Ψ_ms und die Mutante (das alte `_einmalRender`), Urteil `tafelGanzUrteil`; `--selbsttest` ohne Welt.
        selbsttestEnde(LL.tafelGanzSelbsttest());
        if (SELBST) process.exit(0);
        const halt = await eigeneWelt();
        let m;
        try {
            // am Messort steht die Welt (ihre Tafeln, ihr Weltbild) — der Ruf direkt nach dem Start fände die Ziele der Tafeln leer
            await umstellen({ ort: "genesis", sicht: "ego" });
            m = ergebnis(await evalRuf(`return await __tafelGanz(${JSON.stringify({ verzoegert: Number(opt("--verzoegert", 3)) })});`));
        } finally {
            if (halt) await halt();
        }
        dateiAb(m);
        if (m.fehler) throw new Error("TAFELN: " + m.fehler);
        const u = LL.tafelGanzUrteil(m);
        for (const b of u.befunde) console.log("  ROT " + b);
        endeMit(`TAFELN ${u.urteil} · dunkles Ende ${m.dunkel ? `${Number(m.dunkel.sterneLx).toPrecision(3)} lx unter Sternen allein (Soll ${m.dunkel.sollLx}, mit Mond ${Number(m.dunkel.mitMondLx).toPrecision(3)})` : "—"} · Wolke von unten ${JSON.stringify(m.wolke)} · Ist ${JSON.stringify(m.ist.tafeln)} · verzögert ${m.probe.takte} Takte, frisch ${m.probe.frisch} · Mutante leer-frisch im Takt ${m.mutante && m.mutante.frischLeer}`, u.urteil === "GRUEN");
    } else if (cmd === "licht" && hat("luft")) {
        // DIE LUFT IM BILD (ferne-luft): `luftTiefe` vom Hügel am Ort (`--ort`, Standard Genesis: offen) je Uhr der Referenz,
        // zu Mittag dazu vom Gipfel (das Höchste des Gesetzes binnen 3 km, Auge 40 m); das Urteil `luftTiefeUrteil` gegen die
        // externe Referenz spec/farbe/luft-referenz.json. `--wetter <wort>` misst nur vom Hügel die Sicht im Wetter (Ferne K5),
        // mit `--zug` den Wetter-Zug klar → Wort → klar, die Ausgabe-Luma je Sekunde (Licht K5); Urteil `wetterLuftUrteil`.
        const ref = jsonLesen(path.join(__dirname, "../spec/farbe/luft-referenz.json"));
        const fehl = LL.luftTiefeSelbsttest(ref);
        // der Selbsttest: grauer β, Kante 21 %, Linie, leere Messung, Sicht 1800 m, Sprung 0,5 EV/s und der Ton je Pixel beim Namen ROT
        selbsttestEnde(fehl);
        if (SELBST) process.exit(0);
        const halt = await eigeneWelt();
        const seite = async (f, o) =>
            ergebnis(await evalRuf(`const kantenLinie = ${LL.kantenLinie}, luftBetaRef = ${LL.luftBetaRef}, luftAufgeloest = ${LL.luftAufgeloest}, farbTon = ${LL.farbTon}, tonDesBands = ${LL.tonDesBands}; return await (${f})(${JSON.stringify(o)});`));
        const wort = opt("--wetter");
        const zug = wort && argv.includes("--zug");
        const mittag = { ...ref, uhren: [0.5] };
        let m;
        try {
            await umstellen({ ort: opt("--ort", "genesis"), sicht: "ego" });
            m = zug ? { wort, ...(await seite(LL.wetterZug, { wort, sek: 60 })) } : await seite(LL.luftTiefe, { ref: wort ? mittag : ref, augeM: 120, wetter: wort });
            const g = !wort && (await rufe("/eval", {
                code: "const p = r.state.playerMesh.position; let g = [0, 0, -1e9]; for (let x = -3e3; x <= 3e3; x += 50) for (let z = -3e3; z <= 3e3; z += 50) " +
                    "{ const y = r._terrainMacroSurfaceY(p.x + x, p.z + z, false); if (y > g[2]) g = [p.x + x, p.z + z, y]; } return g;",
            })).ergebnis;
            if (g) {
                await umstellen({ x: g[0], z: g[1] });
                m.gipfel = Object.assign({ ort: g.map(Math.round) }, await seite(LL.luftTiefe, { ref: mittag, augeM: 40 }));
            }
        } finally {
            if (halt) await halt();
        }
        dateiAb(m);
        if (m.fehler) throw new Error("LUFT: " + m.fehler);
        const w = wort && LL.wetterLuftUrteil(m, ref);
        if (zug) endeMit(`ZUG ${w.zug.gruen ? "GRUEN" : "ROT"} · Sprung ${JSON.stringify(w.zug.sprung)} EV/s (Soll ≤ ${ref.wetter.zugEvS}) · klar → ${wort} → klar gezogen ${w.zug.gezogen}, ${m.reihe.length} s`, w.zug.gruen);
        if (wort) endeMit(`SICHT ${w.sicht.gruen ? "GRUEN" : "ROT"} · Sicht im Wetter ${wort} ${w.sicht.ist} m (Soll ${ref.wetter.sichtSturmM} ±${ref.wetter.band * 100} %, ${w.sicht.n} Azimute)`, w.sicht.gruen);
        const u = LL.luftTiefeUrteil(m, ref);
        for (const b of u.befunde.map((x) => "ROT " + x).concat(u.offen.map((x) => "OFFEN " + x))) console.log("  " + b);
        endeMit(`LUFT ${u.urteil} · ${Object.entries(u.staffel).map((e) => e.join(" ")).join(" · ")} (offen: ${Object.keys(ref.offen).join(", ")})`, u.urteil === "GRUEN");
    } else if (cmd === "licht" && hat("laub")) {
        // DAS LAUB IM GEGENLICHT: je Art der nächste Baum, der Spieler am Augen-Ort (die Stufe folgt ihm), Gegenlicht
        // gegen Auflicht; das Urteil `laubLichtUrteil` (≥ 1,3, Labor ± 10 % wo gemessen). `--selbsttest` ohne Welt.
        if (SELBST) {
            const m = (v) => ({ verhaeltnis: v, gegen: { Y: v }, auf: { Y: 1 }, stoffe: "laub" });
            const fz = (v, dL, dC) => ({ paar: "fern/nah", stufe: "bodenSatz → fern-ring", karte: { verhaeltnis: v, dL, dC } });
            const lu = (welt, labor) => LL.laubLichtUrteil({ welt, labor });
            const f = [
                [lu({ eiche: m(1.4) }).urteil, "GRUEN"],
                [
                    lu({ eiche: m(0.3) }).befunde.join(),
                    /eiche: Gegenlicht\/Auflicht 0\.3 < 1\.3/,
                ],
                [lu({ eiche: m(1.4) }, { eiche: { verhaeltnis: 1.0 } }).urteil, "ROT"],
                [
                    lu({ eiche: m(1.4) }, { eiche: { verhaeltnis: 1.35 } }).urteil,
                    "GRUEN",
                ],
                // das Labor misst unter EINEM Licht: gegen die Welt-Seite `sonne`, nie gegen die volle Licht-Kette
                [
                    lu({ eiche: Object.assign(m(1.4), { sonne: { verhaeltnis: 1.0 } }) }, { eiche: { verhaeltnis: 1.4 } }).befunde.join(),
                    /Welt 1 gegen Labor 1\.4 \(nur Sonne\)/,
                ],
                [lu({ birke: { fehler: "keine Laub-Senke" } }).urteil, "ROT"],
                // die Karte gegen ihre Gestalt (A7) — ROT beim Namen
                [lu({ fichte: { stufe: "f:fichte:L1", karte: { verhaeltnis: 1.24, dL: 3.7, dC: 1.4 } } }).befunde.join(), /KARTE fichte: Karte\/Gestalt \(f:fichte:L1\) Luma 1\.24/],
                [lu({ fichte: { karte: { verhaeltnis: 1.04, dL: 0.8, dC: -0.8 } } }).urteil, "GRUEN"],
                // die Karte in der Nacht (F6): ROT beim Namen der Stunde
                [lu({ "fichte@0": { stufe: "f:fichte:L1", karte: { verhaeltnis: 4.737, dL: 16.6, dC: 2.73 } } }).befunde.join(), /KARTE fichte@0: Karte\/Gestalt \(f:fichte:L1\) Luma 4\.737/],
                // ohne das Band die Wirts-Zahlen (Rauheit 0,9, Mikro-Kavität): die Karte nachts 0,544 ihrer Gestalt — ROT nach unten
                [lu({ "fichte@0": { stufe: "f:fichte:L1", karte: { verhaeltnis: 0.544, dL: -3.86, dC: -0.53 } } }).befunde.join(), /KARTE fichte@0: Karte\/Gestalt \(f:fichte:L1\) Luma 0\.544/],
                // die ganze Normale im zum Auge gekippten Rahmen: mittags 1,278 — ROT nach oben
                [lu({ "fichte@0.5": { stufe: "f:fichte:L1", karte: { verhaeltnis: 1.278, dL: 4.21, dC: -1.75 } } }).urteil, "ROT"],
                [lu({ eiche: { karte: { verhaeltnis: 1.02, dL: 0.3, dC: 4.2 } } }).urteil, "ROT"],
                [LL.laubLichtUrteil({}).urteil, "ROT"],
                // DIE FERNE JE STUNDE (F6): Fern-Ring gegen Boden-Satz nachts über Mittag ROT beim Namen
                [lu({ "ring@0.5": fz(1.072, 1.97, -7.21), "ring@0": fz(1.604, 7.04, -4.17) }).befunde.join(), /FERN ring@0: fern\/nah gegen Mittag \(bodenSatz → fern-ring\) Luma 1\.496/],
                [lu({ "ring@0.5": fz(1.038, 0.96, -5.6), "ring@0": fz(1.047, 0.45, -2.82) }).urteil, "GRUEN"],
                [JSON.stringify(lu({ "haus@0.5": fz(0.788, -5.35, -1.7), "haus@0": fz(0.763, -4.17, 1.04) }).zeilen[1]), /"karte":0\.968.*"mittag":0\.788/],
                [lu({ "haus@0": fz(0.763, -4.17, 1.04) }).befunde.join(), /FERN haus@0: ohne die Zeile zu Mittag/],
                // die Krone von oben: Zwei-Strom-Band über der gemessenen Blatt-Albedo
                [LL.kronenReflexionSoll(0.164, [0.5, 1]).join("/"), "0.0705/0.099"],
                [LL.kronenObenUrteil({ welt: { fichte: { oben: { R: 0.08, A: 0.164, tau: [0.5, 1] } } } }).urteil, "GRUEN"],
                [
                    LL.kronenObenUrteil({ welt: { fichte: { oben: { R: 0.15, A: 0.164, tau: [0.5, 1] } } } }).befunde.join(),
                    /fichte: Reflexion 0\.15 außerhalb \[0\.0705, 0\.099\].*besonnte Schale/,
                ],
                [LL.kronenObenUrteil({ welt: { fichte: { oben: { R: 0.03, A: 0.164, tau: [0.5, 1] } } } }).urteil, "ROT"],
                [LL.kronenObenUrteil({ welt: { fichte: { fehler: "keine Laub-Senke" } } }).urteil, "ROT"],
                [LL.kronenObenUrteil({}).urteil, "ROT"],
                ...LL.tagKurveSelbsttest(),
                ...LL.tlqSelbsttest(),
            ];
            const fehl = istSoll(f);
            endeMit(`LAUB-LICHT Selbsttest: ${f.length - fehl.length}/${f.length}`, !fehl.length);
        }
        const welt = {};
        // Das Exemplar je Art: das nächste zum Messort Wiese (spec/profiband/haushalt.json) — derselbe Baum in jedem Lauf.
        // `--ort genesis`: die Bäume der Ankunft (A7, die Karte gegen ihre Gestalt)
        const wiese = require("../spec/profiband/haushalt.json").messorte.find((m) => m.id === (opt("--ort") || "wiese"));
        // `--oben`: dasselbe Exemplar lotrecht von oben, die Reflexion der Krone gegen das Zwei-Strom-Band
        // (`kronenObenUrteil`). Die Arten stehen hinter `--laub`, ohne Liste eiche,birke (ein folgender Schalter ist keine Art).
        const oben = hat("oben");
        const arten = opt("--laub") && !String(opt("--laub")).startsWith("--") ? opt("--laub") : "eiche,birke";
        // DAS SPIEL-AUGE (S2b): `--wechsel f` das Auge im f-fachen Abstand, ab dem das Spiel die Karte zeigt, `--auge h` die
        // Augenhöhe (Ego 1,6 · Third 3,5), `--hang g` ein Exemplar am Hang (Gefälle ≥ g), das Auge talwärts
        // DIE STUNDEN (F6): `--uhr 0.5,0.25,0` misst jede Art je Stunde (Mittag · Dämmerung · Nacht) — die Karte antwortet dem
        // Licht der Uhr wie ihre Gestalt; die Zeile heißt `<art>@<uhr>`
        const uhren = opt("--uhr") === undefined ? [null] : String(opt("--uhr")).split(",").map(Number);
        // DIE FERNE JE STUNDE (F6): zwei Namen der Liste gehen den Weg der Karte (dasselbe Auge, zwei Stufen) — `ring` Boden-Satz
        // gegen Fern-Ring am Messort, `haus` L0 gegen L2 im Spiel-Abstand am Messort dorf (der Dorf-Zug baut es beim Spieler)
        const dorf = require("../spec/profiband/haushalt.json").messorte.find((m) => m.id === "dorf");
        // `--eigen` die Wand der Karte (gate:licht-weg:echt): die Welt als Kind, gestoppt nach der letzten Zeile
        const halt = await eigeneWelt();
        try {
            // DER PLAN JE ART (w4-proben-tempo2, 31.10.): Exemplar und Auge einer Art hängen nie an der Uhr — jede Uhr nach der ersten ruft
            // den Plan nur der Stunde wegen (sein Ruf stellt sie) und schwingt ein, wo der Spieler nach der Zeile davor steht — am Auge des
            // Plans, die Schüsse stellen nur die Kamera (`auge`); bis dahin je Uhr der Gang zum Anker, der Plan samt seinem Einschwingen und
            // der Gang zurück ans Auge
            for (const art of String(arten).split(",")) { let plan = null; for (const uhr of uhren) {
                const zeile = uhr == null ? art : `${art}@${uhr}`;
                // DER LICHTWEG (Licht K3): `panorama`, `feld`, `spiegel` und `wasser` (eine Zahl stellt die Fläche senkrecht, Grad neben
                // der Sonne) — die graue Fläche im Licht der Welt gegen das Licht des Wegs
                if (/^(panorama|feld|spiegel|wasser)\d*$/.test(art)) {
                    if (!Object.keys(welt).length) await umstellen({ ort: "dorf" }); // der Feld-Pass steht erst im Takt
                    welt[zeile] = ergebnis(await evalRuf(`return await __lichtWeg({ weg: "${art}", uhr: ${uhr} });`)); // ein Wurf des Wegs reist als `fehler` beim Namen
                    continue;
                }
                const [haus, boden] = [art === "haus", art === "ring"];
                const anker = haus || boden ? dorf.spieler : wiese.spieler;
                if ((haus || boden) && !(welt[`haus@${uhren[0]}`] || welt[`ring@${uhren[0]}`])) await umstellen({ ort: "dorf" });
                const spiel = `wechsel: ${Number(opt("--wechsel", 0)) || 0}, augeH: ${Number(opt("--auge", 1.7)) || 1.7}, hang: ${Number(opt("--hang", 0)) || 0}, uhr: ${uhr}, haus: ${haus}, boden: ${boden}`;
                const c = `return await __laubGegenlicht(Object.assign({ art: ${JSON.stringify(art)} }, __o));`;
                const ein = () => hat("karte") && rufe("/lauf", { sek: 5, ein: 8, ruhe: 120, regler: "voll" });
                // `--abstand m`: der Augen-Ort so weit vom Fuß (die Stufe folgt dem Spieler: nah L0, weiter L1)
                const planRuf = () => rufe("/eval", { code: `const __o = { plan: true, anker: ${JSON.stringify(anker)}, abstand: ${Number(opt("--abstand", 8)) || 8}, ${spiel} }; ${c}` });
                if (plan) await planRuf(), await ein();
                else {
                    // am Anker stehen: welche Bäume eine nahe Stufe (eine Laub-Senke) tragen, folgt dem Spieler
                    await umstellen({ x: anker[0], z: anker[1] });
                    // die Stufen der Gestalten schwingen ein (nach dem Umstellen fehlt dem Plan der Karte die Laub-Senke)
                    for (let i = 0; i < (hat("karte") ? 6 : 1) && !(plan && !plan.fehler); i++, await ein()) plan = (await planRuf()).ergebnis;
                    if (!plan || plan.fehler) {
                        welt[zeile] = plan || { fehler: "kein Plan" };
                        plan = null;
                        continue;
                    }
                    await umstellen({ x: plan.auge[0], z: plan.auge[1] });
                    await ein();
                }
                // `--karte` (A7): dasselbe Auge, erst die Gestalt in ihrer Stufe, dann die Karte (Schwellen 0,3/0,6 m), danach zurück
                // — auch der Boden: Boden-Satz und Fern-Ring aus dem fernen Auge der Naht (zwei Augen maßen den Blickwinkel mit, Licht K3)
                const k = (n) => evalRuf(`const __o = { ziel: ${JSON.stringify(plan.ziel)}, auge: ${JSON.stringify(boden ? plan.fern : plan.auge)}, karte: ${n}, stufe: ${haus ? (n === 1 ? 0 : 2) : null}, ${spiel} }; ${c}`);
                // `plan.l1` hält das Exemplar im Spiel-Abstand auf L1, 0,6 m jede Krone auf der Karte, null stellt zurück; das Haus: Schuss 1
                // in L0 (`t01`: beide Schwellen über dem Auge), Schuss 2 in L2 (`stufe`, sonst urteilt die Linse laut)
                const stufen = async (t12, t01) => {
                    const D = "const D = r.constructor.LOD_DISTANCES; window.__karteD = window.__karteD || [D.thresh01, D.thresh12];";
                    // die nahen Bäume wählen sofort neu, am Abstand ohne Zustand: die neuen Schwellen sind eine neue Epoche der Grenzen
                    // (`_stufenSchirm` → `_tickArchitectureLOD`, w8-linsen-blick — bis dahin stand das Exemplar im Karten-Schuss auf L0)
                    await evalRuf(t12 == null ? `${D} [D.thresh01, D.thresh12] = window.__karteD; window.__karteD = null; return 1;` : `${D} D.thresh01 = ${t01 == null ? `Math.min(window.__karteD[0], ${t12} / 2)` : t01}; D.thresh12 = ${t12}; return 1;`);
                    await ein();
                };
                if (hat("karte")) {
                    if (haus) await stufen(plan.l1, plan.l1);
                    else if (opt("--wechsel") && !boden) await stufen(plan.l1);
                    // die Gestalt des Exemplars kann noch reisen (L1 im Bau): bis zu drei Läufe mehr, sonst urteilt die Linse laut
                    for (let i = 0; i < 4 && ((await k(1)).ergebnis || {}).fehler; i++) await ein();
                    if (!boden) await stufen(0.6);
                }
                const w = hat("karte")
                    ? (await k(2)).ergebnis
                    : (await evalRuf(`const __o = { ziel: ${JSON.stringify(plan.ziel)}, oben: ${oben} }; ${c}`)).ergebnis;
                if (hat("karte") && !boden) await stufen(null);
                const ordner = opt("--ordner");
                if (w?.karte && ordner)
                    w.karte.png.forEach((p, i) => pngDatei(path.join(ordner, `karte-${zeile}-${i ? "karte" : "gestalt"}.png`), p));
                if (w?.karte) delete w.karte.png;
                if (w?.oben?.png) {
                    if (ordner)
                        pngDatei(path.join(ordner, `krone-${art}-oben.png`), w.oben.png);
                    delete w.oben.png;
                }
                if (w?.gegen)
                    for (const k of ["gegen", "auf"]) {
                        if (ordner)
                            pngDatei(path.join(ordner, `laub-${art}-${k}.png`), w[k].png);
                        delete w[k].png;
                    }
                welt[zeile] = w;
            } }
        } finally {
            if (halt) await halt();
        }
        if (oben) {
            const u = LL.kronenObenUrteil({ welt });
            console.log(JSON.stringify({ welt, zeilen: u.zeilen }, null, 1));
            urteilEnde("KRONE-OBEN", u);
        }
        const u = LL.laubLichtUrteil({ welt });
        // `--datei`: die Welt-Seite für das Labor-Urteil (diag-albedo-tafel.cjs --laub --welt <datei>)
        dateiAb({ welt });
        console.log(JSON.stringify({ welt, zeilen: u.zeilen }, null, 1));
        urteilEnde("LAUB-LICHT", u);
    } else if (cmd === "licht") o = await rufe("/licht", { ist: opt("--ist"), uhr: opt("--uhr") && Number(opt("--uhr")) });
    else if (cmd === "fluss") o = await rufe("/fluss", {});
    else if (cmd === "puffer" && hat("gang")) {
        o = await rufe("/gang", { min: opt("--gang") });
        console.log(JSON.stringify(o, null, 1));
        endeMit(o.urteil && !o.urteil.length ? "GANG GRÜN" : "GANG ROT", o.urteil && !o.urteil.length);
    } else if (cmd === "puffer" && hat("halde"))
        o = await rufe("/halde", { datei: opt("--halde"), tiefe: opt("--tiefe"), top: opt("--top"), tief: argv.filter((x, k) => argv[k - 1] === "--tief") }); // prettier-ignore
    else if (cmd === "puffer") o = await rufe("/puffer", { top: opt("--top") });
    else if (cmd === "wirt" && SELBST) {
        selbsttestEnde(await WW.wirtSelbsttest(), "die Wirt-Wache nennt jeden Haken am Wirt (r, Prototyp, r.state, window) und setzt ihn zurück, die Marke sieht den Kontext, den eine Probe hält, hält sie ihn über der Schwelle, ist der Preis UNGEMESSEN — die Welt, die sie baute, nicht; die Mutante von main (der Haken der Hülle) besteht nicht");
        process.exit(0);
    } else if (cmd === "wirt") o = await rufe("/wirt", { gib: hat("gib"), heap: hat("heap") });
    else if (cmd === "diaet") {
        if (SELBST) {
            const f = DIAET.selbsttest();
            // der Selbsttest: das Diät-Urteil nennt die Wiederholung im Stand, den Refresh ohne Änderung, die Prüfung ohne
            // Meldung und eine blinde Linse beim Namen
            selbsttestEnde(f);
            process.exit(0);
        }
        o = await rufe("/diaet", {
            frames: a[0],
            modus: opt("--modus", "ruhe"),
            grad: opt("--grad"),
            tiere: opt("--tiere", "halten"),
        });
        if (o?.urteil) endeMit(o, !o.urteil.length);
    } else if (cmd === "stand")
        o = await rufe("/stand", {
            n: a[0],
            ein: opt("--ein"),
            ruhe: opt("--ruhe"),
            regler: opt("--regler", "voll"),
            tiere: opt("--tiere", "frei"),
            sim: opt("--sim"),
        });
    else if (cmd === "zaehlen")
        o = await rufe(
            "/zaehlen",
            Object.assign(
                { alle: hat("alle") },
                a.length >= 6 ? { px: a[0], py: a[1], pz: a[2], lx: a[3], ly: a[4], lz: a[5] } : {}
            )
        );
    else if (cmd === "weg") {
        // der Weg des Speichers (H8) · die Runde des Speichers (dieselbe Runde zweimal, Zensus an der Start-Pose)
        const o = await require("./lib/speicher-proben.cjs").wegFahrt({ umstellen, rufe });
        endeMit(o.text, o.gruen);
    } else if (cmd === "band") {
        o = await rufe("/band", {
            ort: opt("--ort"),
            datei: opt("--datei"),
            proben: opt("--proben"),
            capMs: opt("--cap") ? Number(opt("--cap")) * 1000 : undefined,
        });
        if (o?.tabelle) endeMit(o.tabelle + "\n\n" + (o.datei || ""), o.urteil === "GRUEN" && (!o.stempel || o.stempel.urteil === "GRUEN"));
    } else if (cmd === "ratsche") {
        // DIE RATSCHE AUS EINER SERIE (nur Node): ≥ 4 eingeschwungene Band-Messungen aus Erst- UND Zweit-Boot an EINEM Ort ×
        // Gerät × Sicht und EINER Version; die Hülle zieht nur bei sauberer LINSE nach (setzt, senkt, hebt nie), `--neu`
        // ist der RE-MINT. Die Serie: jede .json der Befehlszeile (`--neu` ist ein Schalter ohne Wert).
        const dateien = argv
            .slice(1)
            .filter((x) => /\.json$/i.test(x))
            .map((f) => path.resolve(f));
        const laeufe = dateien.map((f) => {
            const j = jsonLesen(f);
            const e = Array.isArray(j.schritte) ? j.schritte.find((x) => x.name === "band") : null;
            return e ? e.ergebnis?.messung || null : j;
        });
        const neu = hat("neu");
        const nurVram = opt("--nur") === "vram";
        const fehler = [];
        if (laeufe.length < 4) fehler.push(`${laeufe.length} Läufe — die Serie braucht mindestens vier`);
        const eins = (name, werte) => {
            const w = [...new Set(werte)];
            if (w.length !== 1 || w[0] == null) fehler.push(`${name} ${w.join(" / ") || "?"} — die Serie steht an EINEM ${name}`);
            return w[0];
        };
        const ortId = eins("Ort", laeufe.map((u) => (u ? u.ort : null)));
        const geraet = eins("Gerät", laeufe.map((u) => (u?.geraet ? u.geraet.schluessel : null)));
        const sicht = eins("Sicht", laeufe.map((u) => (u ? u.sicht : null)));
        const version = eins("Version", laeufe.map((u) => (u ? u.version : null)));
        if (opt("--ort") && opt("--ort") !== ortId) fehler.push(`--ort ${opt("--ort")}, die Serie steht an ${ortId}`);
        if (fehler.length) endeMit("Ratsche NICHT nachgezogen:\n  " + fehler.join("\n  "));
        const ratscheSpec = BAND.ladeSpec(ortId, { geraet, sicht });
        const { haushalt, ort } = ratscheSpec;
        const alt = BAND.ratscheVon(ratscheSpec);
        if (!alt) endeMit(`Ratsche NICHT nachgezogen: ${ratscheSpec.ratscheDatei} fehlt — jeder Ort × Gerät × Sicht trägt seine Datei`);
        const ratsche = neu ? BAND.ratscheNeu(alt) : alt;
        const boots = new Set(laeufe.map((u) => u.boot && u.boot.art));
        if (!boots.has("erst") || !boots.has("zweit"))
            fehler.push(`Boot-Arten ${[...boots].join("/")} — Erst- UND Zweit-Boot`);
        laeufe.forEach((u, i) => {
            const n = path.basename(dateien[i]);
            if (!u.roh) fehler.push(`${n}: kein Rohes (eine Messung vor der Serien-Ratsche)`);
            if (u.echt !== true) fehler.push(`${n}: nicht die echte GPU (start --echt)`);
            if (u.amMessort !== true) fehler.push(`${n}: nicht am Messort ${ort.id} ${ort.ortPose ? "(Pose aus dem Plan)" : ort.spieler.join(" ")}`);
            // Die Orts-Wache: der Lauf stand im Zustand des Orts (Aufstellung, Dorf-Zug, Ort-Takt, Blick, Sicht).
            for (const f of BAND.ortGestellt(ort, u.zustand, sicht)) fehler.push(`${n}: ${f}`);
            if (!u.messung || u.messung.eingeschwungen !== true) fehler.push(`${n}: nicht eingeschwungen`);
        });
        if (fehler.length) endeMit("Ratsche NICHT nachgezogen:\n  " + fehler.join("\n  "));
        const h = BAND.bandHuelle(laeufe.map((u) => u.roh));
        const u = BAND.bandUrteil(Object.assign({ haushalt, ratsche: alt, ort, ratscheDatei: ratscheSpec.ratscheDatei }, h));
        Object.assign(u, { messung: null, boot: null });
        console.log(BAND.bandTabelle(u));
        // `--nur vram` zieht nur den Speicher nach: dann zählen nur die Speicher-Befunde der LINSE; der Re-Mint lässt die
        // Ratschen-Zeilen der alten Ratsche aus (er ersetzt sie), Haushalt, Namen und Lecks nie.
        const linse = (u.rot || []).filter((r) => ["unbenannt", "haushalt", "ratsche", "leck"].includes(r.art));
        const sperrt = nurVram ? BAND.vramBefunde(u) : neu ? linse.filter((r) => r.art !== "ratsche") : linse;
        if (sperrt.length) endeMit("\nRatsche NICHT nachgezogen: LINSE ROT — erst die Befunde heilen:\n  " + sperrt.map((r) => r.text).join("\n  "));
        const r = BAND.ratscheNachziehen(
            ratsche,
            u,
            {
                datum: new Date().toISOString(),
                version,
                ort: ort.id,
                geraet,
                geraetText: laeufe[0].geraet.text,
                sicht,
                eingeschwungen: true,
                neu: neu || undefined,
                laeufe: laeufe.length,
                boots: laeufe.map((x) => x.boot.art + "/" + x.boot.ladungen),
                dateien: dateien.map((d) => path.basename(d)),
            },
            opt("--nur")
        );
        // Was der Re-Mint HEBT, steht beim Namen (der Commit trägt es): jede Zeile über der alten Ratsche.
        const hebt = [];
        if (neu)
            for (const [id, rz] of Object.entries(r.ratsche.klassen))
                for (const [p, z] of Object.entries(rz))
                    for (const g of ["befehle", "dreiecke"]) {
                        const a0 = ((alt.klassen[id] || {})[p] || {})[g];
                        if (z[g] != null && a0 != null && z[g] > a0) hebt.push(`${id}.${p}.${g} ${a0} → ${z[g]}`);
                    }
        BAND.schreibeRatsche(ratscheSpec.ratscheDatei, r.ratsche);
        endeMit(
            `\nRatsche ${ratscheSpec.ratscheDatei} (Ort ${ort.id} × ${geraet} × ${sicht}, V${version}) ` +
                `${neu ? "NEU GEMINTET" : "nachgezogen"} (${r.aenderungen.length}): ${r.aenderungen.join(" · ") || "nichts fiel"}` +
                (neu ? `\nDer Re-Mint hebt ${hebt.length} Zeilen: ${hebt.join(" · ") || "keine"}` : ""),
            true
        );
    } else if (cmd === "lauf" && opt("--buehne")) {
        // DIE ISOLIERTE BÜHNE DER HERDE (`lauf --buehne herde [--art wolf] [--kontakt] [--ordner d] [--eigen]`): die Probe herde-bild der
        // Familie gate:kreatur-takt (scripts/lib/kreatur-proben.cjs — derselbe Wurf, derselbe Takt, die Kamera H 40 m quer, der Fahrplan
        // stehen → äsen → ziehen → flucht) in der laufenden Welt; `--kontakt` schießt je Zustand drei Bilder im Ausgabe-Pfad (Schirm-Größe,
        // die Tiere frei) von H und je eines von der nahen Kamera N und fügt den Kontaktbogen (je Zustand die Zeile H, darunter N).
        // Abgelegt: kontakt-<art>.jpg, die zwölf Bilder H, die zwölf N (-nah), mess-<art>.json (S1–S5 mit Einheit).
        // Exit 1 nur, wenn die Bühne selbst nicht misst (Wurf, Bewegung, Bilder); das Soll S1–S5 steht als Zeile, ROT ist der Stand.
        if (opt("--buehne") !== "herde") endeMit(`--buehne kennt „herde“, nicht „${opt("--buehne")}“`);
        const KP = require("./lib/kreatur-proben.cjs");
        const art = opt("--art", "hirsch") === "wolf" ? "wolf" : "hirsch";
        const halt = await eigeneWelt();
        const t0 = Date.now();
        // die EINE Warte der Familie (diag-kreatur-takt `bereit` + `einschwingen`): erwacht samt Voxel-Worker, dann steht die Welt
        const a1 = await rufe("/eval", {
            name: "herdeBild",
            code: `if (!window.__fehlt) { ${require("./lib/welt-boot.cjs").CODE_OF_SEITE} } await window.__weltDa((r) => r.state.voxelWorkerReady); await window.__weltStehtNach(() => { try { r._gameLoopTick(performance.now()); } catch {} }); return await (${KP.KREATUR_PROBEN_SRC})(r, T, ${JSON.stringify({ proben: ["herde-bild"], art, bilder: hat("kontakt") })});`, // prettier-ignore
        });
        if (halt) halt();
        const z = ergebnis(a1)["herde-bild"];
        if (!z || z.fehler) endeMit(`BÜHNE ROT: ${z ? z.fehler : JSON.stringify(a1).slice(0, 600)}`);
        const ordner = path.resolve(opt("--ordner") || ablage(`herde-${art}-${Date.now()}`));
        fs.mkdirSync(ordner, { recursive: true });
        const jpgAb = (datei, url) => fs.writeFileSync(path.join(ordner, datei), Buffer.from(url.split(",")[1], "base64"));
        for (const b of z.jpg || []) jpgAb(`bild-${art}-${b.zustand}-${b.t}s.jpg`, b.jpg);
        for (const b of z.jpgNah || []) jpgAb(`bild-${art}-${b.zustand}-${b.t}s-nah.jpg`, b.jpg);
        if (z.bogen) jpgAb(`kontakt-${art}.jpg`, z.bogen);
        const u = KP.urteil("herde-bild", z);
        const mess = Object.assign({}, z, { jpg: undefined, jpgNah: undefined, bogen: undefined, wandMs: Date.now() - t0, urteil: u.ok ? "GRÜN" : "ROT", befunde: u.grund ? u.grund.split(" · ") : [] }); // prettier-ignore
        jsonAb(path.join(ordner, `mess-${art}.json`), mess);
        const zeile = (s) => mess.befunde.filter((b) => b.startsWith(s + ":") || b.startsWith(s + " "));
        for (const s of ["S1", "S2", "S3", "S4", "S5"]) {
            const rot = zeile(s);
            const ungemessen = s === "S5" && art !== "wolf";
            console.log(`${s} ${ungemessen ? "ungemessen (S5 urteilt --art wolf)" : rot.length ? "ROT — " + rot.join(" · ") : "GRÜN"}`);
        }
        console.log(`BÜHNE ${z.n}/${z.soll} ${z.art}, Bewegung ${z.bewegungM} m, Stufen äsen Leib ${z.phasen[1].leib} · Satz ${z.phasen[1].satz} · fern ${z.phasen[1].fern}, ${z.ms} ms ohne Bilder, ${z.schussMs} ms Bilder → ${ordner}`); // prettier-ignore
        const kaputt = [
            z.n !== z.soll && `der Wurf trägt ${z.n} von ${z.soll}`,
            !(z.bewegungM > 1) && `die Tiere stehen (Bewegung ${z.bewegungM} m)`,
            hat("kontakt") && !(z.bogen && z.jpg.length === 12 && (z.jpgNah || []).length === 12) && `der Bogen trägt ${(z.jpg || []).length} von 12 Bildern H und ${(z.jpgNah || []).length} von 12 N`,
        ].filter(Boolean);
        endeMit(kaputt.length ? `BÜHNE ROT: ${kaputt.join(" · ")}` : "BÜHNE GRÜN — sie misst; das Soll S1–S5 steht oben", !kaputt.length); // prettier-ignore
    } else if (cmd === "lauf") {
        if (SELBST) {
            selbsttestEnde([...ZL.zweiGipfelSelbsttest(), ...ZL.belegungSelbsttest(), ...buehneSelbsttest(), ...nahFolgtSelbsttest(), ...schussSelbsttest().map((x) => "Schuss: " + x), ...(await AA.ersterTaktSelbsttest()).map((x) => "Erster Takt: " + x), ...(await AA.fristAbPoseSelbsttest()).fehler.map((x) => "Frist ab Pose: " + x), ...(await AA.abgabeRennenSelbsttest()).fehler.map((x) => "Abgabe: " + x), ...AU.baenderSelbsttest().map((x) => "Bänder: " + x), ...AU.himmelSchwarzSelbsttest().map((x) => "Himmel: " + x), ...AU.ankunftImBlickSelbsttest().map((x) => "Ankunft im Blick: " + x)], "die Pass-Teilung trennt zwei Gipfel " +
                "(rein = der untere, anteilOben genau) und lässt einhöckrige Pässe ganz; die Belegung nennt eine Pflicht-Last je " +
                "Bild beim Klassen-Namen über dem Boden des Geräts (Spiel ohne Last auf einem schnellen und einem langsamen GRÜN, mit 1,0 ms " +
                "Last auf beiden ROT, mit 0,3 ms GRÜN, ohne Leer-Messung UNGEMESSEN beim Namen) und lässt vertagbare Zeitgeber im " +
                "Bild-Fenster GRÜN; die Bühne stellt n Tiere im Ring auf Land, " +
                "füllt nur auf und bricht ohne Platz laut; der Schuss lässt die Leiber am Auge wählen (der Schuss ohne _leiberAmAuge ROT)");
            process.exit(0);
        }
        o = await rufe("/lauf", {
            sek: a[0],
            ein: opt("--ein"),
            regler: opt("--regler", "frei"),
            tiere: opt("--tiere", "halten"),
            wetter: opt("--wetter"),
            ruhe: opt("--ruhe", 0),
            wandern: opt("--wandern"),
            luecke: opt("--luecke", 0),
        });
        if (o.kreis) console.log("KREIS " + JSON.stringify(o.kreis));
        // DIE LÜCKE DER BAHN (`--luecke s` mit `--wandern bahn|fahrt`): je Schuss die Lücke je Kachel gegen dieselbe Pose in Ruhe
        if (o.bahnLuecke) {
            const je = o.bahnLuecke.je, ganz = je.filter((x) => x.luecke <= ZL.LUECKE_SOLL).length;
            console.log("LUECKE " + ganz + " von " + je.length + " Bildern ganz (Lücke je Kachel ≤ " + 100 * ZL.LUECKE_SOLL + " %), max " + (100 * Math.max(0, ...je.map((x) => x.luecke))).toFixed(2) + " % · " + JSON.stringify(je));
        }
        // Die Wetter-Wache (ein Lauf, der das Wetter nicht hält) und die Belegung enden mit Exit 1 und nennen den Täter.
        const rot = [
            o.wetterHalt?.urteil === "ROT" && `WETTER-WACHE ROT: ${o.wetterHalt.taeter.join(" · ")}`,
            // UNGEMESSEN (der Boden des Geräts fehlt) urteilt nicht GRÜN: Exit 1 beim Namen wie ROT
            /^(ROT|UNGEMESSEN)$/.test(o.belegung?.urteil || "") && `BELEGUNG ${o.belegung.urteil}: ${o.belegung.befund}`,
            o.buehnenTiere < Number(opt("--tiere")) && `BÜHNE ROT: ${o.buehnenTiere} von ${opt("--tiere")} Tieren stehen am Ende`,
        ].filter(Boolean);
        if (rot.length) endeMit(JSON.stringify(o, null, 1) + "\n" + rot.join("\n"));
    } else if (cmd === "haenger" || cmd === "takt") {
        // `takt` ist die Takt-Spitze des Gehens (Bahn, 30 s nach 2 s Einschwingen), `haenger` die Hänger über der Schwelle
        const spitze = cmd === "takt";
        if (SELBST) {
            const f = HL.selbsttest();
            // der Selbsttest: die Hänger-Linse nennt Takt-Last, Neben-Last, Collector, GPU-Warten nach synchronen Pipelines und den
            // Auftrag des GPU-Prozesses beim Namen, die Takt-Marken legen die Stichproben der Spur auf die Takte; die Takt-Spitze
            // nennt eine 3-ms-Last je 10. Takt allein beim Namen und ist ohne Last GRÜN, in Fahrt ein computeVertexNormals im Takt
            // beim Namen und einen stehenden Wagen; die Halter der Ankunft nennen jede Aufgabe ≥ 50 ms vor dem ersten Bild mit
            // Funktion und Datei:Zeile, nie eine danach, und sind blind ROT; ein verlorener ProfileChunk reißt keine Linse und
            // steht beim Namen
            selbsttestEnde(f);
            process.exit(0);
        }
        // `--auswerten <x.roh.json>`: ein gesicherter Lauf neu geurteilt (nur Node — eine andere Schwelle, eine neue Linse)
        if (opt("--auswerten")) {
            const { roh, spur } = jsonLesen(opt("--auswerten"));
            const w = HL.linseWerten(roh, spur, { spitze, schwelle: opt("--schwelle"), posten: opt("--posten") });
            console.log(w.tabelle);
            if (w.befunde.length) console.log("\nLINSE ROT:\n  " + w.befunde.join("\n  "));
            process.exit(w.befunde.length ? 1 : 0);
        }
        o = await rufe("/haenger", {
            spitze,
            sek: opt("--sek", a[0] || (spitze ? 30 : undefined)),
            ein: opt("--ein", spitze ? 2 : undefined),
            regler: opt("--regler", "voll"),
            tiere: opt("--tiere", "frei"),
            wetter: opt("--wetter"),
            wandern: opt("--wandern", spitze ? "bahn" : "aus"),
            schwelle: opt("--schwelle", 100),
            posten: opt("--posten"),
            probe: hat("probe"),
            json: opt("--json"),
        });
        if (!o || o.fehler || !o.tabelle) endeMit(o);
        console.log(o.tabelle + "\n\n" + o.datei);
        if (o.befunde.length) console.log("\nLINSE ROT:\n  " + o.befunde.join("\n  "));
        process.exit(o.befunde.length ? 1 : 0);
    } else if (cmd === "schirm") {
        o = await rufe("/schirm", { datei: opt("--datei"), regler: opt("--regler", "frei"), stunde: stundeWort(), saison: saisonWort() });
        stundeZeile(o);
        // DER SCHIRM-ANTEIL DER OBERFLÄCHE vorn (werk 12, scripts/lib/schirm-proben.cjs `oberflaecheAnteil`): jedes Bild nennt, wie
        // viel die Oberfläche von ihm deckt — lesend neben dem Akt, die Tür bleibt, wie sie ist
        const flaeche = await rufe("/lesen", { code: `return (${SP.oberflaecheRechtecke})()`, name: "oberflaeche" }).catch(() => null); // prettier-ignore
        if (flaeche && flaeche.ergebnis && flaeche.ergebnis.teile) console.log(SP.oberflaecheZeile((o.oberflaeche = SP.oberflaecheAnteil(flaeche.ergebnis)))); // prettier-ignore
        // (A100) DIE STREIFEN DES BILDS vorn (Nielsen 1994, Heuristik 1): jeder Streifen der Säule über dem Spiel steht in `rot` beim
        // Namen — der Schirm sagt nie „rot: []“, während das Bild einen roten Streifen trägt (OMEN :4851 13.12.)
        const saeule = await rufe("/lesen", { code: `const s = document.getElementById("kern-banner-saeule"); return s ? [...s.children].map((b) => [b.id, b.textContent]) : [];`, name: "streifen" }).catch(() => null); // prettier-ignore
        const streifen = saeule && Array.isArray(saeule.ergebnis) ? saeule.ergebnis : null;
        if (streifen) console.log(`STREIFEN ROT ${streifen.length}${streifen.map(([id, t]) => `\n  ${id}: ${String(t).slice(0, 240)}`).join("")}`); // prettier-ignore
        else console.log("STREIFEN ? — die Säule der Seite war nicht lesbar (/lesen)");
        if (o && streifen && streifen.length) o.rot = [...(Array.isArray(o.rot) ? o.rot : []), ...streifen.map(([id, t]) => `STREIFEN ${id}: ${String(t).slice(0, 240)}`)]; // prettier-ignore
        const L = o && o.leiber;
        if (L && L.n) console.log(`LEIBER ${L.ganz ? "GRÜN" : "ROT"}: ${L.n - L.halb} von ${L.n} Leibern näher als ${L.nahM} m ganz (${L.teile} Teile)${L.ganz ? "" : " — " + L.fehlt.join(", ")}`);
        if (L && !L.ganz) endeMit(o, false);
    }
    else if (cmd === "fenster") o = await rufe("/fenster", { w: a[0], h: a[1] });
    else if (cmd === "gpu-bank") o = await rufe("/gpu-bank", { n: a[0], runden: opt("--runden", 3) });
    else if (cmd === "latenz") {
        if (SELBST) {
            selbsttestEnde(HL.latenzSelbsttest(), "das Latenz-Urteil nennt jede fehlende Größe beim Namen"); // ohne Welt: das Urteil
            process.exit(0);
        }
        // die Verzug-Probe (in der Welt): 3 Bilder Verzug im Eingabe-Pfad sind ROT und heben den Median um mindestens 2 Bilder
        const reihe = { proben: opt("--proben", 50), sichten: opt("--sicht", "ego,third"), verben: opt("--verb", "gehen,wechsel") };
        const selbst = hat("verzugprobe"), klein = { proben: 12, sichten: "ego", verben: "gehen" };
        o = await rufe("/latenz", selbst ? klein : reihe);
        const mit = selbst && (await rufe("/latenz", Object.assign({ verzug: 3 }, klein)));
        if (opt("--json")) jsonSchreiben(opt("--json"), selbst ? { ohne: o, mit } : o);
        for (const x of [o, mit].filter(Boolean)) {
            for (const [n, e] of Object.entries(x.reihen || {})) console.log(n, JSON.stringify(e));
            console.log(`LATENZ ${x.urteil} (Bild ${x.bildMs} ms) ${x.rot ? x.rot.join(" · ") : x.fehler}`);
        }
        const g = (x) => ((x.reihen || {})["ego/gehen"] || {}).p50; // ein Lauf mit `fehler` trägt keine Reihe
        const hub = mit && +(g(mit) - g(o)).toFixed(1);
        const gut = selbst ? mit.urteil === "ROT" && hub >= 2 * o.bildMs : o.urteil === "GRÜN";
        if (selbst) console.log(`VERZUGPROBE ${gut ? "GRÜN" : "ROT"}: Verzug 3 Bilder hebt p50 um ${hub} ms ${o.fehler || mit.fehler || ""}`);
        process.exit(gut ? 0 : 1);
    }
    else if (cmd === "zerlegen") {
        const bi = argv.indexOf("--bilder");
        o = await rufe("/zerlegen", {
            runden: opt("--runden"),
            n: opt("--n"),
            nur: opt("--nur"),
            json: opt("--json"),
            bilder: bi < 0 ? false : argv[bi + 1] && !argv[bi + 1].startsWith("--") ? argv[bi + 1] : true,
            selbsttest: SELBST,
            last: opt("--last"),
        });
        if (o?.tabelle) endeMit(o.tabelle + "\n\n" + o.datei + (o.ordner ? "\n" + o.ordner : ""), o.ok);
        if (!o || o.fehler) endeMit(o);
    } else if (cmd === "shader") {
        if (SELBST) {
            const f = SK.selbsttest();
            // der Selbsttest: die Shader-Kosten-Linse zählt Orte, Arten, Arbeit, Rauschen und den Stoff-Graph, das Urteil nennt
            // jeden Bruch
            selbsttestEnde(f);
            process.exit(0);
        }
        o = await rufe("/shader", {
            nur: opt("--nur"),
            top: opt("--top", 30),
            ordner: opt("--ordner"),
            stoff: opt("--stoff"),
            gegen: opt("--gegen"),
            datei: opt("--datei"),
        });
        // Ein Fehler ist nie grün: ohne Tabelle und Urteil endet der Befehl mit Exit 1.
        if (!o || o.fehler || !o.tabelle || !Array.isArray(o.rot)) endeMit(o);
        console.log(o.tabelle + (o.ordner ? "\n" + o.ordner : ""));
        if (o.stoff)
            console.log("\n" + o.stoff.tabelle + "\nBudget " + o.stoff.name + " " + JSON.stringify(o.stoff.budget));
        endeMit(o.rot.length ? "\nROT:\n  " + o.rot.join("\n  ") : "\nGRÜN", !o.rot.length);
    } else if (cmd === "reload") {
        // das Neu-Laden ist der Grund der Strömung (`stromUrteil`: Neu-Laden ja — von Hand), nie ein Sprung der Arbeit
        // der Schalter der Tür ist kein Wort des Grunds (fluss 51: an der 4496 stand „--port 4496 …“ im Buch der Ladungen)
        const grund = argv.slice(1).filter((x, i, a) => x !== "--port" && a[i - 1] !== "--port").join(" ") || "werkbank.cjs reload";
        o = await unterStimme("reload", async () => Object.assign(await rufe("/reload", { grund: { klasse: "von Hand", text: grund } }), { neuGeladen: true, neuLaden: `von Hand: ${grund}` })); // prettier-ignore
    }
    else if (cmd === "stop") o = await rufe("/stop");
    else {
        endeMit(hilfeZu()); // ein unbekannter Befehl: der ganze Kopf (`hilfe`, die EINE Quelle des Gebrauchs)
    }
    // `fehler` als Zeichenkette ist das Versagen des Befehls; als Liste ist es das Konsolen-Buch der Sitzung (pageerror und
    // WebGPU-Meldungen, auch INFO) — ein Buch urteilt nicht, und `[]` ist wahr: status · wache · stand · lauf endeten immer mit 1.
    // `bild --zeit`: die Böe ROT (`zeit.rot`) endet mit Exit 1
    const u = befehlUrteil(o);
    if (u.befund) console.error("ROT: " + u.befund);
    endeMit(o, u.gruen);
}, undefined, () => hilfeZu(argv[0])); // jede Absage: ihre Zeile + die Hilfe des Befehls (scripts/lib/absage.cjs `fangAntwort`)
