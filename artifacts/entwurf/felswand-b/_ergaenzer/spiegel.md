# Felswand B — DER SPIEGEL (Ergänzer, 16.12. 22:04; gegen den Code von e741e6f90f)

Je Gesetz: Entwurf (Zeile in index.html) · Buch der Welt (Datei:Zeile) · Urteil. Dieselben Zeilen stehen als Daten in `WELT.SPIEGEL`.

| Gesetz | Entwurf | Buch der Welt | Urteil |
|---|---|---|---|
| Wo eine Wand steht (Steilstufe, Richtung, Höhe) | — (die Seite setzt H, Exposition als Regler) | gelaende-core.js:17163 `wandOrtLinie` (A164, ≥ 70°, ≥ 10 m) | LESEN — Bindung `wandHoehe`, `exposition`; der Rufer A215 reicht Ort, Richtung, Höhe |
| Gestein am Ort | TYPEN Z.95 | gelaende-core.js:8219 `ortGestein` → :8144 `felsGeologie` | LESEN — `gestein` 1..7 → σc, Bank, Kluft, Albedo (Tafel `WELT.GESTEIN`) |
| Wandneigung (Culmann + Gebirgskohäsion Hoek-Brown) | derive Z.183–193 | gelaende-core.js:857 `landformRegler` (kliffWinkel als Regler), :8994 `FORM_BUECHER.wandKoerper.quer.kliff` | HEBEN — die Welt setzt den Winkel, der Kern rechnet ihn aus Festigkeit gegen Schwere |
| Halde im Ruhewinkel 35° | derive Z.195 | gelaende-core.js:8975 `wandKoerper` (F.ts, Statham 1976) | LESEN — gleich (35°); kein Abstand |
| Haldengeschichte dA/dt, Lehmann-Kern | derive Z.211–235, zfKern Z.336 | — | ERGÄNZEN — kein Buch der Welt |
| Blockgefüge Bank × Kluftgitter, Versatz, Alter der Fläche | fels Z.452 | gelaende-core.js:9073 `wandKoerper` (Stufe ≥ 4,5 m im Höhenfeld) | HEBEN — die Welt stuft das Höhenfeld; der Kern trägt 3D-Blöcke mit Alter |
| Großformen im massigen Gestein (Kluftzellen, Schalen, Ausbruchnischen) | massiv Z.395 | — | ERGÄNZEN (Z.408 in diesem Lauf gehoben: jede Zelle eine Kluftfläche) |
| Bankfläche, Einfallen, harte/weiche Bank | Stockwerke derive, bandAt Z.333 | gelaende-core.js:8950 `felsWandZO` / `felsHartO` | LESEN in der Ferne (Stoff der Welt); nah zeichnet das Werk |
| Rückwitterung mit Frostfenster −8…−3 °C | derive Z.198–209 | gelaende-core.js:18664 (Kopie des ALTEN Entwurfs `FELSWAND`, nur Frost) | HEBEN — der Kern addiert chemisch + thermisch, r·t |
| Patina, Flechte, Wüstenlack über das Alter der Fläche | derive Z.266–269, Stoff | gelaende-core.js:14349 `felsStoffPunkt` (Ton ohne Alter) | HEBEN — die Welt trägt kein Alter der Fläche |
| Steinschlag N(>V) ∝ V^−b, Fall mit Luftwiderstand | stuerze Z.843, sturzBahn Z.860 | — | ERGÄNZEN — Teil des Werks (`sturz`, `staub`) |
| Schnee, Nässe | bewege Z.1198, nass Z.1252 | stamm Wetter (Schneedecke der Welt) | LESEN — offen: der Kern rechnet Schnee aus `temperatur` (DIE LISTE) |
| Himmel, Sonne, Luftperspektive, Belichtung | Modul nach KERN-ENDE | stamm/bild-himmel.js | LESEN — Kulisse; `ZEICHNET` nennt sie nicht |
| Höhe des Bodens (feld) | feld Z.511 | gelaende-boden `_gelaendeFormRufen` liest `K.feld(p,x,z,aus)[0]` | GEHEILT an der Stelle: feld füllt `aus` (Höhe · Fels · 0 · Bewuchs · Schutt) |
| Schnitt (Ansicht) | schnitt Z.1310 | samen-core.js:1885 `entwurfWerkBauArgs` (auge.schnitt) | LESEN — Werkzeug des Studios |
| Kamera-Stellen (ANSICHTEN, 8) | Z.111 | Skelett-Studio „Auge an“ / EINSTELLUNG | LESEN — die EINSTELLUNG trägt das Paar |
