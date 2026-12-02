#!/bin/bash
# waise-los.sh — im Grenz-Slot VOR vr2: hält „omen-punkte-gtx-sitzung“ das GPU-Schloss, lebt aber kein punkte.cjs/halter-Prozess
# (die Landung fiel an der Grenze samt Sitzung, 2.12. 10:36 → 11:23), wird das Schloss gesichert und gelöst
S=/c/Users/micha/AppData/Local/Temp/claude/gpu-schloss
[ -f $S/besitzer.txt ] || exit 0
head -1 $S/besitzer.txt | grep -q "omen-punkte-gtx-sitzung" || exit 0
n=$(powershell.exe -NoProfile -Command "(Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { \$_.CommandLine -match 'punkte\.cjs' }).Count" | tr -dc 0-9)
[ "${n:-0}" -gt 0 ] && { echo "waise-los: Schloss hat $n punkte-Prozess(e), bleibt"; exit 0; }
mv $S /tmp/fr/schloss-waise-$(date +%H%M%S) && echo "$(date +%T) waise-los: verwaistes Schloss omen-punkte-gtx-sitzung gelöst (kein punkte.cjs lebt)" | tee -a /tmp/fr/zahl.log
