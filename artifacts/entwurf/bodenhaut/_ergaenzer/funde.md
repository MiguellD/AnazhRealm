# Funde — Bodenhaut (Ergänzer, 16.12.)

## Am Kern an seiner Stelle geheilt (je eine Zeile, Quelle im Kommentar)

1. `build`: nimmt das Auge der Welt `{ pos, fov, px }` (samen-core `entwurfWerkBauArgs`), Winkel je Bildpunkt = fov / px.
2. `_stoffe`: liest `tsl` wie der Einbau es reicht (vorher nur `TSL`).
3. `_stoffe` + `zeichne`: der Namensraum des Gesetzes (`tsl.THREE`, three/webgpu ganz): die Auswahl des Bootstraps trägt kein
   `MeshSSSNodeMaterial` — das Paar riss mit „THREE.MeshSSSNodeMaterial is not a constructor“.
4. `feld`: Rückgabe als Reihe mit Namen, Kanal 0 = Höhe (samen-core `feldRufer` sortiert die Namen eines Objekts, `bewuchs` stand
   als Höhe — das Feld der Bühne lag bis 1 m über der Haut und deckte Schollen, Kruste und Horste zu).
5. `zeichne`: die Sonne der Welt (`F.sonne`) in `u.sonne`, sonst stand das Kronen-Dunkel auf Mittag.
6. Deckung: `d.faecher` — ein Halm der Schar ist ein Trieb mit zweizeiligem Fächer (Briske 1991), so breit, dass die Krone r_k
   von oben C trägt (Monsi & Saeki 1953), höchstens 4 Blätter.
7. Deckung je Stufe (Cook 2007 §4): der Vertreter trägt die Fläche seines Blocks (Fächer-Radius × 1/√b, Blattbreite × 1/b); der
   Stoff malt den ausgefallenen Anteil nicht mehr in den Boden (`gezeichnet` nur jenseits Rmax) — der Boden gehört der Welt.

8. Der Horst-Körper (Mittel-Stufe, aus `_werk/kern-runde5.js`): bis RB (12 500 Körper, höchstens 80 m) trägt JEDER Horst eine Kuppel
   in wahrer Größe (Fußkreis r_b + 0,45 H, Höhe 0,55 H, ein von 3 bis 8 m, aus von 80 bis 160 m), dahinter trägt der Vertreter die
   Fläche seines Blocks; Stoff wie die Halme durchscheinend, mit Halm-Streifen. Teil `horst-koerper` in ZEICHNET.
9. Strauch: ein Teil, das das Gesetz auf null setzt, steht leer mit Grund (`ohneStrauch`, Strauch-Anteil in %) — kein Rot mehr.
10. Gesetz `kZerfall` sättigt bei k ≈ 4 /a (Olson 1963, LIDET 2007), vorher 4,6 /a bei 30 °C · Lehre „Wasser flüssig“ prüft
    außerhalb des Übergangs 0,45–1,3 kPa / −24…−12 °C (der Übergang des Gesetzes selbst).

Deckung von oben, nur Pflanzen (`_werk/deckung.js`, Savanne, Gesetz C = 0,878), Anfang → nach Runde 1 → jetzt:
1,7 m 0,331 → 0,577 → 0,683 · 6 m 0,153 → 0,438 → 0,869 · 12 m → 0,885 · 20 m 0,012 → 0,119 → 0,879 · 40 m → 0,957 · 60 m 0,713 → 1,0.

Nerv (`_ergaenzer/nerv.cjs`, 500 Sätze der Welt): Lehren 11 986 → 12 000 von 12 000 wahr · wirft 0 · Sprung 6 h ↔ kalt bei der
neuen Uhr: 20 Sätze, ungleich 0. Budget im Werker: erster 0,30 s / 1 076 630 Dreiecke, fein 0,32 s / 1 095 672; build am Nah-Auge
1 329 794 Dreiecke (Grenze 1,4 Mio — knapp).

## DIE LISTE — Größen, die die Welt liefern muss

| Größe | Einheit | Achse | heute | Buch, das sie tragen soll |
|---|---|---|---|---|
| trockenMonate | Monate < 60 mm | Standort | Ersatz `trockenAus` (Saison aus niederschlagMm, sommerAnteil) | planet-core.js `planetKlima` (Monatsreihe) |
| feuerA | a (Feuer-Wiederkehr) | Standort | Ersatz `feuerAus` (Brennstoff aus NPP × Trockenmonate × Zündung) | planet-core.js neben `kohlenstoffNachBrand` |
| kultur (Zündung) | 1 Blitz · 0,5 Weide · 2,5 Brandrodung | Kultur | Saat-Ersatz | worlds/huelle/huelle.js `regionenDerWelt` |
| alterA | a seit Freilegung (Asche, Flut, Rodung) | Alter | `logU(30, 10000, saat)` | die Geschichte des Orts (Ereignis mit Zeit) |
| bodenDruckKPa | kPa | Ort | aus g und Höhe | planet-core.js `planetPlan().koerper` |
| PET | mm/a | Standort | Zwilling im Welt-Block | planet-core.js `petMm` — EINE Formel (der Kern rechnet 300 + 52 T, das Buch 400 + 45 T) |
| NPP | g/m²/a | Standort | Zwilling im Welt-Block | planet-core.js `pflanzenNpp` |
| Sonne | Richtung | Tageszeit | `F.sonne`, jetzt gelesen | stamm/bild-himmel.js |

## Bauteile der Welt (EIN Bauteil je Fund)

- **Die Haut um das Auge (flaeche):** `VORKOMMEN` steht als Reihe (`[{ art: 'flaeche' }]`), weil der Belag der Welt
  (`belagMass` / `belagGuss`) Moos-förmig ist: er braucht `Hwerk`/`Rwerk` aus derive und Schichten der Art `schar` oder `gitter`
  mit uv/attrA. Eine Haut, die mit dem Auge wandert, trägt er nicht.
- **Der Boden unter der Haut:** Schollen, Kruste und Streu liegen Millimeter über `feld().h` des Kerns; in der Welt müssen sie auf
  der Höhe des Welt-Bodens liegen — heute legt nur der Kern seine eigene Höhe.
- **Die Bodenfarbe:** die Welt zeichnet den Boden (`_bodenFarbeAt`); die Farbe des Entwurfs (`d.mineral`) muss dort gelesen werden,
  sonst steht die Haut auf fremdem Grund (im Skelett: das grün getönte Feld der Bühne zwischen den Horsten).
- **Das Paar-Bild:** `paar/<sha>.jpg` legt der Griff `node scripts/werkbank.cjs studio huelle.skelett reihe --query 'g=bodenhaut&paar=1'`
  (gehört dem Koordinator; der Ergänzer startet kein eigenes Chrome).
</content>
</invoke>
