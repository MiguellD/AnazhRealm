#!/bin/bash
# muehle-reihe.sh <port> <aus>
S=/tmp/claude-0/-home-user-AnazhRealm/1783dd94-06d8-5544-bedf-14276f4dd276/scratchpad
: > $2
for n in ${REIHE:-0 40 80 120}; do
  timeout 1200 node $S/t/eval-datei.cjs $1 $S/t/muehle-ort.js "globalThis.__muehleN = $n;" | python3 -c "import json,sys; o=json.load(sys.stdin)['ergebnis']; print($n, o.get('fehler'), o.get('fund'), o.get('spur'), o.get('wasser'))" >> $2 2>&1
done
echo ENDE >> $2
