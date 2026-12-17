# Spiegel — Bodenhaut gegen die Bücher der Welt (Ergänzer, 16.12.)

Wer in der Welt heute dasselbe zeichnet oder rechnet, je Gesetz: LESEN (die Welt trägt es, der Entwurf liest es) · HEBEN (beide
rechnen es, das genauere Gesetz wird das eine) · ERGÄNZEN (nur der Entwurf trägt es). Dieselben 21 Zeilen stehen als `WELT.SPIEGEL`
im Welt-Block der Seite.

| Gesetz | Entwurf (index.html) | Buch der Welt (Datei:Zeile) | Urteil |
|---|---|---|---|
| Primärproduktion NPP (Miami) | derive `d.NPP` | planet-core.js `pflanzenNpp` :3289 | LESEN |
| Trockenheit P/PET | derive `d.AI` (PET 300 + 52 T) | planet-core.js `petMm` :2954 (400 + 45 T) | HEBEN — eine PET-Formel |
| Deckung des Grases C | derive `d.C` | stamm/vegetation-wiese.js `_wieseDeckungAt` :296 | HEBEN |
| Musterbildung (Rietkerk) | derive Lückenmuster | — | ERGÄNZEN |
| Halm, Horst, Büschel nah | `_baueGrasUndStrauch` | stamm/vegetation-wiese.js `_nahWieseKachelBueschel` :135, `_wieseFaecher` :454 | HEBEN — fällt beim Einweben |
| Wiese fern | Stoff `gras` + Kronenfarbe | stamm/vegetation-wiese.js `WIESE_WGSL` :986 (gezeichnet über stamm/bild-wahl.js :761) | HEBEN — fällt beim Einweben |
| Grasfarbe (C3/C4, trocken, tot) | `_stoffe` grasTrocken/grasGruen | foundry-core.js `emitGrass` :3427, `GRAS_SPITZE_HELL` :3287 · planet-core.js `F_GRAS` :3264 · stamm/daten.js `GRAS_SPITZE` :627 | HEBEN |
| Streu | `_baueStreu` | gelaende-core.js `streuSchicht` :2538 · stamm/vegetation-wiese.js `_nahStreuKachel` :1924, `_tickNahStreu` :2576 | HEBEN — Nah-Streu fällt beim Einweben |
| Biologische Kruste | `_baueKruste` | — | ERGÄNZEN |
| Trockenrisse und Schollen | `_baueSchollen` | — | ERGÄNZEN |
| Steinpflaster, Wüstenlack | `_baueSteine` | gelaende-core.js `krumeZelleO` :13467, `schnittSteinO` :13648 | HEBEN |
| Korn des Bodens nah | Stoff `boden` korn | gelaende-core.js `krumeKruemelO` :13487 | LESEN |
| Bodenfarbe (Gestein × Hämatit × Humus) | derive `d.mineral`, Stoff `boden` | stamm/gelaende-boden.js `_bodenFarbeAt` :4285 · voxel-worker `bodenFarbe` | HEBEN — der Boden bleibt der Welt, die Farbe wird das Gesetz des Entwurfs |
| Schnee | derive `d.schnee` | gelaende-core.js `schneePegel` / `schneeTiefe` :3178–3919 | LESEN |
| Feuer und Brand | derive `d.brand`, `d.tF` | planet-core.js `kohlenstoffNachBrand` :3316 | ERGÄNZEN (die Welt trägt nur den Kohlenstoff danach) |
| Rippeln im Sand | Stoff `boden` | — | ERGÄNZEN |
| Frostbülten, Sortierkreise | Stoff `boden` | — | ERGÄNZEN |
| Wind an den Halmen | bewege `windVec`, `boeL` | phyto-wetter.js `wetterFeldAm` | LESEN |
| Licht, Himmel, Belichtung | Seite (Studio) | stamm/bild-himmel.js | LESEN — die Seite trägt kein eigenes Licht im Werk; die Sonne kommt seit dem Ergänzer aus `F.sonne` |
| Moos-Decke im Boden | — | gelaende-core.js `moosErde` :14181 | LESEN (Moos-B trägt sie) |
| Ansicht Schnitt (Profil) | `profil` | samen-core.js `entwurfWerkBauArgs` | LESEN |

## Wer beim Einweben fällt

- stamm/vegetation-wiese.js: die Nah-Wiese (`_nahWieseKachelBueschel`, `_wieseFaecher`), die ferne Wiese (`WIESE_WGSL`) und die
  Nah-Streu (`_nahStreuKachel`, `_tickNahStreu`) — die Bodenhaut zeichnet Gras, Horst und Streu aus einer Rechnung.
- Gehoben, nicht gefallen: `_bodenFarbeAt` (der Boden bleibt der Welt, seine Farbe wird die des Entwurfs), `petMm` (eine Formel),
  `streuSchicht`, `krumeZelleO` / `schnittSteinO`.
</content>
</invoke>
