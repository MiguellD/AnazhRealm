# GPU-PROBE 9ed4d0aa — ROT

Zweig `markt-planum` · Kopf 9ed4d0aab267952a2a71b1c0d847a4538d2601a7 · Läufer gtx1050-desktop · 29.11. 20:45 · Wanduhr ab Push 5359 s · Lauf https://github.com/MiguellD/AnazhRealm/actions/runs/46294291736

Ruf: `gate:pruefbuehne-licht gate:weltbild-frost:echt gate:studio-begehen gate:webgl-probe`

## Läufer gtx1050-desktop — ROT

GPU NVIDIA GeForce GTX 1050 · node_modules bleiben (package-lock 2b8dc0cf)
Schloss /c/Users/User/AppData/Local/Temp/claude/gpu-schloss hält „ci-runner 46294291736/2 probe“
- Hook 2026-11-29 20:10:33 start ci-runner 46294291736/2 probe: Schloss genommen (refs/heads/markt-planum 9ed4d0aab267952a2a71b1c0d847a4538d2601a7 ws=C:\actions-runner\_work\AnazhRealm\AnazhRealm)

### gate:pruefbuehne-licht — GRÜN · 112 s · Läufer gtx1050-desktop

Adapter: [linse-gpu] nvidia/pascal

```text
  S0 BODEN-PROGRAMM 1/1: 108779 Zeichen WGSL (gebuchter Stand 108011, ZUWACHS +768 — Auskunft, kein Urteil) · Pipeline asynchron → GRÜN · kalt 2844 · 2740 · 2941 · 2874 · 2757 · 2686 · 2569 · 2628 · 2789 ms, Median 2757 ms · ÷ K17 derselben Sitzung 0,77 (Auskunft, kein Zeit-Urteil)
  SELBSTTEST S0 NACHT (die Sicht des Mondes): getroffen — ohne Mond-Sicht „S0 Nacht: das Licht der Nacht trifft keinen Boden 1–3 m (Mond-Sicht 0 an jedem Pixel des Rings, Mond 22.08°)“ · schwarz 8 % im Licht → ROT · schwarz 8 % allein im Schatten grün
✅ S0 BILD GRÜN: die Feuerstelle trägt den Feuerkreis aus 2 m in der Ausgabe · Nacht {"luma":44.3,"schwarz":0,"gesetz":45.79} (100 s, nvidia/pascal · Holz kienspan)
```

### gate:weltbild-frost:echt — ROT · 1009 s · Läufer gtx1050-desktop

Adapter: [linse-gpu] nvidia/pascal · DECKEL 960 s

```text

> anazhrealm@18.546.472 gate:weltbild-frost:echt
> node scripts/diag-weltbild-frost.cjs --echt

[linse-gpu] nvidia/pascal
```

### gate:studio-begehen — GRÜN · 526 s · Läufer gtx1050-desktop

Adapter: [linse-gpu] nvidia/pascal

```text
  ✅ Selbsttest „ruecken" macht B3 Speicher rot — B3 Speicher: 2 Häuser mit Dachraum ohne Speicherlauf, obwohl am First Kopfraum steht (#0 635014 provenzalisch/kirche Speicher zu: First 2.68 m, Stufe 0.2 m, Stehraum 3.21 m · #2 723323 provenzalisch/pfarrhaus Speicher zu: First 2.80 m, Stufe 0.2 m, Stehraum 3.54 m)
[stall-akte] Stderr [4064:4804:1129/203259.384:ERROR:services\on_device_model\public\cpp\service_client.cc:37] Unexpected on_device_model service disconnect; reason: 1, description: Error loading backend.
[stall-akte] Stderr [4064:660:1129/203439.396:ERROR:google_apis\gcm\engine\mcs_client.cc:702]   Error code: 401  Error message: Authentication Failed: wrong_secret
  ✅ Selbsttest „platte" macht B4 Keller-Decke rot — B4 Keller-Decke = Boden-Platte in 7 von 8
[stall-akte] Stderr [4064:4804:1129/203259.384:ERROR:services\on_device_model\public\cpp\service_client.cc:37] Unexpected on_device_model service disconnect; reason: 1, description: Error loading backend.
[stall-akte] Stderr [4064:660:1129/203439.396:ERROR:google_apis\gcm\engine\mcs_client.cc:702]   Error code: 401  Error message: Authentication Failed: wrong_secret
  ✅ Selbsttest „flach" macht B5 Weltgrund rot — B5 Weltgrund: die Häuser stehen eben (Spanne 0 m)
[stall-akte] Stderr [4064:4804:1129/203259.384:ERROR:services\on_device_model\public\cpp\service_client.cc:37] Unexpected on_device_model service disconnect; reason: 1, description: Error loading backend.
[stall-akte] Stderr [4064:660:1129/203439.396:ERROR:google_apis\gcm\engine\mcs_client.cc:702]   Error code: 401  Error message: Authentication Failed: wrong_secret
✅ gate:studio-begehen grün
```

### gate:webgl-probe — GRÜN · 125 s · Läufer gtx1050-desktop

Adapter: [linse-gpu] webgl2/NVIDIA GeForce GTX 1050 (0x00001C81) Direct3D11 vs_5_0 ps_5_0

```text
✅ GRÜN — die Kein-WebGPU-Geschichte ist BEWIESEN: der erzwungene WebGL2-Rückfall bootet eine LEBENDE, sichtbare Welt; die WGSL-Konsumenten + Bundles ruhen hinter der EINEN Backend-Wand, der Rückfall ist LAUT benannt, der Fern-Ring trägt auf CPU.
```
