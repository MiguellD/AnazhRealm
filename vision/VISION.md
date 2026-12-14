# VISION — AnazhRealm (lebendes Dokument, Entwurf 1)

| | |
|---|---|
| Stand | 14.12.2026, 01:37 Zürcher Zeit |
| Quell-Commits | welt `ddf91644e` (14.12.2026 01:16 Zürcher Zeit, ausgecheckt unter /var/tmp/koordi-arbeit/1412v/welt) · koordination `4d0da2dd` (Kopf vor diesem Commit) · DENKWEISE.md und PLAN.md (Kopien Koordis vom 14.12. 01:24) |
| Grundlagen | Koordi: `vision-geschaerft.md` (14.12. 01:29, nur auf der Box, nicht im Repo) und `analyse/koordi-1312-entwurf-welt.md` (13.12. ca. 22:05) · Michael 13.12. (von innen) und 14.12. 01:32 (Selbsterläuterung) · Claude 14.12. (Welt aus Gesetzen) |
| Status | **Entwurf. Nichts davon ist beschlossen.** Entscheidungen trifft Michael (Abschnitt 6). Auch der Vorschlag, A121 vorzuziehen, ist nur ein Vorschlag. |
| Marken | [eigene Zählung] = am Baum gezählt (grep/git), keine gedruckte Zahl · [Koordi] = Koordis Zählung · [PLAN] = Zahl aus PLAN.md/DENKWEISE.md (Claudes Zahl) · **Δ** = ich weiche von Koordis Fassung ab oder ergänze |

## 1 Kernsatz

**Die Welt ist eine Rechnung, die sich selbst trägt: Jeder Ort ist f(Saat, Zeit, Geschichte), Gesetze reisen als sha-adressierte Bücher von Gerät zu Gerät und tauschen sich heiß in die laufende Rechnung, und ob sie hält, was sie ist und was ihr fehlt, sagt sie selbst, als Wert mit Soll, genau dort, wo man steht.**

Δ Koordis Satz, ergänzt um „was sie ist und was ihr fehlt … genau dort, wo man steht“ (Michaels Grundsatz vom 14.12. 01:32, hier G9).

## 2 Gesetze und Invarianten

Jedes Gesetz nennt den Nerv, der es in der laufenden Welt ständig prüfen kann. Soll-Werte sind Vorschläge zum Kalibrieren. Ein Nerv ist hier nur ein Fühler in der laufenden Welt (Glossar-Vorschlag aus Koordis Analyse: heute hat „Nerv“ vier Bedeutungen).

| # | Gesetz | Nerv (Wert · Soll) | Heute |
|---|---|---|---|
| G1 | **Heiß = kalt.** Nach jedem Tausch und jedem Sprung (Uhr, Ort) steht die Welt im ersten Bild so, wie sie kalt geladen stünde (DENKWEISE Satz 8). | `tausch.kaltGleich`: Hash der abgeleiteten Werte an K Probe-Orten, live gegen frisch gerechnet, **nur im Leerlauf** (Δ: mit Budget). Soll 100 % | kein solcher Nerv; Prüfstein steht als Satz in DENKWEISE |
| G2 | **Gleiche Eingabe, gleiche Welt.** Gesetzescode nutzt nur gesäten Zufall und die absolute Weltzeit `t` (nie ein aufsummiertes `dt`, Δ aus DENKWEISE Satz 8). (Saat, t, Geschichte) ergibt auf jedem Gerät denselben Ort-Hash. | `peer.ortHash`: Abweichungen zwischen Geräten. Soll 0 | 73 `Math.random()` in 15 Dateien [eigene Zählung]; 3 226 Saat-Stellen, 94 gesäte RNG-Anker [Koordi] |
| G3 | **Jeder Nerv ist ein Wert mit Soll** (Vorschlag A121) und wird in der Welt gewertet, nicht von außen gelesen. Schema: `{id, buch, wert, soll, einheit, wo, t}` plus Δ `deutung` und `schritt` (siehe G9). | `nerv.ohneSoll`. Soll 0 · `nerv.leserAussen` (Regex-Leser in Node). Soll 0 | 364 Text-Aufrufe von `_bruchMelden(` in 62 Dateien [Koordi]; bei weiter Zählung inkl. HTML und Definition 391 in 70 [eigene Zählung]. Dem stehen 75 `_sprosse` gegenüber [eigene Zählung]. 21 Regex-Stellen in `werkbank-folge-urteil.cjs` [Koordi] |
| G4 | **Kein Tausch braucht ein Neuladen.** | `tausch.kalt`: kalte Ladungen je Tausch. Soll 0 | 17 Kerne heiß tauschbar [Koordi], 76 stamm-Dateien laut Claude statisch heiß (A131) |
| G5 | **Ein Buch reist übers Mesh.** Vom Tausch an Gerät A bis zur Wirkung an Gerät B ≤ 5 s, ohne GitHub-Ruf (A122). | `zug.sekunden` ≤ 5 · `zug.quelle` (Mesh/GitHub), GitHub-Anteil Soll 0 | 29 Nachrichtentypen im Mesh, 0 für Code [Koordi]; Verteilung per `git fetch` |
| G6 | **Der Tausch kommt von innen.** | `tausch.quelle` ∈ {innen, mesh, cdp}. Soll: Anteil cdp → 0 | einziger Rufer ist `page.evaluate` in `werkbank-starte.cjs:2543–2556` [Koordi] |
| G7 | **Ein Entwurf steht, wenn die Welt ihn ruft.** | `entwurf.gerufen` n/18, in der Welt aus dem ENTWURF-Register gezählt. Soll 18/18 | laut Claude 1/18 (A128, ddf91644e) |
| G8 | **Geschichte ist ein Ereignis.** Spieleränderung = `{ort, t, op}` in einem Buch je Chunk. Kalt aus Saat + Ereignissen geladen = Live-Stand. | `geschichte.kaltGleich`. Soll 100 % | Speichern als Gesamtstand per POST an localhost:4312 (`werkstatt-sozial.js:407`); kein Ereignisbuch gefunden [Koordi] |
| **G9** | **Selbsterläuterung auf allen Ebenen** (neu, Michael 14.12. 01:32). Jede Ebene erklärt sich dort, wo man steht, automatisch und knapp: was ich bin und wie ich funktioniere · in welchem Zustand ich bin · was mir fehlt oder was aufwändig und nicht intuitiv ist · was der nächste Schritt wäre. Niemand muss den ganzen Kontext lesen. | `erklaert.anteil`, `erklaert.laenge`, `erklaert.zeitBisGriff`, `erklaert.absageOhneSchritt` (siehe 2a) | `werkbank.cjs` ohne Argument kippt den ganzen Kopf aus: 205 Kommentarzeilen, 28 582 Zeichen [eigene Zählung] |
| H | **Haushalt.** Alle Nerven zusammen ≤ 0,0015 ms je Bild (WACHE v10, A121 [PLAN]). | `nerv.haushaltMs` | Zahl von Claude, von mir nicht nachgemessen |

### 2a G9 im Einzelnen

**Form einer Erklärung** (vier Felder, auf jeder Ebene gleich): `was` (eine Zeile) · `zustand` (Wert mit Soll) · `luecke` (fehlt, aufwändig, nicht intuitiv) · `schritt` (nächster Griff). **Regeln:** (1) Sie entsteht aus der Quelle (Manifest, Register, Nerven), nie als Zweitdokument, das altert (DENKWEISE Satz 8: ein Gedächtnis mit unvollständigem Schlüssel wird die Wand). (2) Sie nennt nur, was die Ebene noch nicht sagte (der Mechanismus existiert: `haushalt.cjs gesagtAnlegen`; 27 % jeder Antwort standen wörtlich schon in einer früheren, 45 Läufe am 9.12.; Kommentar in `werkbank.cjs` um Zeile 276, Zahl von Claude). (3) Für Spieler lehrt der Ort, nicht der Text (Abschnitt 4e). (4) Kein neuer Apparat: die Frage geht über dieselbe Tür wie der Tausch (S2).

| Ebene | Die Frage dort | Antwort in der Welt | Nerv | Heute |
|---|---|---|---|---|
| Spieler | Was kann ich hier tun? | Der Ort zeigt es durch Gebrauch (sicherer erster Raum, dann Abwandlung, dann Wendung), Text nur auf Wunsch | `spieler.ersteHandlung`: Sekunden bis zur ersten bewussten Handlung eines neuen Profils, ohne Textblatt | nicht messbar; Michael ist der einzige Spieler |
| Schöpfer (Michael, Entwerfer) | Was ist das, was fehlt, was kostet das? | Inspektor am Ding: `was/zustand/luecke/schritt` | `erklaert.anteil` über Dinge und Gesetze | `werkstatt-hud.js` hat Hilfegruppen (`hilfe.gruppe.*`, Zeilen 200–217), aber als feste Liste |
| KI-Macher (Claude, platz1–6) | Wie nutze ich diesen Griff richtig? | die Absage nennt Grund und nächsten Griff; der Griff nennt, was er nicht kann | `erklaert.zeitBisGriff`: Rufe/Sekunden vom ersten Ruf bis zum ersten gelungenen Gebrauch | erster Bau Median bei Ruf 68, 5 von 19 Läufen bauten nie; Lesen 44 %, Protokoll 19 % der Rufe [PLAN, A99 laut Koordi] |
| Werkzeug (werkbank, folge, tür) | Was kannst du, was ist dein Zustand? | Register (eine Zeile je Befehl) statt Kopfkommentar; Zustand der Tür/Folge als Wert | `erklaert.laenge`: größte Antwort ohne Argument. Soll ≤ 25 Zeilen | `hilfe` ohne Wort liefert schon das Register (≤ 8 000 Zeichen, `werkbank-wort-griff.cjs:556`); ohne Befehl oder bei unbekanntem Befehl aber „der ganze Kopf“ (`werkbank.cjs:2677`). Es gibt keinen Befehl `raum` (nur die Lib `raum-halter.cjs`); wer ihn tippt, bekommt den ganzen Kopf statt „meintest du …“ |
| Code-Ebene | Warum steht das hier? | Kopfzeile je Datei als Feld, nicht als Prosa | `erklaert.anteil` über Dateien | 75 von 76 stamm-Dateien haben einen Kopfkommentar [eigene Zählung], aber als Prosa, nicht abfragbar |
| Kern | Was liest und liefert dieser Kern? | `cores.manifest.json` trägt `was/luecke/schritt` je Kern | `erklaert.anteil` über Kerne | 17 Kerne; Felder heute nur `id, scripts, vertrag, ns, funktion, engine, bruecke, liest` [eigene Zählung] |
| Nerv | Warum bin ich rot, was tue ich? | `deutung` und `schritt` im Ereignis | `erklaert.absageOhneSchritt`: Anteil roter Nerven ohne `schritt`. Soll 0 | Schlüssel ist ein Text; kein Feld für Schritt |
| Gerät im Mesh | Wer bist du, was trägst du, was fehlt dir? | Selbstauskunft des Peers: Rolle (Reflector/Tür), Bücher mit sha, Lücken | `peer.selbstauskunft`: Anteil der Peers, die antworten. Soll 100 % | Heim-Liste fest im Code, nur Radeon und OMEN (`brief.cjs:416`) |

**Absagen:** 235 `new Absage(` in `werkbank.cjs` und `scripts/lib`, davon 41 mit bewusst leerer Standardhilfe [eigene Zählung]. Das ist nur dann richtig, wenn der Grund selbst den nächsten Schritt nennt. Das kann `erklaert.absageOhneSchritt` zählen.

**Zählbar ohne Messlauf:** `zeitBisGriff` und `absageOhneSchritt` entstehen aus dem echten Betrieb (die Werkbank führt je Macher schon ein „Gesagtes“). Δ Es ist keine Probe von außen nötig. Die Messgröße gilt nur, solange sie jemand liest, der nicht zum Apparat gehört: sonst wird sie selbst ein neuer Messplatz.

## 3 Bauweg

Kleinste Schritte, jeder meldet sich selbst. Übernommen von Koordi (S0–S9), Δ markiert meine Ergänzung. Reihenfolge: S1 → S2 → S3 → S4 (parallel S5) → S6 → S7 → S8 → S9 → S10.

| Schritt | Was | Abnahme als Nerv | Zahlt ein auf |
|---|---|---|---|
| S0 erledigt | VERTRAG im Repo (26dc667ab), Griff `entwurf integriere`, Tausch mit Export-Form (630c26e64), erster Entwurf in der Welt (ddf91644e: 1/18) | – | A119, A131, A128 |
| S1 | Ereignisbuch: `_bruchMelden` füllt `{id, buch, wert, soll, einheit, wo, t}`, Δ plus `deutung`/`schritt`; das HUD zeigt es | `nerv.ohneSoll` fällt, Regex-Leser 21 → 0, Δ `erklaert.absageOhneSchritt` = 0 | G3, G9 |
| S2 | Tür der Welt: `welt.tausch(zug)` **und** Δ `welt.frage(id)` (liefert `was/zustand/luecke/schritt`), beide über den DataChannel | `tausch.quelle`: cdp → 0 · `erklaert.anteil` für Kerne = 17/17 | G6, G9, A120, A131 |
| S3 | Nachrichtentyp `buch-zug` `{datei, sha256, Stücke}` nach dem Muster von platte-gabe, fail-closed beim sha | `zug.sekunden` ≤ 5, GitHub-Rufe = 0 | G5, A122 |
| S4 | Heim aus dem Raum statt fester Liste; GTX gleichwertiger Peer; Δ Peers antworten auf `frage` | `raum.peers` = 3 · `peer.selbstauskunft` = 100 % | G9, A135 |
| S5 | Prüfstein-Nerv heiß = kalt im Leerlauf (`requestIdleCallback`) | `tausch.kaltGleich` = 100 % | G1 |
| S6 | Determinismus: `Math.random` raus aus dem Gesetzescode; Ort-Hash übers Mesh vergleichen | `peer.ortHash`-Abweichungen 0 | G2, A123/A126 |
| S7 | Die Welt ruft Entwürfe, wo das Gesetz sie vorsieht | `entwurf.gerufen` 1 → 18/18 | G7, A128, A125/A132 |
| S8 | Geschichte als Ereignisbuch je Chunk, übers Mesh repliziert | `geschichte.kaltGleich` = 100 % | G8 |
| S9 | GitHub nur noch Archiv, ein Schnappschuss pro Tag | `github.rufe/tag` ≤ 1 | G5, A122 |
| S10 Δ | Spieler-Erstkontakt: der erste Ort lehrt durch Gebrauch statt Text; Werkstatt-HUD zeigt `frage` am Ding | `spieler.ersteHandlung` (Soll später kalibrieren) | G9 |

**Vorschlag Koordis, hier nur wiedergegeben:** A121 (Nerv als Wert mit Soll) an den Anfang ziehen. Claudes Reihenfolge A117 → A120 → A122 → A121 stellt die Nerven ans Ende; ohne Werte mit Soll kann sich kein späterer Schritt selbst abnehmen. Δ Ich stütze das und füge hinzu: dasselbe Ereignis-Schema trägt G9 (`deutung`, `schritt`), das kostet in S1 fast nichts, später aber viel.

**Kleinster G9-Schnitt vorab (Vorschlag):** `werkbank.cjs` ohne oder mit unbekanntem Befehl gibt das Register (das `hilfe` schon kann) plus „meintest du …“ statt des ganzen Kopfes. Das ist eine Zeile im else-Zweig (`werkbank.cjs:2675–2678`), aber Apparat: nur tun, wenn es den Apparat nicht weiter wachsen lässt.

## 4 Was Profis zeigen

Nur, was für AnazhRealm direkt nutzbar ist. „Geöffnet“ heißt: Seite am 14.12. von mir abgerufen. Quellen ohne diesen Zusatz hat Koordi in `vision-geschaerft.md` genannt; ich habe sie nicht erneut geöffnet.

**a) P2P ohne Server.** Eine WebRTC-Verbindung braucht trotzdem Signalisierung, also einen Seitenkanal für SDP und ICE; Trystero macht das über öffentliche Relays (Nostr als Standard), sodass die App als statische Dateien läuft, und danach fließen Zustand und Dateien direkt zwischen den Peers (geöffnet: https://trystero.dev/guides/webrtc-without-signaling-server/, https://trystero.dev/docs/signaling-strategies/). Für AnazhRealm heißt das: der eigene Broker (`ws://127.0.0.1:4313`, laut Koordis Analyse) ist nur für den ersten Kontakt nötig; im LAN genügt die Radeon, über das Internet braucht es ein Relay oder STUN von Dritten (offen, E1/E2). Croquet/Multisynq trennt Model und View: das Model ist auf allen Geräten identisch, ein zustandsloser Reflector ordnet und verteilt nur Ereignisse, Snapshots holen Neue ein (geöffnet: https://multisynq.io/croquet/croquet/tutorial-2_1_model_view_reflector.html). Das passt zur Radeon als Takt- und Reihenfolge-Geberin statt Halterin des ganzen Zustands, setzt aber G2 voraus. Local-first (Ink & Switch) und Yjs/Automerge liefern die Merge-Semantik für Geschichte und Register, die das Mesh heute nicht hat (geöffnet: https://www.inkandswitch.com/essay/local-first/; Yjs https://github.com/yjs/yjs, y-webrtc https://github.com/yjs/y-webrtc). Code gehört dagegen nicht in ein CRDT: sha-adressiertes Buch mit einem Schreiber (Unison, https://www.unison-lang.org/docs/the-big-idea/).

**b) Echtzeit in der laufenden Welt.** Erlang hält zwei Fassungen eines Moduls (current/old); voll qualifizierte Rufe nehmen die neue, ein dritter Ladevorgang entfernt die alte und beendet die darin hängenden Prozesse (geöffnet: https://www.erlang.org/doc/system/code_loading.html). `stammTausch` kopiert das schon (Kommentar nennt `code_change`); es fehlt der Supervisor in der Welt (Grenze zum Neustart statt Wache von außen, https://www.erlang.org/docs/17/design_principles/sup_princ.html). Vite/HMR bewahrt Zustand über `import.meta.hot.data` je Modul und ruft `hot.dispose` zum Aufräumen (geöffnet: https://vite.dev/guide/api-hmr): derselbe Gedanke wie „Zustand bleibt, Gesetz neu“, hier mit einer festen Form für den Zustandsübergang. Das Smalltalk/Pharo-Image zeigt, dass Werkzeug und Programm in einem laufenden Ding leben können und der Inspektor jedes Objekt öffnet (geöffnet: https://pharo.org/features). Die Werkbank gehört als Objekt in die Welt, nicht daneben. Unity setzt beim Domain-Reload alles zurück und mahnt, statische Felder selbst zu leeren (https://docs.unity3d.com/6000.2/Documentation/Manual/domain-reloading.html), das bestätigt DENKWEISE: gehaltener statischer Zustand ist die Gefahr.

**c) Passive Nerven.** Erlang lässt jeden Prozess auf Systemnachrichten antworten: `sys:get_status` und `get_state` fragen ihn im Lauf ab, ohne ihn zu stoppen (geöffnet: https://www.erlang.org/doc/apps/stdlib/sys.html); Observer zeigt Supervisor-Bäume, Prozesse und Tabellen eines laufenden Systems, am besten von einem eigenen Knoten aus, um die Last klein zu halten (geöffnet: https://www.erlang.org/doc/apps/observer/observer_ug.html). Das ist die Form „Nerv = Selbstauskunft des Prozesses mit Soll“ (G3, G9). Spiele-Telemetrie wertet Daten meist serverseitig aus (https://cresst.org/publication/guidelines-for-the-design-implementation-and-analysis-of-game-telemetry/); AnazhRealm will die Wertung innen. Ich habe keine Quelle gefunden, die genau „Invariante als Dauer-Assertion im Spiel mit Soll im HUD“ beschreibt, das wäre hier Neuland. Ultima Online zeigt den Preis fehlender Nerven: ein Gesetz ohne Besitzer und ohne Nerv wurde umgeschrieben und starb leise (Koster, https://www.raphkoster.com/games/snippets/did-players-destroy-the-uo-ecology/).

**d) Welten aus Gesetzen.** Ein Ort ist aus Saat und Koordinate gerechnet, gespeichert wird nur die Änderung: No Man's Sky (https://en.wikipedia.org/wiki/Development_of_No_Man%27s_Sky), Minecraft: gleiche Saat, gleiche Welt, Änderungen je Region (https://minecraft.wiki/w/World_generation). Dwarf Fortress rechnet Geschichte einmal teuer vor, Legenden folgen aus ihr (https://dwarffortresswiki.org/World_generation): für AnazhRealm ist die Geschichte der Spieler das Ereignisbuch je Chunk (G8). Die Zeitachse (Epoche, Jahr) ist AnazhRealms Eigenes und fehlt in allen drei. TIEFE-DER-GESETZE.md (23.11.) sagt dasselbe als M1 ADRESSE und M2 ABLEITUNG; Δ dort ist M4 BEOBACHTER (Richter über einen Fächer von Adressen) nur dann im Sinn der 13.12.-Vision, wenn er in der Welt läuft.

**e) Selbsterläuterung.** Bret Victor („Learnable Programming“): die Umgebung soll Vokabular lesbar machen („was bedeuten diese Wörter?“), den Ablauf folgen lassen („was geschieht wann?“) und den Zustand zeigen („was denkt der Rechner?“); Raten an unbeschrifteten Knöpfen sei keine Lernform (geöffnet: https://worrydream.com/LearnableProgramming/). Das sind genau die Felder `was/zustand/luecke/schritt`. Nintendo: Super Mario Bros. 1-1 wurde als Tutorial der Plattformmechanik gestaltet (geöffnet: https://en.wikipedia.org/wiki/Super_Mario_Bros.), die Great Plateau in Breath of the Wild ist Einstiegsgebiet und Tutorial zugleich, erkundend statt belehrend, und endet erst, wenn vier Schreine gelöst sind (geöffnet: https://en.wikipedia.org/wiki/Great_Plateau); Kishōtenketsu (Einführung, Entwicklung, Wendung, Abschluss) gilt als Erzählform in Mario Galaxy und 3D World (geöffnet: https://en.wikipedia.org/wiki/Kish%C5%8Dtenketsu). Portal führt in getrennten Kammern je eine Herausforderung ein (geöffnet: https://en.wikipedia.org/wiki/Portal_(video_game)). Nutzbar: Der erste Ort lehrt durch Gebrauch, nicht durch Text (S10); die Wikipedia-Quellen belegen nur die Absicht, die Level-Analysen (GDC, Design-Bytes) habe ich nicht gelesen. Entwickler-Erfahrung hat eine Messgröße dafür: Zeit vom Start bis zum ersten echten Ergebnis („time to first hello world“), per Stoppuhr am eigenen Produkt messbar (geöffnet: https://plghandbook.com/api-first/). Das ist `erklaert.zeitBisGriff`.

## 5 Abgleich mit dem Ist-Stand

**Wo es schon passt**
- Heißer Tausch von Kern, Stamm und Faden, fail-closed, Zustand bleibt, Gesetz neu (`studio-bruecke.js:367, :1304, :3752`).
- `_sprosse` trägt schon Wert, Soll, Richtung und Einheit (`dienst.js:625`), nur 75 Aufrufe.
- WebRTC-Mesh mit Welt-Snapshot, Bündel-Chunks und Platten-Tausch (`netz-p2p.js:418–448, :620, :3581`).
- Saat überall, Epoche als Parameter (Aufzug, 17a697801).
- G9-Ansätze: `hilfe`-Register, `hilfe --selbsttest` (jeder Befehl antwortet ohne Argument), `studio <name> hilfe` (`werkbank.cjs:110`), „das Gesagte“ gegen Wiederholung.
- DENKWEISE Satz 8 (Funktion, Gedächtnis, Geschichte; Prüfstein nach dem Sprung) ist G1/G2/G8 in Worten.

**Wo es der Vision widerspricht**

| # | Widerspruch | Beleg | Vision |
|---|---|---|---|
| 1 | **Steuerung von außen.** Jeder Tausch, jede Lesung, jedes Bild läuft über Node/puppeteer/CDP in die Welt. | `werkbank-starte.cjs:93, :2543–2556` (dabei wird `window.fetch` umgebogen); Rufer in der Welt selbst: 0 [Koordi] | G6, S2 |
| 2 | **git als Bus.** Verteilung per `git fetch` (Frist 45 s, Takt 15 s laut Analyse) über 2 787 Remote-Zweige [Koordi]. | `werkbank-folge-schritt.cjs:121` | G5, S3, S9 |
| 3 | **Nerven sind Text, das Gehirn liegt außen.** Leser: `/akt`-Tür und Regex in Node. | `dienst.js:570–592`, `werkbank.cjs:591, :1042, :1061` | G3, S1 |
| 4 | **„Das Auge von außen“** in DENKWEISE setzt Grok stündlich als Prüfer von außen ein (git log, Tafel, Bilder). Genau die Außenstation, die Michael am 13.12. abgeschafft hat. | DENKWEISE, Abschnitt „Die Wende (14.12.)“ | E4 |
| 5 | **Bild neben Referenz = Screenshot über `bild`/CDP**, also eine Messrunde. Wende-Satz 1 verlangt es so. | DENKWEISE Wende-Satz 1 | E5 |
| 6 | **Der eine Griff ist Node.** `entwurf integriere` greift über CDP in die Welt: die Kette ist eine Maschine neben der Welt. | `werkbank.cjs:455–460` | S2, E3 |
| 7 | **Heim-Liste fest:** nur Radeon (:4496) und OMEN (:4851), GTX fehlt. | `brief.cjs:416` | S4 |
| 8 | **Nicht deterministisch:** 73 `Math.random` in 15 Dateien, darunter 6 in der erzeugten `worlds/garage/entwurf-motorrad.js`. | [eigene Zählung, Koordi] | G2, E7 |
| 9 | **Spielerspur als Schnappschuss** statt Geschichte. | `save-server.js:1078` | G8, E6 |
| 10 | **Signalisierung per Broker und Google-STUN** (`ws://127.0.0.1:4313`, `netz-p2p.js:3967`; `dirigent-kern.js:566`): von mir nicht erneut geprüft. | Koordis Analyse 13.12. | E1, E2 |
| 11 | **Der Apparat wächst fast so schnell wie die Welt.** Seit 13.12. 00:00: 127 Commits, 54 Welt, 17 Entwurf, 56 Apparat [Koordi]; DENKWEISE nennt 45 von 87 an einem Tag. PLAN.md 571 735 Bytes (+17 % an einem Tag). 283 Node-Skripte neben der Welt [Koordi]. | git log welt | alle |
| 12 | **G9 verletzt:** `werkbank.cjs` ohne Argument oder mit unbekanntem Befehl → ganzer Kopf (205 Zeilen, 28 582 Zeichen). 17 Kerne und 75 von 76 Dateien erklären sich nur in Prosa. Nerven tragen keine Deutung. | `werkbank.cjs:2677` | G9 |
| 13 | **Ältere Messapparate in `vision/`** (Richter-Akten, Meisterkarte 2, 622 KB; `richter-akte.cjs`): sie sind Messläufe im Sinn der alten Vision. Ob sie in die Welt als Nerven wandern oder ruhen, ist offen. | `vision/MEISTERKARTE-2.md`, `vision/richter-akte.cjs` | E5 |

Δ **Korrektur zum Befund vom 14.12. 01:32** („über 60 Zeilen Kommentar“): der Kopf hat 205 Kommentarzeilen, und `hilfe` ohne Wort liefert bereits ein Register; das Problem ist der Pfad ohne oder mit unbekanntem Befehl. Nur im Code gelesen, `werkbank.cjs` nicht ausgeführt, nichts in `/var/tmp/koordi-arbeit` verändert.

## 6 Offene Entscheidungen für Michael

Nichts davon ist entschieden. E1–E7 sind Koordis Fassung (Nummern beibehalten), E8 ist neu.

| # | Frage | Optionen | Empfehlung (Vorschlag) |
|---|---|---|---|
| E1 | Wahrheit des Codes (und wer darf über P2P Code in fremde Welten tauschen: Signatur, sha, Konto?) | a) git bleibt Wahrheit, Mesh beschleunigt nur · b) Mesh ist Wahrheit, git nächtliches Archiv · c) sha-adressierte Bücher im Mesh, git als Schnappschuss | **c** (wie Unison; A122 ist so gedacht). Die Signatur-Frage braucht in jedem Fall eine Antwort, bevor S3 läuft |
| E2 | Rolle der Radeon | a) Master hält alles · b) alle Geräte gleich · c) Reflector für Takt und Reihenfolge, Zustand überall | **c**, nach dem Croquet-Muster; setzt G2 voraus |
| E3 | Zugang der KI-Macher | a) weiter CDP · b) Macher als Mesh-Peer über eine Tausch-Tür der Welt | **b**, CDP nur als Notweg |
| E4 | Groks „Auge von außen“ in DENKWEISE | a) bleibt · b) Grok liest das Ereignisbuch der Welt übers Mesh, nicht git und Screenshots | **b**; Claude schreibt den Abschnitt um |
| E5 | Abnahme gegen die Referenz | a) Screenshot über `bild` · b) die Welt rechnet ΔE und Umriss in ihrer Kachel | **b** |
| E6 | Spielerspur | a) Schnappschuss wie heute · b) Ereignisbuch je Chunk, CRDT-artig | **b** |
| E7 | Determinismus | a) frei · b) kein `Math.random` im Gesetzescode, nur in reinen Ansichtseffekten mit Marker | **b** |
| **E8** | Wie verbindlich ist Selbsterläuterung (G9)? Michael nannte sie „Anregung“. | a) Gesetz mit Nerv und Soll 100 % für **alles Neue**, Bestand wächst nach · b) zuerst nur Werkzeug und Nerv-Schema (S1/S2), Spieler später · c) bleibt Anregung, ohne Soll | **a**, mit Start bei b: der Schnitt ist klein (Schema-Felder, `frage`-Verb) und verhindert, dass jeder neue Griff die Last von `werkbank.cjs` vergrößert |

**Noch unscharf (Koordi, keine Entscheidung, aber Voraussetzung):** Was heißt „innen“ für KI-Macher (E3)? Welche Spielerhandlungen zählen als Geschichte (E6)? Was ist die Referenz ohne Bild von außen (E5)?
