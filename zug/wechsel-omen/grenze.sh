#!/bin/bash
# grenze.sh <name> <frist_s> <node-args...> — EIN Handlauf (CPU, Idle, ≤ frist ≤ 1200 s) an der Stations-Grenze der GTX-Liste, nie neben ihr;
# der Wechsel über sp/halt.sh (wartet nie blind auf GEHALTEN, die Flagge trägt Setz-Zeit und Ablauf, verwaiste Flaggen fallen laut)
S=$(cd "$(dirname "$0")" && pwd); Z=/c/Users/micha/Desktop/AnazhRealm-OMEN/p3/dienst-omen/zustand
N=$1; F=$2; shift 2; B=${GRENZE_BAUM:-/c/Users/micha/Desktop/AnazhRealm-OMEN/n1911-los}
cat /proc/$$/winpid > $S/$N.pid
# 30.11. (zwei Hand-Slots fuhren 29.11. 22:30 und 22:56 zugleich — beide sahen dasselbe „gehalten“): EIN Hand-Slot zugleich, das Schloss
# hand-schloss.sh (mkdir-atomar, verwaist fällt laut); es fällt beim Ende dieses Laufs
. $S/hand-schloss.sh; GW=$(cat /proc/$$/winpid); hand_schloss_nehmen "$N" "$GW" || exit 5; trap 'hand_schloss_geben "$GW"' EXIT
. $S/halt.sh
[ "$F" -le 1200 ] || { hlaut "Frist $F s > 1200 s (ein Handlauf hält die Liste ≤ 20 min)"; exit 2; }
halt_verwaist
stand() { grep -oE "\([0-9]+/[0-9]+," $Z/landung.puls 2>/dev/null | head -1; }
# 27.11. (die Landung starb 09:10 im zeuge4-Lauf an fork „Resource temporarily unavailable“, die Liste stand 65 min, raeume wartete stumm 1 h):
# steht die Landung (start.sh --blick), startet der Slot sie neu und sagt es laut
dienst_heil() { local D=/c/Users/micha/Desktop/AnazhRealm-OMEN; ( cd $D && timeout 60 bash p3/dienst-omen/start.sh --blick 2>&1 | grep -q "landung STEHT" ) || return 0; hlaut "landung STEHT — start.sh neu: $( cd $D && timeout 90 bash p3/dienst-omen/start.sh 2>&1 | grep -m1 '^landung' )"; }
dienst_heil
t0=$(date +%s); n=0; # 30.11. (lfp-akte endete 01:47 nach 3 600 s: „die OMEN ist durch“ — eine Liste, die durch ist, hat keine Grenze mehr): durch zählt als Grenze
until [ ! -f $Z/landung.halt ] && grep -qE " misst |ist durch" $Z/landung.puls; do sleep 20; n=$((n+1)); [ $((n % 15)) = 0 ] && dienst_heil; [ $(( $(date +%s) - t0 )) -gt 3600 ] && { hlaut "die Liste misst nicht: $(cut -c1-160 $Z/landung.puls)"; exit 3; }; done
# je Versuch: eine Station weiter, dann der Wechsel; der leere Besitzer (Exit 2) setzt nach 300 s neu an, höchstens dreimal
for v in 1 2 3; do
  a=$(stand); echo "$(date +%T) Versuch $v · Liste misst: $(cut -c1-100 $Z/landung.puls)"; t0=$(date +%s); sleep 60
  while { b=$(stand); [ -z "$b" ] || [ "$b" = "$a" ]; } && ! grep -q "durch" $Z/landung.puls; do sleep 30; [ $(( $(date +%s) - t0 )) -gt 2700 ] && break; done
  echo "$(date +%T) eine Station weiter: $(cut -c1-100 $Z/landung.puls)"
  # 27.11. (fa fiel 00:33 an der Frist: 13 min GPU-Probe eines CI-Jobs nach der Grenze): die Flagge erst, wenn kein CI-Job läuft oder wartet und die CI-Ruhe vorbei ist
  until ( . /c/Users/micha/Desktop/AnazhRealm-OMEN/p3/gpu-schloss.sh; ! ci_worker && ! ci_wartet && [ "$(ci_ruhe_rest)" -le 0 ] ); do sleep 15; done
  halt_legen "$N"; halt_warten; w=$?
  [ $w = 0 ] && break; [ $w = 2 ] && [ $v -lt 3 ] && { sleep 300; continue; }; exit 4
done
# 27.11. 15:23 (gezeiten riss die Frist nach 1202 s: die CI-Probe pegel-nach-brand nahm das GPU-Schloss 15:01:30, 100 s vor der Grenze,
# der Lauf wartete 14,27 min darauf): AN der Grenze erst warten, bis kein CI-Job das Schloss hält oder wartet und die CI-Ruhe vorbei ist,
# die Flagge dabei erneuern — die Uhr des Slots (g0, idle-frist) läuft erst danach; nach 45 min laut und trotzdem weiter
ci_an_der_grenze() { ( . /c/Users/micha/Desktop/AnazhRealm-OMEN/p3/gpu-schloss.sh; ! ci_worker && ! ci_wartet && [ "$(ci_ruhe_rest)" -le 0 ] && ! { [ -d "$GPU_SCHLOSS" ] && grep -q "^ci-runner" "$GPU_SCHLOSS/besitzer.txt" 2>/dev/null; } ); }
halt_frist "$N" "$F"; cw=$(date +%s); cm=0
until ci_an_der_grenze; do [ $cm = 0 ] && { echo "$(date +%T) an der Grenze: ein CI-Job hält/wartet auf das GPU-Schloss — die Uhr des Slots wartet mit"; cm=1; }; sleep 15; halt_frist "$N" "$F"; [ $(( $(date +%s) - cw )) -gt 2700 ] && { hlaut "an der Grenze 45 min CI — der Slot läuft trotzdem"; break; }; done
[ $cm = 1 ] && echo "$(date +%T) CI frei nach $(( $(date +%s) - cw )) s — die Uhr des Slots beginnt"
g0=$(date +%s); echo "$(date +%T) an der Grenze · C: $(df -h /c | tail -1 | awk '{print $4}') frei"
export KREATUR_TAKT_PORT=47915
powershell -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w $S/idle-frist.ps1)" "$(cygpath -w $B)" "$(cygpath -w $S/$N.txt)" "$(cygpath -w $S/$N.node.pid)" "$F" "$@"; e=$?
echo "$(date +%T) $N exit $e nach $(( $(date +%s) - g0 )) s · Kopf $(git -C $B rev-parse --short=8 HEAD)"
halt_nehmen
dienst_heil
grep -E "^\s*(✅|❌)|↳|Sekunden" $S/$N.txt | cut -c1-300 | head -20
