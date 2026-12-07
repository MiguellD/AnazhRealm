# bash plan-setz.sh <zeilen-datei> <betreff-datei>  — danach den Diff LESEN
set -e
S="${PLAN_SCRATCH:?setze PLAN_SCRATCH auf einen eigenen Arbeits-Ordner}"
cd C:/Users/micha/AnazhRealm-profiband
git fetch -q origin koordination
B=$(git rev-parse origin/koordination)
MSYS_NO_PATHCONV=1 git show origin/koordination:PLAN.md > "$S/plan-jetzt.md"
node "$S/plan-setz.js" "$S/plan-jetzt.md" "$S/plan-halter.md" "$1"
export GIT_INDEX_FILE="$S/idx-plan-setz"
rm -f "$GIT_INDEX_FILE"
git read-tree $B
BL=$(git hash-object -w "$S/plan-halter.md")
git update-index --cacheinfo 100644,$BL,PLAN.md
TR=$(git write-tree)
{ cat "$2"; printf '\n\nCo-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>\n'; } > "$S/msg-plan-setz.txt"
C=$(git commit-tree $TR -p $B -F "$S/msg-plan-setz.txt")
git push -q origin $C:refs/heads/koordination
echo "GESCHOBEN $C $(date +%H:%M:%S)"
git show $C --format= --numstat -- PLAN.md
git show $C --format= --unified=0 -- PLAN.md | grep -E "^\+\| " | cut -c1-60
git show $C:PLAN.md | head -1 | wc -c
