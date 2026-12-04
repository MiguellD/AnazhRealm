#!/bin/sh
# welt-landet.sh — DIE LINIE `welt` BUCHT SICH SELBST NACH main (3.12., Wort des Schöpfers: „alle arbeiten echtzeit in der selben
# welt … keine zugfahrten“). Die Macher schieben ihre Schnitte direkt auf origin/welt, jede offene Welt folgt ihr im 15-s-Takt
# (werkbank folge --von origin/welt). Diese Schleife hält nur die Bücher: (1) trägt main etwas, das welt nicht trägt (die
# Versions-Stufe einer Landung), führt sie main in welt; (2) trägt welt einen anderen Baum als main, stempelt sie den Kopf als
# w28-welt-k<n> — der Zug landet ihn im Hintergrund, kein Macher stempelt, keiner wartet. Kein Force, kein Löschen; ein Konflikt
# steht als HALT-Zeile im Log.
R=/c/Users/micha/AnazhRealm-profiband
L=${1:-/tmp/claude/w4/welt-landet.log}
N=/tmp/claude/w4/welt-stempel.txt
cd "$R" || exit 2
say() { echo "$(date +%H:%M:%S) $*" >>"$L"; }
say "START welt-landet (PID $$)"
letzter=""
while :; do
    git fetch -q origin welt main 2>/dev/null || { sleep 20; continue; }
    W=$(git rev-parse origin/welt)
    M=$(git rev-parse origin/main)
    if ! git merge-base --is-ancestor "$M" "$W"; then
        T=$(git merge-tree --write-tree "$W" "$M" 2>/dev/null)
        if [ $? = 0 ] && [ -n "$T" ]; then
            C=$(git commit-tree "$T" -p "$W" -p "$M" -m "welt: main $(echo "$M" | cut -c1-8) geführt (Landung und Versions-Stufe)")
            if git push -q origin "$C:refs/heads/welt" 2>/dev/null; then say "GEFÜHRT main $(echo "$M" | cut -c1-8) → welt $(echo "$C" | cut -c1-8)"; else say "Schub abgewiesen (ein Macher schob zugleich) — nächster Takt"; fi
        else
            [ "$letzter" = "halt-$W-$M" ] || say "HALT Konflikt welt $(echo "$W" | cut -c1-8) ↔ main $(echo "$M" | cut -c1-8): $(echo "$T" | tail -n 3 | tr '\n' ' ' | cut -c1-240)"
            letzter="halt-$W-$M"
        fi
        sleep 15
        continue
    fi
    if ! git diff --quiet "$M" "$W" && [ "$letzter" != "$W" ]; then
        n=$(( $(cat "$N" 2>/dev/null || echo 0) + 1 ))
        if git push -q origin "$W:refs/heads/w28-welt-k$n" 2>/dev/null; then
            echo "$n" >"$N"
            letzter="$W"
            say "GESTEMPELT w28-welt-k$n = $(echo "$W" | cut -c1-8) ($(git rev-list --count --no-merges "$M..$W") Schnitte vor main): $(git log --no-merges --format=%s "$M..$W" | head -n 4 | cut -c1-70 | tr '\n' '|')"
            touch /tmp/claude/w4/zug-weck
        else
            say "Stempel w28-welt-k$n abgewiesen"
        fi
        sleep 120
        continue
    fi
    sleep 30
done
