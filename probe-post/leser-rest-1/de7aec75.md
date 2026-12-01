# GPU-PROBE de7aec75 — ROT

Zweig `leser-rest-1` · Kopf de7aec75c33ab5a8b2f4556580205fe4c7f8bba4 · Läufer gtx1050-desktop · 01.12. 22:41 · Wanduhr ab Push 2920 s · Lauf https://github.com/MiguellD/AnazhRealm/actions/runs/46742658766

Ruf: `gate:pruefbuehne-licht gate:fall-bild:echt gate:profiband gate:webgl-probe`

## Läufer gtx1050-desktop — ROT

GPU NVIDIA GeForce GTX 1050 · npm ci 186 s (package-lock 63e81f35)
Schloss /c/Users/User/AppData/Local/Temp/claude/gpu-schloss hält „ci-runner 46742658766/1 probe“
- Hook 2026-12-01 22:17:42 start ci-runner 46742658766/1 probe: Schloss genommen (refs/heads/leser-rest-1 de7aec75c33ab5a8b2f4556580205fe4c7f8bba4 ws=C:\actions-runner\_work\AnazhRealm\AnazhRealm)

### gate:pruefbuehne-licht — GRÜN · 133 s · Läufer gtx1050-desktop

Adapter: [linse-gpu] nvidia/pascal

```text
  S0 BODEN-PROGRAMM 1/1: 108779 Zeichen WGSL (gebuchter Stand 108011, ZUWACHS +768 — Auskunft, kein Urteil) · Pipeline asynchron → GRÜN · kalt 2558 · 2543 · 2378 · 2370 · 2374 · 2700 · 2950 · 3498 · 3228 ms, Median 2558 ms · ÷ K17 derselben Sitzung 0,71 (Auskunft, kein Zeit-Urteil)
  SELBSTTEST S0 NACHT (die Sicht des Mondes): getroffen — ohne Mond-Sicht „S0 Nacht: das Licht der Nacht trifft keinen Boden 1–3 m (Mond-Sicht 0 an jedem Pixel des Rings, Mond 22.08°)“ · schwarz 8 % im Licht → ROT · schwarz 8 % allein im Schatten grün
✅ S0 BILD GRÜN: die Feuerstelle trägt den Feuerkreis aus 2 m in der Ausgabe · Nacht {"luma":44.3,"schwarz":0,"gesetz":45.79} (104 s, nvidia/pascal · Holz kienspan)
```

### gate:fall-bild:echt — ROT · 295 s · Läufer gtx1050-desktop

Adapter: ungenannt (die Probe nannte keinen Browser-Adapter) · FALLGESETZ ROT: FALL blind pendel g -1.62: das Pendel erscheint nicht im Bild (40 Bilder nach dem Setzen)

```text
FALL GRUEN: g -3.71 vz 0: im Bild 3.554 m/s² gegen das Gesetz 3.71 (-4.21 %; Erde -63.8 %)
FALL GRUEN: g -3.71 vz 3: im Bild 3.616 m/s² gegen das Gesetz 3.71 (-2.53 %; Erde -63.1 %, Wurf 3.05 m/s im Bild)
FALL GRUEN: pendel g -3.71: im Bild 3.720 m/s² gegen das Gesetz 3.71 (+0.26 %; Erde -62.1 %, Ausschlag 0.47 rad, Rest 0.0011 rad, im Bild ab Bild 1)
FALL GRUEN: g -8.87 vz 0: im Bild 8.483 m/s² gegen das Gesetz 8.87 (-4.36 %; Erde -13.5 %)
FALL GRUEN: g -8.87 vz 3: im Bild 8.534 m/s² gegen das Gesetz 8.87 (-3.79 %; Erde -13.0 %, Wurf 3.06 m/s im Bild)
FALL GRUEN: pendel g -8.87: im Bild 8.897 m/s² gegen das Gesetz 8.87 (+0.31 %; Erde -9.3 %, Ausschlag 0.58 rad, Rest 0.0015 rad, im Bild ab Bild 1)
FALL GRUEN: g -24.79 vz 0: im Bild 23.754 m/s² gegen das Gesetz 24.79 (-4.18 %; Erde 142.1 %)
FALL GRUEN: g -24.79 vz 3: im Bild 23.905 m/s² gegen das Gesetz 24.79 (-3.57 %; Erde 143.7 %, Wurf 3.07 m/s im Bild)
FALL GRUEN: pendel g -24.79: im Bild 24.860 m/s² gegen das Gesetz 24.79 (+0.28 %; Erde 153.4 %, Ausschlag 0.68 rad, Rest 0.0018 rad, im Bild ab Bild 1)
FALLGESETZ ROT: FALL blind pendel g -1.62: das Pendel erscheint nicht im Bild (40 Bilder nach dem Setzen)
```

### gate:profiband — GRÜN · 245 s · Läufer gtx1050-desktop

Adapter: ungenannt (die Probe nannte keinen Browser-Adapter)

```text
✅ SELBST-TEST: Soll des Turms: die Stufe 0 je Auftrag ist rot bei sollTon, je Bau einmal grün
✅ SELBST-TEST: Ferne Siedlung: der Abschied Feld für Feld ist rot bei backt und zukunft, ohne Gedächtnis rot beim Plan, der Stamm grün
✅ SELBST-TEST: Ferne Siedlung: drei Takt-Puffer beim Namen geleert ist rot bei _bewohnerNah, _bewohnerHalter und _bewohnerWandKand
✅ SELBST-TEST: Ferne Siedlung: das Register ohne den Verkehr ist rot bei _verkehrKandidaten und _verkehrProben
✅ SELBST-TEST: Vorlage: ohne Rückgabe rot bei _archMergeCache und dem Vorbacken, ohne Zählung rot am stehenden Bau, der Stamm grün
✅ SELBST-TEST: Puffer der GPU: mit Kopie rot beim Sicht-Index, der Fall ohne Marke rot beim Neu-Legen, der Stamm grün
✅ SELBST-TEST: Satz: ohne den geleerten Fall rot beim Bau-Satz, ohne Frist rot beim pendelnden, der Stamm grün
✅ SELBST-TEST: Flug: der Kehraus ohne Räumung rot beim verlassenen Bau, die Räumung ohne Frist rot beim Bau mit Leser, der Stamm grün
✅ SELBSTTEST GRÜN — die Band-Wand feuert (61/61)
✅ DIE BAND-WAND steht — H1 Haushalt 208/208 Befehle · 680000/680000 Dreiecke in 14 Klassen (keine Sammelzeile) · H2 Ratsche 14 Klassen × 3 Pässe je Ort × Gerät × Sicht · H2b 12 Ratschen frisch an V18.546.484, die Serie offen an dorf-trocken (die Ratschen-Serie je Gerät × Sicht (2 × 2) steht aus — sie misst auf echter GPU (Lehre 17), der Arbeiter dieses Orts lief in der Cloud ohne GPU), dorf-feucht (die Ratschen-Serie je Gerät × Sicht (2 × 2) steht aus — sie misst auf echter GPU (Lehre 17), der Arbeiter dieses Orts lief in der Cloud ohne GPU), kueste (die Ratschen-Serie je
```

### gate:webgl-probe — GRÜN · 163 s · Läufer gtx1050-desktop

Adapter: [linse-gpu] webgl2/NVIDIA GeForce GTX 1050 (0x00001C81) Direct3D11 vs_5_0 ps_5_0

```text
[stall-akte] Stderr [13892:10048:1201/223350.933:ERROR:google_apis\gcm\engine\mcs_client.cc:702]   Error code: 401  Error message: Authentication Failed: wrong_secret
✅ GRÜN — die Kein-WebGPU-Geschichte ist BEWIESEN: der erzwungene WebGL2-Rückfall bootet eine LEBENDE, sichtbare Welt; die WGSL-Konsumenten + Bundles ruhen hinter der EINEN Backend-Wand, der Rückfall ist LAUT benannt, der Fern-Ring trägt auf CPU.
```
