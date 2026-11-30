#!/bin/bash
# hand-schloss.sh — DAS SCHLOSS DER HAND-SLOTS (Koordinator 30.11. 00:3x): zwei grenze.sh-Läufe sahen am 29.11. 22:30 und 22:56 dasselbe
# „gehalten“ und fuhren zugleich (front5a neben front3a, front5b neben front3b: Preise „unter Last ×1,97“, ein Renderer-OOM unter
# Fremdlast). Das Schloss ist ein Verzeichnis (mkdir ist atomar, wie gpu-lauf.sh): wer es anlegt, besitzt den Hand-Slot; besitzer.txt trägt
# Name, Windows-PID der grenze und Zeit. Ein Besitzer, dessen PID nicht mehr lebt, fällt LAUT (verwaist). Der Wartende wartet höchstens
# HAND_SCHLOSS_MAX_S (Vorgabe 4 h) und endet dann mit Exit 5.
# Gebrauch: . hand-schloss.sh; hand_schloss_nehmen <name> <winpid>; … ; hand_schloss_geben <winpid>
# Selbsttest: bash hand-schloss.sh --selbsttest
HAND_SCHLOSS=${HAND_SCHLOSS:-/c/Users/micha/Desktop/AnazhRealm-OMEN/p3/dienst-omen/zustand/hand.schloss}
# hs_lebt <pid> — der Besitzer lebt als pid + START an besitzer.txt (gemein.sh halter_lebt_pid; 30.11.: die nackte tasklist-Frage hielt
# eine neu vergebene Nummer für den Besitzer). In der Subshell: gemein.sh setzt R/T/S.
hs_lebt() { [ -n "$1" ] && (. /c/Users/micha/Desktop/AnazhRealm-OMEN/p3/dienst-omen/gemein.sh >/dev/null 2>&1 && halter_lebt_pid "$1" "$HAND_SCHLOSS/besitzer.txt"); }
hand_schloss_nehmen() {
    local n=$1 me=$2 t0=$(date +%s) gesagt=0 b
    until mkdir "$HAND_SCHLOSS" 2>/dev/null; do
        b=$(cat "$HAND_SCHLOSS/besitzer.txt" 2>/dev/null)
        if [ -n "$b" ] && ! hs_lebt "$(echo "$b" | awk '{print $2}')"; then
            echo "$(date +%T) LAUT: das Hand-Schloss war verwaist ($b) — fällt"; rm -rf "$HAND_SCHLOSS"; continue
        fi
        [ $gesagt = 0 ] && { echo "$(date +%T) Hand-Schloss besetzt: $b — $n wartet"; gesagt=1; }
        [ $(( $(date +%s) - t0 )) -gt "${HAND_SCHLOSS_MAX_S:-14400}" ] && { echo "$(date +%T) LAUT: $n wartete $(( $(date +%s) - t0 )) s auf das Hand-Schloss ($b) — Ende"; return 5; }
        sleep "${HAND_SCHLOSS_TAKT_S:-15}"
    done
    echo "$n $me $(date '+%F %T')" > "$HAND_SCHLOSS/besitzer.txt"
    [ $gesagt = 1 ] && echo "$(date +%T) Hand-Schloss genommen nach $(( $(date +%s) - t0 )) s"
    return 0
}
hand_schloss_geben() { [ "$(awk '{print $2}' "$HAND_SCHLOSS/besitzer.txt" 2>/dev/null)" = "$1" ] && rm -rf "$HAND_SCHLOSS"; return 0; }

if [ "$1" = "--selbsttest" ]; then
    HAND_SCHLOSS=$(mktemp -d)/hs; export HAND_SCHLOSS HAND_SCHLOSS_TAKT_S=1; L=$(dirname "$HAND_SCHLOSS")/log; ok=0; W=$(cat /proc/$$/winpid)  # die Windows-PID, wie grenze sie gibt
    # (a) zwei zugleich: B wartet, bis A gibt — die Fenster überlappen nie
    ( hand_schloss_nehmen A $W >/dev/null; echo "A an $(date +%s%N)" >>$L; sleep 3; echo "A ab $(date +%s%N)" >>$L; hand_schloss_geben $W ) &
    sleep 0.5
    ( hand_schloss_nehmen B $W >/dev/null; echo "B an $(date +%s%N)" >>$L; echo "B ab $(date +%s%N)" >>$L; hand_schloss_geben $W ) &
    wait
    aab=$(awk '/A ab/{print $3}' $L); ban=$(awk '/B an/{print $3}' $L)
    if [ -n "$aab" ] && [ -n "$ban" ] && [ "$ban" -ge "$aab" ]; then echo "  ✅ zwei zugleich: B nimmt erst nach A ($(( (ban - aab) / 1000000 )) ms danach)"; else echo "  ❌ zwei zugleich: B lief neben A"; ok=1; fi
    # (b) verwaist: ein Besitzer mit toter PID fällt laut
    mkdir "$HAND_SCHLOSS"; echo "TOT 999999 2026-01-01" > "$HAND_SCHLOSS/besitzer.txt"
    out=$(hand_schloss_nehmen C $W); if echo "$out" | grep -q "verwaist" && grep -q "^C " "$HAND_SCHLOSS/besitzer.txt"; then echo "  ✅ verwaist fällt laut: $(echo "$out" | head -1 | cut -c1-90)"; else echo "  ❌ verwaist blieb: $out"; ok=1; fi
    hand_schloss_geben $W
    # (d) neu vergebene Nummer: der Besitzer trägt eine LEBENDE pid, deren Prozess erst nach besitzer.txt begann — er fällt laut
    mkdir "$HAND_SCHLOSS"; echo "ALT $W 2026-01-01" > "$HAND_SCHLOSS/besitzer.txt"; touch -d '-1 hour' "$HAND_SCHLOSS/besitzer.txt"
    out=$(hand_schloss_nehmen D $W); if echo "$out" | grep -q "verwaist" && grep -q "^D " "$HAND_SCHLOSS/besitzer.txt"; then echo "  ✅ neu vergebene Nummer fällt laut: $(echo "$out" | head -1 | cut -c1-90)"; else echo "  ❌ neu vergebene Nummer hielt das Schloss"; ok=1; fi
    hand_schloss_geben $W
    # (c) MUTANTE: ohne Schloss (nehmen = immer ja) laufen beide zugleich — der Test (a) muss das sehen
    : >$L; hand_schloss_nehmen() { return 0; }
    ( hand_schloss_nehmen A; echo "A an $(date +%s%N)" >>$L; sleep 2; echo "A ab $(date +%s%N)" >>$L ) &
    sleep 0.5; ( hand_schloss_nehmen B; echo "B an $(date +%s%N)" >>$L ) & wait
    aab=$(awk '/A ab/{print $3}' $L); ban=$(awk '/B an/{print $3}' $L)
    if [ "$ban" -lt "$aab" ]; then echo "  ✅ Mutante „kein Schloss“ ist ROT: B lief neben A"; else echo "  ❌ die Mutante blieb unentdeckt"; ok=1; fi
    rm -rf "$(dirname "$HAND_SCHLOSS")"
    [ $ok = 0 ] && echo "✅ SELBSTTEST GRÜN — hand-schloss" || echo "❌ SELBSTTEST ROT — hand-schloss"
    exit $ok
fi
