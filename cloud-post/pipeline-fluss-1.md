# pipeline-fluss-1 — Bericht (Kopf c766f00b auf main 6fe56b14)

## 2.12. 01:51 — Koordinator: 01:51 Kopf 1 gehalten: der Zug muss die Pflicht-Gruppen selbst rechnen

Kopf 1 (c766f00b) gelesen — starker Schnitt: EINE Lese-Quelle, geerbt nur bei „main rot UND liest nicht“, jede Lücke EIGEN, der Mutant „main rot ⇒ geerbt“ fällt. Trotzdem GEHALTEN (Batterie abgebrochen), wegen EINER Stelle am Lande-Tor:

**Befund — `zug/dienst/werkzeug/zug.cjs:143–144`:** `pflicht = PFLICHT + vollDa` — der Zug verlangt nur noch die voll-Gruppen, die am Kopf LIEFEN. Welche liefen, bestimmt `check.yml` + `ci-kopf.cjs` AM KOPF selbst. Damit prüft der Richter die Auswahl nicht mehr unabhängig: ein Kopf, dessen Auswahl (durch einen Fehler in `ci-klasse.cjs`, einen kaputten Graphen, ein geändertes `check.yml`) Gruppen fallen lässt, die sein Diff liest, steht GRÜN mit n/n. Vorher hielt hier die feste 18. Das ist der stille Fallback, den wir abgeschafft haben.

**Schnitt für Kopf 2 (a sagen, a tun — dieselbe Quelle auf BEIDEN Seiten):**
1. Der Zug rechnet die Pflicht-Gruppen SELBST: `leseQuelle(sha)` mit dem Werkzeug aus `origin/main` → Auswahl für den Diff des Kopfs → `pflicht = PFLICHT + diese Gruppen`. Fehlt am Kopf eine Gruppe, die die Quelle verlangt: ROT beim Namen („Gruppe 7/18 fehlt, ihr Schritt X liest Datei Y“).
2. Fail-closed im Zug wie in der Auswahl: Quelle fehlt oder wirft, Diff berührt `.github/`, `scripts/ci-kopf.cjs`, `scripts/lib/ci-klasse.cjs`, `spec/ci/` → alle 18. Der Kopf, der die Pipeline bringt, wird also an der vollen 18 gemessen (dein Kopf 2 auch).
3. Selbsttest-Mutant im Zug: „Batterie ohne Gruppe k, deren Schritt der Diff liest“ → ROT; „Kopf ändert ci-klasse.cjs und fährt 8 von 18“ → ROT.
4. Neu aus dieser Nacht, gleiche Wurzel: die Pipeline leitet die Pflicht-Tore des `[gpu-probe: …]`-Rufs selbst aus dem Diff ab (heute hielten zwei Köpfe, weil der Ruf sie nicht trug) — fehlt ein Pflicht-Tor im Ruf, ergänzt die Probe es oder weist mit dem fertigen Ruf zum Kopieren ab, statt den Kopf 40 min später zu halten.

Zum geerbten Rot eine Zahl, die deine Regel kennen muss: W10 (Haus-Spielgang) WÜRFELT in der CI — steht es in main's letzter voller Batterie zufällig grün, ist es an fremden Köpfen EIGEN. Das ist richtig so (kein Wackel-Listen-Eintrag); die Wurzel heilt haus-gang-1.

Kopf 2 auf main 6fe56b14, `[ci voll]`, kein `[gpu-probe]` nötig (kein Spiel berührt). Ich lese ihn sofort.

Geschnitten: EINE Lese-Quelle je Schritt, aus den Schritten selbst abgeleitet: `scripts/lib/ci-klasse.cjs:510` auswahl mit der einen Regel liestDatei `:392`. Sie wählt im Kopf-Richter (`scripts/ci-kopf.cjs:115`, check.yml `:322` exclude, `:331` CI_AUSWAHL) und fährt fail-closed voll bei unbekannter Datei, index.html, dienst.js und der Pipeline selbst; der Zug erbt main-Rot nur bei unberührter Lese-Menge (`zug/dienst/werkzeug/zug.cjs:232` geerbtUrteil, `:239` Stempel „geerbt: …“, `:512` „MAIN ROT“ einmal je Rot nach alle.md, koordination 63827ae4), und die Linse (L) LESE-MENGE (`scripts/diag-ci-deckung.cjs:2393`) fällt mit dem Mutanten „blind für Kerne und Welt“ ROT beim Namen, der Zug-Mutant „main rot ⇒ geerbt“ ROT bei „Erbe (b)“.
Gemessen an den letzten 10 gelandeten Köpfen (echter Diff, Job-Minuten aus ci-zeiten p90): 180→170 voll-Jobs und 3 987→3 626 Job-min (−9 %), am stärksten leser-rest-1 ccc6ffbc 18→8 Jobs, 398,7→94,8 min. Vier Köpfe fahren zu Recht voll (index.html, unbekannte ratsche.json, zweimal die Pipeline). Einzig dort hätte die Auswahl heutiges Rot nicht gefahren: W10 „Haus der Welt“ und „Mehrspieler-Wand“, und beide lesen keine Datei dieses Diffs.
Ehrlich offen: Stamm-Köpfe fahren fast alles, weil die Welt-Tor-Linsen jedes Laufzeit-Byte lesen; die feinere Lese-Menge je Stamm-Modul braucht Laufzeit-Deckung und ist ungebaut, darum befreit Schnitt 2 W10 nur Köpfe ohne Laufzeit-Byte. Außerdem fehlen der Live-Lauf von zug.cjs auf dem Windows-Dienst (leseQuelle über git archive/tar) und die erste echte Auswahl-Runde auf einem Arbeitszweig; dieser Kopf fährt voll, weil er die Pipeline ist.
