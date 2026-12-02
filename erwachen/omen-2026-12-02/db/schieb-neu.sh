#!/bin/bash
# schieb-neu.sh <betreff> <rumpf-datei> — neue Dateien ($DATEIEN = "quelle:pfad-im-zweig" …) nach origin/koordination, Klempnerei im Mess-Klon, 40-Hex-Wache
set -u; DATEIEN=${DATEIEN:?}
M=/c/Users/micha/Desktop/AnazhRealm-OMEN/AnazhRealm-mess; B=$1; R=$2
export GIT_AUTHOR_NAME=MiguellD GIT_AUTHOR_EMAIL=87209049+MiguellD@users.noreply.github.com GIT_COMMITTER_NAME=MiguellD GIT_COMMITTER_EMAIL=87209049+MiguellD@users.noreply.github.com
for v in 1 2 3; do
    git -C $M fetch -q origin koordination || { sleep 4; git -C $M fetch -q origin koordination; } || exit 1
    P=$(git -C $M rev-parse FETCH_HEAD); IDX=$(mktemp); rm -f $IDX; export GIT_INDEX_FILE=$IDX
    git -C $M read-tree $P
    for e in $DATEIEN; do q=${e%%:*}; f=${e#*:}; h=$(git -C $M hash-object -w --no-filters "$q"); git -C $M update-index --add --cacheinfo "100644,$h,$f"; echo "  $f → ${h:0:8}"; done
    T=$(git -C $M write-tree); unset GIT_INDEX_FILE; rm -f $IDX
    C=$(printf '%s\n\n%s\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n' "$B" "$(cat $R)" | git -C $M commit-tree $T -p $P)
    if git -C $M push -q origin $C:refs/heads/koordination; then
        r=$(git -C $M ls-remote origin refs/heads/koordination | cut -c1-40)
        [ "$r" = "$C" ] && { echo "GESCHOBEN $C (auf $P)"; exit 0; }
        echo "WACHE ROT: origin trägt $r, nicht $C"; exit 1
    fi
    echo "Push $v abgelehnt"; sleep 5
done
exit 1
