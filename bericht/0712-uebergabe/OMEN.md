# Übergabe 7.12. · OMEN (≈ 03:15)

Linie `welt` = main = a489e17ce3 („leute: der Weg läuft im Stoff“, bewohner 21). Welt 4851 läuft, Spieler in Sändbilgrin (−4153 / 410,5). Drei Macher laufen, keiner ist fertig.

## Was nur in meinem Gedächtnis lag und ins System gehört

Diese Regeln stehen heute nur in Briefen und in meinem Gedächtnis, nicht in `CLAUDE.md` oder `champion.md`. Vorschlag: der Koordinator nimmt sie in „Der Betrieb“ auf.

1. **Abnahme = heißer Tausch + stehendes Bild, dann `lande`.** Der Macher tauscht dieselben Blobs heiß in die Welt seiner Tür, sein Bild steht, erst dann folgt `lande`. Eine Linse, ein kaltes Laden, ein `reload` oder ein `kopf`-Vertrag sind nie die Abnahme. Was sich nicht heiß tauschen lässt, ist eine fehlende Fähigkeit: bauen, nicht umgehen. (Schöpfer an der GTX: „du weichst noch immer“.) Die GTX baut daraus die Wand in `lande`/`brief --fuenf`.
2. **Bilder je Kopf:** vorher/nachher an GLEICHER Pose (Kamera, Ziel, Wahl), dazu ein Bild aus der Perspektive der Referenz, das die Schwächen zeigt. Dem Schöpfer: Ref · vorher · nachher (+ Ref-Perspektive).
3. **Engine-Gesetz (Schöpfer 00:52 / 01:38):** Fern gilt f(saat, t) auf der GPU, nur die Blase um den Spieler oder ein Werkzeug greift ein. Das Bild wird einmal aufgenommen und abgespielt, die CPU schreibt nur Änderungen, Bewegung ist f(t) im Stoff, Entscheiden läuft in eigener Rate. Blase: `_blaseDrin(x, z, r, mitte)` in `stamm/siedlung-verkehr.js` (Form `AnazhRealm.BLASE` hält bewohner 19). Gang f(t): `stamm/stoff-gang.js` (aWeg t0, v, L, k; Epoche zieht die CPU wegen float32).
4. **Nur Werkbank-Wege:** keine eigenen Mess-Skripte, Schleifen, `node -e`, kein Debug-Port und kein curl an die Seite. Was fehlt, wird ein Werkbank-Griff oder ein Fund.
5. **Geteilte Welt:** Akte ≤ 30 s, kein eigener Browser der Macher, kein `timeout` um die Werkbank (sie fiel daran am 6.12. ganz), den Spieler stellt nur der Koordinator des Geräts um (`--autor meister`), Reload nur bei Käfig ≥ 75 % oder kaputter Welt.
6. **Macher-Werkzeug-Köpfe:** harte Grenze 10 s je Akt, der Selbsttest enthält Fall und Mutanten. Netz brach dreimal an eigenen Werkzeugen (CSP `new Function`, setTimeout ohne Bilder, Loop im Warten gehalten), bevor die Regel stand.
7. **Fehl-Zuschreibungen, die zweimal passierten:** Ein „Stocker“ war das Aufholen des Bild-Werkzeugs, nicht die Welt. Ein „anderes Haus nach reload“ war die LOD-Stufe. Ein Wechsel der Pose von `bild` kam von meinem `umstellen` (Akt 1063), kein Kopf. Vor jedem Befund: wer hat zuletzt umgestellt, getauscht, geladen?

## Klasse „Tausch lässt die Welt halb“ (offen, alle drei Geräte)

| Fall | wo | Stand |
|---|---|---|
| Rücktausch fachwerk verwaist nach 23 s („Promise was collected“), bei ≈ 2000 MB | 4851, Akte 979, 1068, 1099 | Hülle heilt per zweitem Tausch (1074, 1100). Verdacht: `_studioFaedenTausch` ersetzt den Foundry-Worker, während `_kernWerkeNeu`/`_ortePlaeneNeu` noch auf ihn warten. Hülle baut: alter Worker beantwortet erst alle Rufe |
| Bild 100 % schwarz bei vollen Zeichen-Rufen | 4851 (1068, 1095, nur mit siedlung-satz im Zug) · 4496 (02:48) | takt 28 (Radeon): Schott gegen nicht endliche Werte vor Bloom. Netz: Tür zählt schwarz bei Rufen > 0 als TOT (werkbank.cjs ≈ 4078) |
| Tausch stoff-gang als Zug → 0 Zeichen-Rufe, kein Boden | 4490 (GTX, 4bab813f) | bewohner 21 nahm ihn zurück, landete neu als a489e17ce3 |
| `_kernWerkeNeu` (studio-bruecke.js ≈ 3178) leert alle Wagen-Körper beim vehicle-Tausch, bis die Gießerei neu backt (19 Jobs, > 10 s) | 4851 | offen, Joch-A (Netz) braucht es: alter Körper bleibt bis zum neuen (Grenze mit fluss 50 per Wort) |

## Laufende Macher und halbe Zweige

| Macher | Baum · Zweig | Stand | nächster Schritt |
|---|---|---|---|
| Hülle (Studio/Werkstatt, Naht studio-bruecke) | `D:/omen/wt/d-huelle` · `omen-studio-pose` d6ba3ab332 (= Hülle 23, gelandet) | Hülle 20 (Dach, ungebunden im Baum) und 22 (Ablöse) NICHT gelandet | (1) Rücktausch robust + Beweis, (2) Hülle 20 mit neuer Pose landen, (3) Schwarz mit siedlung-satz; Hülle 22 erst danach. Später: Himmels-Studio (Fund 311f42e89e), WANDUHR 9, studio-vertrag 4 rot |
| Fernost (Himmel/Wetter) | `D:/omen/wt/d-auge` · `omen-fernost` 04ab98e700 · `fernost-front` d5c18ea526 · `fernost-kuppel` 6b7a6db761 | Front als EINE Form, byte-gleich an 1200 Orten × Zeiten; Probe phyto läuft | phyto-wetter + phyto-core vorab landen (Beweis byte-gleich + Bild steht), dann welt-licht + bild-himmel als Probe mit Bildpaar Nord/rainy, dann Kuppel + Front zusammen; Programme wiederverwenden statt neu kompilieren; Fund 487e61067d (Tafel-Größe, Ziegelfarbe) |
| Netz (Fahrzeuge/Tiere) | `D:/omen/wt/d-netz` · `netz-joch-a` ec2f4235e7 (Sicherung `netz-joch-a-sicher`), Stash `netz-wecken-scheiben-2` geparkt | Speicher-Lesung gelandet 87a96f3ed7 (Akt-Bild ≈ 400 → ≈ 40–100 ms ruhig) | TOT bei schwarz → Joch-A (nach Hülles Neubau, Spieler nach Nami) → Gang/Fahrt f(t) für Fauna und Verkehr auf bewohner 21 |

Ältere halbe Zweige (nicht verlieren, nicht löschen): C `52d49292` gras-wege-stand (Patch `D:/omen/mess/heil/gras-wege-stand.patch`) · `omen-licht-dach-wip` ee4e7016be · `omen-rueckstrahl-dach` aef1ecbf8a · `omen-d-gestalt2` (Baum d-welt).

## Erster Kopf des nächsten Kontos (OMEN)

**Der Tausch heilt sich selbst:** Nach jedem heißen Tausch prüft die Naht, dass die Welt wieder zeichnet (Rufe > 0, Boden da, kein Schwarz, keine verwaiste Kette). Sonst steht laut `halb` beim Täter, und der alte Körper bleibt bis zum neuen. Das schließt die Klasse oben und ist die Voraussetzung für „erst Tausch, dann lande“ an jedem Gerät. Werktisch: `stamm/studio-bruecke.js` (`_tauschReihe`, `_tauschVerwaist`) + Tür. Zahl: Rücktausch fachwerk verwaist 3 von 3 → 0 von n.

Danach: Gang/Fahrt f(t) im Stoff für Verkehr und Fauna (Netz-Bücher siedlung-verkehr, kreatur-fauna, kreatur-leben).

## Start nach einem Kontowechsel

- Welt: `bash /d/omen/mess/offen/neustart2.sh`, dann `node scripts/werkbank.cjs umstellen -3566 -1029 --port 4851 --autor meister` (Nami) aus `D:/omen/wt/offen`.
- Dienste: `bash p3/dienst-omen/start.sh`.
- Tür-Log: `D:/omen/wt/offen/artifacts/werkbank/tuer-4851.log`.

## NOTBREMSE 7.12. 03:10 (Schöpfer: „98% champ, wips sichern … aller geräte“)

Alle drei Macher sind gestoppt. Kein Tausch, keine Probe mehr. Die WIP-Köpfe liegen lokal: nicht gelandet, nicht gepusht, gemeinsames `.git` auf C. Die Patches liegen daneben in `bericht/0712-uebergabe/omen-wip/`.

| Macher | Baum | Zweig | WIP-Kopf | Inhalt |
|---|---|---|---|---|
| Hülle | `D:/omen/wt/d-huelle` | `omen-studio-pose` | 6b1e0b17b9 | Hülle 20 (Dach) + 22 + 24 (Marke mit Schritt, Heil-Pfad, `_tauschZeichnetNach`); Probe 4 lief noch, Urteil ungelesen. Stash `huelle-traufe-vorher-ohne-ee4e7016be` |
| Netz | `D:/omen/wt/d-netz` | `omen-netz-20` | 798cfc3428 | TOT bei schwarz in `scripts/werkbank.cjs` (halb, `pngHelle` zählt Null-Pixel). Stash `netz-wecken-scheiben-2`; Joch-A auf `netz-joch-a` ec2f4235e7 |
| Fernost | `D:/omen/wt/d-auge` | `omen-fernost` | e3a75c935c (Baum sauber) | Front gelandet als 50582db0c8; Probe welt-licht + bild-himmel lief noch. `fernost-front` d5c18ea526, `fernost-kuppel` 6b7a6db761 |
