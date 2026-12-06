# PLAN — das EINE Blatt (Koordinator Radeon, Konto 24, 2.12. 14:40; ZWISCHENSTAND, wird fortgeschrieben statt ersetzt)

Wort des Schöpfers 2.12.: kleines Team aus den drei GERÄTEN, vorerst keine Cloud, fortlaufender Fluss, exponentiell besser aus jeder
Sicht; feste Regeln gelten nur, solange sie das Ziel treffen — auch selbst gebaute Wände, Linsen, Runner, Hooks.

## DENKWEISE · 5.12. — fest; gilt vor JEDEM Stand-Block dieses Blatts (neue Stände kommen DARUNTER, nie darüber)

Radeon, OMEN und GTX 1050 haben die Denkweise gemeinsam gefasst: `DENKWEISE.md` in diesem Zweig (sieben Sätze, Rückfall-Zeichen, die Stimmen der Geräte); ihr Kern steht in `CLAUDE.md` „Der Betrieb“ und `champion.md` (welt 6ac01830). Was in den Blöcken unten nach Rate klingt („nötig 118 je Tag“, „heute 0 neue“), ist gestrichen: das Ziel ist ein Werkzeug — es zeigt, welche Fähigkeit fehlt. Die Bücher je Gerät gelten unverändert (unten).

Die nächsten Köpfe, aus den Stimmen der Geräte (jedes Gerät entscheidet selbst; Werk im Studio, jeder Kopf hinterlässt ein Werkzeug):

| Gerät · Buch | Kopf | Werktisch | Werkzeug, das bleibt |
|---|---|---|---|
| Radeon · fluss | an der Linie seit 5.12.: Griff „Studio“ (fe5a45a3, Edit am Kern → Studio-Bild 3,9 s) · `werkbank blick` und setzbare Pose im Studio (ddec67c8) → als Nächstes: Tausch als Zug | `scripts/werkbank.cjs` | die Griffe selbst, an jedem Gerät gleich (Befehle in `champion.md`, Block „An der geteilten Welt“) |
| OMEN · D | Fahrzeuge gegen Referenz und Maß-Hülle | `worlds/garage` | IoU live im Studio |
| OMEN · A/B | Hülle, Los, Fenster; Torplatz (`fachwerk-core.js:18063`, Bild `bericht/0512-rueckblick/bild/meister-flur-0603.png`) | `worlds/huelle`, `worlds/fachwerk` | das Bauteil im Studio ohne Welt |
| OMEN · C | Nerv „fern gebaut/alt je Takt“ im `/akt` | Spiel | der Nerv |
| GTX 1050 | `beinQuer(dials, schwere)` als reine Funktion; Gestalt; Saat-Eingang im Studio | `tetrapoda-core.js` in node, `worlds/tetrapoda` | „50 Saaten“ als Selbsttest in Millisekunden |
| Radeon · flur | Flur-Plan als reine Funktion neben dem Referenz-Bild (sein Studio ist ungelesen) | Kern in node | der Plan ohne Neuladen der Welt |
| System | Erkennen der Änderung: ein stehender Ort leitet sich neu ab (Mauer, ferne Hülle, Flur, Torplatz) | Spiel | Tausch ohne Neuladen |

## ÜBERGABE · 5.12. 11:41 — Kontowechsel an allen Geräten (Stand je Gerät; steht UNTER der Denkweise, wie jeder Stand)

| Gerät | bereit | Linie | Welt | halbe Zweige | erster Kopf des nächsten Kontos |
|---|---|---|---|---|---|
| Radeon | ja (11:41) | ab01f818 (gefolgt) | Meister-Welt 4496 steht, endet mit der Sitzung; Start-Befehle in der Übergabe des Koordinators | `auge22-voll` a975ca987d7 in `AnazhRealm-auge-main` | flur: der Tausch leitet den stehenden Flur neu ab (ohne Neuladen), Muster welt 86f9738e |
| OMEN | ja (11:39) | ddec67c8 | 4851 steht nicht; `bash /d/omen/mess/offen/neustart2.sh`, dann umstellen −3698/−942 | B e4c57001 haus-mesh-zone · C 52d49292 gras-wege-stand | D: GT-Front im Studio garage gegen die Maß-Hülle, eingefädelt am GT in Nami |
| GTX 1050 | ja (12:12) | ab01f818 (`beinQuer` gelandet: 50 Saaten 7 569 s → 334 s) | Werkbank 4490 lebt am Markt Sewert, Folge angehalten; Neustart in ihrer Übergabe | keine | Saat-Eingang in `worlds/tetrapoda` (`tetrapoda.js:238`, `:119`; die Saat reist im Tor-Gepäck mit) |

ALLE DREI BEREIT 12:13 · Linie ab01f818.

Gemeinsam: Karte 2 gebucht 206 von 1 718 · main steht bei ce8cba63 (4.12. 17:31), die Linie `welt` ist seither nicht gelandet · Werkzeuge an der Linie seit heute: `werkbank.cjs studio <name>` und `werkbank.cjs blick` (Befehle in `champion.md`).

## STAND · 5.12. 17:38 — Radeon (steht UNTER der Denkweise; ersetzt den Block von 16:51)

- **Das Hauptbuch der Werkstatt steht in der Welt** (Wort des Schöpfers ≈ 16:57: „eine art sap/erp system innerhalb der werkstatt"; welt 1246d6be + d9c8bab0): `state.werkstatt.buch` in `stamm/netz-p2p.js`, getragen vom Netz des Spiels (Raum `werkstatt` am Signal-Dienst der Radeon). Je Gerät: Rolle, Tür, Kopf, Arbeiter mit Baum, letztem Zug/Urteil und den ausgecheckten Büchern — aus der TATSACHE der Bäume, nie aus einer Erklärung; ein Buch, das zwei offen haben, steht rot mit Bruch-Zeile. Gemessen an 4496: Arbeiter 0 → 9, Bücher 0 → 16, gespeichert → im Buch 339 ms, Konflikt rot nach 118 ms. **Wer welches Buch hält, steht ab jetzt DORT, nicht mehr in diesem Blatt:** `WERKBANK_AUTOR=<name> node scripts/werkbank.cjs buch --port <tür>`. Beitritt eines Geräts: derselbe Griff mit `--broker ws://192.168.1.122:4313` (einmal; bleibt in `git config werkbank.broker`). Im Raum: 1 von 3 Geräten (OMEN und GTX treten bei, sobald ihre Folge d9c8bab0 trägt). Offen: die Ansicht im Reiter „Werkstatt" (Tabellen „Bücher"/„Sitzungen", in Bau) · Blätter reisen nur als Name.
- **Spezialisten verteilen statt Macher streichen** (sein Wort ≈ 17:08): Kollision heißt zu wenig Bücher. Karte je Familie gelesen — an allen Geräten wurde in 3 von 34 Familien gebaut. Radeon führt jetzt je Macher ein Buch: Leib/Gesicht · Flur · Kosmos · Schöpfen (Satz → Welt) · dazu Werkbank (Schuss, Tür-Übergabe), Fluss (Landung ohne Neuladen), Werkstatt-Ansicht. Unberührt an allen Geräten u. a.: `mensch.zukunft` 0/28, `planet.erde` 0/6, `mensch.bau`/`stadt`, `erleben.spieler`, `leben.oeko`, `leben.evolution`.
- **Werkzeuge an der Linie seit 16:51:** `bild --portraet [bewohner|spieler|tier] [--wer …] [--profil]` (cd306860, d3cb89c6) · der gehaltene Schuss zeigt die Stufen der Bauten am eigenen Auge (cdff2596; bis dahin war `schirm` die Wahrheit) · die Ankunft am Ort urteilt über die ÄNDERUNG (c2f2d605: 9 von 9 Zeilen; Ofen-Schnitt ohne Ankunft) · Kacheln der Reiter am Rand der Welt (a9c4d3e8) · `champion.md`: der Reiter ist der Pflicht-Werktisch (c91b2398 — „kein Browser" meint nur einen EIGENEN).
- **Gelandet Radeon:** 37b3cb5a (Klima in JEDEN Plan, Gärtnereien ohne Urteil 11 → 0) · 88ffc638 (Streifen längs am Weg; Weg-Lücke p50 33 m, Soll ≈ 4 — halb) · 822113fd (Gesicht eine Haut bei L0, Naht-Kanten 201 → 0). **Bruch daraus am OMEN (17:32):** „GESICHT-NETZ: die Naht findet keinen Rand (fail-closed)" — beim Täter als erster Schnitt (die Klasse: jeder Regler-Satz findet einen Rand).
- **Offen beim Namen:** jede Landung mit Ankunft lädt die Seite der Meister-Welt neu (Wurzel gelesen: `tauschBild` ruft git je Tausch, die Tür läuft ins 60-s-Limit, die Folge wertet das als gescheiterten Tausch — in Bau) · `scripts/werkbank.cjs` ist EINE Datei für drei Bücher (Dauer-Konflikt im Hauptbuch) · Nerv ROT an c63229ed (`diag-studio-vertrag`, `vehicle-core.js`, Buch OMEN) · 75 von 124 Bewohnern ohne Leib nicht neu gezählt · main e98d17e5 steht hinter der Linie b64a5073.
- Karte 2 gebucht 206 von 1 718. Offen beim Schöpfer: Zahl und Datum in Satz 1 · das Löschen der 2 451 Zweige.

## APPARAT-SCHNITT · 6.12. 13:40 — Radeon, Konto 26: kein Richter mehr an der Landung, main ist ein Zeiger (steht UNTER der Denkweise)

Wort des Schöpfers 6.12.: die Selbsttests je Landung sind „alte Wände, die es zu durchbrechen gilt“ (≈ 12:25) · „batterie am main und
nachwache bleiben … hält uns fern von echtzeit … wie eine dynamische strömunsanalyse, die mir beim verändern der geometrie direkt jede
turbulenz, änderung aufzeigt“ (≈ 12:52).

| Schnitt | Kopf | vorher | nachher |
| --- | --- | --- | --- |
| die Batterie fällt vom Kopf (`lande`: Urteil · Gegenlauf · Reihe 3 → 0 Stufen, Takt im Haken) | 707f9139 (fluss 31) | Landung im Mittel 1 205 s, Spitze 3 075 s (n 31) | 56,0 s über fünf Landungen (36,6–79,5 s) |
| die Strömung beim Tausch (`tausch`/`reload` nennen Aufrufe · Dreiecke · Bildzeit · ms je Buch · Stocker · Leben · Neu-Laden) | 891cb4d0 (fluss 32) | Befund erst in der Folge, 15–40 min nach dem Commit (OMEN) | 14,1 s nach dem Ruf, beim Macher, vor dem Landen |
| main folgt der Linie (`lande` schiebt denselben Kopf vorwärts nach) | 891cb4d0 | main seit 05.12. 14:23 auf e98d17e5, 341 Köpfe hinter welt | 0 Köpfe |
| Batterie am main und Nachwache (`check.yml` ohne push-Auslöser) | 891cb4d0 | richtete 22,5 h nichts | gefallen |
| jede Ladung der Seite nennt ihren Grund (`/akt ladungen`) | dc3c3c95 (takt 6) | 6 von 33 mit Grund | jede; Zahl je Stunde steht aus |
| Deckel je Gerät im Haushalt (`haushalt deckel <n>`: Radeon 4 · OMEN 3 · GTX 2) | ac0c3091 (fluss 31) | Platz „—“ | min(Geld, Deckel − laufende Macher) |
| CLAUDE.md beschreibt den neuen Betrieb („Die Strömung beim Tausch“, „Rot zuerst“, `lande` im Takt) | b72f0c95 (Koordinator) | 3 Sätze über gefallenen Apparat | 0 |

Gefallen mit diesem Eintrag: `bericht/0412-werkzeug/welt-landet.sh` (die Stempel-Schleife `w28-welt-k<n>`; ihr jüngster Stempel war k242
vom 04.12. 18:03). Ohne Stoff, noch nicht gestrichen: `zug.cjs nachwache`. Offen bei fluss 33: die Strömung von `probe` und
`studio reihe --welt` · eine Tür, die ihre Werkzeuge verlor, bemerkt es nicht (OMEN 4851) · ein beendeter Macher zählt im Haushalt
noch als laufend, der Geld-Platz rechnet gleiche Drittel statt 4·3·2 · ein Stoß beim Push statt der 15-s-Abfrage (GTX: 7,5 s im Mittel).
