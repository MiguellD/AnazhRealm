#!/bin/sh
# puls-am-geraet.sh <sha40> — DER PULS AM EIGENEN GERÄT, vom Fahrer selbst gestartet (02.12., der Schöpfer: „keine CIs mehr … binnen
# Minuten“; Anlass: Ausfall von GitHub Actions 19:34–20:13, z863 hing 20 min ohne Lauf; lokal urteilt der Puls in 166–294 s, die
# GitHub-Reihe brauchte am selben Abend 10–25 min). Fährt puls-lokal.cjs am Commit im EINEN Puls-Baum des Geräts; das Urteil
# (<tmp>/claude/w4/puls-lokal/<sha>.json) liest zug.cjs lokalUrteil am Kandidaten (urteilVon) und am Einlass (erbeUrteil), solange
# die CI dort kein FERTIGES Urteil trägt. EIN Baum, EIN Lauf zugleich: das Schloss ist der Ordner .baum-schloss (älter als 20 min
# = verwaist, fällt). Das Urteil ist die Datei, nie der Exit: 0 gefahren · 3 kein Baum / Baum belegt · 2 der Commit ist nicht auscheckbar.
K=$1
R=/c/Users/micha/AnazhRealm-profiband
B=${PULS_BAUM:-/c/Users/micha/AnazhRealm-batterie}
Z=/tmp/claude/w4/puls-lokal
D=$(cd "$(dirname "$0")" && pwd)
[ -e "$B/.git" ] || { echo "$(date +%H:%M:%S) kein Puls-Baum $B — die CI urteilt allein"; exit 3; }
mkdir -p "$Z"
[ -s "$Z/$K.json" ] && { echo "$(date +%H:%M:%S) das Urteil an ${K%????????????????????????????????} steht schon"; exit 0; }
i=0
until mkdir "$Z/.baum-schloss" 2>/dev/null; do
    [ -n "$(find "$Z/.baum-schloss" -maxdepth 0 -mmin +20 2>/dev/null)" ] && rmdir "$Z/.baum-schloss" 2>/dev/null && continue
    i=$((i + 1))
    [ $i -gt 240 ] && { echo "$(date +%H:%M:%S) der Puls-Baum blieb 20 min belegt"; exit 3; }
    sleep 5
done
trap 'rmdir "$Z/.baum-schloss" 2>/dev/null' EXIT
cd "$B" || exit 2
git fetch -q origin "$K" 2>/dev/null || git fetch -q origin integ-probe
git fetch -q origin main 2>/dev/null || true # das Feld des Pulses misst gegen origin/main: ein alter Stand im Puls-Baum weitet es (Fund der GTX 3.12.)
git checkout -q --detach "$K" || { echo "$(date +%H:%M:%S) $K ist im Puls-Baum nicht auscheckbar"; exit 2; }
node "$(cygpath -m "$D")/puls-lokal.cjs" . "$(cygpath -m "$Z")" --yaml "$(cygpath -m "$R")/node_modules/js-yaml" 2>&1 | grep -a -E "^(GRÜN|ROT |PULS LOKAL|  ROT)" | cut -c1-260
echo "$(date +%H:%M:%S) Puls am eigenen Gerät an ${K%????????????????????????????????} beendet"
exit 0
