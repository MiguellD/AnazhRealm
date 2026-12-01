#!/bin/bash
# bash kette.sh <sha40> <liste.txt> <ende-epoch> — NACHT-KETTE der Radeon (Mess-Welle 30.11., Wort des Schöpfers: „möglichst viel
# messen, damit die Folge-Agenten weniger messen“). Wartet, bis die Runde an der Radeon „durch“ steht, fährt dann die Liste in
# Scheiben von ZWEI Stationen über hand-buch-n.sh (ALLE_AKTEN=1: jede Akte geht nach git, auch ROT) unter dem GPU-Schloss.
# Übersprungen wird, was an DIESEM Kopf schon eine Akte von gtx oder radeon trägt. Halt: Datei nacht/halt · Uhr > ende ·
# Platte C: < 40 GB · die Runde steht nicht mehr am <sha40> (dann hat die neue Runde Vorrang). Am Ende geht das Blatt
# nacht-radeon.txt nach koordination bericht/3011-mess-blatt/. Kein Wecker an den Koordinator: das Log ist die Meldung.
export MSYS_NO_PATHCONV=1
S="C:/Users/micha/AppData/Local/Temp/claude/5922d96c36b34865/a6821565-3859-46cf-81cf-755ad35a64d7/scratchpad"
A="C:/Users/micha/AppData/Local/Temp/claude/3c7f7ef9549389d2/9198e0cd-302f-42e2-be9b-9e3a035ce699/scratchpad"
R=C:/Users/micha/AnazhRealm-profiband; H=$1; LISTE=$2; ENDE=$3; L="$S/nacht/kette.log"; HL="$A/wao/hand.log"
echo "$H" | grep -qE '^[0-9a-f]{40}$' || { echo "kein sha40"; exit 2; }
cd "$R" || exit 9
z() { echo "$(date '+%d.%m. %H:%M:%S') $*" >> "$L"; }
runde() { local K; K=$(git ls-remote origin refs/heads/koordination | cut -c1-40); echo "$K" | grep -qE '^[0-9a-f]{40}$' || return 1; git fetch -q origin "$K" || return 1; git show "$K:zug/runde.txt" | grep -v '^#'; }
frei_gb() { df -k /c | tail -1 | awk '{printf "%d", $4/1048576}'; }
z "KETTE START kopf ${H:0:8} · $(grep -c . "$LISTE") Stationen · Ende $(date -d "@$ENDE" '+%d.%m. %H:%M') · Platte $(frei_gb) GB"
# 1 — kein Warten auf die Runde (16:10: der Zweig koordination fehlte 50 min am Remote, die Kette stand so lange im Warten): die
# Kette fährt am Kopf des main, an dem auch die nächste Runde misst; das GPU-Schloss ordnet Runde und Kette je Station.
z "Runde jetzt: $(runde | grep -E '^(runde|radeon) ' | cut -d' ' -f1-4 | tr '\n' ' ')"
n=0; gemessen=0; uebersprungen=0; PAAR=""
fahre() {
    local SP="$1" NAME="mw3011-$(printf '%02d' "$2")"
    z "SCHEIBE $NAME: $SP"
    # KEIN äußeres gpu-lauf.sh (30.11. 16:09–16:52: punkte.cjs nimmt das GPU-Schloss je Sitzung SELBST — unter einem äußeren Halter
    # wartete es 2 400 s auf das eigene Schloss, keine Akte, und die Runde stand 40 min); der Deckel geht per Umgebung nach innen.
    ALLE_AKTEN=1 GPU_LAUF_MAX_S=2400 GPU_LAUF_WARTE_S=2700 timeout 5400 bash "$A/hand-buch-n.sh" "$NAME" "$H" "$SP" >> "$S/nacht/gpu-lauf.log" 2>&1
    z "SCHEIBE $NAME Exit $? · Platte $(frei_gb) GB"
}
halt() {
    [ -f "$S/nacht/halt" ] && { z "HALT: Datei nacht/halt"; return 0; }
    [ "$(date +%s)" -gt "$ENDE" ] && { z "HALT: Uhr über dem Ende"; return 0; }
    [ "$(frei_gb)" -lt 40 ] && { z "HALT: Platte C: unter 40 GB"; return 0; }
    return 1
}
PK=C:/Users/micha/AnazhRealm-pm-kand; T=$(git ls-remote origin refs/heads/punkte-maschine | cut -c1-40); git -C "$PK" fetch -q origin "$T"
s=0
while read -r F; do
    [ -z "$F" ] && continue
    n=$((n + 1)); a=$(echo "$F" | sed 's/#/./')
    if git -C "$PK" cat-file -e "$T:vision/richter/$a.${H:0:8}-radeon.json" 2>/dev/null || git -C "$PK" cat-file -e "$T:vision/richter/$a.${H:0:8}-gtx.json" 2>/dev/null; then
        uebersprungen=$((uebersprungen + 1)); z "ÜBERSPRUNGEN $F (Akte am Kopf steht)"; continue
    fi
    PAAR="${PAAR:+$PAAR,}karte2.$F"
    if [ "$(echo "$PAAR" | tr ',' '\n' | grep -c .)" -ge 2 ]; then
        halt && break
        s=$((s + 1)); fahre "$PAAR" "$s"; gemessen=$((gemessen + 2)); PAAR=""
        T=$(git ls-remote origin refs/heads/punkte-maschine | cut -c1-40); git -C "$PK" fetch -q origin "$T"
    fi
done < "$LISTE"
if [ -n "$PAAR" ] && ! halt; then s=$((s + 1)); fahre "$PAAR" "$s"; gemessen=$((gemessen + 1)); fi
z "KETTE ENDE · Liste gelesen $n · in Scheiben gefahren $gemessen · übersprungen $uebersprungen · Scheiben $s"
# 2 — das Blatt: je Station die Zeile des Richters aus dem Hand-Log (nur die Zeilen der Nacht-Scheiben) + das Ketten-Log
B="$S/nacht/nacht-radeon.txt"
{
    echo "NACHT-KETTE Radeon 890M am main ${H:0:8} · geschrieben $(date '+%d.%m. %H:%M') · Liste: Fronten mit altem Apparat-Wort (ENAMETOOLONG, Deckel, Abbruch) und altem ROT an der Radeon (Mess-Blatt 30.11.)"
    echo "GRÜN $(grep -a -A40 '^mw3011-[0-9]* START' "$HL" | grep -a -c '^  GRÜN ') · ROT $(grep -a -A40 '^mw3011-[0-9]* START' "$HL" | grep -a -c '^  ROT ') · OFFEN/UNGEMESSEN $(grep -a -A40 '^mw3011-[0-9]* START' "$HL" | grep -a -c '^  OFFEN \|^  UNGEMESSEN ')"
    echo
    echo "== Urteile (Hand-Log, Zeilen der Scheiben mw3011-NN)"
    awk '/^mw3011-[0-9]+ START/{an=1} an{print} /^mw3011-[0-9]+ ENDE/{an=0}' "$HL" | cut -c1-900
    echo
    echo "== Ketten-Log"
    cat "$L"
} > "$B"
printf 'Mess-Blatt: Nacht-Kette der Radeon am main %s — Urteile je Station, auch ROT und UNGEMESSEN mit Wort [skip ci]\n\nCo-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>\n' "${H:0:8}" > "$S/nacht/betreff.txt"
node "$A/wz/ko-dateien.cjs" "$S/nacht/betreff.txt" "$B=bericht/3011-mess-blatt/nacht-radeon.txt" >> "$L" 2>&1
z "BLATT nach koordination: Exit $?"
