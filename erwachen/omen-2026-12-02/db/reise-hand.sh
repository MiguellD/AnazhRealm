#!/bin/bash
# reise-hand.sh: Runner nach dem Job offline → reise.sh unter gpu-lauf → Runner online (Bild auf Bestellung, nicht verdrängbar durch CI)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w /tmp/fr/runner-ruht.ps1)"
cd /c/Users/micha/Desktop/AnazhRealm-OMEN && bash p3/gpu-lauf.sh omen-reise-bild bash /tmp/fr/db/reise.sh > /tmp/fr/db/reise.out 2>&1; echo "EXIT=$?" >> /tmp/fr/db/reise.out
powershell.exe -NoProfile -Command "Start-ScheduledTask -TaskName 'OMEN actions-runner'"; sleep 20
echo "$(date +%T) REISE-BILD RUNNER ONLINE ($(tasklist | grep -ci 'Runner\.') Runner-Prozesse)" | tee -a /tmp/fr/zahl.log
