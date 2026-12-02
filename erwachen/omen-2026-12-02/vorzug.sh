#!/bin/bash
# vorzug.sh <station> <kopf40> — Koordinator 2.12. 09:3x „zuerst Licht/Himmel am Dorf“: EINE Station der Runde vorgezogen, im grenze-Slot
# (die Liste steht an ihrer Grenze), vr2 --push (Mess-Datei + Akten über runde.cjs push-pfade) → landung überspringt sie danach. Runner bleibt online.
ST=${1:?}; K=${2:?}
O=/c/Users/micha/Desktop/AnazhRealm-OMEN; G=$O/p3/n2411/wechsel/grenze.sh; W=$O/p3/n2411/wechsel; LOG=/tmp/fr/vorzug.log
VR=C:/Users/micha/AppData/Local/Temp/claude/e1c9bca7a3718744/4949db78-f766-439e-82bf-e52ba6826031/scratchpad/sk/vr2.cjs
sag() { echo "$(date +%T) $*" | tee -a $LOG >> /tmp/fr/zahl.log; }
N=v1-$(date +%H%M); f=/tmp/fr/$N-slot.sh
printf '#!/bin/bash\nbash /tmp/fr/waise-los.sh\nnode %s %s "%s" --push\n' "$VR" "$K" "$ST" > $f
sag "VORZUG $ST am ${K:0:8}: Slot $N"
t0=$(date +%s); cd $O && GRENZE_BAUM=$O bash $G $N 1200 "$(cygpath -m /tmp/fr/schwer.cjs)" "$(cygpath -m $f)" > $W/$N.lauf 2>&1; rc=$?
T=$W/$N.txt; z=$(grep -a "^@@VR a \(GRÜN\|ROT\|OFFEN\|UNGEMESSEN\) " $T 2>/dev/null | head -1)
[ -n "$z" ] || z="KEIN-URTEIL: $(grep -a '^@@VR\|LAUT' $T $W/$N.lauf 2>/dev/null | tail -3 | tr '\n' ' ' | cut -c1-500)"
sag "VORZUG $ST · $(( $(date +%s) - t0 )) s · rc $rc · $(echo "$z" | cut -c1-700)"
sag "VORZUG PUSH $(grep -a 'GESCHOBEN\|push-pfade\|AKTE geschoben\|gepusht' $T 2>/dev/null | tail -2 | tr '\n' ' ' | cut -c1-300)"
