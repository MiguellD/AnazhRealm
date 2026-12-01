#!/bin/bash
# WÜRFEL-LISTE aus der 7-Tage-Geschichte (cloud-post/vor-schub.md, 1.12.): Neulauf nur, wenn ALLE roten Schritte dort als Würfel stehen; höchstens 2 Neuläufe.
# bash kette-vorfahr.sh <bahn-zweig> <kopf40> <lauf-id Code-Check> <stempel-name> <satz-datei>
# Für einen Vorprüf-Kopf, über dem der Bahn-Zweig schon WIP trägt: wartet auf die Batterie, fährt EINMAL neu, wenn nur ein benanntes
# Rennen rot ist, und stempelt OHNE zweiten Zweig (27.11. 19:39: ein eigener Zweig am selben Kopf erzeugt Zwillings-Läufe; abgebrochen
# sind sie der JÜNGSTE Lauf am Elter, und der Zug wartet — „abgebrochen ist kein Urteil“, zug.cjs erbeUrteil).
set -u; export MSYS_NO_PATHCONV=1
S="C:/Users/micha/AppData/Local/Temp/claude/3c7f7ef9549389d2/9198e0cd-302f-42e2-be9b-9e3a035ce699/scratchpad"
A="C:/Users/micha/AppData/Local/Temp/claude/9fd86081514dce1c/020b359f-6bff-4326-a9cc-a8805834c858/scratchpad"
N="C:/Users/micha/AppData/Local/Temp/claude/9fd86081514dce1c/9c27a074-223e-48c0-a5af-60ae0385359b/scratchpad"
B=$1; H=$2; R=$3; NAME=$4; SATZ=$5
cd /c/Users/micha/AnazhRealm-profiband || exit 2
for versuch in 1 2 3; do
    n=0; while [ $n -lt 120 ]; do z=$(node "$S/wz/ci-rot.cjs" $H 2>/dev/null | grep "^$R"); echo "$z" | grep -q "completed/" && break; n=$((n+1)); sleep 60; done
    echo "BATTERIE $(date +%H:%M:%S): $z" | cut -c1-200
    echo "$z" | grep -q "completed/success" && break
    ROT=$(node "$S/wz/ci-rot.cjs" $H 2>/dev/null | grep "^   ROT " | grep -v -e "Schritt: Kampf und Maus" -e "Schritt: Die Kamera-Laub" -e "Schritt: Mehrspieler-Wand" -e "Schritt: Fall-Waechter" -e "Schritt: Die Studio-Dither-Blende" -e "Schritt: Der Körper steht" -e "Schritt: Der Settlement-Kanal" -e "Schritt: Persistenz-Härtung Teil 1" -e "Schritt: Stand-Takt" -e "Schritt: Die Klang-Linse")
    if [ -n "$ROT" ] || [ $versuch = 3 ]; then echo "ROT — kein Stempel:"; node "$S/wz/ci-rot.cjs" $H 2>/dev/null | grep "^   ROT " | cut -c1-260; exit 1; fi
    echo "nur ein benanntes Rennen rot — Neulauf: $(node "$S/wz/neulauf.cjs" $R 2>&1 | tail -n 1 | cut -c1-100)"; sleep 90
done
bash $A/stempel-msg.sh "$B" "$H" "$SATZ" "$N/msg-$NAME.txt" "$NAME" | cut -c1-160 || exit 4
OUT=$(bash "$S/stempel-vorfahr.sh" "$B" "$H" "$N/msg-$NAME.txt" "$NAME" 2>&1); echo "$OUT" | tail -4 | cut -c1-220
ST=$(echo "$OUT" | grep -o -E "GESTEMPELT $NAME [0-9a-f]{40}" | cut -d' ' -f3)
[ -n "$ST" ] || { echo "--- KEIN STEMPEL"; exit 5; }
sh artifacts/profiband/werkzeug/zug.sh probe-tag "$NAME@$ST" 2>&1 | tail -2 | cut -c1-220
date '+%H:%M:%S'
