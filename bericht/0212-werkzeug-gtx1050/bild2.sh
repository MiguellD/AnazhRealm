#!/bin/bash
# EIN Bildlauf (Einweg): signaling + zwei Werkbank-Welten am Kopf-Baum /c/mess/m924, Treiber bildpaar.cjs, dann alles ab
S=$(dirname "$0"); O=$1; mkdir -p $O; cd $BAUM || exit 2
ANAZH_SIGNALING_PORT=4601 node signaling-server.js > $O/signal.log 2>&1 & SIG=$!
WERKBANK_PORT=4490 node scripts/werkbank.cjs start --port 4490 > $O/wb-A.log 2>&1 & WA=$!
bereit() { for i in $(seq 1 240); do node -e "require('$(cygpath -m $BAUM)/scripts/lib/welt-boot.cjs').werkbankRuf($1,'/eval',{code:'return 1'}).then(a=>process.exit(a&&a.ergebnis===1?0:1),()=>process.exit(1))" && return 0; sleep 2; done; return 1; }
bereit 4490 || { echo "A nicht bereit"; kill $SIG $WA; exit 3; }
echo "A bereit $(date +%T)"
WERKBANK_PORT=4495 node scripts/werkbank.cjs start --port 4495 > $O/wb-B.log 2>&1 & WB=$!
bereit 4495 || { echo "B nicht bereit"; kill $SIG $WA $WB; exit 3; }
echo "B bereit $(date +%T)"
node "$S/bildpaar.cjs" "$(cygpath -m $O)"; rc=$?
for p in 4490 4495; do node -e "require('$(cygpath -m $BAUM)/scripts/lib/welt-boot.cjs').werkbankRuf($p,'/stop',{}).catch(()=>0)"; done
sleep 3; kill $SIG $WA $WB 2>/dev/null
exit $rc
