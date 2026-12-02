# Übergabe GTX 1050 — 2.12. ~12:30 (Konto-Wechsel), ZWISCHENSTAND · Karte 2 gebucht 183 von 1 718

## Stand
- main = ea518a25 (V18.546.490, W10 haus-gang-1 gelandet). mp-folge-3 Kopf 6 4139a392 (lokaler Arbeiter) fährt in der Kette.
- Geliefert heute: W10-Richter 3/3 grün (Blatt 0112, 9510846a) · Bild-Paket mp-folge-3 (3f4f52c4, cloud-post/mp-folge-3-bild/
  + Eintrag 12:00 in cloud-post/mp-folge-3.md) mit dem Befund Beitritts-Fenster des Hausgrunds (13/225, bis 2,40 m, 50–63 s;
  `_hausGrundSetzen`, gelaende-kollision.js:319 — nicht geschnitten, Gebiet von mp-folge-3).

## Der nächste Auftrag (Koordinator 2.12. ~12:20: „ja, am neuen main“)
(f) Sturm: das Wort des Spielers als Schreib-Akt (`_wortNimm`) im echten `node scripts/diag-mp-sync.cjs` messen, vorher ↔ nachher.
- Zweig `origin/mp-folge-3-kopf2` (0efb8805, auf c14ec95b): 34de5bce Nexus (Tat des Felds reist mit Samen) · bfc1aba8 Linse
  (wetterBefund je Seite) · 0efb8805 Schnitt `_wortNimm` + Linse gate:wetter-wache (GZ Rückkehr, Mutante `rueckkehr`).
- Baum: im vollen Klon C:\mess\m924 Worktree C:\mess\f-vor (Zweig f-sturm-vor auf ea518a25, sauber). `git cherry-pick 34de5bce9f`
  konfliktet in scripts/diag-mp-sync.cjs (main zog dort weiter) — von Hand mergen, dann bfc1aba822; Baum „nach“ = dazu 0efb8805a8.
- Läufe unter dem GPU-Schloss (pm/gpu-lauf.sh, ART=zeit, CI hat Vorfahrt), n ≥ 3 je Seite; Zahl: „(f) Reload mitten im Sturm“
  und der Befund „A sunny von rule:human“ gegen B ohne Wort.

## Werkzeug (bericht/0212-werkzeug-gtx1050/)
- bildpaar.cjs + bild2.sh: zwei Werkbank-Welten im selben Raum (BAUM=C:/mess/<baum>), 100 Edits, B sichert + lädt neu (zweiter
  /reload, wenn die Navigation > 60 s reißt), Zahl Edit-Stellen + Grund am Haus, Bilder je Blick. OHNE_BILD=1 nur Zahlen.
- dreier.cjs: Referenz-Ausschnitt ↔ vorher ↔ nachher mit Grund-Karte, JPEG ≤ 400 KB. zujpeg.cjs: PNG → JPEG.
- schub-mehr.sh: mehrere Dateien in EINEM Commit nach koordination, 40-Hex-Wache, VORAN=eintrag=pfad setzt einen Post oben ein.
- Lehre: vor jedem Schnitt `git fetch origin <bahn>` und den Kopf von cloud-post/<bahn>.md lesen — der Koordinator kann den
  Kopf einem lokalen Arbeiter geben (heute: mein Gau-Schnitt war Zwilling von Kopf 5).

## Nie
punkte-maschine schieben · Force-Push (außer refs/puls/gtx1050) · Siegel-Wörter · leeres $C im push (löscht den Zweig).
