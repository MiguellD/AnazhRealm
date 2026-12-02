#!/bin/bash
# reise.sh (unter p3/gpu-lauf.sh): die Bahn von reise#1 S1 nachgefahren (wiese ego, /lauf 8 s bahn, luecke 0,5) am main 6fe56b14 mit dem
# lokalen Zeugen (luecke-zeuge.cjs) — Gang | Ruhe | Abweichung > 32 je Bild; danach steht zerlege-linse.cjs wieder auf HEAD
O=/tmp/fr/db; B=/c/Users/micha/Desktop/AnazhRealm-OMEN/n0112-sg; cd $B || exit 1; W=4793
sag() { echo "$(date +%T) $*" | tee -a $O/reise.log; }
trap 'git -C $B checkout -- scripts/lib/zerlege-linse.cjs; sag "zerlege-linse zurück: $(git -C $B status --short | head -3 | tr "\n" " ")"' EXIT
git -C $B checkout -- scripts/lib/zerlege-linse.cjs; node $O/luecke-zeuge.cjs scripts/lib/zerlege-linse.cjs || exit 1
node scripts/werkbank.cjs start --port $W > $O/reise-wb.log 2>&1 &
wb=$!
for i in $(seq 1 120); do grep -q "WERKBANK bereit" $O/reise-wb.log && break; kill -0 $wb 2>/dev/null || break; sleep 3; done
grep -q "WERKBANK bereit" $O/reise-wb.log || { sag "ROT Werkbank: $(tail -c 300 $O/reise-wb.log | tr '\n' ' ')"; kill $wb; exit 1; }
timeout 600 node scripts/werkbank.cjs umstellen --ort wiese --sicht ego --port $W > $O/reise-um.json 2>&1; sag "umstellen rc $?"
timeout 600 node scripts/werkbank.cjs lauf 8 --ein 1 --wandern bahn --luecke 0.5 --port $W > $O/reise-lauf.txt 2>&1; sag "lauf rc $? · $(grep -a '^LUECKE' $O/reise-lauf.txt | cut -c1-120)"
timeout 300 node scripts/werkbank.cjs eval "$(cat $O/hol.js)" --port $W > $O/reise-hol.json 2>&1; sag "hol rc $? · $(wc -c < $O/reise-hol.json) B"
timeout 120 node scripts/werkbank.cjs stop --port $W > /dev/null 2>&1; wait $wb; sag ENDE
