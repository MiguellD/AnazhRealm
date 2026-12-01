#!/bin/bash
# unter sh.exe neu (Grund und Zahlen: zug-dienst.sh „UNTER sh.exe", 13.11.) — als sh gerufen schaltet die Zeile nur POSIX ab
case "$BASH" in */sh | */sh.exe) set +o posix ;; *) [ -x /usr/bin/sh ] && exec /usr/bin/sh "$0" "$@" ;; esac
# buche-dienst.sh — bucht ohne LLM und ohne Ende am JÜNGSTEN main-Kopf nach JEDER neuen Mess-Scheibe ODER Akte (ein Push auf
# punkte-maschine, der einen Ort aus LIEST berührt: messung/*.json oder vision/richter/*.json — OMEN, Radeon oder Farm, an welchem
# Kopf auch immer) und nach jedem neuen Kopf. Nachfolger von buche-je-scheibe.sh, das nach 8 h still endete. Geurteilt wird je Kriterium (punkte.cjs buchBilanz, seit 13.11.): ein Gewinn wird gebucht, ein Fall steht beim Namen ROT;
# nur der Massen-Fall (Alarm des Apparats) bucht nichts und braucht BUCHE_FALL=1 von Hand.
# Log: /tmp/claude/w4/buche-je-scheibe.log — jede Zeile nennt Kopf, den Auslöser (Scheibe oder Akte, sha8) und das Wort der Buchung.
D=$(cd "$(dirname "$0")" && pwd)
. "$D/gemein.sh"
# DER AUSLÖSER BEOBACHTET GENAU, WAS DIE BUCHUNG LIEST (1.12.: die Akten stoffstrom#1 17:18, energie#2 17:25 und seuche#2 17:33 der
# GTX 1060 standen ≥ 20 min ungebucht — die Zeile sah nur messung/, die Runde ruhte, keine Scheibe kam, der letzte Lauf war 17:09).
# buche.sh liest zwei Orte von punkte-maschine: die Mess-Scheiben (punkte.cjs buchen, messDatei → meisterkarte-quelle/punkte/messung/)
# und die Akten der Karte 2 (vision/buche-2.cjs AKTEN → vision/richter/<leiter>.<n>.<kopf8>-<gerät>.json). EINE Liste, Name=Ort.
# Verglichen wird der BAUM je Ort, nicht `log -1`: ein gemergter Ast mit älterem Datum verschwände hinter dem jüngsten Commit.
LIEST="Scheibe=meisterkarte-quelle/punkte/messung Akte=vision/richter"
# ausloeser <repo> <ref> <alter schlüssel> → „<schlüssel> <wort>“: der Schlüssel (Bäume der Orte, mit Punkt getrennt) ändert sich genau,
# wenn ein gelesener Ort sich ändert; das Wort nennt je geändertem Ort, was auslöste („Akte <sha8> <datei>“, „Scheibe <sha8>“).
ausloeser() {
    local r=$1 ref=$2 alt=$3 e p i=0 b k="" w="" c f
    git -C "$r" rev-parse -q --verify "$ref^{commit}" >/dev/null 2>&1 || return 1
    for e in $LIEST; do
        i=$((i + 1))
        p=${e#*=}
        b=$(git -C "$r" rev-parse -q --verify "$ref:$p" 2>/dev/null) || b=-
        k="$k${k:+.}$b"
        [ "$b" = "$(echo "$alt" | cut -d. -f$i)" ] && continue
        c=$(git -C "$r" log -1 --format=%H "$ref" -- "$p" 2>/dev/null)
        f=$(git -C "$r" diff-tree --no-commit-id --name-only -r "$c" -- "$p" 2>/dev/null | head -1)
        w="$w${w:+ · }${e%%=*} ${c:0:8}${f:+ ${f##*/}}"
    done
    echo "$k $w"
}
# --selbsttest (≈ 20 s unter Windows-git, ohne Netz; Leser: start.sh --selbsttest): der Täter vom 1.12. als Fixtur — ein Zweig
# punkte-maschine mit einer Scheibe und einer Akte. (1) ein Push, der NUR eine Akte berührt, löst aus und nennt „Akte <sha8> <datei>“ — vorher ROT: die alte Zeile
# sah nur messung/ · (2) ein Push, der nur eine Scheibe berührt, löst aus als „Scheibe <sha8>“ · (3) ohne neuen Push löst nichts aus.
selbsttest() {
    local t a s0 s1 s2 c
    t=/tmp/claude/dienst/selbsttest-buche-dienst && rm -rf "$t" && mkdir -p "$t/meisterkarte-quelle/punkte/messung" "$t/vision/richter" || return 1
    g() { git -c user.name=selbsttest -c user.email=selbsttest@invalid -c commit.gpgsign=false -c core.autocrlf=false -C "$t" "$@"; }
    rot() { echo "buche-dienst.sh SELBSTTEST ROT: $1"; rm -rf "$t"; return 1; }
    echo 1 >"$t/meisterkarte-quelle/punkte/messung/aaaaaaaa-gtx.json" && echo 1 >"$t/vision/richter/a.b.1.aaaaaaaa-gtx.json" &&
        g init -q && g add -A && g commit -q -m basis && g branch -M punkte-maschine || { rot "Fixtur"; return 1; }
    s0=$(ausloeser "$t" punkte-maschine "") && s0=${s0%% *} || { rot "Fixtur (Schlüssel)"; return 1; }
    echo 1 >"$t/vision/richter/a.b.2.bbbbbbbb-gtx.json" && g add -A && g commit -q -m akte && c=$(g rev-parse HEAD) || { rot "Fixtur (Akte)"; return 1; }
    a=$(ausloeser "$t" punkte-maschine "$s0") && s1=${a%% *}
    [ "$s1" != "$s0" ] || { rot "(1) ein Push, der nur eine Akte berührt, löst NICHT aus (beobachtet: $LIEST)"; return 1; }
    [ "${a#* }" = "Akte ${c:0:8} a.b.2.bbbbbbbb-gtx.json" ] || { rot "(1) das Wort nennt die Akte nicht beim Namen: ${a#* }"; return 1; }
    echo 2 >"$t/meisterkarte-quelle/punkte/messung/aaaaaaaa-gtx.json" && g commit -q -am scheibe && c=$(g rev-parse HEAD) || { rot "Fixtur (Scheibe)"; return 1; }
    a=$(ausloeser "$t" punkte-maschine "$s1") && s2=${a%% *}
    [ "$s2" != "$s1" ] && [ "${a#* }" = "Scheibe ${c:0:8} aaaaaaaa-gtx.json" ] || { rot "(2) die Scheibe löst nicht beim Namen aus: ${a#* }"; return 1; }
    a=$(ausloeser "$t" punkte-maschine "$s2")
    [ "$a" = "$s2 " ] || { rot "(3) ohne neuen Push löst etwas aus: ${a#* }"; return 1; }
    rm -rf "$t"
    echo "buche-dienst.sh SELBSTTEST GRÜN (Akte löst aus, Scheibe löst aus, ohne Push nichts)"
}
[ "${1:-}" = "--selbsttest" ] && { selbsttest; exit $?; }
schloss buche || exit 0
L=$W/buche-je-scheibe.log
echo "$(date +%H:%M) START buche-dienst (folgt main, PID $(cat "$S/buche.pid"))" >>"$L"
alt=""  # „<main-Kopf>:<Schlüssel des Auslösers>“ des letzten Laufs
rot=0
while true; do
    git -C $R fetch -q origin "+refs/heads/main:refs/remotes/origin/main" "+refs/heads/punkte-maschine:refs/remotes/origin/punkte-maschine" 2>/dev/null
    K=$(git -C $R rev-parse origin/main)
    k8=${K:0:8}
    # JEDE neue Mess-Scheibe zählt, an welchem Kopf auch immer (bis 11.11. nur messung/<jüngster kopf>-*: die Züge landen alle ~30 min,
    # die Karte misst in Fenstern von 15 min — 20:32 behielt die Radeon 16 Stationen (7 GRÜN) am bc0a4aed, main stand seit 20:23 auf
    # df6c4721, die Scheibe löste nie eine Buchung aus). Gebucht wird am jüngsten Kopf aus ALLEN Mess-Dateien; ob eine Messung an einem
    # älteren Kopf noch gilt, urteilt R6 nach Konsum (punkte.cjs), nicht der Dateiname. Auch ein neuer Kopf allein bucht einmal.
    a=$(ausloeser $R origin/punkte-maschine "${alt#*:}") && neu=${a%% *} && was=${a#* } || neu=""
    if [ -n "$neu" ] && [ "$K:$neu" != "$alt" ]; then
        was=${was:-neuer Kopf}
        puls buche "bucht am $k8 ($was)"
        t_b=$(date +%s)
        out=$(cd $R && BUCHE_KOPF=$K timeout 900 sh "$WZ/buche.sh" 2>&1)
        rc_b=$?
        # DIE VERLIERER STEHEN GANZ IM LOG (12.11. 17:04: „3 Kriterien verlieren“ riss nach 400 Zeichen mitten im zweiten Namen ab —
        # wer den Fall beurteilen soll, las zwei von drei): eine Buchung, die fällt, schreibt bis 2400 Zeichen, jede andere 400
        # 15.11.: seit dem Urteil je Kriterium (13.11.) heißt die Zeile „BILANZ … Fall N beim Namen ROT“, nicht mehr „verlieren“ — die
        # erste Buchung nach elf Stunden schnitt darum wieder nach 400 Zeichen mitten im dritten Fall ab, und ihr GEBUCHT fehlte ganz.
        # Das Wort des Endes (GEBUCHT oder das ROT des Apparats) steht VORN, die Fälle dahinter; jeder Lauf mit einem Fall schreibt 2400.
        wort=$(echo "$out" | grep -E 'GEBUCHT|\] ROT:' | tail -1)
        wort="$wort $(echo "$out" | grep -E 'fällt|BILANZ|verlieren|STREIT' | head -3 | tr '\n' ' ')"
        wort=${wort# }
        case "$wort" in *verlieren* | *"Fall "[1-9]*) wort=$(echo "$wort" | cut -c1-2400) ;; *) wort=$(echo "$wort" | cut -c1-400) ;; esac
        # EINE BUCHUNG OHNE WORT IST ROT, NIE STILL (12.11. 01:57–12:10: dreißig Läufe starben am 900-s-Limit, jede Zeile blieb leer,
        # der Blick zeigte zehn Stunden „±0 gebucht“ ohne Grund): das Limit und jedes wortlose Ende stehen beim Namen in der Zeile
        [ -z "$wort" ] && wort="ROT: die Buchung endete ohne Wort nach $(($(date +%s) - t_b)) s (Exit $rc_b$([ "$rc_b" = 124 ] && echo ' = das 900-s-Limit')) — nichts gebucht · zuletzt: $(echo "$out" | grep -v '^\s*$' | tail -1 | cut -c1-160)"
        echo "$(date +%H:%M) Kopf $k8 · $was: $wort" >>"$L"
        # ZWEI ROTE BUCHUNGEN IN FOLGE SIND EIN EREIGNIS DER WACHE (15.11.: 54 Läufe ROT in 11 h, jede Zeile stand in diesem Log, an dem
        # kein Wecker hing — der Koordinator las es erst beim Konto-Wechsel). Das Ereignis steht in der Datei, an der sein Wecker hängt
        # (wache-ereignis.log): am zweiten Lauf ohne GEBUCHT und danach an jedem zwölften. Rot ist JEDER Lauf, der nicht bucht (das ROT
        # des Apparats, der Massen-Fall, das wortlose Ende) — die Fälle einer Buchung, die bucht, sind Urteil, kein Ereignis.
        case "$out" in
            *"] GEBUCHT "*) rot=0 ;;
            *)
                rot=$((rot + 1))
                { [ $rot = 2 ] || [ $((rot % 12)) = 0 ]; } && echo "$(date '+%F %H:%M') BUCHUNG ROT seit $rot Läufen am $k8 — ${wort:0:200}" >>"$W/wache-ereignis.log"
                ;;
        esac
        alt="$K:$neu"
        puls buche "zuletzt $k8 · ${wort:0:120}"
    else puls buche "wartet auf eine neue Scheibe oder Akte am $k8${wort:+ · zuletzt ${wort:0:100}}"; fi
    sleep 300
done
