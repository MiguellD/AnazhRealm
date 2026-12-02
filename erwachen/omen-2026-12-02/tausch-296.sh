#!/bin/bash
# tausch-296.sh — Koordinator 2.12.: Dienst von koordination 296295f1 (front.sh holt den Kopf vor `bewegt`) an der Stations-Grenze:
# landung.halt → die Liste endet an der Grenze, die Schleife endet → Flagge weg → start.sh (installiert + startet landung)
O=/c/Users/micha/Desktop/AnazhRealm-OMEN; D=$O/p3/dienst-omen; Z=$D/zustand; LOG=/tmp/fr/tausch-296.log
sag() { echo "$(date +%T) $*" | tee -a $LOG >> /tmp/fr/zahl.log; }
sag "TAUSCH: landung.halt gelegt (landung PID $(cat $Z/landung.pid 2>/dev/null))"
touch $Z/landung.halt
P=$(cat $Z/landung.pid); for i in $(seq 1 240); do tasklist //FI "PID eq $P" 2>/dev/null | grep -q " $P " || break; sleep 30; done
sag "TAUSCH: landung steht nach $((i * 30)) s · $(tail -n 2 $O/p3/n0611/kette-0711.log | tr '\n' ' ' | cut -c1-200)"
rm -f $Z/landung.halt
timeout 300 bash $D/start.sh 2>&1 | tail -8 >> $LOG
sag "TAUSCH: $(head -1 $Z/manifest.txt | cut -c1-60) · front.sh $(git -C $O/AnazhRealm-mess hash-object --no-filters $D/front.sh | cut -c1-8) · $(timeout 60 bash $D/start.sh --blick 2>&1 | grep 'landung' | cut -c1-80)"
