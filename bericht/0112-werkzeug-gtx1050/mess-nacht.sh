#!/bin/bash
# Mess-Welle 30.11.→1.12. (Auftrag des Koordinators): Würfel-Tafel gate:mp-sync 10× an Kopf 8c3f9673 und main 92425427 (verzahnt),
# dann Tor-Zeiten: jedes Tor, das der Einlass als [gpu-probe: gate:…] nähme, EINMAL am main. Je Lauf das GPU-Schloss, CI hat Vorfahrt
# (wartet ein CI-Job, fällt der eigene Prozessbaum und der Lauf wiederholt sich), eigener Deckel, nach jedem Lauf EINE Zeile.
# Aufruf: mess-nacht.sh <ausgabe-ordner>
set -u
AUS=$1; mkdir -p "$AUS/logs"
TAFEL="$AUS/laeufe.tsv"; PROT="$AUS/protokoll.txt"
SCHLOSS=/c/Users/User/AppData/Local/Temp/claude/gpu-schloss; HOOK=/c/actions-runner/hooks/hook.log
URL=https://github.com/MiguellD/AnazhRealm.git
K=/c/mess/k8c3; M=/c/mess/m924
KS=8c3f9673493f18081c6b0c59df4e64085b415121; MS=92425427561ae6e378c6d466677cbff1ba96e849
p() { echo "$(date '+%F %T') $*" | tee -a "$PROT"; }
[ -f "$TAFEL" ] || printf 'zeit\tteil\tkopf\tname\tn\tsek\trc\turteil\tfremd_rot\tgrund\n' > "$TAFEL"

baum() { # <dir> <sha>
    local B=$1 S=$2
    if [ "$(git -C "$B" rev-parse HEAD 2> /dev/null)" != "$S" ]; then
        mkdir -p "$B"; [ -d "$B/.git" ] || git init -q "$B"
        git -C "$B" remote get-url origin > /dev/null 2>&1 || git -C "$B" remote add origin "$URL"
        timeout 1200 git -C "$B" fetch -q --depth=1 --no-tags origin "$S" || { p "BAUM $B fetch scheitert"; return 1; }
        git -C "$B" checkout -q -f --detach FETCH_HEAD || return 1
    fi
    p "BAUM $B an $(git -C "$B" rev-parse --short=8 HEAD)"
}
frei() { [ ! -d "$SCHLOSS" ] && ! tail -n 1 "$HOOK" | grep -q "wartet auf Schloss"; }
ci_wartet() { tail -n 1 "$HOOK" | grep -q "wartet auf Schloss"; }
nehmen() { # wartet auf eine Lücke von 45 s, dann das Schloss
    local n=0
    while :; do
        if frei; then n=$((n + 1)); [ $n -ge 9 ] && mkdir "$SCHLOSS" 2> /dev/null && break; else n=0; fi
        sleep 5
    done
    printf 'hand lauf mess-nacht %s (Claude, GTX 1050)\npid=%s\n' "$1" "$(cat /proc/$$/winpid)" > "$SCHLOSS/besitzer.txt"
}
loesen() { rm -rf "$SCHLOSS"; }
trap 'loesen; p "SKRIPT-ENDE (trap)"' EXIT
WPS=$(cygpath -w "$(dirname "$0")/waisen.ps1")
waisen() { powershell -NoProfile -ExecutionPolicy Bypass -File "$WPS" "$1" 2> /dev/null | tr -d '' | paste -sd " "; }

# EIN Lauf: <teil> <kopf-name> <baum> <npm-skript> <n> <deckel>
lauf() {
    local teil=$1 kn=$2 B=$3 g=$4 n=$5 DECKEL=$6 BEF versuch LOG U GRUND RC t0 d k w fr w2 ab
    for versuch in 1 2 3 4 5 6; do
        LOG="$AUS/logs/$teil-$kn-$(echo "$g" | tr ': /' '---')-$n.log"
        nehmen "$kn $g #$n"
        GRUND=
        ab=$(date "+%F %T")
        t0=$SECONDS
        case "$g" in node:*) BEF=${g#node:} ;; *) BEF="npm run $g" ;; esac
        if [ -n "${AFF:-}" ]; then (cd "$B" && exec env ${LENV:-CI_KLASSE=gpu LINSE_GPU=karte} cmd //c start "" //b //wait //affinity $AFF $BEF) > "$LOG" 2>&1 &
        else (cd "$B" && exec env ${LENV:-CI_KLASSE=gpu LINSE_GPU=karte} $BEF) > "$LOG" 2>&1 &
        fi
        k=$!; w=$(cat /proc/$k/winpid 2> /dev/null)
        while kill -0 $k 2> /dev/null; do
            sleep 5
            d=$((SECONDS - t0))
            if [ $d -ge $DECKEL ]; then GRUND="DECKEL $DECKEL s"; elif ci_wartet; then GRUND="NACHGEGEBEN"; fi
            if [ -n "$GRUND" ]; then taskkill -F -T -PID "$w" > /dev/null 2>&1 || kill -9 $k; break; fi
        done
        wait $k; RC=$?
        # mit Affinität (cmd start /wait) geht der Exit des Kinds verloren: das Ende der Linse nennt ihn — ABSTURZ 2, ROT 1, GRÜN 0, sonst 3
        if [ -n "${AFF:-}" ] && [ -z "$GRUND" ]; then
            if grep -aq "ABSTURZ" "$LOG"; then RC=2; elif grep -aqE "^gate:mp-sync ROT|SELBSTTEST ROT" "$LOG"; then RC=1; elif grep -aqE "^gate:mp-sync GRÜN" "$LOG"; then RC=0; else RC=3; fi
        fi
        d=$((SECONDS - t0))
        w2=$(waisen "$ab"); [ -n "$w2" ] && echo "WAISEN beendet: $w2" >> "$LOG"
        git -C "$B" checkout -q -- . 2> /dev/null
        loesen
        if [ "$GRUND" = NACHGEGEBEN ]; then p "NACHGEGEBEN $kn $g #$n nach $d s (Versuch $versuch)"; sleep 60; continue; fi
        break
    done
    fr=nein
    if [ -n "$GRUND" ]; then U=ROT
    else
        local UG; UG=$(node "$M/scripts/lib/urteil-zeile.cjs" --log "$(cygpath -w "$LOG")" --rc "$RC" 2>&1 | tr -d '\r' | head -1)
        U=${UG%%$'\t'*}; GRUND=${UG#*$'\t'}
        case "$U" in GRÜN | BEKANNT | ROT) ;; *) U=ROT; GRUND="Leser antwortete nicht: ${UG:0:200}" ;; esac
        [ "$RC" = 0 ] && [ "$U" = ROT ] && fr=ja
    fi
    GRUND=$(echo "$GRUND" | tr '\t\n' '  ' | cut -c1-400)
    printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$(date '+%F %T')" "$teil" "$kn" "$g" "$n" "$d" "$RC" "$U" "$fr" "$GRUND" >> "$TAFEL"
    p "LAUF $teil $kn $g #$n: $U $d s rc=$RC${GRUND:+ — ${GRUND:0:160}}"
}

p "START Mess-Welle (Kopf $KS · main $MS)"
baum "$K" "$KS" || exit 1
baum "$M" "$MS" || exit 1
L=$(git -C "$K" hash-object package-lock.json)
if [ "$(cat "$K/node_modules/.probe-lock" 2> /dev/null)" != "$L" ]; then
    t=$SECONDS; (cd "$K" && npm ci --no-audit --no-fund > "$AUS/logs/npm-ci.log" 2>&1) && echo "$L" > "$K/node_modules/.probe-lock"
    p "npm ci $((SECONDS - t)) s (lock ${L:0:8})"
fi
[ "$(git -C "$M" hash-object package-lock.json)" = "$L" ] || { p "LOCK UNGLEICH zwischen Kopf und main"; exit 1; }
[ -e "$M/node_modules" ] || cmd //c mklink //J "$(cygpath -w "$M/node_modules")" "$(cygpath -w "$K/node_modules")" > /dev/null
p "node_modules: Kopf echt, main Verbindung"

if [ "${2:-}" = diag8 ]; then
    export LENV="CI_KLASSE=cpu" # die Batterie ohne GPU (swiftshader), alle 8 Threads
    for i in $(seq 1 ${3:-3}); do grep -qP "	diag8	kopf-8c3f9673	node:node scripts/diag-mp-sync-diag.cjs	$i	" "$TAFEL" || lauf diag8 kopf-8c3f9673 "$K" "node:node scripts/diag-mp-sync-diag.cjs" "$i" 1800; done
    p "ENDE diag8"; exit 0
fi
if [ "${2:-}" = diag ]; then
    export AFF=${MASKE:-5} LENV="CI_KLASSE=cpu" # die Last der Batterie: zwei Kerne, kein GPU-Rezept (swiftshader wie der GitHub-Läufer)
    for i in $(seq 1 ${3:-3}); do grep -qP "	${TEIL:-diag}	kopf-8c3f9673	node:node scripts/diag-mp-sync-diag.cjs	$i	" "$TAFEL" || lauf ${TEIL:-diag} kopf-8c3f9673 "$K" "node:node scripts/diag-mp-sync-diag.cjs" "$i" 1800; done
    p "ENDE diag"; exit 0
fi
if [ "${2:-}" = kern2 ]; then
    export AFF=5 # zwei physische Kerne des i7-950 (logisch 0 und 2), die Last der CI
    for i in $(seq 1 ${3:-5}); do grep -qP "	kern2	kopf-8c3f9673	gate:mp-sync	$i	" "$TAFEL" || lauf kern2 kopf-8c3f9673 "$K" gate:mp-sync "$i" 1500; done
    p "ENDE kern2"; exit 0
fi
export AFF=55 LENV="CI_KLASSE=cpu" # die Last, unter der die CI fällt: 4 Kerne, swiftshader
# (a) WÜRFEL-TAFEL: gate:mp-sync verzahnt Kopf ↔ main, 10 Runden (Deckel 1200 s: die Cloud misst 568 s, der i7-950 braucht mehr)
for i in $(seq 1 10); do
    grep -qP "\twuerfel\tkopf-8c3f9673\tgate:mp-sync\t$i\t" "$TAFEL" || lauf wuerfel kopf-8c3f9673 "$K" gate:mp-sync "$i" 1200
    grep -qP "\twuerfel\tmain-92425427\tgate:mp-sync\t$i\t" "$TAFEL" || lauf wuerfel main-92425427 "$M" gate:mp-sync "$i" 1200
done

unset AFF LENV
# (b) TOR-ZEITEN: die Tore, die der Einlass nähme (npm-Skript gate:*, Cloud ≤ 480 s oder ohne Zeit), EINMAL am main, Deckel 600 s
LISTE=$(cd "$M" && node -e 'const p=require("./package.json").scripts,z=require("./spec/ci/ci-zeiten.json").skripte;for(const k of Object.keys(p).filter(k=>/^gate:/.test(k)&&!(z[k]?.s>480)))console.log(k)' | tr -d '\r')
p "TOR-LISTE $(echo "$LISTE" | wc -l) Tore"
for g in $LISTE; do
    grep -qP "\ttor\tmain-92425427\t$g\t1\t" "$TAFEL" || lauf tor main-92425427 "$M" "$g" 1 600
done
p "ENDE Mess-Welle"
touch "$AUS/FERTIG.marke"
