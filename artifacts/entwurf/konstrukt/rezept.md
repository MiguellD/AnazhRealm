# Rezept — der Sockel (Konstrukt)

## Der Vertrag in 10 Zeilen
1. ADRESSE = WO (planet·breite·hoeheUeberMeer·hang·klima) · WANN (epoche·tagImJahr·stunde·wetter) · WAS (art/typ·alter·zahl) · ZUFALL saat · BLICK naehe (+ Auge: ost·nord·augHoehe·gier·nick·fov). Jedes Feld steht in der URL.
2. Dieselbe Adresse = dasselbe Bild. Ein Sprung schreibt die Adresse neu (auch `alter` aus der Geschichte) — kalt laden = springen.
3. Ein KERN wird unverändert gesteckt (`steckeKern`: zwischen KERN-ANFANG und KERN-ENDE, aus der index.html des Entwurfs).
4. Ein BAUTEIL ist ein Adapter ≤ 80 Zeilen: `eingang(K, adr, W, kachel)` → Parameter mit `haengt`; `kosten(stufe)`; `*bau()` in Scheiben; `stoff()`.
5. Der Sockel gibt jedem Gesetz Ort (Boden-Höhe, Hang, Klima), Uhr (Sonne, Temperatur), Boden, Licht, Luft — als EINE Welt `W = welt(adr)`.
6. Gestalt je KACHEL und Stufe; die Stufe hängt an der Kachel-Entfernung, nie am Auge selbst (Fuß-Rahmen) — darum ist sie merkbar.
7. GEDÄCHTNIS: Schlüssel = Gesetz + stabil(p) + Kachel + Stufe; jede Eingabe steht im Schlüssel, Wegwerfen ist nie falsch.
8. GESCHICHTE: eine Spieler-Änderung ist ein Ereignis mit Zeit (der Tod des Tiers bei t − alter); danach gilt wieder die Funktion.
9. BUDGET: 9 M Dreiecke · 64 Aufrufe · 33 ms. `plane()` teilt nach Gewicht, geht von nah nach fern und senkt die Stufe, bis es passt — Stufe 3 = Fläche, der Boden trägt die Gestalt. Gebaut (gemessen) schlägt geschätzt.
10. Gebaut wird in Werkern, das Bild hält nie an; der Vorgänger einer Kachel bleibt sichtbar, bis ihr Nachfolger steht.

## Was ein Entwurfs-Macher anders baut
- Der Kern ist rein: keine Szene, keine Kamera, kein `document` zwischen KERN-ANFANG und KERN-ENDE. dichte und zerfall rufen Kamera/Pixel-Dichte im Kern — der Sockel muss ihnen ein gedachtes Auge reichen (`kam.pos`, `pxProMeter`).
- Jeder Kern nennt seine KOSTEN je Stufe als Funktion (Dreiecke, Aufrufe, ms) — heute misst der Sockel sie von außen (kalib).
- Bauen in Scheiben: ein `baum()`-Ruf dauert bis 1,4 s (Fichte) — der Kern muss in Teilen liefern (Generator), nicht in einem Ruf.
- Ein Entwurf liefert eine FERNE: das Blattflächen-Gesetz von dichte setzt 0,93 M Trieb-Instanzen je 0,25 ha Fichte auch bei 160 m — ohne ferne Stufe im Kern steht Nadelwald nur als Fläche.
- Ein Entwurf baut seinen Boden nicht selbst (zerfall: Krümel-Boden; dichte: Laubstreu-Textur) — er liefert einen STOFF für den gemeinsamen Boden.
- Zufall nur aus der Adresse: `saat` + Kachel (`kachelSaat`), nie `Math.random`.

## Was in der heutigen Welt FÄLLT (kein zweiter Weg)
- `stamm/vegetation-baum.js` · `_tickPendingVegSpawns` und `_pflanzGang`: das Pflanzen per Takt fällt — der Bestand ist eine Funktion der Adresse (dichte über den wald-Adapter, tal über jahreslauf).
- `stamm/kreatur-leben.js` · `_tickLeichname`: der Leichnam-Takt fällt — der Zerfall ist zerfall(stunden = t − t_tod) aus der Geschichte.
- `stamm/koerper-leib.js` · `_rollHumanoidGenome`: das Würfeln fällt für Tiere — Gestalt aus `saat` + Ereignis.
- Die eigene Farbe des Geländes (Splat nach Höhe) fällt — der Boden ist der Stoff des boden-Bauteils (jahreslauf: Schnee, Grün, Welke, Fels, Streu, fernes Kronendach).
- Die Sichtweiten-Schalter je Vegetation fallen — es gibt nur noch das Budget mit Stufen.

## Der EINE Ort in der Welt
Der Sockel gehört an die Stelle, an der die Welt heute je Bild entscheidet, WAS gebaut wird: der Kachel-Planer des Geländes (das Laden der Chunks um das Auge). Dort ersetzt `plane(gesetze, kacheln, budget)` die Chunk-Liste; Boden, Vegetation und Kreatur-Reste werden Bauteile desselben Plans. Kein zweiter Planer daneben.

## Wo das Blatt die Arbeit bremste (die Arbeit gewann)
- „Budget fest" — der Sockel teilt nach Gewicht und senkt Stufen; eine Art, die in keine Stufe passt (Fichte), steht als Fläche. Das Blatt will den Wald; die Zahl sagt: nicht mit diesem Kern.
- „Scheiben, die das Bild nie anhalten" — mit unveränderten Kernen nur durch Werker erreichbar; die Scheibe im Hauptfaden (Hochladen) bleibt die Spitze.
- „Dieselbe Adresse, dasselbe Bild" — die Geschichte (Ort des Tods) steht NICHT in der URL; der Sockel schreibt `alter` in die Adresse, der Ort wird aus Ziel + Blick neu abgeleitet.

## Ungelöst (ehrlich offen)
- Menge ist NICHT gesteckt (3 von 4 Kernen; 75 %).
- Bildzeit beim Gehen: p50 58 ms, p95 173 ms im Buchenwald (Ziel 33 ms) — Hochladen/Sammeln auf dem Hauptfaden.
- Fichte und Kiefer: das Blattflächen-Gesetz von dichte sprengt jede Stufe; Fichtenwald = Fläche.
- Anker dichte ≈ 55 %: lichter als der Entwurf, kein Laubstreu-Bild am Boden, Himmel blau statt Herbstdunst-weiß, keine Stammtextur.
- Anker zerfall ≈ 35 %: das Tier steht, aber der Krümel-Boden des Entwurfs fehlt (übersprungen), Sonnentaler zu groß und orange, Licht zu dunkel.
- Anker jahreslauf ≈ 45 %: der ferne Hang zeigt fleckiges Grün statt geschlossenem Nadelwald, der Dunst ist grünlich-weiß statt blau, keine Wiesenblumen, keine Wolken.
- Boreal: das Auge steht in einem tal-Baum (kein Standraum ums Auge, Kachelnähte ohne Abstand).
- 19,4 h ist fast schwarz (Himmelslicht bei tiefer Sonne zu schwach).
- Der Boden-Keil folgt nur dem Blick (12 m / 10° gerastert); Rückblick baut neu.
- Bestandsluft (Wald-Dunst) ist eine Näherung am Auge, nicht entlang des Strahls.
- `alter` nach mehreren Sprüngen über Monate (Tag 135 → 290: 109,6 h) ist nicht nachgerechnet.
