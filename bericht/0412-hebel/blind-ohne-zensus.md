# Blind ohne Zensus — Bau-Liste des Blind-Pfads (Stand punkte-maschine a065abfd, 4.12.)

Quelle: plan/worte.json (Feld blind) × plan/fronten.json (Front = nächste Sprosse) × vision/pruefer/zensus.json (367 Einträge). 80 Fronten tragen einen Blind-Teil, 25 davon stehen nicht im Zensus: 19 sind eine Messung (der Blind-Teil gehört als Wort in die Liste, `WORT_BLIND` in punkte.cjs fängt sie am Wort „Bildpaar“/„Zeugen“/„unterscheidbar“), 6 sind ein echtes Blindurteil ohne Zensus-Eintrag (sie können nie buchen, bis der Zensus sie trägt). Leser: tafel-buch hält jede dieser Sprossen mit „erkannt: … Blind-Teil“, auch wenn die Gesetz-Zeile grün feuert.

| Sprosse | Wortlaut des Blind-Teils | Klasse | Grund |
|---|---|---|---|
| planet.kosmos.eigengesetz#1 | weichen vom Erd-Gesetz ab: der Spieler sieht die Abweichung | Blindurteil ohne Zensus | der Spieler sieht es — Urteil am Bild |
| leben.oeko.dynamik#2 | Bildpaar gleicher Kamera vor/nach 10 Spieljahren ohne Wölfe: Jungwuchs-Deckung −≥ 20 % gegen Gegenlauf | Messung | Deckungsanteil Jungwuchs im Bildpaar, −≥ 20 % |
| leben.evolution.erbe#2 | ein Individuum nach 1 Spieltag aus 100 wiedererkannt ≥ 90 % | Blindurteil ohne Zensus | Wiedererkennen 1 aus 100 — Urteil am Bild |
| mensch.bau.bauen#1 | Bildpaar Labor ↔ Welt gleiche Kamera: kein Unterschied | Messung | Bilddifferenz Labor ↔ Welt; der Wortlaut nennt kein Band |
| mensch.nahrung.jenseits#1 | Bildpaar ≤ 65 % | Blindurteil ohne Zensus | Bildpaar-Trefferquote ≤ 65 % |
| mensch.zukunft.technik#1 | Bildpaar Jahr 0 / +50 am selben Ort: ≥ 10 neue Dinge im Bild benannt | Blindurteil ohne Zensus | ≥ 10 neue Dinge benannt — Urteil am Bild |
| erleben.spieler.nichtleib#1 | ein Eingriff des Spielers (Lauf verlegen) ändert das Ufer im Bildpaar | Messung | Uferlinie im Bildpaar verschoben (Wort abweichung_pct) |
| erleben.schoepfen.hebel#1 | Bildvergleich Studio ↔ Welt im Band | Messung | Bildvergleich Studio ↔ Welt im Band |
| erleben.schoepfen.teilen#2 | Bildpaar A ↔ B gleich ± Rauschen | Messung | Bilddifferenz A ↔ B ≤ Rauschen |
| erleben.sinn.legenden#1 | 20 Zufallszeilen des Tagebuchs: der Spieler geht zum genannten Ort und findet die Spur der Tat im Bild (Bildpaar gegen dieselbe Saat ohne die Tat) ≥ 95 % | Blindurteil ohne Zensus | der Spieler findet die Spur ≥ 95 % |
| erleben.sinn.tod#3 | 20 Zeugen: ≥ 80 % nennen Ort und Täter | Messung | die 20 Zeugen sind Bewohner der Welt — ihr Gedächtnis ist zählbar |
| erleben.sinne.sicht#1 | Bildpaar Mensch ↔ Biene an derselben Wiese: ≥ 1 Muster nur im Bienenbild (Kontrast ≥ 0,2) | Messung | Kontrast ≥ 0,2 nur im Bienenbild |
| same.physik.reaktion#3 | Bildpaar Eisen am See / in der Wüste nach 1 Spieljahr: Rost-Verhältnis ±30 % gegen Korrosions-Raten | Messung | Rost-Verhältnis See/Wüste ±30 % gegen Korrosions-Raten |
| same.entfaltung.akte#2 | Bildpaar ≤ 1 % | Messung | Pixel-Differenz ≤ 1 % |
| same.gedaechtnis.schicht#1 | Grubenwand: ≥ 3 unterscheidbare Schichten im Bild | Messung | ≥ 3 Bänder mit ΔE über der Schwelle in der Grubenwand |
| planet.kopplung.siedlungslage#1 | Bildpaar an 50 Punkten: Wasserspiegel um 1 m gehoben → Ufer | Messung | Uferlage an 50 Punkten nach +1 m Wasserspiegel |
| planet.kopplung.wetter-welt#4 | Bildpaar Marktplatz | Messung | Wort anteil_freien_sturm_pct trägt es |
| planet.kopplung.stadtklima#2 | Schnee taut im Kern zuerst (Bildpaar) | Messung | Schneedeckung Kern gegen Rand über die Zeit |
| planet.kopplung.kaskade#1 | Folge im Bild sichtbar (20 Saaten) | Messung | Wort folge_eingetreten über 20 Saaten |
| leben.kopplung.stadt-im-netz#2 | Bildpaar übernutzter Ort gegen daneben | Messung | Wort stunde_fischdichte_orten_r trägt es |
| erleben.kopplung.emergenz#1 | Bildpaar am selben Ort mit/ohne Wölfe nach 6 Spielstunden: Jungwuchs sichtbar dünner über ≥ 8 Saaten | Messung | Wort jungwuchs_mit_ohne_woelfe_verhaeltnis über ≥ 8 Saaten |
| erleben.kopplung.klang#1 | Regenklang je Dachstoff unterscheidbar | Blindurteil ohne Zensus | Hör-Unterscheidung je Dachstoff |
| erleben.kopplung.geteilter-sinn#1 | Tat von A → Bildpaar am Ort bei B zeigt dieselbe Spur | Messung | Bilddifferenz am Ort bei B gegen die Tat von A |
| same.kopplung.kaskade#3 | jedes Glied tritt im Bild ein | Messung | Wörter glieder_eingetreten_anteil, saaten_jedes_glied_pct |
| same.kopplung.terraform#1 | Bildpaar mit und ohne Eingriff an derselben Saat: Regenmenge im Zielgebiet höher | Messung | Wörter regen_ziel_aenderung_pct, regen_lee_aenderung_pct, bilanz_abw_pct |
