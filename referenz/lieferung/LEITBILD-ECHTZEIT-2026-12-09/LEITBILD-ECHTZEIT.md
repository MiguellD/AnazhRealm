# LEITBILD ECHTZEIT — Entwurf für Claude (Stand 09.12.2026, Koordi; Entscheid: Michael)

> Status: ENTWURF. Nicht im Repo, nicht zugestellt. Michael entscheidet, ob und wo er gilt.
> Ersetzt nichts in `CLAUDE.md` von selbst. Wenn er gilt, ersetzt er dort die Zeilen, die ihm widersprechen (siehe §6).

## 1. Das Bild in einem Satz

AnazhRealm läuft wie ein Echtzeit-Fluid-Sim-Programm: die Welt steht offen und hört nie auf zu laufen,
Code wird in sie hineingetauscht, und die Nerven der Welt melden von selbst, was sich durch den Tausch geändert hat.
Niemand misst in eigenen Läufen nach. Der Editor ist die Welt, der Tausch ist der Speicher-Knopf, der Nerv ist der Prüfer.

Worte des Schöpfers, auf denen das steht:
- 05.12. „Nase geändert, danach etwa 3 Minuten Selbsttests — was ist das? Ich dachte Hotswaps“ (`scripts/hooks/pre-push.cjs`, Kopf)
- 06.12. „wie eine dynamische strömungsanalyse, die mir beim verändern der geometrie direkt jede turbulenz, änderung aufzeigt“ (`CLAUDE.md`, Der Betrieb)
- 07.12. „messen und korrigieren, statt zu entfalten … immer die selbe wand“ (`DENKWEISE.md`, Satz 8)
- 08.12. „passive nerven statt messloops und proben … das system von innen heraus pulst“ (`PLAN.md`, Schlange werkbank)
- 09.12. „der Nerv urteilt jedes Bild passiv, keine p95-Reihe“ (`PLAN.md`, B8)

## 2. Drei Gesetze

1. **Tausch statt Lauf.** Jede Änderung geht als heißer Tausch in die stehende Welt oder ins Studio (`werkbank.cjs tausch <datei>`).
   Neu laden ist ein Bruch mit Namen, nie ein Arbeitsschritt.
2. **Nerv statt Messung.** Jede Regel, die du prüfen willst, wird ein Nerv: eine reine Funktion, die je Bild oder je Ereignis
   im laufenden Spiel urteilt und NUR bei Abweichung spricht (Muster: `scheibeNervUrteil` in `stamm/dirigent-regler.js`).
   Stille heißt heil.
3. **Zustand ist Funktion, Gedächtnis oder Geschichte** (DENKWEISE Satz 8). Was ein Tausch nicht neu ableitet, ist ein
   fehlender Eintrag im Tausch-Vertrag, kein Anlass für eine Probe.

## 3. Verboten (ein Agent tut das nie, auch nicht „zur Sicherheit“)

- Mess-Reihen und Wiederhol-Läufe: `werkbank.cjs lauf | band | latenz --proben | gpu-bank | diaet <frames> | takt <sek> | haenger | runde | ratsche`,
  `scripts/omen-messfolge.cjs`, ABAB, „n Boots je Gerät“, p95 aus Proben.
- Neu laden, um etwas zu sehen. Screenshot-Serien. `sleep`/Warte-Schleifen, die eine Tür abfragen.
- Eine neue Station, Linse, Wache, ein neues `diag-*.cjs` oder `gate:*`, ohne dass im selben Kopf ein altes fällt (Gebot 10).
- Eine Zahl in den Betreff, die aus einer Probe-Reihe stammt („p95 … in 20 Proben“). Die Zahl im Commit ist die Antwort des Nervs
  oder der Tausch-Strömung.

## 4. Pflicht (so sieht ein Kopf aus)

1. Gesetz im Kern als reine Funktion, mit Selbsttest in Millisekunden (node).
2. Speichern → Tausch in Studio oder stehende Welt → die Antwort des Tauschs lesen (Strömung: Zeichen-Aufrufe, Dreiecke, ms je Buch, neue Täter).
3. Der Nerv deiner Regel steht im Spiel, bevor du landest. Er hat einen Mutanten im Selbsttest (muss feuern) und einen stillen Fall.
4. Dein Buch trägt seinen Tausch-Vertrag: was fällt (Gedächtnisse), was bleibt (Identität, Ort, GPU-Puffer bei gleichem Layout),
   wer neu ableitet (Leser). Ohne Vertrag ist das Buch nicht fertig, sondern „lädt neu — Grund“.
5. **Fertig** = Tausch heiß, Nerven still für die berührten Bücher, eigenes Bild angesehen. Nicht: eine grüne Batterie.

## 5. Richtig und falsch

| Falsch (Messloop-Denken) | Richtig (Echtzeit-Denken) |
|---|---|
| „Ich fahre `latenz --proben 50` vorher und nachher.“ | „Der Nerv LEIB-ANTWORT steht im Spiel; nach dem Tausch schweigt er, vorher nannte er den Täter.“ |
| „p95 Markt 63 → 41 ms (ABAB, 3 Boots).“ | „scheibe(Änderung) hält für bild-kosten; SCHEIBE GERISSEN fiel von 17 Tätern auf 0.“ |
| „Ich lade die Welt neu, um den Fix zu sehen.“ | „Tausch `stoff-material` heiß in 0,5 s; Bild vorher/nachher am selben Ort.“ |
| „Ich baue eine Linse, die alle Bäume zählt.“ | „Der Baum meldet beim Erzeugen seine Herkunft; der Nerv spricht, wenn sie fehlt.“ |
| „Die Wache fragt alle 15 s die Linie ab.“ | „Die Landung stößt ein Ereignis; wer folgt, hört zu.“ |
| „Bericht: 12 Gates grün, 3 Läufe.“ | „Geschnitten · Tausch-Antwort · Nerven still/offen mit Namen.“ |

## 6. Was dieser Entwurf in `CLAUDE.md` ersetzen würde (Widersprüche, die heute stehen)

- Ziellinie „p95 ≤ 33 ms auf JEDEM Standardgerät“ → „jedes Buch hält scheibe(Änderung); der Nerv SCHEIBE schweigt“ (PLAN B8).
- Gebot 6 „Miss zuerst, die Zahl führt: vorher↔nachher unter gleichen Bedingungen“ → „Tausch zuerst, die Antwort des Tauschs führt“.
- Betriebsgesetz 4 „Blick-Sonde“ → „das eigene Bild nach dem Tausch“.
- Anthropic: „if two instructions contradict each other, Claude may pick one arbitrarily“ (code.claude.com/docs/en/memory). Darum
  steht jede Regel nur EINMAL, und Prosa, die eine Maschine prüfen kann, wird ein Hook (§7).

## 7. Die Maschine dazu (Hooks — Vorschlag, nicht eingebaut)

Anthropic: CLAUDE.md ist Kontext, keine erzwungene Konfiguration; „To block an action regardless of what Claude decides, use a
PreToolUse hook“ (code.claude.com/docs/en/memory). „If you keep adding emphasis to a CLAUDE.md line and Claude still misses it,
that's a sign the line belongs in a hook“ (code.claude.com/docs/en/best-practices).

### 7.1 `.claude/settings.json` (Ergänzung zum bestehenden SessionStart)

```json
{
  "hooks": {
    "PreToolUse": [
      { "matcher": "Bash|PowerShell",
        "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/kein-messloop.cjs\"" }] }
    ],
    "PostToolUse": [
      { "matcher": "Edit|Write|MultiEdit",
        "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/tausch-nach-edit.cjs\"", "timeout": 30 }] }
    ],
    "Stop": [
      { "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/nerv-still.cjs\"", "timeout": 20 }] }
    ]
  }
}
```

### 7.2 `.claude/hooks/kein-messloop.cjs` — Messloops sind technisch unmöglich

```js
// PreToolUse: verweigert Mess-Reihen, Wiederhol-Läufe und Warte-Schleifen. Michaels eigenes Terminal bleibt frei.
const ein = JSON.parse(require("fs").readFileSync(0, "utf8"));
const cmd = String((ein.tool_input && ein.tool_input.command) || "");
const VERBOTEN = [
  [/werkbank\.cjs\s+(lauf|band|latenz|gpu-bank|diaet|takt|haenger|runde|ratsche)\b/, "Mess-Reihe — der Nerv urteilt im Spiel"],
  [/omen-messfolge\.cjs/, "Mess-Folge je Boot — fällt mit dem Leitbild"],
  [/--proben\s+\d+|--runden\s+\d+|\bABAB\b/, "Proben-Reihe — keine p95-Reihe (PLAN B8)"],
  [/werkbank\.cjs\s+reload\b|location\.reload/, "Neu laden ist ein Bruch, kein Arbeitsschritt — tausch statt reload"],
  [/\b(while|for)\b[^\n]*\b(sleep|Start-Sleep|timeout)\b/, "Warte-Schleife — die Seite stößt, niemand fragt ab"],
];
for (const [re, grund] of VERBOTEN)
  if (re.test(cmd)) {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse",
      permissionDecision: "deny", permissionDecisionReason: "LEITBILD ECHTZEIT: " + grund + ". Weg: werkbank.cjs tausch <datei>, dann die Antwort lesen." } }));
    process.exit(0);
  }
process.exit(0);
```

### 7.3 `.claude/hooks/tausch-nach-edit.cjs` — Speichern IST der Tausch

```js
// PostToolUse nach Edit/Write: tauscht die Datei heiß in die offene Welt des Geräts und legt die Antwort des Tauschs
// (Strömung, Nerven) als Kontext vor Claude. Ohne offene Welt (git config werkbank.welt leer) schweigt er.
const cp = require("child_process"), fs = require("fs"), path = require("path");
const ein = JSON.parse(fs.readFileSync(0, "utf8"));
const datei = ein.tool_input && ein.tool_input.file_path;
if (!datei || !/\.(js|wgsl|json)$/.test(datei) || /[\\/](scripts|spec|docs)[\\/]/.test(datei)) process.exit(0);
const port = String(cp.spawnSync("git", ["config", "--get", "werkbank.welt"]).stdout || "").trim();
if (!port) process.exit(0);
const rel = path.relative(process.env.CLAUDE_PROJECT_DIR || ".", datei);
const r = cp.spawnSync("node", ["scripts/werkbank.cjs", "tausch", rel, "--port", port], { encoding: "utf8", timeout: 25000 });
const text = ((r.stdout || "") + (r.stderr || "")).slice(-4000);
process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse",
  additionalContext: (r.status === 0 ? "TAUSCH HEISS " : "TAUSCH BRUCH ") + rel + "\n" + text } }));
process.exit(0);
```

### 7.4 `.claude/hooks/nerv-still.cjs` — Fertig heißt: Nerven still

```js
// Stop: lässt Claude erst enden, wenn die offene Welt für die berührten Bücher kein rotes Banner trägt.
// Schutz gegen Endlosschleife: höchstens 2 Rücksprünge je Sitzung (Zähler in .git/leitbild-stop-<session>).
const cp = require("child_process"), fs = require("fs");
const ein = JSON.parse(fs.readFileSync(0, "utf8"));
const zaehler = ".git/leitbild-stop-" + (ein.session_id || "x");
const n = fs.existsSync(zaehler) ? Number(fs.readFileSync(zaehler, "utf8")) : 0;
if (n >= 2) process.exit(0);
const port = String(cp.spawnSync("git", ["config", "--get", "werkbank.welt"]).stdout || "").trim();
if (!port) process.exit(0);
// Annahme: `akt` nennt das rote Banner in einer Zeile mit "ROT" — die genaue Schnittstelle legt das Buch werkbank fest.
const r = cp.spawnSync("node", ["scripts/werkbank.cjs", "akt", "--port", port], { encoding: "utf8", timeout: 15000 });
const rot = String(r.stdout || "").split("\n").filter((z) => /\bROT\b|GERISSEN|BRUCH/.test(z));
if (!rot.length) process.exit(0);
fs.writeFileSync(zaehler, String(n + 1));
process.stdout.write(JSON.stringify({ decision: "block",
  reason: "Nerven sprechen noch — heile vorwärts oder nenne sie offen beim Namen:\n" + rot.slice(0, 12).join("\n") }));
process.exit(0);
```

### 7.5 Schranke im Repo (gilt auch ohne Claude Code)

- `gate:leitbild` in `npm run check` (Gebot 10: dafür fällt ein altes Gate): rot, wenn ein Commit-Betreff `p95 … in N Proben`,
  `ABAB` oder `Boots` trägt, oder wenn `scripts/` wächst, ohne dass im selben Kopf eine Datei oder Zeilenzahl fällt.
- `pre-push.cjs` fährt zusätzlich `node --check` über die berührten Bücher (heute fehlt es im Haken).

## 8. Der Bericht

Drei Sätze: **Geschnitten** (Datei · Gesetz) · **Tausch-Antwort** (heiß/neu laden mit Grund, Strömung in Zahlen des Tauschs) ·
**Nerven** (still, oder offen mit Namen und Täter).
