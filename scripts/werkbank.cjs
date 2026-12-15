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
// DER GRIFF DES ZUGS DER STATION GESETZT (Koordinator 15.12., frischer Baum AnazhRealm-kette): ein Baum ohne Heim ruft das Gerät
// der Kette (`--geraet`, oben aus HEIM), die Hand bekam nur `--port` und sagte ab („nennt kein Heim … kein --geraet“); ohne eigenes
// `--port` reist keins mit, sonst rief die ferne Hand den Tausch an der Meister-Tür des fernen Geräts (ECONNREFUSED)
function integriereZugGriff(dateien, { baum, port, argv: av }) {
    const g = av.indexOf("--geraet"), geraet = g >= 0 && av[g + 1] ? ["--geraet", av[g + 1]] : []; // prettier-ignore
    const ziel = geraet.length && !av.includes("--port") ? geraet : ["--port", String(port), ...geraet];
    return ["tausch", ...dateien, "--aus", String(baum).replace(/\\/g, "/"), ...ziel];
}
function integriereZugGriffSelbsttest() {
    const f = [], os = require("os"); // prettier-ignore
    const fern = integriereZugGriff(["a.js"], { baum: "C:\\b", port: 4496, argv: ["entwurf", "integriere", "x", "--geraet", "omen"] });
    if (fern.join(" ") !== "tausch a.js --aus C:/b --geraet omen") f.push("zug gesetzt · der Zug eines Baums ohne Heim trägt nicht genau --geraet omen · ist " + fern.join(" ")); // prettier-ignore
    const nah = integriereZugGriff(["a.js"], { baum: "C:/b", port: 4471, argv: ["entwurf", "integriere", "x"] });
    if (nah.join(" ") !== "tausch a.js --aus C:/b --port 4471") f.push("zug gesetzt · der Zug am eigenen Heim trägt nicht --port · ist " + nah.join(" ")); // prettier-ignore
    const beide = integriereZugGriff(["a.js"], { baum: "C:/b", port: 4851, argv: ["--port", "4851", "--geraet", "omen"] });
    if (!beide.includes("--port") || !beide.includes("--geraet")) f.push("zug gesetzt · ein genanntes --port mit --geraet geht verloren · ist " + beide.join(" ")); // prettier-ignore
    const frisch = path.join(os.tmpdir(), "werkbank-frisch-" + process.pid + "-" + Date.now());
    try {
        require("fs").writeFileSync(ablageIn(frisch, "integriere-stand.json"), "{}");
    } catch (e) {
        f.push("ablage · im frischen Baum ohne artifacts/werkbank/ stürzt das Schreiben · ist " + e.code);
    }
    try { require("fs").rmSync(frisch, { recursive: true, force: true }); } catch (e) {} // prettier-ignore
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
    if (cmd === "entwurf" && a[0] === "hebe") {
        const B = require("./lib/brief.cjs"), fs = require("fs"), { execFileSync, spawnSync } = require("child_process"); // prettier-ignore
        const g = a[1];
        if (!g || !/^[a-z0-9][\w-]*$/.test(g)) throw new Absage("entwurf hebe <gegenstand> [--zeile <id>] — der fertige Ordner des freien Entwurfs aus dem Heim als ein Kopf auf die Linie"); // prettier-ignore
        const heim = path.dirname(require("./lib/welt-boot.cjs").klonOrt(root) || root);
        if (path.resolve(heim) === path.resolve(root)) throw new Absage(`entwurf hebe: dieser Baum IST das Heim (${heim}) — der Griff läuft aus einem eigenen Baum, das Heim liest er nur`); // prettier-ignore
        let e = B.entwurfHeimLesen(heim).find((x) => x.gegenstand === g);
        // (platz4, A157) der Ergänzer schreibt keine INDEX-Zeile (fluss lag ergänzt ohne sie): `--zeile <id>` setzt sie im Baum, das Heim bleibt gelesen
        const zArg = argv.includes("--zeile") ? argv[argv.indexOf("--zeile") + 1] : null;
        if (e && !e.zeile && zArg) { const d = new Date(); e = { ...e, zeilen: [zArg], zeile: `${g} · ${zArg} · ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}` }; } // prettier-ignore
        const fehlt =!e ? ["der Ordner"] : [...B.ENTWURF_FERTIG.filter((d) => !fs.existsSync(path.join(heim, B.ENTWURF.ordner, g, d))), ...(e.zeile && e.zeilen.length ? [] : ["die INDEX-Zeile `" + g + " · <Zeilen> · <Datum>`"])]; // prettier-ignore
        if (fehlt.length) throw new Absage(`entwurf hebe ${g}: nicht fertig im Heim ${path.join(heim, B.ENTWURF.ordner, g)} — es fehlt ${fehlt.join(", ")}`); // prettier-ignore
        const vorher = B.entwurfUngehoben(B.entwurfHeimLesen(heim), B.entwurfAmBaum(root)).length;
        fs.cpSync(path.join(heim, B.ENTWURF.ordner, g), path.join(root, B.ENTWURF.ordner, g), { recursive: true });
        const ix = path.join(root, B.ENTWURF.ordner, B.ENTWURF.index);
        const alt = fs.existsSync(ix) ? fs.readFileSync(ix, "utf8") : "";
        if (!alt.split(/\r?\n/).some((z) => z.split(" · ")[0].trim() === g)) fs.writeFileSync(ix, alt.replace(/\s*$/, "\n") + e.zeile + "\n");
        execFileSync("git", ["-C", root, "add", "--", `${B.ENTWURF.ordner}/${g}`, `${B.ENTWURF.ordner}/${B.ENTWURF.index}`]);
        // der Kopf trägt NUR den Ordner und seine Zeile: nichts Neues → schon auf der Linie; fremd Vorgemerktes → erst landen, was es ist
        const im = execFileSync("git", ["-C", root, "diff", "--cached", "--name-only"], { encoding: "utf8" }).split("\n").filter(Boolean);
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
    // (platz3, A119) DIE KETTE ENTWURF → WELT IN EINEM GRIFF: `entwurf integriere <gegenstand> [--saat <n>] [--abstand <m>] [--seite <m>]` fährt
    // Einbau · Bühnen-Datei · Rezept (entwurf-saug.cjs `integriereFest`) · Bild im Studio (`entwurfBild`) · gesetzt vor dem Auge
    // (`spawn_studio` über `/dsl`) · Bild der Welt (`blickBefehl`) und druckt EINE Zeile je Station mit Zahl; die erste, die nicht
    // trägt, hält mit Grund und Datei:Zeile. `entwurf integriere --alle` ist die Tafel der Entwürfe (trocken, ohne Tür) mit dem
    // Gedächtnis der letzten Läufe. Der Griff ruft nur, was steht — kein eigener Setzer, kein eigener Blick
    if (cmd === "entwurf" && a[0] === "integriere") {
        const S = require("./lib/entwurf-saug.cjs"), fs = require("fs"); // prettier-ignore
        if (SELBST) return selbsttestEnde([...S.selbsttest().filter((f) => !f.ok).map((f) => f.name + " · ist " + f.ist), ...integriereZugGriffSelbsttest()], "sechs Stationen tragen still, ein HALT lässt die Stationen dahinter offen, ein HALT ohne Datei:Zeile feuert den Nerv, der Zug eines Baums ohne Heim reist mit --geraet, die Ablage legt ihren Ordner an"); // prettier-ignore
        // (platz3, A128; Koordinator 14.12.: GESETZT endete an der Radeon mit ECONNREFUSED) die Kette setzt in eine HEIM-Welt, nie lokal:
        // ohne Heim des Baums und ohne `--port`/`--geraet` geht jeder Ruf an das erste Gerät der Heim-Tafel, das nicht Meister ist
        // (scripts/lib/brief.cjs HEIM — die Meister-Tür ist nie ein Heim, Kubernetes 2018 NoSchedule), wie `dort --geraet omen`
        if (!argv.includes("--port") && !argv.includes("--geraet") && !process.env.WERKBANK_PORT && !require("./lib/welt-boot.cjs").heimLesen(root)) {
            const H = require("./lib/brief.cjs").HEIM, heim = Object.keys(H.geraete).find((d) => d !== H.meister); // prettier-ignore
            process.argv.push("--geraet", heim.toLowerCase()), argv.push("--geraet", heim.toLowerCase()); // prettier-ignore
            console.error(`HEIM · der Baum trägt kein Heim — die Kette ruft die Tür von ${heim} :${H.geraete[heim]} (scripts/lib/brief.cjs HEIM)`);
        }
        const standDatei = ablage("integriere-stand.json");
        const stand = (() => { try { return JSON.parse(fs.readFileSync(standDatei, "utf8")); } catch (e) { return {}; } })(); // prettier-ignore
        if (a[1] === "--alle" || hat("alle")) {
            const t0 = Date.now();
            const fach = (stand["#fest"] = stand["#fest"] || {});
            let Rs = S.entwuerfe().map((g) => S.integriereErinnert(S.integriereFestGemerkt(g, fach), stand[g]));
            fs.writeFileSync(standDatei, JSON.stringify(stand, null, 1));
            // DIE TAFEL LIVE (A128, Koordinator 14.12.: „der Richter wächst, der Angeklagte war nie im Saal“): `--alle --live [--ohne a,b]`
            // fährt für jeden Entwurf, dessen feste Kette trägt (`integriereLiveWahl`), den Einzelgriff an der Tür — einer nach dem
            // anderen, jeder Lauf tritt ins Buch der Entwürfe, sein Blatt liegt in der Ablage; die Tafel darunter liest die Läufe
            if (hat("live")) {
                const Wl = S.integriereLiveWahl(Rs, String(opt("--ohne", "")).split(",").map((s) => s.trim()).filter(Boolean)); // prettier-ignore
                const durch = argv.slice(1).filter((x, i, arr) => x !== "integriere" && !["--alle", "--live", "--ohne"].includes(x) && arr[i - 1] !== "--ohne"); // prettier-ignore
                for (const b of Wl.bleibt) console.log(`LIVE bleibt  ${b.g} · ${b.grund}`);
                for (const g of Wl.faehrt) {
                    const k = await new Promise((gut) => { const p = require("child_process").spawn(process.execPath, [__filename, "entwurf", "integriere", g, ...durch], { cwd: root, env: process.env, windowsHide: true }), t = []; p.stdout.on("data", (c) => t.push(c)); p.stderr.on("data", () => {}); p.on("close", (code) => gut({ code, aus: Buffer.concat(t).toString("utf8") })); p.on("error", (e) => gut({ code: -1, aus: "", fehler: e.message })); }); // prettier-ignore
                    fs.writeFileSync(ablage(`integriere-${g}-lauf.txt`), k.aus);
                    console.log("LIVE " + (k.aus.split("\n").find((z) => /^INTEGRIERE /.test(z)) || `INTEGRIERE ${g} · der Griff gab keine Zeile${k.fehler ? ": " + k.fehler : ""} (Exit ${k.code})`).trim() + ` · Blatt ${path.relative(root, ablage(`integriere-${g}-lauf.txt`)).replace(/\\/g, "/")}`); // prettier-ignore
                }
                const neu = (() => { try { return JSON.parse(fs.readFileSync(standDatei, "utf8")); } catch (e) { return stand; } })(); // prettier-ignore
                const fachNeu = (neu["#fest"] = neu["#fest"] || {});
                Rs = S.entwuerfe().map((g) => S.integriereErinnert(S.integriereFestGemerkt(g, fachNeu), neu[g]));
                fs.writeFileSync(standDatei, JSON.stringify(neu, null, 1));
            }
            const alt = Rs.filter((R) => R.gemerkt).length;
            return console.log(S.integriereTafel(Rs, Date.now() - t0) + ` · ${alt} von ${Rs.length} feste Ketten aus dem Gedächtnis (Schlüssel: Heim-Bestand, Seite, Bindung, Rezept, Kern, Bühne, Sauger), ${Rs.length - alt} neu gerechnet`); // prettier-ignore
        }
        const g = a[1];
        if (!g) throw new Absage("entwurf integriere <gegenstand>|--alle [--saat <n>] [--abstand <m>] [--seite <m>] — die Kette Entwurf → Welt: Einbau · Bühne · Rezept · Bild im Studio · gesetzt mit Saat · Bild der Welt, je Station eine Zeile mit Zahl"); // prettier-ignore
        const t0 = Date.now();
        const saat = Number(opt("--saat", 7)); // prettier-ignore
        // `--seite <m>` stellt das Werk neben die Blickachse; ohne das Wort weicht die Station selbst einem früheren Werk am selben Fleck
        let seite = Number(opt("--seite", 0));
        // der Abstand ist eine Funktion der Länge L des Kerns (`integriereOrt`: das Werk füllt 40 % der Bildhöhe); `--abstand <m>` setzt ihn von Hand
        let abstand = argv.includes("--abstand") ? Number(opt("--abstand", 6)) : null;
        const sek = (t) => ((Date.now() - t) / 1000).toFixed(1) + " s";
        // `--trocken` entscheidet HIER, einmal für die ganze Kette: kein Einbau, keine Bühne, keine Art, kein Lauf ins Buch — nur das
        // Gedächtnis (integriere-stand.json) und die Blätter der Ablage (A128: `integriere motorrad --trocken` schrieb entwurf-motorrad.js)
        const trocken = hat("trocken");
        // (platz5 A145, kette.md Glied 4) DER ZWEIG GELÄNDE-FORM: eine Seite, deren Welt-Block als VORKOMMEN die Gelände-Form nennt, setzt kein
        // Werk — ihr Ort ist ein Eintrag ihres Buchs (`S.integriereGelaende`: je Art der kleinste Vulkan an Land). Der Griff reist dorthin
        // (`reise B L`), der Rufer der Welt legt (stamm/gelaende-boden.js _gelaendeFormRufen), das Paar gleicher Pose und Stunde: Form
        // nachher, der Ruf ohne Seite (der Kegel des Planeten) vorher — dann `reise heim`. Die Pose: 2,4 R vom Schlot, 0,15 D über dem
        // Gipfel, Sichtfeld 50° (der Kegel füllt ≈ 45° der Breite; Walker 1973 / Wood 1980: H/D ≈ 0,18)
        const GF = S.integriereGelaende(g);
        if (GF) {
            if (GF.fehler) throw new Absage(`INTEGRIERE ${g} · GELÄNDE-FORM · ${GF.fehler}`);
            const orteWort = GF.orte.map((o) => `${o.name} ${o.id} bei ${o.breite} ${o.laenge} (R ${o.R} m, H ${o.H} m)`).join(" · "); // prettier-ignore
            console.log(`GELÄNDE-FORM ${g} · Buch ${GF.buch}: ${GF.eintraege} Einträge, ${GF.gebunden} an Land gebunden · Orte ${orteWort}`);
            if (trocken || !GF.orte.length) return console.log(`INTEGRIERE ${g} · GELÄNDE-FORM · ${trocken ? "trocken · ohne Tür" : "kein Ort an Land"} · ${sek(t0)}`); // prettier-ignore
            // `/lesen` wie `zeig` der Kette: der Weg reist über den Raum an jedes Gerät (`/eval` nicht)
            const evalW = async (code, wie) => { const o = await rufe("/lesen", { code, name: wie }).catch((e) => ({ fehler: e.message })); return o && o.fehler ? { fehler: String(o.fehler).split("\n")[0] } : (o && o.ergebnis) || {}; }; // prettier-ignore
            const STUNDE = 10, B = 1280, H = 720; // eine Stunde für beide Bilder des Paars: Morgenlicht, das Relief wirft Schatten
            const zeilen = [], paare = []; // prettier-ignore
            for (const o of GF.orte) {
                const ts = Date.now();
                const hin = await rufe("/satz", { satz: `reise ${o.breite} ${o.laenge}` }).catch((e) => ({ fehler: e.message }));
                if (hin && hin.fehler) { zeilen.push(`HALT ${o.name} ${o.id} · die Reise: ${String(hin.fehler).split("\n")[0]}`); continue; } // prettier-ignore
                // der Rufer lief bei der Ankunft (`_gelaendeFormStart`); erst sein Ende, dann die Pose aus der Form, die er legte. Den Radius
                // fragt der Griff das Gesetz (der Eintrag des Buchs, R aus der Ableitung des Kerns), nie das Gedächtnis der Form: dessen Gestalt
                // wechselt (Gitter → formPolar 63a1463c69), die Ableitung nicht (rMax = 2 R, stamm/gelaende-boden.js)
                const nach = await evalW(`return Promise.resolve(r._gelaendeFormLauf).then(() => r._gelaendeFormRufen()).then((s) => { const L = r._gelaende(), f = L.erbgut.terme[0].form, GK = globalThis.__gelaendeCore; if (!f) return { stand: s }; const R = ${Number(o.R) || 0}, P = r.state.playerMesh && r.state.playerMesh.position; let ax = P ? P.x - f.x : 0, az = P ? P.z - f.z : 1; const n = Math.hypot(ax, az); if (n < 50) (ax = 0.6), (az = 0.8); else (ax /= n), (az /= n); const D = Math.min(12000, Math.max(1500, 2.4 * R)), hs = GK.hoehe(L, f.x, f.z), cx = f.x + ax * D, cz = f.z + az * D, hc = GK.hoehe(L, cx, cz); return { stand: s, quelle: f.quelle, R: Math.round(R), D: Math.round(D), schlot: Math.round(hs), kamera: [cx, Math.max(hc + 0.2 * D, hs + 0.3 * D), cz], ziel: [f.x, hs, f.z] }; });`, "integriere-gelaende-nachher"); // prettier-ignore
                if (nach.fehler || !nach.kamera) { zeilen.push(`HALT ${o.name} ${o.id} · der Rufer legte keine Form: ${nach.fehler || nach.stand}`); await rufe("/satz", { satz: "reise heim" }).catch(() => null); continue; } // prettier-ignore
                if (!String(nach.quelle).includes(`:${o.id}:`)) zeilen.push(`ROT ${o.name}: die Welt legte ${nach.quelle}, das Buch nannte ${o.id} — der Fang des Orts (planet-core VULKAN_ORT_GESETZ) traf einen anderen Eintrag`); // prettier-ignore
                const Q = { px: nach.kamera[0], py: nach.kamera[1], pz: nach.kamera[2], lx: nach.ziel[0], ly: nach.ziel[1], lz: nach.ziel[2], fov: 50, uhr: STUNDE / 24, stunde: STUNDE, w: B, h: H, wahl: 0, fuss: "false" }; // prettier-ignore
                const dN = ablage(`integriere-${g}-${o.name}-nachher.png`), dV = ablage(`integriere-${g}-${o.name}-vorher.png`); // prettier-ignore
                const bN = await rufe("/bild", Object.assign({ datei: dN }, Q)).catch((e) => ({ fehler: e.message }));
                const ohne = await evalW(`return r._gelaendeFormRufen(true).then((s) => ({ stand: s, form: !!r._gelaende().erbgut.terme[0].form, schlot: Math.round(globalThis.__gelaendeCore.hoehe(r._gelaende(), ${nach.ziel[0]}, ${nach.ziel[2]})) }));`, "integriere-gelaende-vorher"); // prettier-ignore
                const bV = ohne.fehler || ohne.form ? { fehler: ohne.fehler || "der Ruf ohne Seite ließ die Form liegen" } : await rufe("/bild", Object.assign({ datei: dV }, Q)).catch((e) => ({ fehler: e.message })); // prettier-ignore
                // die Form zurück, dann heim: die Reise-Welt steht, wie der Rufer sie legt (Funktion), bis der Spieler geht
                await evalW("return r._gelaendeFormRufen();", "integriere-gelaende-zurueck");
                const heim = await rufe("/satz", { satz: "reise heim" }).catch((e) => ({ fehler: e.message }));
                const da = (d) => (fs.existsSync(d) ? d : fs.existsSync(d.replace(/\.png$/i, "-rot.png")) ? d.replace(/\.png$/i, "-rot.png") : null); // prettier-ignore
                // über den Raum kommt das Bild als eigene Datei hier an (welt-boot `fernDatei`): ihr Pfad steht in der Antwort
                const pN = da((bN && !bN.fehler && bN.datei) || dN), pV = da((bV && !bV.fehler && bV.datei) || dV);
                const lese = (d) => { try { const b = require("./lib/referenz-pose.cjs").bildLesen(fs.readFileSync(d)); return b && !b.fehlt ? b : null; } catch (e) { return null; } }; // prettier-ignore
                const relKB = (d) => `${path.relative(root, d).replace(/\\/g, "/")} (${Math.round(fs.statSync(d).size / 1024)} kB)`;
                const iN = pN && lese(pN), iV = pV && lese(pV);
                // ΔBild: die mittlere Abweichung der Helligkeit zwischen Vorher und Nachher (0–255) — die Form steht im Bild, wenn sie über dem Rauschen liegt
                let dB = null;
                if (iN && iV && iN.w === iV.w && iN.h === iV.h && iN.rgb && iV.rgb) { let s = 0; for (let i = 0; i < iN.rgb.length; i++) s += Math.abs(iN.rgb[i] - iV.rgb[i]); dB = s / iN.rgb.length; } // prettier-ignore
                const traegt = !!(pN && pV) && dB != null && dB > 2;
                paare.push({ name: o.name, id: o.id, vorher: pV && relKB(pV), nachher: pN && relKB(pN), dB, traegt });
                zeilen.push(`${traegt ? "TRÄGT" : "HALT"} ${o.name} ${o.id} · ${nach.stand} · Schlot ${nach.schlot} m mit Form, ${ohne.schlot} m mit Kegel · Pose D ${nach.D} m (R ${nach.R} m), Stunde ${STUNDE} · Paar ${pV ? relKB(pV) : "vorher fehlt (" + ((bV && bV.fehler) || "kein Bild") + ")"} · ${pN ? relKB(pN) : "nachher fehlt (" + ((bN && bN.fehler) || "kein Bild") + ")"} · ΔBild ${dB == null ? "–" : dB.toFixed(1)} · heim ${heim && heim.fehler ? "HALT " + String(heim.fehler).split("\n")[0] : "ja"} · ${sek(ts)}`); // prettier-ignore
            }
            for (const z of zeilen) console.log("  " + z);
            const n = paare.filter((p) => p.traegt).length;
            const akt = await rufe("/akt").catch(() => ({}));
            stand[g] = { schluessel: `gelaendeform:${GF.buch}:${GF.orte.map((o) => o.id).join(",")}`, saat, welt: akt.welt ? String(akt.welt).slice(0, 10) : null, zeit: new Date().toISOString(), s: Math.round((Date.now() - t0) / 100) / 10, stationen: [{ name: "WELT", traegt: n === GF.orte.length, zahl: `${n} von ${GF.orte.length} Orten als Form im Grund · ${paare.map((p) => p.name + " ΔBild " + (p.dB == null ? "–" : p.dB.toFixed(1))).join(" · ")}`, zeile: S.zeileIn("stamm/gelaende-boden.js", /^\s*_gelaendeFormRufen\(ohne = false\)/) }] }; // prettier-ignore
            fs.writeFileSync(standDatei, JSON.stringify(stand, null, 1));
            if (S.integriereLanden(g, stand[g])) console.log(`  DER LAUF STEHT IM BLATT scripts/lib/entwurf-buch/${g}.json — nimm das Blatt in den Zug (git add)`); // prettier-ignore
            console.log(`INTEGRIERE ${g} · GELÄNDE-FORM · ${n} von ${GF.orte.length} Orten tragen die Form im Grund · ${sek(t0)}`);
            if (n < GF.orte.length) process.exitCode = 2;
            return;
        }
        // (platz8 A134, Koordinator 15.12.: „die Kette verlangt Griffe von Hand, die sie selbst nennt, aber nicht fährt“) DER EINGANG DER
        // WELT ZEICHNET SICH: fehlen maske.png oder buehne.json (integriereWeltEingang), fährt die Kette den Griff ihres Halts —
        // `entwurf bild <g>` (werkbank-werk-baum.cjs entwurfBild: Werktisch dieses Baums, sonst das Gerät des Studios) — vor der Rechnung
        if (!trocken && S.integriereWeltEingang(g)) {
            const tb = Date.now();
            const b = await WERKBANK_NAMEN.entwurfBild(g, {}).then((s) => ({ s: String(s || "") }), (e) => ({ f: String((e && e.message) || e).split("\n")[0] })); // prettier-ignore
            const fehlt = S.integriereWeltEingang(g);
            const grund = b.f || (String(b.s).match(/^(?:BEILAGE BLIEB DORT|ABSAGE|BÜHNE FEHLT|ZWEI KAMERAS)[^\n]*/m) || [String(b.s).trim().split("\n").pop()])[0]; // prettier-ignore
            console.log(`ENTWURF BILD ${g} · ${fehlt ? "der Eingang fehlt noch (" + fehlt.split(" — ")[0] + "): " + String(grund).slice(0, 280) : "Maske und Bühne stehen"} · ${sek(tb)}`); // prettier-ignore
        }
        const R = S.integriereFest(g, { trocken });
        const name = JSON.stringify(R.rezept);
        const lies = async (code, wie) => { const o = await rufe("/lesen", { code, name: wie }).catch((e) => ({ fehler: e.message })); return o && o.fehler ? { fehler: String(o.fehler).split("\n")[0] } : (o && o.ergebnis) || {}; }; // prettier-ignore
        const SICHT = `const K = r.state.camera, out = []; for (const o of r.state.scene.children) { const w = o.userData && o.userData.werk; if (!w || w.kind !== "entwurf" || w.preset !== ${name}) continue; let tri = 0, mesh = 0, sig = 0; o.traverse((m) => { if (!m.isMesh || !m.geometry) return; mesh++; const gm = m.geometry, P = gm.attributes && gm.attributes.position; const n = gm.index ? gm.index.count : P ? P.count : 0; tri += (n / 3) * (m.isInstancedMesh ? m.count : 1); if (P && P.array) for (let i = 0; i < P.array.length; i += 97) sig += Math.abs(P.array[i]) * ((i % 7) + 1); const I = m.isInstancedMesh && m.instanceMatrix ? m.instanceMatrix.array : null; if (I) for (let i = 0, e = Math.min(I.length, m.count * 16); i < e; i += 5) sig += Math.abs(I[i]) * ((i % 11) + 1); }); const v = o.position.clone().project(K); out.push({ saat: w.seed, kinder: o.children.length, mesh, tri: Math.round(tri), sig: Math.round(sig * 100), x: +o.position.x.toFixed(2), y: +o.position.y.toFixed(2), z: +o.position.z.toFixed(2), ry: +o.rotation.y.toFixed(4), skala: +o.scale.x.toFixed(4), ab:+K.position.distanceTo(o.position).toFixed(2), naehe: Math.round(o.userData.naehe || 0), L: o.userData.entwurf && o.userData.entwurf.L > 0 ? +(+o.userData.entwurf.L).toFixed(3) : null, laenge: (o.userData.entwurf && o.userData.entwurf.laenge) || null, sx: Math.round((v.x * 0.5 + 0.5) * innerWidth), sy: Math.round((0.5 - v.y * 0.5) * innerHeight), vorn: v.z < 1 }); } const P = r.state.playerMesh && r.state.playerMesh.position, erste = r.state.cameraMode === "first" || !P; const ri = r.state.renderer && r.state.renderer.info && r.state.renderer.info.render; return { n: out.length, werke: out, aufrufe: ri ? (ri.drawCalls != null ? ri.drawCalls : ri.calls) : null, dreieckeSzene: ri ? ri.triangles : null, breit: innerWidth, hoch: innerHeight, fov: K.fov || 60, auge: erste ? K.position.toArray().map((v) => +v.toFixed(2)) : [+P.x.toFixed(2), +(P.y + 1.6).toFixed(2), +P.z.toFixed(2)], gier: r.state.yaw, fuss: P ? [P.x, P.y, P.z] : null };`; // prettier-ignore
        // DIE HAND (scripts/hand.ps1): ein Griff an die Tür des stehenden Wächters, ohne Kind-Prozess an diesem Gerät — dieselbe Antwort {aus, err, code}
        const hand = (worte, fristMs = 150000) => new Promise((gut) => { const tuer = Number(process.env.WERKBANK_HAND) || 4312, koerper = Buffer.from(JSON.stringify({ argv: worte, autor: process.env.WERKBANK_AUTOR || "", baum: root, env: {}, id: require("crypto").randomBytes(16).toString("hex") })); const q = require("http").request({ host: "127.0.0.1", port: tuer, path: "/hand", method: "POST", headers: { "content-type": "application/json; charset=utf-8", "content-length": koerper.length } }, (a) => { const t = []; a.on("data", (c) => t.push(c)).on("end", () => { try { gut(JSON.parse(Buffer.concat(t).toString("utf8") || "{}")); } catch (e) { gut({ fehler: `die Hand an 127.0.0.1:${tuer} antwortete ${a.statusCode} ohne Blatt: ${e.message}` }); } }); }); q.on("error", (e) => gut({ fehler: `die Hand an 127.0.0.1:${tuer} antwortet nicht: ${e.message}` })); q.setTimeout(fristMs,() => q.destroy(new Error("keine Antwort binnen 150 s"))); q.end(koerper); }); // prettier-ignore
        // DIE POSE DES FOTOS (Koordinator 14.12.: „der Umriss neben bild.jpg aus der Pose der Referenz“): buehne.json trägt Kamera und Ziel
        // im Rahmen des Werks (Meter, Fuß im Ursprung) — gedreht um die Drehung des gesetzten Werks und an seinen Ort geschoben, sieht die
        // freie Kamera der Welt (`/bild`) das Werk aus derselben Pose und demselben Sichtfeld wie das Foto; ohne `kamera` rechnet sie aus az/el/abstand
        const buehne = (() => { try { return JSON.parse(fs.readFileSync(path.join(root, "artifacts/entwurf", g, "buehne.json"), "utf8")); } catch (e) { return null; } })(); // prettier-ignore
        const azFoto = buehne && Number.isFinite(+buehne.az) ? (+buehne.az * Math.PI) / 180 : 0;
        const poseImWerk = (w) => {
            if (!buehne || !w) return null;
            const el = ((+buehne.el || 0) * Math.PI) / 180, ab = +buehne.abstand || 0, zi = Array.isArray(buehne.ziel) ? buehne.ziel.map(Number) : [0, 0, 0]; // prettier-ignore
            const k = buehne.kamera && Array.isArray(buehne.kamera.ort) ? buehne.kamera.ort.map(Number) : [zi[0] + ab * Math.sin(azFoto) * Math.cos(el), zi[1] + ab * Math.sin(el), zi[2] + ab * Math.cos(azFoto) * Math.cos(el)]; // prettier-ignore
            const z = buehne.kamera && Array.isArray(buehne.kamera.ziel) ? buehne.kamera.ziel.map(Number) : zi;
            const c = Math.cos(w.ry || 0), s = Math.sin(w.ry || 0), welt = (p) => [w.x + p[0] * c + p[2] * s, w.y + p[1], w.z - p[0] * s + p[2] * c]; // prettier-ignore
            const m = Array.isArray(buehne.mitte) ? buehne.mitte.map(Number) : [0, 0, 0];
            return { kamera: welt(k), ziel: welt(z), mitte: welt(m), fov: +buehne.fov || 27, aspekt: +buehne.aspect || 16 / 9 };
        };
        // DER SCHUSS: die freie Kamera der Tür (`/bild`, scripts/lib/werkbank-starte.cjs) in genau dieser Pose zur Stunde der Station, PNG
        // (der Leser liest JPEG nur im Gleichanteil) — ein ROTES Bild legt die Tür als `*-rot.png` ab, es ist dennoch das Bild der Pose
        // DAS PAAR IN DER AUFLÖSUNG DES FOTOS (platz3, A138; 14.12.: Paar 640 × 360 neben bild.jpg 1920 × 1080 — Streifen und Krume
        // lagen unter einem Bildpunkt): die freie Kamera schießt so breit und hoch wie das Foto, das Urteil liest beide im selben Raster
        const bildVon = (d) => { try { const b = require("./lib/referenz-pose.cjs").bildLesen(fs.readFileSync(d)); return b && !b.fehlt ? b : null; } catch (e) { return null; } }; // prettier-ignore
        const fotoD = path.join(root, "artifacts/entwurf", g, "bild.jpg"), foto = bildVon(fotoD); // prettier-ignore
        // `voll`: das Maß der Datei — `w × h` ist das gelesene Raster (JPEG im Gleichanteil: 1920 × 1080 → 120 × 68, gemessen 14.12.)
        const BILD_B = foto && foto.voll ? foto.voll[0] : 640, BILD_H = foto && foto.voll ? foto.voll[1] : Math.round(640 / ((buehne && +buehne.aspect) || 16 / 9)); // prettier-ignore
        // `paarGrund`: das Bild OHNE Werk ist der Grund des Paars — die Tür legt es auch ROT ab (ein flacher Grund, σ < 4, hielt Station 6), das Urteil trägt das Bild mit Werk
        const schuss = async (d, Q, paarGrund = false) => {
            const rotD = d.replace(/\.png$/i, "-rot.png");
            for (const x of [d, rotD]) fs.rmSync(x, { force: true });
            const o = await rufe("/bild", { px: Q.kamera[0], py: Q.kamera[1], pz: Q.kamera[2], lx: Q.ziel[0], ly: Q.ziel[1], lz: Q.ziel[2], fov: Q.fov, datei: d, uhr: stunde / 24, stunde, w: BILD_B, h: BILD_H, wahl: 0, fuss: "false", paarGrund }).catch((e) => ({ fehler: e.message })); // prettier-ignore
            const da = [d, rotD].find((x) => fs.existsSync(x)) || null;
            return { f: o && o.fehler ? String(o.fehler).split("\n")[0] : "", da };
        };
        // das NEUESTE Werk des Rezepts sichtbar oder nicht: das Bild ohne Werk ist dieselbe Welt, dieselbe Pose, nur ohne dieses Werk (auch sein Schatten fehlt)
        const zeig = (an) => lies(`let l = null; for (const o of r.state.scene.children) { const w = o.userData && o.userData.werk; if (w && w.kind === "entwurf" && w.preset === ${name}) l = o; } if (l) l.visible = ${an ? "true" : "false"}; return { da: !!l };`, "integriere-zeig"); // prettier-ignore
        const pz0 = (v) => Math.round(100 * (+v || 0));
        const relKB = (d) => `${path.relative(root, d).replace(/\\/g, "/")} (${Math.round(fs.statSync(d).size / 1024)} kB)`;
        const letztes = (X) => (X && X.werke && X.werke.length ? X.werke[X.werke.length - 1] : null);
        const bilder = [];
        // 4 STUDIO: das URTEIL DES WERKS (Koordinator 14.12.: „das ist das Foto, nicht das Werk daneben“) — die Reihe des Studios stellt das
        // Werk des Rezepts in die Sicht des Entwurfs neben bild.jpg und rechnet UMRISS und ΔE00 (scripts/lib/referenz-bogen.cjs); die Station
        // liest ihre Zeile REFERENZ. Band: der Umriss deckt ≥ 50 % der Maske (Everingham et al. 2010, IoU > 0,5), ΔE00 steht daneben
        let kisteWerk = 0, dEStudio = null; // prettier-ignore
        // ALLE HALTE IN EINEM RUF (platz5 A134): jede lebende Station fährt, sobald IHR Eingang steht, nicht erst, wenn keine davor hielt —
        // hält ihr Eingang, hält sie mit dessen Ort (`integriereFolgt`); Läufe bis zur vollen Liste eines Kopfs 5 → 1
        const traegt = (n) => !!(R.stationen.find((s) => s.name === n) || {}).traegt;
        if (!trocken && !R.studio) S.integriereFolgt(R, "STUDIO", "BÜHNE");
        else if (!trocken && R.weltEingang) S.integriereFolgt(R, "STUDIO", "WELT"); // der Halter liest den Umriss aus maske.png (werkbank-studio-halter.cjs:931)
        else if (!trocken) {
            const ts = Date.now(), fach = ablage(`integriere-${g}`), studio = R.studio; // prettier-ignore
            fs.mkdirSync(fach, { recursive: true });
            // DIE TÜR WÄHLT DER GRIFF (Koordinator 15.12.: zerfall hielt an :4471, die der Baum platz8 hielt): die Tür dieses Baums, sonst die
            // erste freie (`tuerDesGasts`, derselbe Wähler wie der Gast des Wächters) — `--tuer` nennt sie von Hand
            const T = WERKBANK_NAMEN.STUDIO_TUEREN;
            const wahl = argv.includes("--tuer") ? { tuer: Number(opt("--tuer", 4471)) } : WERKBANK_NAMEN.tuerDesGasts(await Promise.all(Array.from({ length: T.bis - T.von + 1 }, (_, i) => T.von + i).map(async (tuer) => ({ tuer, baum: ((await WERKBANK_NAMEN.studioAkt(tuer, 600).catch(() => null)) || {}).baum || null }))), path.basename(root), "reihe"); // prettier-ignore
            const k = wahl.fehler ? { fehler: wahl.fehler } : await hand(["studio", studio, "reihe", "--tuer", String(wahl.tuer), "--neben", `artifacts/entwurf/${g}/bild.jpg`]); // prettier-ignore
            const text = k.fehler ? String(k.fehler) : [k.aus, k.err].filter(Boolean).join("\n");
            fs.writeFileSync(path.join(fach, "studio.txt"), text);
            const zeilen = text.split("\n").map((z) => z.trim());
            const ref = zeilen.find((z) => /^REFERENZ /.test(z)) || "";
            const zahl = (m) => (m ? Number(String(m[1]).replace(",", ".")) : null);
            const um = zahl(ref.match(/UMRISS (\d+) % gedeckt/)), dE = zahl(ref.match(/FARBE ΔE00 ([\d.,]+)/)); // prettier-ignore
            dEStudio = dE;
            // die Kiste des Werks in Metern („gegen Werk a × b × c m“): die Länge vor dem Setzen, wo der Kern keine nennt
            const ki = ref.match(/gegen Werk ([\d.,]+) × ([\d.,]+) × ([\d.,]+) m/);
            kisteWerk = ki ? Math.max(0, ...ki.slice(1, 4).map((v) => Number(v.replace(",", ".")) || 0)) : 0;
            const quelle = ((text.match(/BILD(?: hier)? ([^\r\n·]+?\.jpe?g)\s*$/im) || [])[1] || "").trim();
            const bild = path.join(fach, "studio-werk.jpg");
            const frisch = !!quelle && fs.existsSync(quelle) && fs.statSync(quelle).mtimeMs >= ts - 2000;
            if (frisch) fs.copyFileSync(quelle, bild), bilder.push(bild);
            const band = 100 * S.ENTWURF_DECKUNG_MIN;
            const fehlt = ((ref.match(/am meisten FEHLT [^·]+/) || [""])[0] || "").trim();
            const masse = ((ref.match(/MASSE [^·]+/) || [""])[0] || "").trim();
            // der Grund ist das Wort des Studios selbst (seine Absage, sein Rot, sein Fehler), nie ein eigener Satz darüber
            // — ein NERV ist ein Zeuge und nie der Grund (14.12.: zwei Halte trugen „NERV kopf-worte“ statt „kein Studio dieses Baums“)
            const dort = (k.fehler ? String(k.fehler).split("\n")[0] : zeilen.find((z) => /^(ABSAGE|ROT|FEHLER|BÜHNE FEHLT|studio: )/.test(z)) || zeilen.find((z) => /Bild lebte NICHT/.test(z)) || "die Reihe des Studios nannte keine Zeile REFERENZ").slice(0, 320); // prettier-ignore
            // warf die Bühne des Entwurfs (eis 14.12.: ReferenceError in entwurf-eis.js:724, das Werk eine schwarze Platte, UMRISS 56 % aus Zufall über
            // dem Band), ist IHR Wurf der Halt mit Datei:Zeile — das rote Wort des Studios, gelesen statt überstimmt
            const wurf = zeilen.filter((z) => /^FEHLER /.test(z)).flatMap((z) => z.replace(/^FEHLER /, "").split(" | ")).find((z) => /\b\w*Error\b.*\bentwurf-[\w-]+\.js:\d+/.test(z)); // prettier-ignore
            if (wurf) S.integriereWeiter(R, "STUDIO", false, "", `die Bühne des Entwurfs warf im Studio ${studio}: ${wurf.slice(0, 280)}${frisch ? " · " + relKB(bild) : ""}`);
            else S.integriereWeiter(R, "STUDIO", um != null && um >= band, `das Werk im Studio ${studio} neben artifacts/entwurf/${g}/bild.jpg: UMRISS ${um} % gedeckt (Band ≥ ${band} %) · ΔE00 ${dE == null ? "?" : String(dE).replace(".", ",")}${masse ? " · " + masse : ""}${kisteWerk > 0 ? ` · Kiste ${kisteWerk.toFixed(2)} m` : ""} · ${frisch ? relKB(bild) : "das Bild der Reihe blieb dort"} · ${sek(ts)}`, um == null ? `${dort} — ${S.zeileIn("scripts/lib/werkbank-studio-halter.cjs", /let sichten = R\.sichten/)}` : `der Umriss des Werks deckt ${um} % der Maske des Entwurfs, das Band liegt bei ${band} % (Everingham 2010)${fehlt ? " · " + fehlt : ""} — ${S.zeileIn("scripts/lib/referenz-bogen.cjs", /UMRISS \$/)}`); // prettier-ignore
        }
        // 5 GESETZT: die Welt kennt das Rezept, ein früheres Werk desselben Rezepts weicht, `spawn_studio` setzt mit Saat, der Bauer kommt
        let W = null;
        // das Bild der Welt und sein Zwilling OHNE Werk (dieselbe Pose, dieselbe Stunde, vor dem Setzen genommen): das Paar der Station WELT
        const datei = argv.includes("--datei") ? path.resolve(String(opt("--datei", ""))).replace(/\.jpe?g$/i, ".png") : ablage(`integriere-${g}-saat${saat}.png`); // prettier-ignore
        // DIE STUNDE DES BILDS (A128): eine Funktion der Sonne des Fotos (`integriereStunde`), gerechnet vor dem Fleck — Fleck, Strahl und Schuss tragen sie
        let fleckWort = "", stunde = S.INTEGRIERE.uhr, stundeQuelle = "", aufrufeVor = null; // prettier-ignore
        // Soll „dieselbe Saat → dieselbe Gestalt, zwei Saaten → zwei“: die Szene trägt jedes gesetzte Werk des Rezepts mit Saat und Gestalt —
        // die Station liest sie nebeneinander, statt eine Reihe zu fahren
        const saaten = (N) => {
            const G = {};
            for (const v of (N && N.werke) || []) (G[v.saat + " bei Nähe " + v.naehe + " px"] = G[v.saat + " bei Nähe " + v.naehe + " px"] || []).push(v.sig);
            return Object.keys(G).map((s) => `Saat ${s} → Gestalt ${[...new Set(G[s])].join(" ≠ ")} (${G[s].length}×)`).join(" · "); // prettier-ignore
        };
        // DIE WELT KENNT DAS REZEPT (Koordinator 15.12. 11:59, Welt-Bilder je Lauf 0 → 1): GESETZT hängt nur an EINBAU und REZEPT — die Bühne
        // des Fotos, das Studio und der Sonnen-Fleck urteilen NEBEN dem Bild, nie als Tor davor (von Hand: zerfall gesetzt in 69,5 ms)
        const festHaelt = ["EINBAU", "REZEPT"].find((n) => !traegt(n));
        if (!trocken && festHaelt) S.integriereFolgt(R, "GESETZT", festHaelt);
        else if (!trocken) {
            const ts = Date.now();
            const rezLesen = () => lies(`const f = r._foundry, rec = f && f.recipes ? f.recipes[${name}] : null; const fx = (rec && rec.fx) || {}; const S = fx.seite && r._entwurfSeiten ? r._entwurfSeiten.get(fx.seite) : null; const B = S ? S.law : fx.kern && globalThis[fx.kern] ? globalThis[fx.kern][fx.buch] : null; let L = null, riss = ""; try { L = B && typeof B.derive === "function" ? B.derive(Object.assign({}, rec.s, { saat: ${saat} })).L : null; } catch (e) { riss = String(e && e.message); } const W = r.constructor, M = !riss && B && typeof W.entwurfMassWelt === "function" ? W.entwurfMassWelt(typeof L === "number" ? L : NaN, fx) : null; if (M) L = M.L; return { laenge: M ? M.laenge : null, s: M ? M.s : null, rezept: !!rec, buehne: fx.buehne || null, seite: S ? fx.seite + " " + S.hash : null, regler: rec && rec.s ? Object.keys(rec.s).length : 0, kern: fx.kern || null, buch: fx.buch || null, buchDa: !!B, L: typeof L === "number" ? L : null, riss, kamera: !!r.state.camera, fov: r.state.camera ? r.state.camera.fov : null, augeH: r.state.camera && r.state.playerMesh && r.state.cameraMode === "first" ? +(r.state.camera.position.y - r.state.playerMesh.position.y).toFixed(2) : null };`, "integriere-rezept");
            let rez = await rezLesen();
            // (platz6, A138) DER ZUG DER STATION: kennt die Welt das Rezept nicht oder schrieb der Einbau eben, trägt die Station Kern, Art und
            // Bühne als EINEN heißen Zug aus diesem Baum an dieselbe Tür (`integriereZug`) und liest das Rezept danach neu — nie mehr „der Zug: tausch …“ als Rat
            // (platz6, A131) DER ANSCHLUSS: liest die Welt die Seite selbst (rez.seite), fährt die Station keinen Zug
            const zugZ = R.anschluss ? null : WERKBANK_NAMEN.integriereZug(R, rez, (d) => fs.existsSync(path.join(root, d)));
            let zugWort = "", zugHalt = ""; // prettier-ignore
            if (zugZ) {
                const tz = Date.now();
                // (platz8, A134) die ladende Welt hält den Zug nicht: die Station wartet unter ihrer Frist und trägt erneut (`integriereZugWartet`)
                let k, text, w, griffe = 0; // prettier-ignore
                while (((k = await hand(integriereZugGriff(zugZ.dateien, { baum: root, port: PORT, argv }), 300000)), griffe++, (text = k.fehler ? String(k.fehler) : [k.aus, k.err].filter(Boolean).join("\n")), (w = WERKBANK_NAMEN.integriereZugWartet(text, Date.now() - tz)))) await new Promise((r) => setTimeout(r, w)); // prettier-ignore
                if (griffe > 1) console.log(`GESETZT · die Welt lud, ${griffe} Griffe in ${sek(tz)}`);
                fs.writeFileSync(ablage(`integriere-${g}-zug.txt`), text);
                const vorRez = rez.rezept;
                rez = await rezLesen();
                zugWort = `der Zug ${zugZ.dateien.join(" ")} trug in ${sek(tz)}${!vorRez && rez.rezept ? `, die Welt kennt ${R.rezept} seitdem` : ""}`;
                // das Urteil am ZUSTAND der Welt, nie am Exit des Griffs (Koordinator 14.12., dritter Halt an GESETZT: der Zug kam an, ein
                // roter Streifen der Welt setzte den Exit): hält, wer danach weder Rezept noch Buch in der Welt findet
                if ((k.fehler || k.code) && !(rez.rezept && rez.buchDa)) zugHalt = `der Zug der Station (tausch ${zugZ.dateien.join(" ")} --aus ${root.replace(/\\/g, "/")}) kam nicht an: ${(text.split("\n").find((z) => /^(ABSAGE|AUSGECHECKT)/.test(z)) || text.split("\n").find((z) => /Absage|verweigert|ABSAGE|ROT|fehlt|nicht/.test(z)) || text.split("\n")[0] || "ohne Wort").trim().slice(0, 280)} — ${S.zeileIn("scripts/lib/werkbank-tausch-aus.cjs", /^function integriereZug/)}`; // prettier-ignore
            }
            const augeH = rez.augeH > 0.3 && rez.augeH < 3 ? rez.augeH : 1.6;
            // DIE SONNE DES ENTWURFS (platz3, A138; 14.12.: zerfall trägt in buehne.json keine Sonne, die Seite el 29° — die Station stand
            // zu Mittag): nennt die Bühne des Fotos keine, gilt die Sonne der Seite (`entwurfBuehne` → buehneZahlen.sonne), EIN Leser
            const sonneE = S.entwurfSonne(g, buehne), ebS = sonneE !== buehne; // prettier-ignore
            const bahn = sonneE && (sonneE.sonne || sonneE.licht) ? await lies(`return (${S.sonneBahnSeite.toString()})();`, "integriere-bahn") : {};
            const St = S.integriereStunde(sonneE, bahn.bahn);
            if (ebS) St.quelle = St.quelle.replace("die Sonne des Fotos", "die Sonne der Seite des Entwurfs");
            (stunde = St.h), (stundeQuelle = St.quelle);
            // `--stunde <h>`: dasselbe Werk zu einer zweiten Welt-Stunde (A128: das Werk steht an zwei Stunden ≥ 4 h auseinander) — die des Fotos nennt die Zeile daneben
            if (argv.includes("--stunde")) (stunde = Number(opt("--stunde", stunde))), (stundeQuelle = `--stunde, das Foto nennt ${St.h} (${St.quelle})`); // prettier-ignore
            const vor = rez.rezept ? await lies(SICHT, "integriere-vorher") : {};
            const vorN = vor.n || 0;
            aufrufeVor = vor.aufrufe == null ? null : vor.aufrufe;
            if (rez.fehler) S.integriereWeiter(R, "GESETZT", false, "", `die Tür ${tuerOrt("/lesen")} antwortet nicht: ${rez.fehler} — ${S.zeileIn("scripts/werkbank.cjs", /cmd === "entwurf" && a\[0\] === "integriere"/)}`); // prettier-ignore
            else if (zugHalt) S.integriereWeiter(R, "GESETZT", false, "", zugHalt);
            else if (!rez.rezept) S.integriereWeiter(R, "GESETZT", false, "", `die Welt ${tuerOrt("/lesen")} kennt ${R.rezept} nicht${zugWort ? " — " + zugWort + ", ihre Brücke las ENTWURF danach nicht" : ""} — ${S.zeileIn("foundry-bruecke.js", /zk\.kern\.ENTWURF/)} (fehlt Namensraum, PARAMETER oder buehne, steht ${R.rezept} in den Zwillingen der Foundry)`); // prettier-ignore
            // die Welt setzt nur, was Buch, Bühne und eine Länge L trägt (`_entwurfSetzen`): dieselben drei Fragen VOR dem Setzen, damit
            // die Haltestelle den wahren Grund am Ort nennt statt „nichts gesetzt“
            else if (!rez.buchDa || (typeof rez.buehne !== "string" && !rez.seite)) S.integriereWeiter(R, "GESETZT", false, "", `die Welt ${tuerOrt("/lesen")} trägt ${!rez.buchDa ? `kein Buch ${rez.kern}.${rez.buch}` : "keine Bühne im Rezept"} — ${S.zeileIn("stamm/feld-dsl.js", /kein Buch " \+ fx\.kern/)} · ${R.kern ? S.zeileIn(R.kern, new RegExp("^\\s*ENTWURF\\s*:\\s*\\{")) : ""}`); // prettier-ignore
            else if (rez.riss) S.integriereWeiter(R, "GESETZT", false, "", `der Kern riss an derive: ${rez.kern}.${rez.buch}.derive(p) → „${rez.riss.slice(0, 120)}“ — die Welt setzt damit nichts, ${S.zeileIn("stamm/feld-dsl.js", /der Kern nennt keine Länge L \(derive\)/)} · derive des Entwurfs: ${S.zeileIn("artifacts/entwurf/" + g + "/index.html", /\bderive\b\s*[(=:]|function\s+derive\b/)}`); // prettier-ignore
            // die Nähe des Werks rechnet die Welt aus seiner Länge L (`entwurfNaehe`): ein derive ohne L setzt nichts (galaxien 15.12.: der
            // /dsl stand 160 s, die Haltestelle nannte „nennt kein Werk“) — der Grund steht VOR dem Wurf, am derive des Entwurfs
            else if (!(rez.L > 0)) S.integriereWeiter(R, "GESETZT", false, "", `${rez.kern}.${rez.buch}.derive(p) und das Rezept (fx.L) nennen keine Länge L (${rez.L}) — die Welt rechnet die Nähe des Werks aus L [m] und setzt ohne sie nichts, ${S.zeileIn("stamm/feld-dsl.js", /der Kern nennt keine Länge L \(derive\)/)} · derive des Entwurfs gibt L zurück: ${S.zeileIn("artifacts/entwurf/" + g + "/index.html", /\bderive\b\s*[(=:]|function\s+derive\b/)}`); // prettier-ignore
            else if (vor.fehler) S.integriereWeiter(R, "GESETZT", false, "", `die Tür ${tuerOrt("/lesen")} liest die Szene nicht: ${vor.fehler} — ${S.zeileIn("scripts/werkbank.cjs", /cmd === "entwurf" && a\[0\] === "integriere"/)}`); // prettier-ignore
            else {
                // DER ORT AUS DEM ENTWURF (Koordinator 14.12.: „wer setzt den Entwurf vor das Auge, und warum in den Schatten auf Stein?“): der
                // Fleck des Worts at_player_forward ist eine Funktion von Fuß und Gier (stamm/feld-dsl.js); die Station rechnet die Flecke vor dem
                // Auge, liest an jedem den GRUND der Welt (`_wegeBelagAt`: Erde · Pflaster · Fahrbahn) und das LICHT zur Stunde der Station (die
                // Richtung der Sonne `_dayNightSunDirection`, ein Strahl je Ecke gegen jedes Gitter, das Schatten wirft) und nimmt den nächsten
                // Fleck auf Erde im vollen Licht — die Referenz liegt im Licht auf Erde; trägt der Ort keine, hält die Station (das Gras
                // verdeckt das Werk: 14.12. Umriss 21 % an 12 m im Rasen); ein früheres Werk desselben Rezepts hält 1,2 m Abstand
                let fleckNot = "";
                const fuss = Array.isArray(vor.fuss) ? vor.fuss : Array.isArray(vor.auge) ? [vor.auge[0], vor.auge[1] - augeH, vor.auge[2]] : null; // prettier-ignore
                let theta = null;
                if (fuss && Number.isFinite(vor.gier) && Array.isArray(vor.auge)) {
                    const sg = Math.sin(vor.gier), cg = Math.cos(vor.gier), ort = (d, s) => [fuss[0] + sg * d - cg * s, fuss[2] + cg * d + sg * s]; // prettier-ignore
                    const ds = abstand != null ? [abstand] : [1, 1.5, 2, 3, 4, 6, 8, 11, 15, 20], ss = argv.includes("--seite") ? [seite] : [0, 1, -1, 2, -2, 3, -3, 5, -5, 8, -8, 12, -12, 16, -16]; // prettier-ignore
                    const kand = ds.flatMap((d) => ss.map((s) => [...ort(d, s), d, s])).filter(([x, z]) => !(vor.werke || []).some((v) => Math.hypot(v.x - x, v.z - z) < 1.2)).map((k) => k.map((v) => +v.toFixed(3))); // prettier-ignore
                    // IN SCHEIBEN (Koordinator 15.12.: zerfall an der OMEN „Execution was terminated“ — der Gang über 150 Flecke, ihre Schattenwerfer
                    // und Strahlen hielt den Haupt-Faden über die Grenze der Wache 1,75 s): je Fleck, Kiste und Strahl gibt er ab (`await __scheibe()`).
                    // DER BODEN IST DAS HÖHENFELD (platz8 15.12., OMEN: `bodenSatz` 436 907 Dreiecke ohne BVH, ein Strahl hielt den Faden 1,8 s am
                    // Stück): der Grund wirft seinen Schatten aus `_bodenSichtAt` (je 0,5 m bis 40 m, 0 ms), nie aus seinem Netz (stamm/siedlung-bauten.js
                    // `name: "bodenSatz"`); Band: Musgrave 1988, Höhenfeld-Raymarch O(Schritte) statt O(Dreiecke)
                    const F = await lies(`return (async () => { const D3 =(typeof T !== "undefined" && T) || window.THREE, K = ${JSON.stringify(kand)}, t0 = performance.now(); if (typeof r._wegeBelagAt !== "function" || typeof r._bodenSichtAt !== "function") return { fehler: "die Welt nennt _wegeBelagAt oder _bodenSichtAt nicht" }; const GS = ${S.integriereGrundSicht.toString()}, KW = (r.constructor.WEGE_KARTE || {}).kantWeich; const out = []; for (const [x, z, d, s] of K) { await __scheibe(); const a = {}; r._wegeBelagAt(x, z, a); const g = GS(a, KW), y = r._bodenSichtAt(x, z); if (Number.isFinite(y)) out.push({ x, z, d, s, y, erde: g.erde, stein: g.stein, rasen: g.rasen, klasse: g.klasse }); } out.sort((a, b) => a.klasse - b.klasse || a.d - b.d || Math.abs(a.s) - Math.abs(b.s)); const wl = globalThis.__weltLicht, sd = wl && D3 && typeof r._dayNightSunDirection === "function" ? r._dayNightSunDirection(wl.sonnenWinkel(${stunde} / 24)).clone().normalize() : null; const LEIB = ${S.integriereLeibWirft.toString()}, FUSS = ${JSON.stringify(fuss)}, LH = ${+(augeH + 0.15).toFixed(2)}; if (!sd) return { flecke: out.slice(0, 1), n: out.length, alle: out.map((f) => f.klasse), sonne: null, ms: Math.round(performance.now() - t0) }; const ohne = new Set(), P = r.state.playerMesh; if (P) P.traverse((o) => ohne.add(o)); const sicht = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }; const m0 = out[0] || { x: 0, z: 0 }, nahe = (o) => { const e = o.matrixWorld.elements; return Math.hypot(e[12] - m0.x, e[14] - m0.z) < 40; }; const sch = []; for (const st = [r.state.scene]; st.length; ) { await __scheibe(); const o = st.pop(); if (o.isMesh && o.castShadow && !o.isInstancedMesh && !o.isSkinnedMesh && !ohne.has(o) && o.name !== "bodenSatz" && nahe(o) && sicht(o)) sch.push(o); for (const c of o.children) st.push(c); } const box = []; for (const o of sch) { await __scheibe(); box.push(new D3.Box3().setFromObject(o)); } const ray = new D3.Raycaster(); ray.far = 40; const geprueft = [], k0 = out.length ? out[0].klasse : 0; let abbruch = 0; for (const f of out) { if (f.klasse !== k0) break; if (performance.now() - t0 > 8000) { abbruch++; continue; } let hell = 0; for (const [dx, dz] of [[0, 0], [0.15, 0.15], [-0.15, 0.15], [0.15, -0.15], [-0.15, -0.15]]) { await __scheibe(); const p = [f.x + dx, f.y + 0.1, f.z + dz]; if (LEIB(p, [sd.x, sd.y, sd.z], FUSS, LH, 0.23)) continue; ray.set(new D3.Vector3(p[0], p[1], p[2]), sd); let zu = false; for (let q = 0.5; q <= 40 && !zu; q += 0.5) { await __scheibe(); const yb = r._bodenSichtAt(p[0] + sd.x * q, p[2] + sd.z * q); if (Number.isFinite(yb) && yb > p[1] + sd.y * q) zu = true; } for (let i = 0; i < sch.length && !zu; i++) { await __scheibe(); if (ray.ray.intersectsBox(box[i]) && ray.intersectObject(sch[i], false).length) zu = true; } if (!zu) hell++; } f.licht = hell / 5; geprueft.push(f); } return { flecke: geprueft, n: out.length, alle: out.map((f) => f.klasse), sonne: [+sd.x.toFixed(3), +sd.y.toFixed(3), +sd.z.toFixed(3)], hoehe: +((Math.asin(Math.max(-1, Math.min(1, sd.y))) * 180) / Math.PI).toFixed(1), schatten: sch.length, abbruch, ms: Math.round(performance.now() - t0) }; })();`, "integriere-fleck"); // prettier-ignore
                    const fl = (F && F.flecke) || [];
                    // die Referenz liegt auf ERDE (bild.jpg): ALLE Erd-Flecke sind geprüft, der beste gilt — das meiste Licht, dann der
                    // nächste, dann der mittigste; trägt der Ort vor dem Auge keine Erde, hält die Station mit dem Grund des Orts, statt das
                    // Werk auf Stein oder in den Rasen zu legen; trägt das Foto Sonne (buehne.json oder die Seite), gilt nur ein Fleck in
                    // VOLLER Sonne zur Stunde des Entwurfs — der Schlagschatten des Fotos fällt nur dort (Koordinator 14.12.)
                    const best = fl.filter((f) => f.klasse === 0).sort((a, b) => (b.licht || 0) - (a.licht || 0) || a.d - b.d || Math.abs(a.s) - Math.abs(b.s))[0]; // prettier-ignore
                    const sonnig = !!(sonneE && (sonneE.sonne || sonneE.licht));
                    if (best && sonnig && F.sonne && best.licht < 1) fleckNot = `kein Erd-Fleck vor dem Auge in voller Sonne zur Stunde ${stunde} (${stundeQuelle}): ${fl.length} Erd-Flecke von ${F.n} geprüft gegen ${F.schatten} Schattenwerfer${F.abbruch ? `, ${F.abbruch} nach 8 s ungeprüft` : ""}, der hellste ${best.d} m vor ${best.s} m zur Seite im Licht ${pz0(best.licht)} % — das Foto trägt Sonne und Schlagschatten; der Spieler steht an offener Erde in der Sonne oder --stunde nennt eine andere`; // prettier-ignore
                    if (!best && !(F && F.fehler)) {
                        const nK = (k) => (F.alle || []).filter((v) => v === k).length;
                        fleckNot = `kein Fleck auf Erde vor dem Auge: ${F.n} Flecke bis ${ds[ds.length - 1]} m vor und ${Math.max(...ss.map(Math.abs))} m zur Seite, ${nK(0)} Erde, ${nK(1)} Stein, ${nK(2)} Bewuchs (der sichtbare Grund, ${S.zeileIn("scripts/lib/entwurf-saug.cjs", /^function integriereGrundSicht\(/)}) — die Referenz liegt auf Erde; der Spieler steht an offener Erde oder --abstand/--seite nennt sie`; // prettier-ignore
                    }
                    if (best) {
                        abstand = best.d;
                        seite = best.s;
                        // DIE DREHUNG: das Auge des Spielers sieht das Werk aus dem Azimut des Fotos (buehne.json `az`, im Rahmen des Werks)
                        theta = +(Math.atan2(vor.auge[0] - best.x, vor.auge[2] - best.z) - azFoto).toFixed(4);
                        fleckWort = `Fleck ${best.d} m vor, ${best.s} m zur Seite auf ${best.klasse === 0 ? "Erde" : best.klasse === 1 ? "Stein" : "Bewuchs"} (Erde ${pz0(best.erde)} %, Pflaster+Fahrbahn ${pz0(best.stein)} %) im Licht ${best.licht == null ? "?" : pz0(best.licht) + " %"} der Sonne ${F.hoehe == null ? "?" : F.hoehe + "° hoch"} zur Stunde ${stunde} (${stundeQuelle}; ${fl.length} von ${F.n} Flecken geprüft gegen ${F.schatten ?? "?"} Schattenwerfer, ${F.ms} ms) · gedreht ${((theta * 180) / Math.PI).toFixed(0)}° auf das Azimut ${buehne ? buehne.az : "?"}° des Fotos`; // prettier-ignore
                    } else fleckWort = `kein Fleck las sich (${F && F.fehler ? F.fehler : "keiner frei"}) — der Fleck des Worts`;
                    // ein Riss des Lesens hält GESETZT beim Ort, nie setzt das Werk still am Fleck des Worts (Licht und Grund wären „?“ an WELT)
                    if (F && F.fehler) fleckNot = `der Fleck vor dem Auge las sich an ${tuerOrt("/lesen")} nicht: ${String(F.fehler).slice(0, 200)} — ${S.zeileIn("scripts/werkbank.cjs", /IN SCHEIBEN \(Koordinator 15\.12\./)}`; // prettier-ignore
                }
                // kein Fleck wie im Foto hält das Setzen: die Kette setzt am Fleck vor dem Auge (der beste geprüfte oder der des Worts) und sagt es
                if (fleckNot) (fleckWort = `${fleckWort ? fleckWort + " · " : ""}NICHT WIE IM FOTO: ${fleckNot}`), console.log(`GESETZT · am Fleck vor dem Auge (${abstand == null ? 2 : abstand} m, Seite ${seite || 0} m), nicht wie im Foto: ${fleckNot.slice(0, 300)}`); // prettier-ignore
                {
                const o = await rufe("/dsl", { worte: [JSON.stringify(["spawn_studio", R.rezept, ["at_player_forward", abstand == null ? 2 : abstand, seite], 1, saat, null, theta])] }).catch((e) => ({ fehler: e.message })); // prettier-ignore
                const D = (o && o.dsl) || {};
                const rot = (D.log || []).map((l) => (typeof l === "string" ? l : (l && (l.msg || l.text || l.message)) || JSON.stringify(l))).join(" | ").slice(0, 420); // prettier-ignore
                // vier Würfe im Wasser fallen benannt (`weicht.wasser`): der Ort trägt kein Werk des Lands — der Grund ist der Ort, nicht die Kette
                const nass = /wasser/i.test(rot) ? `am Ort vor dem Auge (${abstand} m, Seite ${seite} m) steht Wasser, vier Würfe fielen — ${S.zeileIn("stamm/feld-dsl.js", /absage\(nein \|\| \(schwimmt \? "land" : "wasser"\)\)/)} · --seite <m> oder --abstand <m> stellt an Land · ` : ""; // prettier-ignore
                const frist = Date.now() + 1000 * S.INTEGRIERE.bauerS;
                for (;;) {
                    W = await lies(SICHT, "integriere-gesetzt");
                    const neu = letztes(W);
                    if (W.fehler || !(W.n > vorN) || (neu.kinder && neu.tri) || Date.now() > frist) break;
                    await new Promise((f) => setTimeout(f, 700));
                }
                // die Welt hängt ein gesetztes Werk hinten an ihre Szene: das neue ist das letzte, und nur, wenn eines dazukam
                const w = W.n > vorN ? letztes(W) : null;
                const nah = w ? W.werke.slice(0, -1).filter((v) => Math.hypot(v.x - w.x, v.z - w.z) < 1.5).length : 0;
                if (o && o.fehler) S.integriereWeiter(R, "GESETZT", false, "", `der Akt /dsl riss: ${String(o.fehler).split("\n")[0]} — ${S.zeileIn("stamm/feld-dsl.js", /^\s*spawn_studio: \(/)}`); // prettier-ignore
                else if (!w) S.integriereWeiter(R, "GESETZT", false, "", `${nass}die Welt setzte nichts: ${rot || W.fehler || "die Seite nennt kein Werk (userData.werk) oder der Bauer riss"} — ${S.zeileIn("stamm/feld-dsl.js", /nennt kein Werk \(userData\.werk\)/)}`); // prettier-ignore
                else if (!w.kinder || !w.tri) S.integriereWeiter(R, "GESETZT", false, "", `der Bauer ${rez.buehne} trug binnen ${S.INTEGRIERE.bauerS} s kein Gitter in die Gruppe (${w.kinder} Kinder, ${w.tri} Dreiecke)${rot ? ": " + rot : ""} — ${S.zeileIn("stamm/feld-dsl.js", /der Bauer \$\{fx\.buehne\} riss/)}`); // prettier-ignore
                else S.integriereWeiter(R, "GESETZT", true, `${zugWort ? zugWort + " · " : ""}Saat ${w.saat} · ${w.tri} Dreiecke in ${w.mesh} Gittern · Gestalt ${w.sig} · ${w.ab} m vor dem Auge bei ${w.x} ${w.z} · ${fleckWort || `Abstand ${abstand} m, Seite ${seite} m von Hand`} · L ${w.L > 0 ? w.L.toFixed(2) + " m " + (w.laenge === "kiste" ? "aus der Kiste des gebauten Werks" : "aus dem Kern") : "?"} · Nähe ${w.naehe} px · ${rez.regler} Regler · ${nah ? `${nah} früheres Werk am selben Fleck (das Bild trägt beide; --seite <m> stellt daneben)` : "allein am Fleck"} · in der Szene ${saaten(W)} · ${sek(ts)}`); // prettier-ignore
                if (!w) W = null;
                else W.L = w.L > 0 ? w.L : rez.L;
                }
            }
        }
        // 6 WELT: DAS BILD DER WELT AUS DER POSE DES FOTOS (Koordinator 14.12.: „WELT trägt erst, wenn der Umriss neben bild.jpg aus der Pose
        // der Referenz trägt — mit der Zahl, die das Studio schon rechnet“): die freie Kamera steht, wo die Kamera des Fotos zum Werk stand, und
        // blickt wie sie, im Sichtfeld des Fotos (das Werk füllt den Rahmen wie dort; das Paar bleibt unter der Hälfte geänderter Bildpunkte,
        // `integriereWerkImBild`, solange die Maske des Fotos darunter bleibt — zerfall 21 %). Einmal ohne, einmal mit dem Werk (dieselbe Pose, dieselbe Stunde): das geänderte Feld
        // am Punkt des Werks liegt neben der Maske des Fotos — Umriss (IoU) und Farbe (ΔE00) wie im Studio. Band: Umriss ≥ 50 % (Everingham
        // 2010, IoU > 0,5); ΔE00 höchstens zwei eben merkliche Schritte über dem Studio (Mahy 1994: 1 JND ≈ 2,3) — die Welt steht wie das Studio
        // WELT NIMMT IMMER EIN BILD (Koordinator 15.12. 11:59): steht das Werk, schießt die Station — ohne Pose des Fotos vom Auge des Spielers,
        // das Auge nie unter 0,7 m über dem Grund (tiefer verweigert die Abnahme „Sicht verdeckt“) — und druckt EINE Zeile der Welt; Umriss,
        // ΔE00 und Blindpaar urteilen daneben (fehlt maske.png, steht der Halt des Eingangs, das Bild liegt trotzdem)
        if (!trocken && !traegt("GESETZT")) S.integriereFolgt(R, "WELT", "GESETZT");
        else if (!trocken) {
            const ts = Date.now();
            const N = W ? await lies(SICHT, "integriere-welt") : {};
            const w = letztes(N);
            // das Sichtfeld IST das des Fotos (A128, Koordinator 14.12.: 51,3° gegen 27° — das Werk stand halb so groß, die Streifen unlesbar)
            const Q0 = poseImWerk(w);
            const Lw = w && w.L > 0 ? w.L : 1;
            let Q = Q0 || (w && Array.isArray(N.auge) ? { kamera: N.auge, ziel: [w.x, w.y + Lw / 2, w.z], mitte: [w.x, w.y + Lw / 2, w.z], fov: 50, aspekt: BILD_B / BILD_H } : null); // prettier-ignore
            let poseWort = Q0 ? "Pose des Fotos" : Q ? "vom Auge des Spielers (buehne.json trägt keine Pose)" : "keine Pose";
            if (Q && Q.kamera[1] - w.y < S.INTEGRIERE.augeMin) {
                const k = [Q.kamera[0], w.y + S.INTEGRIERE.augeMin, Q.kamera[2]], ab = Math.hypot(...k.map((v, i) => v - Q.mitte[i]));
                poseWort += ` · das Auge ${(Q.kamera[1] - w.y).toFixed(2)} m über dem Grund auf ${S.INTEGRIERE.augeMin} m gehoben`;
                Q = Object.assign({}, Q, { kamera: k, ziel: Q.mitte, fov: Math.max(Q.fov, +((2 * Math.atan((0.75 * Lw) / ab) * 180) / Math.PI).toFixed(2)) }); // prettier-ignore
            }
            const ohneD = datei.replace(/\.png$/i, "-ohne.png");
            let mitS = { f: "", da: null }, ohneS = { f: "", da: null }; // prettier-ignore
            if (Q) {
                const z0 = await zeig(false);
                ohneS = z0.fehler || !z0.da ? { f: z0.fehler || "das Werk fehlt in der Szene", da: null } : await schuss(ohneD, Q, true);
                await zeig(true);
                mitS = await schuss(datei, Q);
            }
            const mit = mitS.da ? bildVon(mitS.da) : null, ohne = ohneS.da ? bildVon(ohneS.da) : null; // prettier-ignore
            const punkt = mit && Q ? S.integriereBildPunkt(Q.kamera, Q.ziel.map((v, i) => v - Q.kamera[i]), Q.fov, mit.w / mit.h, Q.mitte) : null;
            const B = mit && ohne ? S.integriereWerkImBild(mit, ohne, punkt) : null;
            const maske = bildVon(path.join(root, "artifacts/entwurf", g, "maske.png"));
            const F = B && B.gueltig && B.feld && foto && maske ? S.integriereNebenFoto(B, foto, maske) : null;
            const dEBand = dEStudio != null ? +(dEStudio + S.INTEGRIERE.urteil * S.INTEGRIERE.jnd).toFixed(1) : null;
            const umriss = !!F && F.iou >= S.ENTWURF_DECKUNG_MIN, farbe = !!F && dEBand != null && F.dE != null && F.dE <= dEBand; // prettier-ignore
            // das dritte Maß ist das Blindpaar des Studios (Farbe ⊕ Korn σL*, integriereNebenFoto) — ein Werk ohne Streifen fällt rot
            const stoff = !!F && !!F.blind && F.blind.haelt;
            if (mitS.da) bilder.push(mitS.da);
            if (ohneS.da) bilder.push(ohneS.da);
            if (fs.existsSync(fotoD)) bilder.push(fotoD);
            if (w) console.log(`WELT · ${mitS.da ? relKB(mitS.da) : `kein Bild (${mitS.f || "keine Pose"})`} · ${poseWort} · L ${w.L > 0 ? w.L.toFixed(3) : "?"} m · Skala ${w.skala} · Gitter ${w.mesh} · Dreiecke ${w.tri} · Nähe ${w.naehe} px · Aufrufe ${aufrufeVor == null ? "?" : aufrufeVor} → ${N.aufrufe == null ? "?" : N.aufrufe} · Dreiecke der Szene ${N.dreieckeSzene == null ? "?" : N.dreieckeSzene}`); // prettier-ignore
            const pz = (v) => (100 * v).toFixed(0), komma = (v, n = 1) => (+v).toFixed(n).replace(".", ","); // prettier-ignore
            const feld = B && B.feld ? `${B.feld.x1 - B.feld.x0 + 1} × ${B.feld.y1 - B.feld.y0 + 1} von ${B.w} × ${B.h} Bildpunkten` : "kein Feld";
            const zeile = `${mitS.da ? relKB(mitS.da) : path.relative(root, datei).replace(/\\/g, "/")}${ohneS.da ? " gegen " + path.basename(ohneS.da) + " (ohne Werk, gleiche Pose)" : ""} neben artifacts/entwurf/${g}/bild.jpg · Umriss ${F ? pz(F.iou) : "?"} % gedeckt (Band ≥ ${pz(S.ENTWURF_DECKUNG_MIN)} %) · ΔE00 ${F && F.dE != null ? komma(F.dE) : "?"} (Band ≤ ${dEBand == null ? "?" : komma(dEBand)}: Studio ${dEStudio == null ? "?" : komma(dEStudio)} + ${S.INTEGRIERE.urteil} JND) · Blindpaar ${F && F.blind ? `Pc ${komma(F.blind.pc)} % (Soll ≤ ${F.blind.soll}), σL* ${komma(F.blind.korn[0])} ↔ ${komma(F.blind.korn[1])}` : "?"} · das Feld ${feld} · Schwelle ΔE00 ${B ? komma(B.schwelle) : "?"} · Pose des Fotos (az ${buehne ? buehne.az : "?"}°, el ${buehne ? buehne.el : "?"}°, ${buehne ? buehne.abstand : "?"} m) im Sichtfeld ${Q ? komma(Q.fov) : "?"}° (Foto ${Q0 ? Q0.fov : "?"}°) zur Stunde ${stunde} · Saat ${saat} · Gestalt ${w ? w.sig : "?"} · ${sek(ts)}`; // prettier-ignore
            const grund = !w
                ? `kein gesetztes Werk ${R.rezept} in der Szene — ${S.zeileIn("stamm/feld-dsl.js", /^\s*spawn_studio: \(/)}`
                : !Q
                  ? `artifacts/entwurf/${g}/buehne.json trägt keine Pose (az, el, abstand oder kamera) — ohne Pose des Fotos steht kein Bild daneben`
                  : !mit || !ohne
                    ? `die freie Kamera legte ${!mit ? "das Bild mit Werk" : "das Bild ohne Werk"} nicht${(!mit ? mitS.f : ohneS.f) ? ": " + (!mit ? mitS.f : ohneS.f) : ""} — ${S.zeileIn("scripts/lib/werkbank-starte.cjs", /"\/bild"/)}`
                    : !B.gueltig || !B.feld
                      ? `${B.grund} (${pz(B.anteil || 0)} % des Bilds über der Schwelle ΔE00 ${komma(B.schwelle || 0)}) — ${S.zeileIn("scripts/lib/entwurf-saug.cjs", /^function integriereWerkImBild\(/)}`
                      : !F
                        ? `bild.jpg oder maske.png des Entwurfs liest sich nicht — ${S.zeileIn("scripts/lib/entwurf-saug.cjs", /^function integriereNebenFoto\(/)}`
                        : !umriss
                          ? `der Umriss des Werks in der Welt deckt ${pz(F.iou)} % der Maske des Fotos aus seiner Pose, das Band liegt bei ${pz(S.ENTWURF_DECKUNG_MIN)} % (Everingham 2010) — das Feld ${feld}, ${pz(B.anteil || 0)} % des Bilds über der Schwelle ΔE00 ${komma(B.schwelle || 0)} — ${S.zeileIn("scripts/lib/entwurf-saug.cjs", /^function integriereNebenFoto\(/)}`
                          : farbe && !stoff
                            ? `das Blindpaar sieht Werk und Foto auseinander: ${F.blind ? `Pc ${komma(F.blind.pc)} % (Soll ≤ ${F.blind.soll}; d′ ${komma(F.blind.d, 2)} = Farbe ${komma(F.blind.dFarbe, 2)} ⊕ Korn ${komma(F.blind.dKorn, 2)}, σL* Werk ${komma(F.blind.korn[0])} ↔ Foto ${komma(F.blind.korn[1])})` : "kein Rechteck im Werk oder Foto"} (Green & Swets 1966) — ${S.zeileIn("scripts/lib/entwurf-saug.cjs", /DASSELBE URTEIL WIE DAS STUDIO/)}`
                            : dEBand == null
                              ? `das Band der Farbe folgt aus STUDIO: ohne ΔE00 des Werks im Studio steht keins (die Welt ΔE00 ${komma(F.dE)} neben dem Foto) — ${S.zeileIn("scripts/werkbank.cjs", /const dEBand = dEStudio != null/)}` // prettier-ignore
                              : `die Farbe des Werks in der Welt liegt ΔE00 ${komma(F.dE)} neben dem Foto, das Studio bei ${komma(dEStudio)}, das Band bei ${komma(dEBand)} (Mahy 1994, ${S.INTEGRIERE.urteil} × JND ${S.INTEGRIERE.jnd}) — Licht und Grund des Flecks: ${fleckWort || "von Hand"} — ${S.zeileIn("scripts/werkbank.cjs", /const dEBand = dEStudio != null/)}`; // prettier-ignore
            S.integriereWeiter(R, "WELT", umriss && farbe && stoff, zeile, grund);
        }
        // das gesetzte Werk STEHT (Szene der Welt, keine Geschichte): die Welt kennt kein Wort, das einen Entwurf wieder nimmt — der
        // Griff sagt es mit dem Ort, statt über einen Lese-Weg zu räumen
        R.ms = Date.now() - t0;
        // trocken: die Kette endet nach REZEPT ohne Tür — das Gedächtnis eines lebenden Laufs bleibt stehen, keine Datei wird geschrieben
        if (trocken) return (console.log(S.integriereBericht(R, "trocken · ohne Tür, ohne Datei")), R.haelt && (console.error(S.integriereHalteZeile(R)), (process.exitCode = 2))); // prettier-ignore
        // (platz8 A134) ein Halt der Hand (die Tür verweigert den RUFER, `S.integriereLaufGilt`) ist kein Lauf: kein Gedächtnis, kein Buch
        if (!S.integriereLaufGilt(R)) return (console.log(S.integriereBericht(R, "Halt der Hand · kein Lauf ins Gedächtnis, die Tafel lässt die Station offen")), console.error(S.integriereHalteZeile(R)), (process.exitCode = 2)); // prettier-ignore
        const akt = await rufe("/akt").catch(() => ({}));
        stand[g] = { schluessel: S.integriereSchluessel(R), saat, welt: akt.welt ? String(akt.welt).slice(0, 10) : null, zeit: new Date().toISOString(), s: Math.round(R.ms / 100) / 10, stationen: R.stationen.filter((s) => ["STUDIO", "GESETZT", "WELT"].includes(s.name)) }; // prettier-ignore
        fs.writeFileSync(standDatei, JSON.stringify(stand, null, 1));
        console.log(S.integriereBericht(R, `Saat ${saat}`));
        if (!trocken && S.integriereLanden(g, stand[g])) console.log(`  DER LAUF STEHT IM BLATT scripts/lib/entwurf-buch/${g}.json (Schlüssel ${stand[g].schluessel}) — gelandet zählt ihn die Tafel jedes Geräts: nimm das Blatt in den Zug (git add)`); // prettier-ignore
        if (letztes(W)) console.log(`  DAS WERK STEHT ${tuerOrt("/dsl")} bei ${letztes(W).x} ${letztes(W).z} (${W.n} Werk ${R.rezept} in der Szene, bis die Welt neu lädt) — kein Wort der Welt nimmt einen Entwurf: ${S.zeileIn("stamm/feld-dsl.js", /^\s*_entwurfSetzen\(name, ort, opts\)/)}`); // prettier-ignore
        if (R.geschrieben.length) console.log(`  DER EINBAU SCHRIEB ${R.geschrieben.join(", ")} — der Zug in die Welt: tausch ${R.geschrieben.join(" ")} --aus ${root.replace(/\\/g, "/")}`); // prettier-ignore
        // Baum ≠ Kopf an Kern oder Bühne: die Welt trägt den Kopf der Linie oder einen Tausch — der Griff sagt es, statt ein fremdes Bild zu taufen
        const eigen = [R.kern, R.buehne].filter(Boolean);
        const anders = eigen.length ? String(require("child_process").spawnSync("git", ["status", "--porcelain", "--", ...eigen], { cwd: root, encoding: "utf8" }).stdout || "").split("\n").map((z) => z.slice(3).trim()).filter(Boolean) : []; // prettier-ignore
        if (anders.length && !R.geschrieben.length) console.log(`  BAUM ≠ KOPF an ${anders.join(", ")} — die Welt zeigt diesen Stand erst nach: tausch ${anders.join(" ")} --aus ${root.replace(/\\/g, "/")}`); // prettier-ignore
        for (const b of bilder) console.log(`BILD ${b.replace(/\\/g, "/")}`);
        if (R.haelt) (console.error(S.integriereHalteZeile(R)), (process.exitCode = 2)); // prettier-ignore
        return;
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
        if (a[0] !== "bild") throw new Absage('entwurf bild <gegenstand> [--sicht "<js der Seite>"] [--ohne-boden] [--kamera "x,y,z>tx,ty,tz[,fov]"] [--breit 1280 --hoch 900] [--datei <bild.jpg|png>] · entwurf bild --alle');
        return console.log(await WERKBANK_NAMEN.entwurfBild(a[1], { sicht: opt("--sicht", ""), breit: opt("--breit", 0), hoch: opt("--hoch", 0), datei: opt("--datei", ""), ohneBoden: hat("ohne-boden"), neuKiste: hat("neu-kiste"), kamera: opt("--kamera", ""), port: hat("port") ? PORT : null })); // prettier-ignore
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
    if (cmd === "schau" && SELBST) return selbsttestEnde([...schauSelbsttest(), ...WERKBANK_NAMEN.schauDingSelbsttest().map((x) => "Nerv des Dings: " + x)], "der Nerv des Dings feuert am Haus ohne Gestalt und am Auge über 58,6 m, schweigt am guten Haus und an der benannten Absage; die Schau wartet, bis jede Stufe leer ist oder 8 s ohne neues Minimum trug (nie bis zum Deckel an einer Welt, die nie ganz steht), eine wieder geöffnete Stufe beginnt ihre Ruhe neu; das Bild vom 6.12. 18:13 (der Wagen hinter dem Auge) ist ein Wurf, der Blick auf ihn nicht, ein Auge 181 m neben dem Ort fällt, am Ort nie; die Glieder lesen sich in einer Zeile; der EINE Finder findet jede Art in jedem Weg (Leib, Satz, Feld, Gespann, Instanz, Bestand) beim deutschen, Kern- und Seelen-Namen und den Bewohner ohne Leib an seinem Ort zur Stunde"); // prettier-ignore
    // DIE PACHT DER TÜR (A48, scripts/lib/tuer-wege.cjs `gliedWahl`): `paar auf` hält die Tür für das eigene Paar, bevor das Vorher fällt,
    // `paar zu` gibt sie frei (sonst schließen `tausch --zurueck` oder die Frist); `paar --selbsttest` spielt den 11.12. nach
    if (cmd === "paar" && SELBST) {
        const P = require("./lib/tuer-wege.cjs").paarSelbsttest();
        console.log(`PAAR 11.12. 17:10–17:40 nachgespielt: verlorene Nachher ohne Pacht ${P.ohne.verloren} → mit Pacht ${P.mit.verloren} · Wartezeit eines Paars im Mittel ${P.ohne.wartenMittelS.toFixed(1)} → ${P.mit.wartenMittelS.toFixed(1)} s (längster Akt ${P.ohne.wartenMaxS} → ${P.mit.wartenMaxS} s, längster Leser mit Pacht ${P.mit.lesenMaxS} s) · NERV gliedHaelt: Mutante ${P.mutante.nerv}, mit Pacht ${P.mit.nerv}`); // prettier-ignore
        return selbsttestEnde(P.fehler, "die Pacht der Tür (A48): ohne Pacht verliert die Reihe vom 11.12. ihr Nachher, mit Pacht nie; ein Paar wartet im Mittel ≤ 120 s; die Gnade lässt den Fremden nach 90 s ein, die Frist hält ≤ 240 s; tausch --zurueck schließt; die Folge öffnet nie; die MUTANTE (die Wahl übergeht die Pacht) weckt den Nerv gliedHaelt; (A60) der Leser (bild, schirm, Lese-eval und der Blick, wie er an der Tür ankommt: eval blick-spieler; ein schreibendes eval und ein Weg /blick, den es nicht gibt, warten) geht durch die fremde Pacht und vor den Tausch, Schreiber und Schau warten, die Tür selbst bleibt vorn; das Buch nennt „Reihe X s · Halter <Macher> <Akt>“, der Nerv reiheHaelt feuert am Leser hinter der Pacht; (A60) die Schussfrist des Bilds gilt an jeder Welt und endet vor der Frist des Halters (Rest − 12 s), der Nerv bildFristHaelt feuert am Bild über Frist + Reserve; (B3d) die Schau stellt nur (ihr Plateau ist die Ankunft), ihr getragener Schuss wartet keine zweite Ruhe, der Nerv schauHaelt feuert an der Schau über 10 s mit dem längsten Glied; (A127) die Schau des Auto-Ziels („schau auto-ziel“) liest und geht durch die fremde Pacht, jede andere Schau wartet, der Nerv leserSchauHaelt feuert am Heim, das fiel"); // prettier-ignore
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
            for (const m of ["ohne Fracht", "je Buch", "ohne Rand", "nur Seite", "Linie im Fenster", "je Datei"]) if (!(await kaltTauschSelbsttest(m)).length) f.push(`die Mutante „${m}“ bleibt grün — der Fall misst nichts`); // prettier-ignore
            if (!tauschAusSelbsttest("bleibt").length) f.push("die Mutante „bleibt“ (ein fremder Blob überlebt jeden späteren Tausch) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Stoff blind").length) f.push("die Mutante „Stoff blind“ (eine Pipeline im Fehler zeichnet still) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Rest ab Probe").length) f.push("die Mutante „Rest ab Probe“ (der Schuss erbt die Frist, die Hin und Boden verbrauchten) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Blob ewig").length) f.push("die Mutante „Blob ewig“ (ein nackter Tausch hält die geteilte Tür still) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Heap stumm").length) f.push("die Mutante „Heap stumm“ (die Welt stirbt an ihrer Grenze, ohne sie zu nennen) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("landet nie").length) f.push("die Mutante „landet nie“ (ein gelandeter Blob bleibt fremd) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Rücktausch blind").length) f.push("die Mutante „Rücktausch blind“ (ein Rücktausch beim Namen nimmt den fremden lebenden Blob mit) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("überschreibt").length) f.push("die Mutante „überschreibt“ (die Tür sieht keinen lebenden Halter) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("bodenblind").length) f.push("die Mutante „bodenblind“ (die Wache sieht die Chunks und den Fern-Ring nicht als Ableitung) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("Rezept still").length) f.push("die Mutante „Rezept still“ (A138: die Station GESETZT trägt eine NEUE Bühne nicht in die Welt) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("eine Datei").length) f.push("die Mutante „eine Datei“ (A63: die Tür nimmt die eine Datei eines fremden Zugs an, der Rest steht halb) bleibt grün — der Fall misst nichts"); // prettier-ignore
            if (!tauschAusSelbsttest("je Akt").length) f.push("die Mutante „je Akt“ (A63: `--auf` nimmt nur den Akt der getroffenen Datei, der nachgetauschte Akt des Halters steht halb) bleibt grün — der Fall misst nichts"); // prettier-ignore
            for (const m of ["Rückzug je Datei", "Rückzug kalt", "Stück-Text", "Fracht blind"]) if (!tauschAusSelbsttest(m).length) f.push(`die Mutante „${m}“ (A134: der Rückzug nimmt nur die genannte Datei · ein Seiten-Gedächtnis wirft, kalt reist nicht, das Zurückgenommene bleibt — halb) bleibt grün — der Fall misst nichts`); // prettier-ignore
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
        const innen = { bild: () => ({ weg: "/bild", last: bildLast(pos) }), schirm: () => ({ weg: "/schirm", last: { regler: opt("--regler"), datei: opt("--datei") } }), karte: () => null, dsl: () => ({ weg: "/dsl", last: { worte: pos } }) }; // prettier-ignore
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
