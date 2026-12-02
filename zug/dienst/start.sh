#!/bin/bash
# unter sh.exe neu (Grund und Zahlen: zug-dienst.sh „UNTER sh.exe", 13.11.) — als sh gerufen schaltet die Zeile nur POSIX ab
case "$BASH" in */sh | */sh.exe) set +o posix ;; *) [ -x /usr/bin/sh ] && exec /usr/bin/sh "$0" "$@" ;; esac
# start.sh — DER EINE EINSTIEG in die Integrations-Maschine des Laptops (Konto 11, 10.11.; Blockade B3 des Blatts „großes Bild“).
# JEDES KONTO, JEDER NEUSTART:   bash <koordination>/zug/dienst/start.sh        (danach `start.sh --blick` oder das Fenster)
#
# WARUM: bis zum 10.11. lebte die Maschine als ~120 Skripte in /tmp/claude/w3 · w4 und im gitignorierten artifacts/profiband/werkzeug —
# fahre.sh, buche.sh, die Uhr des Blicks und gpu-lauf.sh standen in KEINEM Zweig, zug.cjs und der Blick wichen von ihren Kopien ab,
# und der Konto-Wechsel um 21:52 beendete alle Schleifen mitten im Bau von z374 (sie waren Kinder der App).
# DAS GESETZ: die Quelle ist `zug/dienst/` im Zweig koordination — und nur sie.
#   1 INSTALLIEREN: der Stand von origin/koordination wird nach artifacts/profiband/dienst (Schleifen) und
#     artifacts/profiband/werkzeug (zug.cjs, fahre.sh, buche.sh, Blick …) geschrieben; das Manifest merkt je Datei den Blob.
#   2 HAND-ÄNDERUNG = ROT beim Namen: weicht eine installierte Datei von ihrem Manifest ab, installiert start.sh NICHT und nennt
#     sie — erst nach zug/dienst committen und pushen, dann starten. (Eine Änderung am laufenden Ort ginge sonst still verloren
#     oder lebte unversioniert weiter: beides ist der Bruch.)
#   3 STARTEN, abgekoppelt: jede Schleife startet über WMI (Elter WmiPrvSE, nicht die App) — sie überlebt App-Neustart und
#     Konto-Wechsel. Eine lebende Schleife wird nie doppelt gestartet (PID-Schloss in gemein.sh).
# Aufruf: start.sh            installieren + alle Schleifen starten, die nicht leben (zug · buche)
#         start.sh --blick    Stand je Schleife (lebt? Puls, Alter des Pulses) — schreibt nichts
#         start.sh --fenster  dazu den Messplatz-Blick im eigenen Fenster öffnen (über den Explorer, auch er hängt nicht an der App)
#         start.sh --stopp [zug|radeon|buche|puls|wache]   Schleife(n) samt Kindern beenden (ein Zug in Fahrt wird beim nächsten Start aufgenommen)
#         start.sh --neu      wie ohne Argument, aber lebende Schleifen zuerst beenden (neuer Code für alle)
#         start.sh --lokal    nichts holen, nichts installieren: nur die Schleifen des installierten Stands starten (autostart.sh ohne Netz)
R=/c/Users/micha/AnazhRealm-profiband
ZIEL_D=$R/artifacts/profiband/dienst
ZIEL_W=$R/artifacts/profiband/werkzeug
S=/tmp/claude/dienst
MAN=$S/manifest.txt
SCHLEIFEN="zug buche" # 2.12. (Konto 24, Wort des Schöpfers „hauptsach die geräte sind beschäftigt“): radeon (Runden-Liste), puls und wache starten nicht mehr — gemessen wird nur das berührte Buch von Hand, geredet wird direkt (PLAN.md Abschnitt 5; über 363 Runden-Listen der GTX 4,5 % grün)
mkdir -p "$S" "$ZIEL_D" "$ZIEL_W"
. "$(cd "$(dirname "$0")" && pwd)/gemein.sh" # schleife_lebt: EINE Regel, wer eine PID-Datei hält (pid + Start, sh.exe oder bash.exe)
lebt() { schleife_lebt "$S/$1.pid"; }
blick() {
    local n p a jetzt t
    jetzt=$(date +%s)
    echo "DIENST $(head -1 "$MAN" 2>/dev/null | cut -c1-60)"
    for n in $SCHLEIFEN; do
        p=$(cat "$S/$n.puls" 2>/dev/null)
        t=$(date -d "${p:0:19}" +%s 2>/dev/null)
        a=$([ -n "$t" ] && echo "$(((jetzt - t) / 60)) min" || echo "—")
        if lebt $n; then echo "  $n LEBT (PID $(cat "$S/$n.pid")) · Puls vor $a: ${p:20:160}"; else echo "  $n STEHT · letzter Puls vor $a: ${p:20:160}"; fi
    done
    # Der Blick ist eine Anzeige, kein Urteil (21.11.: ohne Fahrt gab die Test-Zeile hier 1 zurück — `start.sh` endete nach jeder
    # gelungenen Installation mit Exit 1, weil der Blick sein letzter Befehl ist).
    if [ -s "$S/zug.fahrt" ]; then echo "  in Fahrt: $(cat "$S/zug.fahrt" | cut -c1-200)"; fi
}
selbsttest_blick() {
    local t=$S/selbsttest-blick r=0
    rm -rf "$t"; mkdir -p "$t"
    (S=$t; MAN=$t/manifest.txt; blick >/dev/null) || r=1 # ohne Fahrt: Anzeige, Ende 0
    echo "z999 fährt: w28-probe" >"$t/zug.fahrt"
    (S=$t; MAN=$t/manifest.txt; blick | grep -q "in Fahrt: z999 fährt: w28-probe") || r=1
    rm -rf "$t"; return $r
}
# der MSYS-Baum ab PID $1, Kinder zuerst (10.11. 22:34: taskkill /T auf die Schleife ließ ihr Kind buche.sh leben — der
# Windows-Elter eines MSYS-Kinds ist nicht immer sein Elter)
baum() {
    local k
    for k in $(ps -ef | awk -v p="$1" '$3==p{print $2}'); do baum "$k"; done
    echo "$1"
}
stopp() {
    local n p m q w
    for n in ${1:-$SCHLEIFEN}; do
        p=$(cat "$S/$n.pid" 2>/dev/null)
        m=$(cat "$S/$n.mpid" 2>/dev/null)
        if lebt $n; then
            [ -n "$m" ] && for q in $(baum "$m"); do
                w=$(cat /proc/$q/winpid 2>/dev/null)
                [ -n "$w" ] && taskkill //T //F //PID "$w" >/dev/null 2>&1
                kill -9 "$q" 2>/dev/null
            done
            taskkill //T //F //PID "$p" >/dev/null 2>&1
            echo "$n beendet (PID $p)"
        fi
        rm -f "$S/$n.pid" "$S/$n.mpid"
    done
}
# NACH EINEM ABSTURZ (14.11. 16:56, Bluescreen der Radeon): ein mit Nullen gefüllter Puls-Spiegel (.git/refs/blick-puls/<gerät>)
# hieß „bad object“ und sperrte JEDEN fetch und push — alle Schleifen standen, bis der Koordinator die Datei von Hand fand.
# kaputt <git-verzeichnis>: jede lose Ref, die weder 40 Hex noch „ref: …“ trägt, fällt beim Namen. Die Spiegel refs/blick-puls/*
# und refs/wache-puls/* sind KEINE Zweige (jede Runde neu geholt) — ein kaputter wird entfernt. Jede ANDERE kaputte Ref wird nur
# genannt und bleibt liegen: ein Zweig fällt nie durch ein Werkzeug. EIN Prozess über alle Refs (grep -L), kein Start je Datei.
kaputt() {
    local g=$1 f n rot=0
    [ -d "$g/refs" ] || return 0
    while read -r f; do
        [ -n "$f" ] || continue
        n=${f#$g/}
        case "$n" in
            refs/blick-puls/* | refs/wache-puls/*) rm -f "$f" && echo "  GEHEILT: kaputter Puls-Spiegel $n entfernt (kein Zweig — die nächste Runde holt ihn neu)" ;;
            *) echo "ROT: kaputte Ref $n — kein Puls-Spiegel, bleibt liegen (lesen: git for-each-ref; fetch und push können daran scheitern)"; rot=1 ;;
        esac
    done < <(grep -rLaE '^([0-9a-f]{40}|ref: .*)$' "$g/refs" 2>/dev/null)
    return $rot
}
selbsttest_kaputt() {
    local t=$S/selbsttest-kaputt a gut=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
    rm -rf "$t"; mkdir -p "$t/refs/blick-puls" "$t/refs/wache-puls" "$t/refs/heads" "$t/refs/remotes/origin"
    head -c 41 /dev/zero >"$t/refs/blick-puls/gtx1050"; : >"$t/refs/wache-puls/leer"; head -c 41 /dev/zero >"$t/refs/heads/zweig"
    echo $gut >"$t/refs/heads/gut"; echo $gut >"$t/refs/blick-puls/radeon"; echo "ref: refs/remotes/origin/main" >"$t/refs/remotes/origin/HEAD"
    a=$(kaputt "$t") && return 1 # die kaputte Zweig-Ref MUSS rot enden
    [ ! -e "$t/refs/blick-puls/gtx1050" ] && [ ! -e "$t/refs/wache-puls/leer" ] && [ -e "$t/refs/heads/zweig" ] || return 1
    [ -e "$t/refs/heads/gut" ] && [ -e "$t/refs/blick-puls/radeon" ] && [ -e "$t/refs/remotes/origin/HEAD" ] || return 1
    [ "$(echo "$a" | grep -c GEHEILT)" = 2 ] && [ "$(echo "$a" | grep -c "^ROT: kaputte Ref refs/heads/zweig")" = 1 ] || return 1
    rm -f "$t/refs/heads/zweig" # Gegenprobe: am heilen Stand schweigt die Prüfung und endet grün
    a=$(kaputt "$t") && [ -z "$a" ] || return 1
    rm -rf "$t"
}
# DER LESER DES ZUG-SELBSTTESTS (21.11.): die 60 Fälle des Zug-Werkzeugs samt der Puffer-Linse liefen nur von Hand — eine Linse ohne
# Leser schützt nichts (zeile-erledigt.cjs fiel an der OMEN 255× mit ENOBUFS, bevor jemand hinsah). Wechselt die Installation eine
# Datei, beweist sich das Werkzeug am installierten Ort (22 s); rot fällt beim Namen mit seinen letzten Zeilen und bleibt bei jedem
# weiteren Start rot, bis ein grüner Lauf es ablöst. Die Schleifen starten trotzdem: die Messung hängt nicht am Zug-Werkzeug.
# WERKZEUG_BEFEHL ersetzt den Ruf nur im Selbsttest.
# Zwei Beweise in EINER Kette (21.11.): die Fälle des Zug-Werkzeugs UND der Sammler der Zug-Schleife (`--selbsttest-sammeln`: die
# offenen Köpfe aus EINEM awk) — die letzte Zeile sagt nur dann „selbsttest grün“, wenn beide grün endeten.
werkzeug_selbsttest() {
    local z s
    z=$(node $ZIEL_W/zug.cjs selbsttest 2>&1 | tail -3) || true
    case "$z" in *"selbsttest grün"*) ;; *) echo "$z"; return 1 ;; esac
    # ein Dienst am Ort, der die Frage nicht kennt (er blieb alt, weil seine Schleife lebt), würde als Schleife starten statt zu antworten
    grep -q -- '"--selbsttest-sammeln"' "$ZIEL_D/zug-dienst.sh" 2>/dev/null || { echo "zug-dienst.sh am Ort kennt --selbsttest-sammeln nicht (alter Code einer lebenden Schleife: start.sh --stopp zug, dann start.sh)"; return 1; }
    s=$(sh $ZIEL_D/zug-dienst.sh --selbsttest-sammeln 2>&1 | tail -3)
    echo "$s" | tail -1 | grep -qE "selbsttest-sammeln: ([1-9][0-9]*) von \1 grün$" || { echo "$s"; return 1; }
    echo "$(echo "$z" | tail -1) · $(echo "$s" | tail -1 | sed 's/^zug-dienst selbsttest-//; s/ grün$//') — beide selbsttest grün"
}
werkzeug_beweis() {
    local a
    a=$(${WERKZEUG_BEFEHL:-werkzeug_selbsttest} 2>&1 | tail -3)
    case "$(echo "$a" | tail -1)" in
        *"selbsttest grün"*) echo "  bewiesen: $(echo "$a" | tail -1)" ;;
        *)
            echo "ROT: der Selbsttest des Zug-Werkzeugs fällt am installierten Stand — Täter-Suche und Puffer-Linse gelten nicht, bis er grün ist:"
            echo "${a:-(keine Zeile: der Lauf endete stumm)}" | sed 's/^/    /'
            return 1
            ;;
    esac
}
selbsttest_beweis() {
    local a
    a=$(WERKZEUG_BEFEHL="echo zug selbsttest grün (60 Fälle)"; werkzeug_beweis) || return 1
    [ "$a" = "  bewiesen: zug selbsttest grün (60 Fälle)" ] || return 1
    a=$(WERKZEUG_BEFEHL="echo ROT Puffer-Grenze: git ohne maxBuffer"; werkzeug_beweis) && return 1 # ein roter Selbsttest MUSS rot enden
    echo "$a" | grep -q "^ROT: der Selbsttest des Zug-Werkzeugs" && echo "$a" | grep -q "    ROT Puffer-Grenze" || return 1
    a=$(WERKZEUG_BEFEHL="true"; werkzeug_beweis) && return 1 # ein stummer Lauf (Absturz ohne Zeile) ist kein Beweis
    echo "$a" | grep -q "keine Zeile" || return 1
}
case "$1" in
    --selbsttest) selbsttest_lebt && selbsttest_kaputt && selbsttest_beweis && selbsttest_blick && sh "$(cd "$(dirname "$0")" && pwd)/werkzeug/buche.sh" --selbsttest && sh "$(cd "$(dirname "$0")" && pwd)/buche-dienst.sh" --selbsttest && sh "$(cd "$(dirname "$0")" && pwd)/zug-dienst.sh" --selbsttest-sammeln && echo "start.sh SELBSTTEST GRÜN (schleife_lebt, kaputt, beweis, blick, buche, buche-dienst, sammeln+nachgeben)" && exit 0; echo "start.sh SELBSTTEST ROT"; exit 1 ;;
    --blick) blick; exit 0 ;;
    --stopp) stopp "$2"; exit 0 ;;
esac
kaputt "$(git -C $R rev-parse --path-format=absolute --git-common-dir)" || echo "  (der Dienst startet trotzdem — scheitert ein fetch, ist das die Stelle)"

# 1+2 INSTALLIEREN (Hand-Änderung = ROT)
if [ "$1" = "--lokal" ]; then
    echo "LOKAL: nichts geholt, nichts installiert — es startet der Stand $(head -1 "$MAN" 2>/dev/null | cut -c1-8)"
else
    git -C $R fetch -q origin "+refs/heads/koordination:refs/remotes/origin/koordination" || { echo "ROT: fetch koordination scheitert"; exit 1; }
    K=$(git -C $R rev-parse origin/koordination)
    hand=""
    if [ -s "$MAN" ]; then
        while read -r blob ort; do
            [ -f "$R/$ort" ] || continue
            ist=$(git -C $R hash-object --no-filters "$R/$ort") # die BYTES, wie installiert: ohne --no-filters wandelt git die Zeilenenden und eine CRLF-Datei (desktop/*.cmd) hiesse Hand-Aenderung (11.11. 17:45: der Dienst startete nicht)
            [ "$ist" = "$blob" ] && continue
            q=${ort#artifacts/profiband/dienst/}
            [ "$q" = "$ort" ] && q=werkzeug/${ort#artifacts/profiband/werkzeug/}
            [ "$ist" = "$(git -C $R rev-parse -q --verify "$K:zug/dienst/$q" 2>/dev/null)" ] && continue # schon der neue Stand
            hand="$hand $ort"
        done < <(tail -n +2 "$MAN")
    fi
    if [ -n "$hand" ]; then
        echo "ROT — HAND-ÄNDERUNG am laufenden Ort (nicht in koordination zug/dienst):"
        for h in $hand; do echo "  $h"; done
        echo "erst nach zug/dienst committen + pushen, dann start.sh. Nichts installiert, nichts gestartet."
        exit 1
    fi
    [ "$1" = "--neu" ] && stopp
    neu="$K $(date '+%Y-%m-%d %H:%M') installiert aus origin/koordination zug/dienst"
    tmp=$S/manifest.neu
    echo "$neu" >"$tmp"
    git -C $R ls-tree -r "$K" zug/dienst/ | while read -r mode typ blob pfad; do
        q=${pfad#zug/dienst/}
        case "$q" in werkzeug/*) ort=artifacts/profiband/werkzeug/${q#werkzeug/} ;; *) ort=artifacts/profiband/dienst/$q ;; esac
        mkdir -p "$(dirname "$R/$ort")"
        ist=$(git -C $R hash-object --no-filters "$R/$ort" 2>/dev/null)
        # der Code einer LEBENDEN Schleife wird nie unter ihr getauscht (bash liest sein Skript im Laufen): er bleibt bis --neu
        case "$q" in *-dienst.sh)
            if [ -n "$ist" ] && [ "$ist" != "$blob" ] && lebt "${q%-dienst.sh}"; then
                echo "  bleibt alt: $ort (Schleife ${q%-dienst.sh} lebt — neuer Code mit start.sh --neu)"
                echo "$ist $ort" >>"$tmp"
                continue
            fi ;;
        esac
        if [ "$ist" != "$blob" ]; then
            git -C $R cat-file blob "$blob" >"$R/$ort.neu" && mv "$R/$ort.neu" "$R/$ort"
            echo "  installiert $ort"
        fi
        case "$q" in *.sh | *.cjs) chmod +x "$R/$ort" ;; esac
        echo "$blob $ort" >>"$tmp"
    done
    # ABGELÖST: was das alte Manifest trug und der Zweig nicht mehr, verschwindet vom laufenden Ort — nur unverändert (sein Blob) und nur,
    # wenn main die Datei nicht verfolgt (kein Zwilling bleibt liegen, kein Baum wird schmutzig)
    if [ -s "$MAN" ]; then
        while read -r blob ort; do
            grep -q " $ort$" "$tmp" && continue
            [ -f "$R/$ort" ] || continue
            git -C $R ls-files --error-unmatch "$ort" >/dev/null 2>&1 && { git -C $R checkout -q -- "$ort" 2>/dev/null; continue; }
            [ "$(git -C $R hash-object --no-filters "$R/$ort")" = "$blob" ] && rm -f "$R/$ort" && echo "  abgelöst $ort"
        done < <(tail -n +2 "$MAN")
    fi
    gleich=0
    [ -s "$MAN" ] && [ "$(tail -n +2 "$MAN" | sort)" = "$(tail -n +2 "$tmp" | sort)" ] && gleich=1
    mv "$tmp" "$MAN"
    echo "INSTALLIERT ${K:0:8} ($(($(wc -l <"$MAN") - 1)) Dateien)"
    if [ "$gleich" = 0 ] || [ "$(cat "$S/werkzeug-beweis" 2>/dev/null)" != gruen ]; then
        if werkzeug_beweis; then echo gruen >"$S/werkzeug-beweis"; else echo rot >"$S/werkzeug-beweis"; fi
    fi

fi

# 3 STARTEN, abgekoppelt von der App
for n in $SCHLEIFEN; do
    if lebt $n; then
        echo "$n lebt schon (PID $(cat "$S/$n.pid"))"
        continue
    fi
    powershell -NoProfile -Command "\$r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = '\"C:\\Program Files\\Git\\bin\\bash.exe\" -lc \"exec sh /c/Users/micha/AnazhRealm-profiband/artifacts/profiband/dienst/$n-dienst.sh >> /tmp/claude/dienst/$n.out 2>&1\"'; CurrentDirectory = 'C:\\Users\\micha\\AnazhRealm-profiband' }; if (\$r.ReturnValue -ne 0) { exit 1 }" || { echo "ROT: $n startet nicht (WMI)"; continue; }
    for i in 1 2 3 4 5 6 7 8 9 10; do
        lebt $n && break
        sleep 1
    done
    if lebt $n; then echo "$n GESTARTET (PID $(cat "$S/$n.pid"))"; else echo "ROT: $n lebt nach 10 s nicht — $(tail -2 "$S/$n.out" 2>/dev/null | tr '\n' ' ')"; fi
done
if [ "$1" = "--fenster" ]; then
    explorer.exe "$(cygpath -w "$ZIEL_D/Messplatz-Blick.cmd")"
    echo "Fenster: Messplatz-Blick geöffnet"
fi
blick
