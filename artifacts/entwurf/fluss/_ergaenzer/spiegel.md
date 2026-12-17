# Fluss — SPIEGEL am Kopf b490f1eb94 (ergaenzer-fluss, 17.12.)

Gemessen mit `_ergaenzer/spiegel-kopf.cjs` (Harness `kernAusText([simplex, samen-core, planet-core, gelaende-core])`, `G.lageAus`, `flussLaeufe` × 3 Saaten, halb 3072 → 2 080 Glieder) und `samen-core entwurfSpiegel(E, B, saetze, {reihe:true})` über 64 Sätze.
Welt/Gesetz = die Größe der Seite am Glied geteilt durch das Buch am selben Glied; Entwurf/Buch = die Zahl von `entwurfSpiegel` (Sätze aus `entwurfSpiegelSaetze`, jede Größe einzeln gezogen — S bis 0,36 neben A bis 6,6·10⁶ km², Orte, die keine Welt trägt).

**heben offen: 11 → 6 · gemessen: 2 → 8 von 27.**

| Gesetz | Entwurf (index.html Z.) | Buch (Datei:Z.) | Urteil vorher → jetzt | Zahl am Kopf b490f1eb94 |
|---|---|---|---|---|
| Breite bordvoll (Parker 2007) | 2496 | gelaende-core.js:1635 flussForm | heben → **lesen** | Welt/Gesetz 1,05 (P10–P90 0,53–1,11; 1 639/2 080 im Band 0,8–1,25) · 64 Sätze 4,60 (2,79–5,97: derive trägt bei Q > 10⁴ steile Hydraulik) |
| Tiefe bordvoll (Parker 2007) | 2497 | gelaende-core.js:1635 flussForm | heben → **lesen** | Welt/Gesetz 0,90 (0,80–1,59; 1 325/2 080) · Sätze 0,20 |
| Korn der Sohle D50 (Parker 2007) | 2498 | gelaende-core.js:1844 kornSohle (aus kornBett) | heben → **lesen** | Welt/Gesetz 0,82 (0,42–1,00; 1 051/2 080) · Sätze 1,65 · Ursache: Kern stellt auf τ*/τ*c 0,55 (funde #12) |
| Bordvoller Abfluss / Mittel (Dunne & Leopold 1978) | 2499 | gelaende-core.js:1645 flussAbflussVoll | heben → **lesen** | Welt/Gesetz 1,00 (2 080/2 080) · Sätze 1,00 |
| Auen-Breite (halb) | 2500 | gelaende-core.js:2977 auenBreite | lesen | Sätze 1,79 (0,25–4,75) |
| Windung (Schumm 1963) | 2501 | gelaende-core.js:2797 windungSchumm | heben → **lesen** | Welt/Gesetz 1,16 (1,02–1,22; 2 073/2 080) · Sätze 1,04 |
| Mäander-Wellenlänge (Leopold & Wolman 1960) | 2502 | gelaende-core.js:2781 MAEANDER | heben → **lesen** | Sätze 4,60 (= Breite; λ ∝ w) · Welt/Gesetz 1,05 |
| Fließwiderstand (Froude) | 2503 | gelaende-core.js:17963 flussAm | ergaenzen | ohne welt() |
| Spiegel und Sohle längs der Bahn | 2505 | samen-core.js:1609 entwurfLinieLage | lesen | Welt/Gesetz bahn 1,00 (1 983/2 080), Seite 1,20 (1 971/2 080) |
| Art des Wassers: fliesst · stürzt · fällt | 2506 | samen-core.js:1609 entwurfLinieLage (bahn.fall 1582–1607) | **heben** | ohne Buch in B (samen-core nicht in der Matrix) — der Faden Welt → bahn.fall, siehe ZEICHNET-Kommentar |
| Licht im Wasser | 2507 | stamm/bild-sicht.js wasserImBild | **heben** | Buch nicht im Kern-Satz |
| Durchsicht K_d | 2508 | stamm/wasser-hydro.js _linieWerkSetzen | ergaenzen | Buch nicht im Kern-Satz |
| Basisabfluss Mittel/Bordvoll (Langbein 1958) | 2509 | gelaende-core.js:1645 flussAbflussVoll | heben → **lesen** (Buch war `laufQ`, das es nicht gibt) | Sätze 1,00 · grund 1,69 → 1,00 nach Fall der Kappe Q ≤ 2·10⁵ in `rechne` |
| Grund unter dem Werk | 2511 | samen-core.js:1609 | lesen | ohne entwurf() |
| Albedo der Gesteine | 2512 | gelaende-core.js:1807 KORN | **heben** | ohne welt() — Stoffe mit Namen der Welt, funde #10 |
| nass dunkler (Lekner & Dorf 1988) | 2513 | gelaende-core.js:1891 korn | **heben** | ohne welt() |
| Korn quer zum Lauf | 2514 | gelaende-core.js:1891 korn | **heben** | ohne welt() — funde #6 |
| Galerie-Wald am Ufer | 2516 | gelaende-core.js:15171 ortGesetz | lesen | ohne welt() — die Welt zeichnet den Wald (phyto-wald), die Seite nicht (ZEICHNET trägt keinen Wald) |
| Totholz auf den Bänken | 2517 | gelaende-core.js:15171 ortGesetz | ergaenzen | Kern Z. 2252 `d.w > 3` schließt 1 318/1 565 kleine Glieder (funde #13) |
| Uhr | 2519 | samen-core.js:2469 entwurfWerkSetzen | lesen | — |
| Mäander-Geschichte (Abschnürung) | 2520 | gelaende-core.js:5649 flussLaeufe | **heben** | ohne welt() — Alter des Laufs fehlt der Welt (funde #4) |
| Verträge, Lehren, Werkzeug, Ansichten | 2522–2528 | samen-core.js:1021 / 2025 / 2378 · gelaende-core.js:5649 | lesen / ergaenzen | Lehren 10/10 Bindung, 15/15 Kern (welt-pruef) |

`flussQuerWelt` (nicht exportiert; Probe über `flussQuer`): wirft an 0 von 3 Lagen der Probe; die 14 von 58 aus dem Auftrag stehen an Orten, die diese Probe nicht trifft — keine neue Zeile ruft es, kein Ersatzwert gebaut.
