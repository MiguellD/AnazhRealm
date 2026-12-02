#!/bin/bash
# schub-mehr.sh <betreff> <quelle=pfad>... — mehrere Dateien in EINEM Commit nach koordination, 40-Hex-Wache vor dem push
set -u; cd /c/AnazhRealm
export GIT_AUTHOR_NAME=MiguellD GIT_AUTHOR_EMAIL=87209049+MiguellD@users.noreply.github.com GIT_COMMITTER_NAME=MiguellD GIT_COMMITTER_EMAIL=87209049+MiguellD@users.noreply.github.com
BET=$1; shift; IDX=$(cygpath -m "$(dirname "$0")")/ko3.idx
hex() { echo "$1" | grep -qE '^[0-9a-f]{40}$'; }
for t in 1 2 3; do
  timeout 120 git fetch -q origin +refs/heads/koordination:refs/remotes/origin/koordination || { sleep 10; continue; }
  P=$(git rev-parse origin/koordination); hex "$P" || exit 1
  export GIT_INDEX_FILE=$IDX; rm -f "$IDX"; git read-tree "$P" || exit 1
  if [ -n "${VORAN:-}" ]; then E=${VORAN%%=*}; Z=${VORAN#*=}; F=$(dirname "$0")/voran.tmp
    { git show "$P:$Z" | head -2; cat "$E"; git show "$P:$Z" | tail -n +3; } > "$F"; set -- "$@" "$F=$Z"; fi
  for qz in "$@"; do Q=$(cygpath -m "${qz%%=*}"); Z=${qz#*=}
    h=$(git hash-object -w "$Q"); hex "$h" || { echo "WACHE blob $Q"; exit 1; }
    git update-index --add --cacheinfo "100644,$h,$Z" || exit 1; done
  T=$(git write-tree --missing-ok); unset GIT_INDEX_FILE; hex "$T" || { echo "WACHE tree"; exit 1; }
  C=$(printf '%s [skip ci]\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n' "$BET" | git commit-tree "$T" -p "$P"); hex "$C" || { echo "WACHE commit"; exit 1; }
  git diff --stat "$P" "$C" | tail -8
  timeout 120 git push -q origin "$C:refs/heads/koordination" && { echo "geschoben $C — Remote $(timeout 60 git ls-remote origin refs/heads/koordination | cut -f1)"; exit 0; }
  sleep 10
done; exit 1
