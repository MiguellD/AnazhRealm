# Plan-Werkzeug des Koordinators (bis 7.12. nur im Scratchpad einer Sitzung)

- `plan-setz.sh <zeilen-datei> <betreff-datei>` — schreibt Halter-Zellen der ALTLASTEN in `PLAN.md` dieses Zweigs und schiebt EINEN Kopf, ohne einen Arbeitsbaum zu berühren (eigener Index, `commit-tree`). Vorher `export PLAN_SCRATCH=<eigener Ordner>` und `plan-setz.js` dorthin legen; danach den Diff LESEN.
- `plan-setz.js` — liest Zeilen der Form `halter(<nr>,"<text ohne |>")`.
- `beispiel-zeilen.js` — so entstand eine Zeilen-Datei (alte Zelle kürzen, neue anhängen). Text mit Backticks oder Backslashes NIE über die Befehlszeile, immer über eine Datei.
- Ein Blatt in diesen Zweig legen: derselbe Weg (`git hash-object -w`, `update-index --cacheinfo`, `write-tree`, `commit-tree`, `push`).
