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

## Der Vertragssatz (für das Blatt der Entwurfs-Macher)
**Licht und Grund eines Entwurfs SIND eine Adresse.** Sonne, Himmel, Wetter, Belichtung und der Boden, auf dem der Kern steht,
kommen aus `W = welt(adr)` — nie aus einer Lampe, einer Höhe oder einem Gelände, das nur der Entwurf kennt. Was der Entwurf
zeigt und keine Adresse ergibt (ein Spot bei 19,2 h, ein flacher Grund, wo die Welt Relief hat), ist kein Soll: der Beweis ist
der Kern GANZ an einer Adresse, die es gibt — nicht „gleich bild.jpg“.

## Für den Macher in der Welt: der Kachel-Planer (10 Zeilen)
1. Der Kachel-Planer der Welt ruft je Bild EINE Funktion: `plane(gesetze, auge, budget)` (index.html `plane()`), sonst nichts.
2. Je Gesetz fragt er `punkte(W)` → Kacheln im Schirm (`kachelnImSchirm`, 40 m beim Hain, 80 m beim Tal), dann `eingang(K, adr, W, k)`.
3. `eingang` ist eine Funktion der Adresse; was er teuer am Ort fragt (vorkommen), steht in einem Gedächtnis je Welt (tal: 23 → 0 ms je Plan).
4. `stufeFuer(dist)` und `kosten(stufe)` entscheiden; der Plan senkt Stufen bis zum Budget, Stufe 3 = Fläche des Bodens.
5. Gebaut wird `*bau` im Werker, das Ergebnis liegt im Gedächtnis unter `gesetz|stabil(p)|i,j|stufe` — ein Baum, der steht, wird nie neu gebaut, weil ich gehe.
6. Hochgeladen wird mit einem Budget je Bild (8 MB); eine Kachel zeigt sich erst, wenn alle ihre Teile oben sind.
7. Was stand, bleibt sichtbar, bis der Nachfolger derselben Kachel steht oder die Kachel den Schirm verlässt.
8. Gedächtnis der GPU: 700 MB, das Älteste, das nicht gezeigt wird, fällt zuerst.
9. Es STREICHT: den Chunk-Lader der Vegetation, `_pflanzGang`, die Sichtweiten-Schalter, jeden Neubau beim Gehen und jedes compileAsync im Bild.
10. Es KOSTET je Bild: Plan ≈ 1–2 ms (Hain 25 Kacheln, Tal 449 aus dem Gedächtnis), Hochladen ≤ 8 MB, Zeichnen des Stands 23,5 M Dreiecke = 3,6 ms p50.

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

## Wurf 2: die Ausgabe kommt mit (Kern GANZ statt Teile)
- HAIN (`stecker/hain.js`): der dichte-Kern `build(p, {kamera})` ganz, als Punkt-Gesetz auf einem 240-m-Raster (Saat = saat ⊕ Raster);
  jede Ecke auf W.hoehe gehoben, die Stoffe wortgleich auf den Kern-Rahmen bezogen. Er ist die Nähe des Laubwalds bis 125 m; die
  Wald-Kacheln tragen nur die Ferne. Neu gebaut wird erst, wenn das Auge 4 m / 0,2 rad aus dem gebauten Blick tritt.
- FILM und BELICHTUNG stehen im BLICK der Adresse (`film=kleinbild|aces`, `belichtung`): Neutral + Vignette + Korn oder ACES.
- EIN Licht: Himmel (die Halbkugel des Entwurfs) und Sonne (aus dem Boden-Gesetz, mit Schatten am Ereignis). Der Hain trägt seine
  Sonne als Flecken im Stoff und empfängt nur den Himmel; unter seinem Dach kommt exp(−k·LAI) des Himmels und die mittlere
  Transmission der Sonne bei jedem anderen Stoff an (`U.uDach`, `U.dachHain`).
- EINE Luft: im Hain die Bestandsluft des Kerns (Luftlicht unter dem Dach, Koschmieder mit V des Kerns), sonst die offene.
- ZERFALL in der Nähe: `build(p, naehe)` ganz (Krümelboden, Streu, Leib, Fell, Gelege, Maden, Fliegen), Stoffe wortgleich; der
  Krümelboden ist eine INSEL im Boden der Welt (`U.insel`, eine Funktion für alle Böden), seine Ecken liegen auf W.hoehe.

## Ungelöst (ehrlich offen)
- Menge ist NICHT gesteckt (3 von 4 Kernen; 75 %). Fichte, boreal, Dämmerung nicht angefasst.
- Anker dichte 15,8 von 255 (Ziel unter 5): auf flachem Grund 4,3 — der Rest ist EIN Gelände: der Boden der Welt hat überall ≈ 1 m
  RMS Relief (10 201 Haine abgesucht), der Entwurf steht flach. Dazu liegt im Hain das eigene Gelände des Kerns (gelaende(), ±0,7 m)
  über W.hoehe — zwei Böden, offen.
- Anker zerfall 38,1: der Entwurf leuchtet mit einem Spot von az 256°/el 29° bei tageszeit 19,2 h — keine Adresse trägt beides; seine
  Lichtstärken (Spot 7,5 : Himmel 0,8 bei ACES 1) und die des Hains (Himmel 6,5, Neutral 3,5) sind nicht dieselbe Einheit. Es fehlen
  Linse (dünne Linse f/5,6), Umgebungs-Spiegel und das Kronenlücken-Muster der Sonne. Der Sockel-Boden mit den Sonnentalern
  schweigt auf der Insel nicht überall (im Bild ohne Hain sichtbar).
- Anker jahreslauf 40,4: nicht angefasst (Wurf 1).
- Gehen im Buchenwald (Wurf 3, Hain je 40-m-Kachel): p95 unter 33 ms bei 1,4 m/s und 6 m/s, aber je Reihe noch 5–8 Bilder
  über 50 ms — fast alle in der GPU-Wartezeit, während eine fremde Welt (puppeteer-Chrome, 11–62 % 3D) dieselbe GPU teilt; der
  eigene Anteil daran ist nicht getrennt gemessen. Beim Lauf 6 m/s sinkt der Wald im Bild auf 72–75 % (Ziel 80 %).
- Frischling im Buchenwald: liegt auf der Streu des Hains (keine Insel), auf EINEM Grund (`W.grund`); aus 12 m verdeckt ihn eine
  Bodenwelle (der Blick sucht den Ort nicht frei). Nah bleibt ein Streifen ohne Streu nahe der Fußspitze (Ursache offen).
- Das Tal (Schritt 4: der ferne Fichtenwald als Fläche, die den Hang schließt) ist in Wurf 3 NICHT angefasst.
- Boreal: das Auge steht in einem tal-Baum (kein Standraum ums Auge, Kachelnähte ohne Abstand).
- 19,4 h ist fast schwarz (Himmelslicht bei tiefer Sonne zu schwach).
- Der Boden-Keil folgt nur dem Blick (12 m / 10° gerastert); Rückblick baut neu.
- Bestandsluft (Wald-Dunst) ist eine Näherung am Auge, nicht entlang des Strahls.
- `alter` nach mehreren Sprüngen über Monate (Tag 135 → 290: 109,6 h) ist nicht nachgerechnet.
