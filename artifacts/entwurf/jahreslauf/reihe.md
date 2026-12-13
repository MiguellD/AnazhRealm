# Jahreslauf — Reihe über die Adresse

Die Seite las PARAMETER schon über die Adresse (`werte(ueber)`) und dazu `naehe gier nick belichtung still`; neu ist nur die Bühne:
`ueberGrund` (Augenhöhe über Grund, Grund 1,65 m) und `fov` (Grund 38°). Ohne Adresse bleiben beide auf dem alten Wert, die Szene
steht wie `bild.jpg`. Speichern: `?still&…&datei=artifacts/entwurf/jahreslauf/reihe/NN-x.jpg`, dann `__szene.speichere()` (1920×1080).
Bogen: `reihe.jpg` (bild.jpg zuerst, Wert unter jedem Bild).

| Bild | Adresse | Was das Auge sieht |
|---|---|---|
| 01-saat | `?still&saat=99` | Ganz anderer Ort: die Kamera steht im Wald, nicht auf der Wiese. Die nahen Fichten sind große flache grüne Facetten-Karten (≈ 60 % des Bilds falsch), 72,5 Mio. Dreiecke. |
| 02-januar | `?still&tag=20` | Schnee auf Wiese und Hängen, Dämmerblau. Die Bäume sind schwarz und tragen keinen Schnee (≈ 30 % falsch). |
| 03-juni-schmelze | `?still&tag=165` | Wiese und Hänge liegen noch unter Schnee, die Schneegrenze ist sichtbar — die Form folgt dem Tag. |
| 04-september-rot | `?still&tag=272` | Gras gelbbraun, Gipfel schneefrei. Das Herbstrot der Heidelbeere fehlt (≈ 20 % des erwarteten Bilds). |
| 05-morgen | `?still&stunde=6.2` | Nur Licht: der linke Hang ist heller und grüner, die Form bleibt gleich. |
| 06-boreal-alaska | `?still&breite=64&tJahr=-3&tAmplitude=14&niederschlag=500` | Lehren 6/12. Das Tal bleibt fast wie am Rainier (≈ 80 % gleich); kein lichter borealer Wald. Rechts steht eine Nah-Fichte aus flachen Karten (≈ 15 % falsch). |
| 07-ferne-60m | `?still&ueberGrund=60&nick=-38` | Blick von 60 m: die Wiese ist eine Lichtung im Fichtenwald, mit Steinen und Schatten — stimmig. |
| 08-waermer-plus5-60m | `?still&tJahr=8&ueberGrund=60&nick=-38` | Lehren 4/12, 92,55 Mio. Dreiecke. Die Waldgrenze steigt, Wald schließt die Wiese ganz — die Form folgt dem Wert. |
| 09-trocken-700mm-60m | `?still&niederschlag=700&ueberGrund=60&nick=-38` | Lehren 7/12, 92,48 Mio. Dreiecke. Weniger Schnee heißt längere Saison: die Wiese wächst ebenfalls zu, fast wie bei 08. |
| 10-naehe-wiese | `?still&nick=-50&fov=24&gier=8` | Halme von nah: ≈ 40 % der Halme sind schwarz (Rückseite ohne Licht). Die Lupine ist ein Stapel aus Kegeln, keine Blütentraube (≈ 50 % falsch). |
| 11-dunst-14km | `?still&sichtweite=14` | Nur Luft: die Ferne verschwindet im Dunst, die Form bleibt gleich. |
| 12-waermer-plus5-augenhoehe | `?still&tJahr=8` | **BRUCH.** Bei tJahr=8 wächst eine Fichte auf den Kamerastandort: die Kamera steht in der Krone, das Bild zeigt nur dunkle flache Karten (100 % unlesbar). Dasselbe bei `niederschlag=700` (Bild verworfen, gleicher Bruch). Darum zeigen 08 und 09 den Wert von 60 m aus. |

**Form tragen:** saat · tag · tJahr · niederschlag (Waldgrenze, Schnee), die Kamera (ueberGrund, nick, gier, fov).
**Nur Farbe, Licht oder Luft:** stunde · sichtweite. breite, tAmplitude und niederschlag=500 (zusammen in 06) ändern das Bild kaum.

**Befunde** (der Kern bleibt ungeändert):
- Die Kamera wird nicht vom Wald freigehalten (tJahr=8, niederschlag=700).
- Nahe Fichten sind flache Facetten-Karten (saat=99, 06, 12).
- Winterbäume tragen keinen Schnee (tag=20).
- Das Herbstrot fehlt (tag=272).
- Bei Halmen ist die Rückseite schwarz, die Lupine ist ein Kegelstapel.
