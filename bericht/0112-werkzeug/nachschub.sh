#!/bin/bash
# bash nachschub.sh [<kopf8>] — NACHSCHUB der Akten der Nacht-Kette (1.12.): jede vision/richter/*.<kopf8>-radeon.json im Baum pm-kand,
# deren Blob an der Spitze von punkte-maschine fehlt oder anders ist, geht in EINEM Commit nach, ohne Zwang, mit 40-Hex-Wache.
# Grund: hand-buch-n.sh meldete in der Nacht je Liste mehrfach „AKTE-SCHUB dreimal abgelehnt“ (der Radeon-Dienst und OMEN schieben zugleich).
# Idempotent: fehlt nichts, geschieht nichts. Log: nacht/nachschub.log.
export MSYS_NO_PATHCONV=1
S="C:/Users/micha/AppData/Local/Temp/claude/5922d96c36b34865/a6821565-3859-46cf-81cf-755ad35a64d7/scratchpad"
A="C:/Users/micha/AppData/Local/Temp/claude/3c7f7ef9549389d2/9198e0cd-302f-42e2-be9b-9e3a035ce699/scratchpad"
K8=${1:-c14ec95b}; L="$S/nacht/nachschub.log"
cd C:/Users/micha/AnazhRealm-pm-kand || exit 9
z() { echo "$(date '+%d.%m. %H:%M:%S') $*" >> "$L"; }
for v in 1 2 3 4 5 6 7 8; do
    T=$(git ls-remote origin refs/heads/punkte-maschine | cut -c1-40)
    echo "$T" | grep -qE '^[0-9a-f]{40}$' || { z "pm-Spitze nicht gelesen (Versuch $v)"; sleep 20; continue; }
    git fetch -q origin "$T" || { sleep 20; continue; }
    F=""; n=0
    for p in vision/richter/*."$K8"-radeon.json; do
        [ -f "$p" ] || continue
        [ "$(git rev-parse -q --verify "$T:$p" 2>/dev/null)" = "$(git hash-object "$p")" ] && continue
        F="$F $p"; n=$((n + 1))
    done
    [ "$n" = 0 ] && { z "nichts fehlt an ${T:0:8}"; exit 0; }
    printf 'Akten Nacht-Kette Radeon 890M am main %s: %s Akte(n) nachgeschoben, deren Schub in der Kette abgelehnt wurde — Mess-Welle, jedes Urteil wie gemessen (auch ROT) [skip ci]\n\nCo-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>\n' "$K8" "$n" > "$S/nacht/nachschub.msg"
    C=$(bash "$A/plumb-kand.sh" "$T" "$S/nacht/nachschub.msg" $F 2>/dev/null)
    echo "$C" | grep -qE '^[0-9a-f]{40}$' || { z "kein Commit gebaut (Versuch $v)"; sleep 15; continue; }
    if git push -q origin "$C:refs/heads/punkte-maschine" 2>/dev/null; then z "NACHGESCHOBEN $n Akte(n) als ${C:0:10} auf ${T:0:8} (Versuch $v)"; exit 0; fi
    z "Schub abgelehnt (Versuch $v) — pm ging weiter"; sleep $((v * 9))
done
z "NICHT nachgeschoben nach 8 Versuchen"; exit 1
