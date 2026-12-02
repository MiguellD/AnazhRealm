#!/bin/bash
# akte1.sh <station> <kopf40> — EINE bestellte Akte (Koordinator 2.12. „GESETZT …“): Runner nach dem Job offline, grenze-Hand-Lauf ruhe-akte → vr2 --akte
# wie fahre() in hk/kette5.sh, eine Nicht-GRÜN-Akte mit dem Schub hk/schub5 (akte-schub.cjs, 40-Hex-Wache), dann Runner online
ST=${1:?}; K=${2:?}
O=/c/Users/micha/Desktop/AnazhRealm-OMEN; G=$O/p3/n2411/wechsel/grenze.sh; W=$O/p3/n2411/wechsel
S=/c/Users/micha/AppData/Local/Temp/claude/2cfe30544f1f8c5c/850bf8f2-3320-440c-ba6f-2293c9aa5488/scratchpad
HK=/c/Users/micha/AppData/Local/Temp/claude/b861458113f68e2c/7c04cb9f-0839-46e9-9cde-772f6355d642/scratchpad/hk
SCH=$HK/schub5; ARCH=/d/anazh-archiv/sk-vr/kette5-0112; LOG=/tmp/fr/akte1.log
sag() { echo "$(date +%T) $*" | tee -a $LOG >> /tmp/fr/zahl.log; }
sag "AKTE1 $ST am ${K:0:8}: Runner nach dem Job offline"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w /tmp/fr/runner-ruht.ps1)"
sag "AKTE1 Runner offline ($(tasklist | grep -ci 'Runner\.') Runner-Prozesse) — Lauf"
N=a1-$(date +%H%M); t0=$(date +%s)
cd $O && GRENZE_BAUM=$O LINSE_GPU=karte bash $G $N 1200 $S/hp/ruhe-akte.cjs $K "$ST" 5 > $W/$N.lauf 2>&1; rc=$?
sek=$(( $(date +%s) - t0 )); T=$W/$N.txt
z=$(grep -a "^@@VR a \(GRÜN\|ROT\|OFFEN\|UNGEMESSEN\) " $T 2>/dev/null | head -1)
u=$(echo "$z" | awk '{print $3}'); [ -n "$u" ] || u="KEIN-URTEIL"
AK=$(echo "$ST" | sed 's/^karte2\.//; s/#/./').${K:0:8}-gtx.json
KA=$(grep -a "KARTE2 Akte " $T 2>/dev/null | head -1 | sed 's/.*KARTE2 Akte \([^ :]*\).*/\1/')
A=$(grep -a "Lauf a gezogen nach" $T 2>/dev/null | sed 's/.*gezogen nach \(.*\)\/a, Stand.*/\1/' | head -1)
if grep -aq "AKTE geschoben punkte-maschine" $T 2>/dev/null; then ak="Akte geschoben (vr2): $(grep -a 'AKTE geschoben' $T | head -1 | cut -c1-120)"
else F=""; [ -n "$A" ] && [ -f "$A/a/$AK" ] && F=$AK; [ -z "$F" ] && [ -n "$A" ] && [ -n "$KA" ] && [ -f "$A/a/$KA" ] && F=$KA
    if [ -z "$F" ]; then ak="keine Akte"
    elif node $HK/frisch.cjs "$A/a/$F" $t0; then cp "$A/a/$F" $SCH/; ak="Akte im Schub ($F)"
    else ak="keine frische Akte ($F alt)"; fi; fi
sag "AKTE1 $ST · $u · ${sek} s · rc $rc · $ak"
sag "AKTE1 ZEILE $(echo "$z" | cut -c1-900)"
f=$(cd $SCH && ls *.json 2>/dev/null | tr '\n' ' ')
if [ -n "$f" ]; then out=$(node $S/hp/akte-schub.cjs $SCH $f 2>&1)
    if echo "$out" | grep -q "^@@SCHUB geschoben"; then (cd $SCH && mv $f geschoben/); sag "AKTE1 SCHUB $f: $(echo "$out" | grep '^@@SCHUB geschoben' | cut -c1-120)"
    else sag "AKTE1 SCHUB LAUT: $(echo "$out" | tail -1 | cut -c1-200)"; fi; fi
if [ -n "$A" ] && [ -d "$A" ]; then z2=$ARCH/$(basename $A)-$(date +%H%M%S); cp -r "$A" "$z2" && [ "$(find "$A" -type f | wc -l)" = "$(find "$z2" -type f | wc -l)" ] && rm -rf "$A"; fi
powershell.exe -NoProfile -Command "Start-ScheduledTask -TaskName 'OMEN actions-runner'"; sleep 20
sag "AKTE1 RUNNER ONLINE ($(tasklist | grep -ci 'Runner\.') Runner-Prozesse)"
