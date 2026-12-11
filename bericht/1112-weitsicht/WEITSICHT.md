# WEITSICHT — 11.12.2026, ausgehärtet ≈ 22:30

Geschrieben vom Koordinator der Radeon (Fable) auf das Wort des Schöpfers: „der nächste Koordinator soll mit nie dagewesener Klarheit erwachen … sehe schon jetzt, was wir noch übersehen, uns noch schwächt“, dann: „härte es schon aus, wie, wann“. Kein neuer Scope, keine neue Leiter — der WEG: wo der Apparat klemmt, mit Datei, Zeile und Zahl, und in welcher Reihenfolge geschnitten wird. Fünf Leser gingen dafür an die Quelle (drei in den Code, zwei in die Volltexte); was ich selbst nachgelesen habe, steht in §8.

## Der eine Satz

Unser Engpass ist nicht das Können der Macher und nicht ihre Zahl. Es ist das **SEHEN**: zwischen einem Gesetz und seinem Bild liegen Minuten, ein geteilter Ort und ein Stapel Papier — und heute Abend lag dazwischen ein Fehler von EINER Zeile, der dem Studio für Felswand und Moos das Bild nahm.

## 1. Der Befund in Zahlen (aus der Quelle, 11.12.)

| Was | Zahl |
|---|---|
| Köpfe auf der Linie heute | 152 (94 Stufe · 33 zu) |
| Gebuchte Sprossen heute | 2 (215 → 217) |
| Köpfe seit 18:23 · davon gebucht | 32 · 0 |
| Freier Entwurf: Papier · Dauer · Token · Rufe | 0 · 42 min · 288 k · 159 → ein Bild, das staunen lässt (2 von 2) |
| Macher-Lauf im Kreis: Rufe (Soll 100) · Dauer | 98–182 · 20–43 min → meist eine Zahl ohne Bild |
| Kosten eines Laufs VOR dem ersten Schnitt (Brief + I + P + E) | 49 % |
| Läufe, die an „Rufe aufgebraucht“ vor der Landung endeten | 3 |
| Meine Korrekturen am Tor 1 von Hand · später bestätigt | 3 · 3 |
| „Falsche Rot“ der Zeugen in 14 Tagen, wie `lande` sie druckt | 269 — davon war KEINES je rot (§3, S3) |

## 2. Was die Besten tun — im Volltext gelesen, mit ihrer Zahl

1. **Prüfen heißt nachspielen, nicht bauen** (RSIGame, arXiv 2609.39045). Ein Prüfer, der die geänderte Fassung nur baut, erkennt 0,0 % der Fehler; einer, der sie spielt und ansieht, 76,2 %. Bester Stand bleibt stehen; bringen drei Prüfpunkte in Folge keinen neuen besten Stand, ist die Stufe gesättigt: Ende oder neuer Auftrag.
2. **Der Prüfer ist ein eigener Agent und gegen Großzügigkeit geeicht** (Anthropic, Harness design, 2026). „Out of the box, Claude is a poor QA agent“ — er findet Fehler und redet sie sich schön. Geeicht mit Beispielen; Urteil je vorab vereinbartem Kriterium als PASS/FAIL mit Ort. Drei Prüf-Runden kosteten ≈ 10 $ und 25 min neben 114 $ Bau: ein Zehntel, das entscheidet. Und: sie BAUEN GERÜST AB, wenn das Modell besser wird — eine Komponente nach der anderen.
3. **Wer selbst gebaut hat, winkt eigene Fehler 11,1 Punkte öfter durch** (NeurIPS 2026, 64 800 Prüf-Rufe; nur Zusammenfassung gelesen). Blindschaltung und Jury helfen kaum — nur der Getrennte mit einem Signal aus der Umgebung.
4. **Der Blick im Browser sagt voraus, was Spieler wählen** (3D GameDev Arena, arXiv 2611.24073). Sieger legen 8–11 % ihrer Prüf-Arbeit auf echte Browser-Tests; das schwächste Team 63,5 % auf Typ- und Unit-Tests, die nie ein Bild zeigen. Spielbare Builds brauchten 20–30 % WENIGER Rufe und hatten 2,3–2,9 k Zeilen Code gegen 7,6–13,8 k.
5. **Rufe kosten quadratisch** (arXiv 2604.22750). 97–99 % der Token sind Eingabe; halb so viele Rufe sparen rund drei Viertel. Frühwarnung für Leerlauf: schon gelesene Dateien wieder lesen (×1,34), schon geänderte wieder ändern (×2,81).
6. **Ein Sprachmodell als Bild-RICHTER schwankt um 12–19 Punkte** beim selben Blick (SceneCritic, arXiv 2604.13035) — als KRITIKER im Verbesserungs-Kreis ist es dagegen das Beste (77,2 gegen 73,0 mit Regeln allein). → Lenken ja, buchen nie. Unser Blindpaar mit d′ je Achse bleibt der Richter.
7. **Referenz neben Echtzeit ist Profi-Alltag** (Epic: der Path Tracer ist „ideal for ground truth comparisons“, im Editor zuschaltbar). Der Abstand zweier Renderings hat ein Maß: NVIDIA ꟻLIP (`pip install flip-evaluator`, `flip -r ref -t test`, Mittelwert als eine Zahl) — passt in ihrer Studie besser zum Gesehenen als SSIM und LPIPS.
8. **Planer · Arbeiter · Richter statt Absprache** (Cursor, 14.1.2026): mit Sperren leisteten 20 Agenten so viel wie 2–3; die Rolle des Integrators fiel, weil sie der Flaschenhals war. „Prompts matter more“ als Gerüst und Modell.
9. **Welt-Modelle** (Genie 4, 27.10.2026): Pixel ohne Gesetz, nicht dauerhaft, nicht deterministisch, ein Rechenzentrum je Bild. Sie träumen Pixel, wir schreiben Gesetze. (Nur Zusammenfassung gelesen.)

## 3. Die Schnitte — ausgehärtet: Wurzel, Schnitt, Zahl, Zeile

### S1 · Das Studio antwortet auf JEDES Speichern mit einem Bild → Zeile **A52**
- **Wurzel (selbst nachgelesen).** Der heiße Tausch nimmt als Namensraum einer Studio-Datei den ERSTEN Treffer von `window.__x =` (`worlds/huelle/huelle.js:2308`). In `worlds/gelaende/boden.js` ist das `window.__g` in Zeile 491, mitten in einer Funktion; der Namensraum `window.__boden` steht in Zeile 724. `boden-moos.js` ebenso (193 vor 197). Steht `__g` nach dem Laden nicht neu, heißt es „nicht angekommen“ (`:2409`), nur `__g` wird zurückgesetzt, die Seite ist halb neu, die Bühne gibt 120 Takte kein Bild — und der Zug läuft OHNE Bild weiter (`scripts/lib/werkbank-studio-halter.cjs:600`).
- **Folge heute.** Die Felswand (C14) endete so ohne Bild; der Ein-Zeilen-Patch gegen den Sinus-Zwilling blieb darum ungelandet. Das Moos (B15a) trägt denselben Bau — ob er dort heute einen Zug brach, habe ich nicht geprüft.
- **Schnitt.** (1) Namensraum = Treffer der obersten Ebene, nie der erste — die Klasse fällt für jedes Studio. (2) Bricht ein Tausch dennoch, lädt der Halter die STUDIO-Seite (nie die Welt) mit Datei und Grund und antwortet mit dem Bild (Kosten laut Code 8,9–13,3 s).
- **Zahl.** Züge an boden.js / boden-moos.js mit Bild → 100 % · Studio-Züge ohne Bild → 0 · Speichern → Bild ≤ 14 s.

### S2 · Die Zeile trägt Welt und Pose ihres Paars → Zeile **A53**
- **Wurzel.** Die Adresse der Welt ist ein Zeiger im Speicher der Seite (`stamm/speicher-welten.js:271`). Ihn stellt `satz krater` oder `satz reise <Breite> <Länge>` — dauerhaft, für JEDEN Macher der Tür. `reise x z` und `bild` rechnen in Metern der aktiven Welt und wechseln sie nie. Der Rat der Werkbank „erst reise an den Ort des Vorher“ (`werkbank-blick-befehl.cjs:326`) kann darum nicht tragen. So kam die OMEN in die Wüste: ein Macher reiste, alle anderen standen mit.
- **Der Griff, den ich nicht fand.** `node scripts/werkbank.cjs satz reise <Breite> <Länge>` — ein Tausch der Welt am Ort, ohne Neu-Laden der Seite. (Am Gerät noch nicht gefahren; ob die gerundeten Zahlen dieselbe Saat treffen wie der Krater-Satz, ist Vermutung.)
- **Schon wahr im Code, im Blatt nicht gesagt.** Das Paar gehört zu A (und `lande`), nicht zu E; und das Vorher an E erfüllt auch ein STUDIO-Bild mit Abnahme (`mappe.cjs:379–407`; der letzte Halbsatz ist Vermutung des Lesers). Ein Macher kann also I · P · E · R · K ganz im Studio fahren und die Welt EINMAL sehen.
- **Schnitt.** Die Plan-Zeile trägt `Welt <saat@B_L_Z>` und `Pose …` (`brief.cjs:1071`, heute fallen solche Felder still in die Notiz), der Brief reicht sie durch, `blick`/`bild` reisen selbst statt abzusagen — innerhalb der Pacht (A48).
- **Zahl.** Gültige Welt-Paare ohne Gegenstand 3 → 0 · Absagen „fremder Welt-Ort“ → 0.

### S3 · Stille: der Zeuge zählt nur, was Rot war → Zeile **A54** (berichtigt meinen Satz von 22:10)
- **Wurzel.** Die 269 „falschen Rot“ waren NIE rot. `zeugenBuchen` (`scripts/lib/werkbank-folge-urteil.cjs:289`) zählt die OFFEN-Zeilen, mit denen das Rausch-Band schon frei gesprochen hat, und stehende Brüche. 89 davon sind die eigene Lesung des Akts, die laut Kommentar nie das Rot eines Kopfs ist. Der Satz „Gebot 10: die Wand fällt“ ändert nichts — keine Schwelle, kein Flag.
- **Berichtigung.** BANK, FEUCHTE und VERKEHR sind keine falschen Zeugen, sondern ECHTE Brüche der Welt, die schon standen. „Zwölf Zeugen fallen“ war falsch: es fällt der Zähler, und drei Brüche bekommen einen Halter.
- **Schnitt.** `gliedRiss` überspringt das Lese-Buch stumm; wo ein Band urteilt, schreibt `folgeUrteil` kein „Rot des Zeugen“ mehr; ein stehender Bruch geht mit Datei an sein Buch; der Satz fällt.
- **Zahl.** Zeugen-Zeilen je Landung 12 → 0 · 269 → 0 · drei echte Brüche beim Halter.

### S4 · Der Lauf zählt seine Blicke, das Blatt füllt sich aus dem Werk → Zeile **A55**
- **Wurzel.** Die Werkbank hält fast alles, was der Macher tippt: Soll (Brief Zeile 5), vorher/nachher (Strömung des Tauschs, Studio-Maß), die vier Bilder (`refVon`, `vorherFest`, `abnahmeBuchLesen`), Quelle (INDEX der Referenz). Nur er weiß: Forderung, Wahl, Note, Lehre. Und aus dem Transkript, das `haushalt.cjs` schon liest, fallen Blicke je Lauf, Rufe bis zum ersten Bild und Werk gegen Papier ohne neuen Leser ab.
- **Schnitt.** `journalAus` rechnet die drei Zahlen, `brief koordinator` druckt sie je Macher — dafür FÄLLT dort die Zeile „die Schale der Rufe“ (ihr Soll ist gehalten: 0 Bash-Rufe in 6 Läufen). `blattNorm` füllt K und A aus dem Werk.
- **Zahl.** Rufe bis zum ersten eigenen Bild (erst messen; mein Soll ≤ 25) · Rufe am Papier halbiert · Läufe „Rufe aufgebraucht“ 3 → 0.

### S5 · Die offene Stufe zieht vor der neuen Zeile; drei Läufe ohne GRÜN lassen die Zeile ruhen → Zeile **A56**
- **Wurzel.** `wahlReihe` (`brief.cjs:818`) kennt „halb“ nicht; `lege` schiebt eine halbe Zeile hinter den Deckel, wo sie ohne Namen nie gezogen wird. `werkbank.cjs:408` sagt bei STUFE „die Zeile bleibt oben offen“ — die Reihe hebt sie nicht. B1d lief achtmal, B17 fünfmal ohne GRÜN.
- **Schnitt.** Halb vor frei innerhalb der Klasse. Und die Geduld der Besten: nach drei Läufen ohne GRÜN ruht die Zeile, bis ihr Auftrag NEU gefasst ist (freier Entwurf oder ein Wort des Koordinators) — nie ein vierter Lauf mit demselben Auftrag. Der Deckel der Macher (sein Wort) bleibt unberührt.
- **Zahl.** Offene Stufen ohne Folge-Lauf → 0 · vierter Lauf ohne neuen Auftrag → 0 · gebucht je Tag.

### S6 · Der Kritiker am Tor → Blatt `artifacts/meister-0812/kritiker.md` (gebaut und heute erprobt)
- **Was.** Ein Agent mit leerem Kontext sieht nur: das Wort der Zeile, das Bild jetzt, das Zielbild. Er antwortet in fester Form: erster Verrat · fünf Achsen in fester Reihenfolge (Umriss, Körper, Korn, Farbe, Licht) je PASS/FAIL mit Stelle · der größte Unterschied der Gestalt · was das Ziel hat und das Bild nicht. Er baut nicht, lobt nicht, bucht nie. Geeicht an vier Fällen des Abends.
- **Probe (≈ 22:27, Moos mit Schalen, zwei unabhängige Kritiker).** 15 s und 18 s, je 65 k Token. Beide nennen dieselbe erste FAIL-Achse (Umriss) und denselben Satz: das Moos zeichnet jeden Kiesel nach, statt eine geschlossene Decke über den Steinen zu bilden; die Fugen liegen offen, dasselbe Punktraster auf jeder Schale. **Mein eigenes Urteil von 21:20 war milder** („erstmals Polster mit Höhe“) — am Bild neu angesehen haben die Kritiker recht: es ist Anstrich je Stein, und Vorher und Nachher des Zugs sind kaum zu unterscheiden. Genau die Großzügigkeit, die die Quelle beschreibt. Einschränkung: der Fall Moos steht auch unter den Eich-Fällen des Blatts (erster Lauf) — die Probe zeigt Einigkeit und Strenge, keine Blindheit.
- **Wie.** Der Koordinator startet ihn beim Stoß von Tor 1 und Tor 2 mit einer Zeile (siehe Blatt), liest sein Urteil neben dem Bild und reicht den Satz als `schritt --an` weiter. Ein Macher kann keinen Agenten starten; der Stoß kommt ohnehin zum Koordinator.
- **Zahl.** Korrekturen ganz von Hand 3 → 0 · Zeit vom Stoß bis zur Korrektur (heute ≈ 10 min, Probe 15–18 s) · Einigkeit zweier Kritiker in der ersten FAIL-Achse (Probe: 2 von 2, EIN Fall).

### S7 · Der Pilot C14: ein Gesetz, zwei Leser, zwei Abstände (die Zeile C14 selbst — kein neuer Scope)
- **Wurzel (selbst nachgelesen).** Auf der Linie zeichnet das Studio die Wand noch mit dem alten Sinus (`boden.js:400`), der Kern rechnet seit 5d06acc55b den Knick. Laut Leser kommt die Vertex-FARBE aber aus `felsFarbe`, das den Knick liest: Rippen und Farb-Bänke laufen im Studio auseinander. Dazu: die Wand wirft keinen Eigenschatten (`boden.js:430`, kein `castShadow`), und die Gleichheit von `knickZugO` zwischen Zahl und Shader wird nie geprüft (`diag-hoehlen-sicht.cjs:2019` rechnet nur die ungefaltete Heimat).
- **Was schon da ist.** EIN Rechenwerk für Zahl und Shader (`ZAHL` · `_felsRechenwerkTSL`, 21 Gesetze in dieser Form) · ein Höhenfeld-Marsch in TSL als Vorlage (`bild-himmel.js:5959`) · das Vollbild-Dreieck (`welt-licht.js:428`) · der Licht-Baustein `_weltLicht().at` · ein Pixel-Abstand (`bildDelta`, `fahrt.cjs:75`). **Urteil des Lesers: der zweite Leser ist ohne Zwilling möglich.**
- **Die Reihenfolge (jeder Schritt ein Kopf, nach S1):**
  1. Der Patch `artifacts/meister-1112/platz1-C14-boden-zwilling.patch` landet (eine Zeile) — der Zwilling fällt.
  2. `felsWandZO(o, G, x, y)` in den Kern (≈ 20 Zeilen, auf `bankYO`), `boden.js falte()` liest sie; die Wand wirft Schatten; der Gleichheits-Test rechnet die Falte mit (≈ 10 Zeilen).
  3. `__boden.referenz()`: Vollbild-Marsch gegen DIESELBE `felsWandZO`, Normale aus Differenzen, ein zweiter kurzer Marsch zur Sonne für den weichen Schatten — auf Abruf, EIN Bild, nie im Takt (≈ 80–120 Zeilen).
  4. Abstand B = Echtzeit ↔ Referenz, gleiche Kamera: zuerst mit dem vorhandenen `bildDelta`; reicht sein 64 × 36-Raster nicht, ꟻLIP auf der Kommandozeile.
- **Die zwei Risiken.** Ein Gesetz im Schleifenrumpf bläht den Shader (Präzedenz im Code: 96 050 → 149 521 Zeichen, eine Prüfbühne riss ihre Frist) · Kamera und Licht beider Leser müssen gleich sein (das Echtzeit-Bild läuft durch die Nach-Kette — beide davor auslesen oder beide hindurch).
- **Zahl.** Abstand B je Blick · 2AFC der Felswand 97,6 → ≤ 85 % (das Soll der Zeile, unverändert).

## 4. WANN — die Reihenfolge und ihr Grund

| # | Schnitt | Zeile | Größe | Warum an dieser Stelle |
|---|---|---|---|---|
| 1 | Studio gibt immer ein Bild | A52 | klein (eine Regex + ein Zweig) | ohne ihn landet C14 weiter ohne Bild |
| 2 | Welt an die Adresse mit Moos und Dorf stellen | Griff `satz reise`, von Hand, einmal | ein Griff | sonst ist jedes Welt-Paar Wüste |
| 3 | Pilot C14, Schritte 1–2 | C14 | zwei Köpfe | Zwilling fällt, das Studio zeigt, was der Kern rechnet |
| 4 | Stille | A54 | klein | danach ist ein Rot wieder ein Rot |
| 5 | Halb vor frei, Geduld 3 | A56 | klein | hält den Bestand an Stufen an |
| 6 | Zeile trägt Welt und Pose | A53 | mittel | macht Schritt 2 überflüssig |
| 7 | Blicke zählen, Blatt füllt sich | A55 | mittel | halbiert die Rufe am Papier |
| 8 | Pilot C14, Schritte 3–4 (der wahre Leser) | C14 | groß | erst, wenn 1–3 stehen; der Beweis für alle Zeilen mit Foto-Soll |

Der Kritiker (S6) läuft ab dem ersten Tor des nächsten Laufs mit. Plätze: nicht mehr als zwei bis drei, bis 1–3 stehen — sieben Macher erzeugten heute 94 Stufen und zwei Sprossen.

## 5. Seine drei Texte von heute — noch einmal gedacht

- **„Ein ruhiger Augenblick … ohne jegliche Ablenkung“.** Bewiesen am Bild, zweimal. Der freie Raum zeigt nicht nur, was VOR den Kreis gehört — er zeigt, was dem Kreis FEHLT: ein Ziel in feurigen Worten, beliebig viele Blicke, kein Papier. Die Besten bauen Gerüst ab, wenn das Modell besser wird; wir haben heute 49 % der Kosten vor dem ersten Schnitt gemessen.
- **„Noch immer viel manuell … ein Nervensystem, das passiv pulsiert … wir überkorrigieren, umgehen“.** Er meint es nicht nur. Das Nervensystem meldete 269-mal einen Schmerz, den es selbst schon freigesprochen hatte — und schwieg, als das Studio einem Macher kein Bild gab und der Zug einfach weiterlief. Laut an der falschen Stelle, still an der richtigen.
- **„Studios nicht mehr genutzt, die Welt wurde zur Messbank … die Macher iterieren kaum“.** Eine Wurzel ist jetzt beim Namen: für zwei der wichtigsten Studio-Dateien errät der Tausch den falschen Namensraum. Wer im Studio kein Bild bekommt, geht an die Welt — und dort stand sie in der Wüste, weil ein Einzelner für alle reiste.

## 6. Wohin wir gehen

Die Engine für KIs hat vier Eigenschaften: **jedes Gesetz ist Text** (haben wir: 21 Gesetze in EINEM Rechenwerk für Zahl und Shader) · **jedes Gesetz zeigt sich allein, in Sekunden, schnell UND wahr** (S1, S7) · **jede Änderung antwortet mit Bild und Zahl, bevor sie landet** (S2, S4) · **das System erklärt sich selbst, leise, wenn nichts ist** (S3, S5).

Die EINE Kette: **Gesetz → drei Leser (Referenz · Studio · Welt) → zwei Abstände → ein Kritiker am Tor → das Blindpaar bucht.**

## 7. Für den nächsten Koordinator: die ersten Griffe

1. `brief --offen`, dann EIN Macher auf ` · ZEILE A52`. Solange er läuft: die OMEN mit `satz reise` an die Adresse mit Moos stellen und das Bild selbst ansehen.
2. Steht A52: EIN Macher auf C14 (Schritte 1–2 aus S7), am Tor den Kritiker starten.
3. Dann A54 und A56. Vor jedem Satz „es laufen N“: Agenten-Liste, Kopf der Linie, Karte und Uhr aus der Quelle.

## 8. Was geprüft ist und was nicht

- **Selbst am Code nachgelesen:** die Regex `huelle.js:2308` und die Prüfung `:2409` · `__g` vor `__boden` in boden.js (491 / 724) und boden-moos.js (193 / 197) · der Sinus in `boden.js:400` auf der Linie und der Patch dagegen · der Kopf 5d06acc55b ändert nur `gelaende-core.js`.
- **Selbst am Bild gesehen:** das Moos mit Schalen (Anstrich je Kiesel, Punktraster, Vorher ≈ Nachher) neben den Urteilen beider Kritiker.
- **Von den Lesern mit Datei und Zeile belegt, von mir nicht nachgelesen:** alles Übrige in §3. Als Vermutung der Leser gekennzeichnet: dass der Bruch des Tauschs die Bühne sperrt · dass `satz reise` mit gerundeten Zahlen die alte Welt trifft · dass ein Studio-Bild das Vorher an E erfüllt · dass Netz-Licht und `_weltLicht.at` gleich rechnen.
- **Nichts davon ist am Gerät gefahren.** Kein Schnitt aus §3 ist gebaut; gebaut sind das Blatt des Kritikers und fünf Zeilen im Plan.
- **Aus der Recherche:** Volltext gelesen bei Anthropic (zweimal), RSIGame, Arena, Token-Studie (je erster Teil), SceneCritic, Cursor, Epic, ꟻLIP (README). Nur Zusammenfassung: NeurIPS-Arbeit zur Selbst-Prüfung, Genie 4.

## Quellen

- Anthropic, Harness design for long-running apps: https://www.anthropic.com/engineering/harness-design-long-running-apps
- Anthropic, Effective harnesses for long-running agents: https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- RSIGame: https://arxiv.org/html/2609.39045 · 3D GameDev Arena: https://arxiv.org/html/2611.24073
- How Do AI Agents Spend Your Money?: https://arxiv.org/html/2604.22750 · SceneCritic: https://arxiv.org/html/2604.13035
- Selbst-Prüfung von Coding-Agenten (NeurIPS 2026): https://neurips.cc/virtual/2026/173082
- Cursor, Scaling agents: https://cursor.com/blog/scaling-agents
- Epic, Path Tracer: https://dev.epicgames.com/documentation/en-us/unreal-engine/path-tracer-in-unreal-engine · Nanite Foliage: https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-foliage
- NVIDIA ꟻLIP: https://github.com/NVlabs/flip · https://developer.nvidia.com/blog/flip-a-difference-evaluator-for-alternating-images
- TSL-Strahlenmarsch: https://sbcode.net/tsl/raymarching · three.js Releases: https://github.com/mrdoob/three.js/releases
- DeepMind, Genie 4: https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/
