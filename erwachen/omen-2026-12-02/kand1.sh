#!/bin/bash
# kand1.sh <station> <main40> <diff-datei> — EIN bestellter Kandidaten-Lauf (Koordinator 2.12. 01:2x): Runner nach dem Job offline,
# grenze-Slot (schwer.cjs) → vr2 <main> <station> --diff-datei <diff> --nur-b, die Zeile @@VR b …, Runner online (Bilder zwischen den Läufen)
ST=${1:?}; K=${2:?}; D=${3:?}
O=/c/Users/micha/Desktop/AnazhRealm-OMEN; G=$O/p3/n2411/wechsel/grenze.sh; W=$O/p3/n2411/wechsel; LOG=/tmp/fr/kand1.log
VR=C:/Users/micha/AppData/Local/Temp/claude/e1c9bca7a3718744/4949db78-f766-439e-82bf-e52ba6826031/scratchpad/sk/vr2.cjs
sag() { echo "$(date +%T) $*" | tee -a $LOG >> /tmp/fr/zahl.log; }
sag "KAND1 $ST am ${K:0:8}: Runner nach dem Job offline"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w /tmp/fr/runner-ruht.ps1)"
N=b1-$(date +%H%M); f=/tmp/fr/$N-slot.sh
printf '#!/bin/bash\nnode %s %s "%s" --diff-datei "%s" --nur-b\n' "$VR" "$K" "$ST" "$(cygpath -m $D)" > $f
t0=$(date +%s); cd $O && GRENZE_BAUM=$O bash $G $N 1200 "$(cygpath -m /tmp/fr/schwer.cjs)" "$(cygpath -m $f)" > $W/$N.lauf 2>&1; rc=$?
sek=$(( $(date +%s) - t0 )); T=$W/$N.txt
z=$(grep -a "^@@VR b \(GRÜN\|ROT\|OFFEN\|UNGEMESSEN\) " $T 2>/dev/null | head -1)
[ -n "$z" ] || z="KEIN-URTEIL: $(grep -a '^@@VR' $T $W/$N.lauf 2>/dev/null | tail -3 | tr '\n' ' ' | cut -c1-500)"
p=$(grep -a "^@@VR b KARTE2 Akte" $T 2>/dev/null | head -1 | cut -c1-300)
sag "KAND1 $ST · ${sek} s · rc $rc · $(echo "$z" | cut -c1-900)"
[ -n "$p" ] && sag "KAND1 PREIS $p"
powershell.exe -NoProfile -Command "Start-ScheduledTask -TaskName 'OMEN actions-runner'"; sleep 20
sag "KAND1 RUNNER ONLINE ($(tasklist | grep -ci 'Runner\.') Runner-Prozesse)"
