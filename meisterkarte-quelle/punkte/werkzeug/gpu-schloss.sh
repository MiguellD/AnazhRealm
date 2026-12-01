#!/bin/bash
# gpu-schloss.sh — DAS GPU-SCHLOSS MIT PLÄTZEN. Laptop (Radeon) und OMEN (GTX) tragen DIESELBE Datei neben gpu-lauf.sh (Quelle:
# koordination meisterkarte-quelle/punkte/werkzeug/; der Koordinator kopiert beide nach artifacts/profiband/werkzeug/ bzw. p3/).
# Eingebunden von gpu-lauf.sh und den Serien der OMEN (`. p3/gpu-schloss.sh`: schloss_nehmen · schloss_loesen · schloss_erster ·
# schloss_verwaist · ci_wartet · ci_ruhe · cpu_ruhe). Innere Helfer heißen gs_*: serie.sh definiert nach dem Einbinden eigene
# `worker` und `vorfahrt`.
#
# DER ORDNER $GPU_SCHLOSS (atomar mkdir) heißt: die Karte ist belegt. besitzer.txt Zeile 1 der Name, Zeile 2 `pid=<PID>` — so
# lesen ihn beide Runner-Hooks (job-start.ps1 der OMEN, job-start.sh der Radeon), und sie nehmen ihn nur, wenn er fehlt: der
# echt-Job hält immer ALLE Plätze. VORFAHRT: solange ein CI-Job läuft (Runner.Worker) oder wartet (letzte Zeile von hook.log
# „wartet auf Schloss“) nimmt hier niemand etwas, auch keinen freien Platz — die Plätze leeren sich, und der Hook bekommt das
# Schloss; AUSGENOMMEN ist allein der HUNGRIGE (unten). In der Nachtruhe (GPU_NACHT) nimmt niemand etwas, auch kein Hungriger. Die
# Nachtruhe zählt nie zur Warte-Frist von gpu-lauf.sh (ihre 50 min > 45 min Frist).
# DIE HUNGER-REGEL (1.12., gemessen 15:41–17:05: die Cloud-Bahnen rufen ≈ 12 GPU-Proben je Stunde am WIP, die CI hielt die Geräte
# lückenlos; ein Vor-Richter-Lauf der Radeon wartete mit Vorrang-Eintrag > 45 min, fünf Läufe der GTX 1050 standen seit 15:41 —
# die unbedingte Vorfahrt ließ Hand-Läufe, die Sprossen buchen, verhungern): ein Wartender, dessen Vorrang-Eintrag
# ($GPU_SCHLOSS.vorrang/<pid>) älter als GPU_HUNGER_S (Vorgabe 900 s) ist, ist HUNGRIG — er nimmt den FREIEN Ordner trotz
# Runner.Worker und wartendem Hook (gs_hungrig), nie einen Platz in einem fremden Schloss, und prüft im 1-s-Takt (die Lücke
# zwischen zwei CI-Jobs dauert ≈ 20 s, hook.log 17:03:59 → 17:04:19); der nächste Hook wartet in seinem Start-Hook (Frist 25 min).
# Grenzen: je Lücke nimmt nur der ÄLTESTE gültige Vorrang-Eintrag unter denen, die hungrig werden können (Zeile `hunger=ja`, gs_vorrang;
# ein älterer, der nie hungert — alte Fassung, Serie ohne Deckel —, sperrt niemanden: 1.12. 18:18–18:47 gingen so drei Lücken an die CI); nach einer hungrigen Übernahme ($GPU_SCHLOSS.hunger-letzter, die
# Uhr der Übernahme) nimmt kein zweiter Hungriger, bis hook.log danach eine „Schloss genommen“-Zeile trägt (Wechsel 1 : 1 — die CI
# verhungert nie); hungrig wird nur, wer sein Halten nach der Übernahme kennt und es unter der Hook-Frist liegt
# (GPU_HUNGER_HALT_S ≤ GPU_HOOK_FRIST_S − 180; gpu-lauf.sh setzt Deckel + CI-Ruhe, eine Serie ohne Deckel wird nie hungrig).
# Jede Übernahme nennt sich auf stderr: „HUNGER: '<name>' wartete <n> s — nimmt die Lücke vor dem CI-Job“.
# Selbsttest: `bash gpu-schloss.sh --selbsttest [<gpu-schloss.sh>]` (eigenes Schloss, eigenes hook.log, als Runner.Worker gilt die
# laufende bash), samt den Mutanten „Hunger ohne Grenze“ und „Hunger wirkungslos“; punkte.cjs selbsttest (3c) fährt ihn.
# ZWEI ARTEN (26.10., Karte gpu-bahnen: die Prüfung darf nie länger dauern als das Erstellen; ein Radeon-Takt mit 45 Stationen
# lief 151–174 min, jede Station einzeln unter dem EINEN Schloss):
#   ganz   `ganz_versuch <name>` / `schloss_nehmen <name>`: ein Zeit-Lauf (Urteil in ms) nimmt das GANZE Schloss, wie bisher.
#   platz  `platz_versuch <name> <N>`: ein Bild-Lauf nimmt EINEN von N Plätzen. Der erste legt das Schloss an (Datei `plaetze`
#          = N, Ordner platz.1), jeder weitere tritt als platz.<k> bei (k ≤ min(N, plaetze)), solange kein ganzer Lauf wartet
#          ($GPU_SCHLOSS.vorrang/<pid>) — ein Zeit-Lauf hungert nie aus. N = 1 ist das Ein-Platz-Schloss von vorher.
# DER VERTRETER: besitzer.txt nennt immer einen LEBENDEN Platz-Halter (beide Hooks lösen ein Schloss, dessen pid nicht lebt): wer
# geht, übergibt an einen Bleibenden, der Herzschlag (herz_schlag, alle 10 s aus gpu-lauf.sh) prüft ihn und frischt besitzer.txt
# (der Radeon-Hook löst nach 60 min Schweigen). Beitritt, Austritt und Übergabe laufen unter dem kurzen Tor $GPU_SCHLOSS.tor.
# GPU_SCHLOSS, GPU_HOOK_LOG, GPU_NACHT und GPU_WORKER_BILD stehen fest wie in den Hooks; der Selbsttest (punkte.cjs selbsttest)
# setzt sie auf ein eigenes Schloss, damit er nie auf einen echten CI-Job wartet.
if [ -z "$GPU_SCHLOSS" ]; then
    if [ -d /c/Users/micha/AppData/Local/Temp ]; then GPU_SCHLOSS=/c/Users/micha/AppData/Local/Temp/claude/gpu-schloss; else GPU_SCHLOSS="${TMPDIR:-/tmp}/claude/gpu-schloss"; fi
fi
GPU_HOOK_LOG=${GPU_HOOK_LOG:-/c/actions-runner/hooks/hook.log}
# keine Nachtruhe mehr (27.10., Schöpfer: „wir sind Maschinen“): 0325–0415 hielt jede Nacht 50 min beide GPUs leer, damit der
# nächtliche echt-Job (cron 02:30 UTC) nie wartet — den schützt schon die Vorfahrt des Runners (gs_worker, ci_wartet) wie jeden
# echt-Job am Tag. GPU_NACHT=HHMM-HHMM setzt sie ausdrücklich (der Selbsttest prüft den Fall).
GPU_NACHT=${GPU_NACHT-}
GPU_WORKER_BILD=${GPU_WORKER_BILD:-Runner.Worker.exe}
GPU_HUNGER_S=${GPU_HUNGER_S:-900}
# die Frist des Start-Hooks (FRIST_S in job-start.sh der Radeon: 25 min, dann ROT) — fest wie dort
GPU_HOOK_FRIST_S=1500
GPU_HUNGER=
GPU_ICH_PID=$(cat /proc/$$/winpid 2>/dev/null || echo $$)
GPU_PLATZ=
mkdir -p "$(dirname "$GPU_SCHLOSS")" 2>/dev/null

# tasklist -FI statt //FI: unter MSYS2_ARG_CONV_EXCL=* bliebe //FI stehen, tasklist wiese es ab und die Vorfahrt wäre blind
gs_tasklist() { command -v tasklist >/dev/null 2>&1; }
pid_lebt() { if gs_tasklist; then tasklist -FI "PID eq $1" -NH 2>/dev/null | grep -qw "$1"; else kill -0 "$1" 2>/dev/null; fi; }
gs_worker() { if gs_tasklist; then tasklist -FI "IMAGENAME eq $GPU_WORKER_BILD" 2>/dev/null | grep -qi "${GPU_WORKER_BILD%.exe}"; else pgrep -f "^${GPU_WORKER_BILD%.exe}" >/dev/null 2>&1; fi; }
ci_wartet() { tail -n 1 "$GPU_HOOK_LOG" 2>/dev/null | grep -q "wartet auf Schloss"; }
gs_nacht() { [ -n "$GPU_NACHT" ] || return 1; local hm=$((10#$(date +%H%M))); [ "$hm" -ge $((10#${GPU_NACHT%-*})) ] && [ "$hm" -lt $((10#${GPU_NACHT#*-})) ]; }
# die Vorfahrt beim Namen, leer: keine
gs_vorfahrt() {
    if gs_nacht; then echo "Nachtruhe $GPU_NACHT"; elif gs_worker; then echo "Vorfahrt: der echt-Job (Runner.Worker) läuft"; elif ci_wartet; then echo "Vorfahrt: ein CI-Job wartet (hook.log)"; fi
}

schloss_erster() { head -n 1 "$GPU_SCHLOSS/besitzer.txt" 2>/dev/null | tr -d '\r'; }
gs_pid_von() { grep -m1 "^pid=" "$1" 2>/dev/null | tr -dc 0-9; }
gs_schreib() { printf '%s\npid=%s\n' "$2" "$GPU_ICH_PID" >"$1"; }
gs_meins() { [ "$(head -n 1 "$1" 2>/dev/null | tr -d '\r')" = "$2" ] && [ "$(gs_pid_von "$1")" = "$GPU_ICH_PID" ]; }

# das Tor: kurz (Beitritt, Austritt, Übergabe); eines älter als 60 s gilt als verwaist (sein Halter starb mitten darin)
gs_tor_auf() {
    local i alt
    for i in $(seq 1 300); do
        mkdir "$GPU_SCHLOSS.tor" 2>/dev/null && return 0
        alt=$(($(date +%s) - $(stat -c %Y "$GPU_SCHLOSS.tor" 2>/dev/null || date +%s)))
        [ "$alt" -gt 60 ] && rmdir "$GPU_SCHLOSS.tor" 2>/dev/null
        sleep 0.2
    done
    return 1
}
gs_tor_zu() { rmdir "$GPU_SCHLOSS.tor" 2>/dev/null; return 0; }

# der Vorrang eines wartenden ganzen Laufs: solange er hält, tritt kein Bild-Lauf bei. Der Eintrag trägt Name und pid wie
# besitzer.txt und fällt nach DERSELBEN Verwaist-Regel (gs_verwaist_grund: älter als der Systemstart, Halter tot, ohne pid nach
# 60 min) — 26.10., Prüfung gpu-bahnen: ein Eintrag aus einem harten Tod, dessen pid nach dem Neustart ein fremder Prozess trug,
# sperrte jeden Bild-Lauf, und gpu-lauf.sh nannte „?“
# Zeile 3 `hunger=ja`: dieser Wartende KANN hungrig werden (gs_hunger_darf) — nur solche Einträge reihen sich vor einen Hungrigen
gs_vorrang() {
    mkdir -p "$GPU_SCHLOSS.vorrang" 2>/dev/null && gs_schreib "$GPU_SCHLOSS.vorrang/$GPU_ICH_PID" "$1" || return 1
    gs_hunger_darf && echo "hunger=ja" >>"$GPU_SCHLOSS.vorrang/$GPU_ICH_PID"
    return 0
}
gs_vorrang_weg() { rm -f "$GPU_SCHLOSS.vorrang/$GPU_ICH_PID"; return 0; }
# der haltende Vorrang beim Namen (leer: keiner); löst verwaiste Einträge
# ein Vorrang-Eintrag gilt (0) — oder er ist verwaist, wird gelöst und beim Namen genannt (1)
gs_vorrang_gilt() {
    local f=$1 g wer
    [ -f "$f" ] || return 1
    g=$(gs_verwaist_grund "$f" "$f")
    [ -z "$g" ] && [ -z "$(gs_pid_von "$f")" ] && ! pid_lebt "${f##*/}" && g="Halter pid=${f##*/} lebt nicht"
    [ -z "$g" ] && return 0
    wer=$(head -n 1 "$f" 2>/dev/null | tr -d '\r')
    rm -f "$f"
    echo "$(date +%T) verwaister Vorrang '$wer' geloest - $g" >&2
    return 1
}
gs_vorrang_wer() {
    local f
    for f in "$GPU_SCHLOSS.vorrang"/*; do
        [ -f "$f" ] && [ "${f##*/}" != "$GPU_ICH_PID" ] || continue
        gs_vorrang_gilt "$f" || continue
        echo "Vorrang: '$(head -n 1 "$f" 2>/dev/null | tr -d '\r')' pid=${f##*/} wartet auf alle Plätze"
        return 0
    done
    return 1
}
gs_vorrang_wartet() { [ -n "$(gs_vorrang_wer)" ]; }

# DIE HUNGER-REGEL (Kopf): Sekunden seit dem eigenen Vorrang-Eintrag (leer: keiner)
gs_hunger_seit() { local f="$GPU_SCHLOSS.vorrang/$GPU_ICH_PID"; [ -f "$f" ] && echo $(($(date +%s) - $(stat -c %Y "$f"))); }
# die CI war seit der letzten hungrigen Übernahme dran (oder es gab keine): 0. Die Marke fällt mit der ersten jüngeren
# „Schloss genommen“-Zeile von hook.log (beide Hooks schreiben „<datum> <zeit> start <ich>: Schloss genommen …“)
gs_ci_war_dran() {
    local m z t
    [ -f "$GPU_SCHLOSS.hunger-letzter" ] || return 0
    m=$(tr -dc 0-9 <"$GPU_SCHLOSS.hunger-letzter")
    [ -n "$m" ] || return 0
    z=$(grep -a ": Schloss genommen" "$GPU_HOOK_LOG" 2>/dev/null | tail -n 1 | cut -c1-19)
    t=$(date -d "$z" +%s 2>/dev/null) || return 1
    [ "$t" -gt "$m" ] || return 1
    rm -f "$GPU_SCHLOSS.hunger-letzter"
}
# 0: dieser Wartende darf hungrig werden — sein Halten nach der Übernahme ist bekannt und liegt unter der Hook-Frist
gs_hunger_darf() { [ -n "$GPU_HUNGER_HALT_S" ] && [ "$GPU_HUNGER_HALT_S" -le $((GPU_HOOK_FRIST_S - 180)) ]; }
# 0: dieser Wartende ist HUNGRIG — sein Eintrag älter als GPU_HUNGER_S, der älteste gültige UNTER DENEN, DIE HUNGRIG WERDEN KÖNNEN
# (Zeile `hunger=ja`; gleich alt: der kleinere Name), sein Halten unter der Hook-Frist, und die CI war seit der letzten hungrigen
# Übernahme dran. DER ÄLTESTE, DER NIE HUNGERT, SPERRT NIEMANDEN (1.12. 18:18–18:47, Radeon: drei Lücken gingen an die CI, obwohl
# Einträge seit 17:56 warteten — ein älterer Eintrag ohne erlaubtes Halten, der selbst nie hungrig wird, hielt als „ältester“ jeden
# Jüngeren auf; eine Serie ohne Deckel und ein Lauf der alten Fassung tragen die Zeile nicht)
gs_hungrig() {
    local ich="$GPU_SCHLOSS.vorrang/$GPU_ICH_PID" a f mi mf
    a=$(gs_hunger_seit) && [ "$a" -ge "$GPU_HUNGER_S" ] || return 1
    gs_hunger_darf || return 1
    mi=$(stat -c %Y "$ich")
    for f in "$GPU_SCHLOSS.vorrang"/*; do
        [ -f "$f" ] && [ "$f" != "$ich" ] || continue
        grep -qx "hunger=ja" "$f" 2>/dev/null || continue
        mf=$(stat -c %Y "$f" 2>/dev/null) || continue
        if [ "$mf" -lt "$mi" ] || { [ "$mf" -eq "$mi" ] && [ "${f##*/}" \< "${ich##*/}" ]; }; then
            gs_vorrang_gilt "$f" && return 1
        fi
    done
    gs_ci_war_dran
}
# 0: die Vorfahrt sperrt diesen Versuch — die Nachtruhe immer, Runner.Worker und wartender Hook nie den Hungrigen (GPU_HUNGER=1)
gs_gesperrt() {
    GPU_HUNGER=
    [ -n "$(gs_vorfahrt)" ] || return 1
    gs_nacht && return 0
    gs_hungrig || return 0
    GPU_HUNGER=1
    return 1
}
# nach dem Nehmen: eine hungrige Übernahme setzt die Marke und nennt sich
gs_hunger_nahm() {
    [ -n "$GPU_HUNGER" ] || return 0
    date +%s >"$GPU_SCHLOSS.hunger-letzter"
    echo "$(date +%T) HUNGER: '$1' wartete $(gs_hunger_seit) s — nimmt die Lücke vor dem CI-Job" >&2
    return 0
}
# der Warte-Takt: 1 s, sobald der eigene Eintrag älter als GPU_HUNGER_S ist (die Lücke zwischen zwei CI-Jobs), sonst $1
gs_takt() { local a; a=$(gs_hunger_seit); if [ -n "$a" ] && [ "$a" -ge "$GPU_HUNGER_S" ]; then echo 1; else echo "$1"; fi; }

# älter als der Systemstart (24.10.): die pid kann nach dem Neustart neu vergeben sein und „lebte“ sonst
schloss_vor_neustart() {
    local f=${1:-$GPU_SCHLOSS/besitzer.txt} boot
    boot=$(($(date +%s) - $(cut -d. -f1 /proc/uptime)))
    [ -f "$f" ] && [ "$(stat -c %Y "$f")" -lt "$boot" ]
}
# der Job, den der Läufer gerade fährt: der Name der jüngsten „start ci-runner …“-Zeile von hook.log (beide Hooks schreiben
# „<datum> <zeit> start <ich>: …“); leer ohne Zeile
gs_hook_lauf() { grep -a " start ci-runner " "$GPU_HOOK_LOG" 2>/dev/null | tail -n 1 | tr -d '\r' | sed -n 's/^[0-9-]* [0-9:]* start \(ci-runner [^:]*\): .*/\1/p'; }
# warum ein Halter (besitzer-Datei, Ordner) nicht mehr hält; leer: er hält
# EIN LÄUFER FÄHRT EINEN JOB ZUR ZEIT (10.11., Auftrag gpu-stufe K10): hält „ci-runner A …“ das Schloss, während ein Runner.Worker lebt
# und hook.log einen ANDEREN Job B nennt (B wartet in seinem Start-Hook), ist A tot — der Worker ist B selbst. Ohne die Regel galt
# ein ci-runner-Schloss ohne pid-Zeile (Radeon: 29 Byte, nur Zeile 1) als gehalten, solange B wartete, und niemand brach es
gs_verwaist_grund() {
    local f="$1" d="$2" wer p seit l
    wer=$(head -n 1 "$f" 2>/dev/null | tr -d '\r')
    p=$(gs_pid_von "$f")
    seit=$(stat -c %Y "$f" 2>/dev/null || stat -c %Y "$d" 2>/dev/null || date +%s)
    if schloss_vor_neustart "$f"; then
        echo "älter als der Systemstart"
    elif [ "${wer#ci-runner }" != "$wer" ] && ! gs_worker; then
        echo "ci-runner ohne lebenden Runner.Worker"
    elif [ "${wer#ci-runner }" != "$wer" ] && l=$(gs_hook_lauf) && [ -n "$l" ] && [ "$l" != "$wer" ]; then
        echo "der Läufer fährt '$l'"
    elif [ -n "$p" ] && ! pid_lebt "$p"; then
        echo "Halter pid=$p lebt nicht"
    elif [ -z "$p" ] && [ $(($(date +%s) - seit)) -gt 3600 ]; then
        echo "ohne pid, schweigt seit $((($(date +%s) - seit) / 60)) min"
    fi
}
# (unter dem Tor) besitzer.txt eines Platz-Schlosses nennt einen lebenden Platz-Halter; ohne ihn fällt das Schloss
gs_vertreter() {
    local d=$GPU_SCHLOSS k p q
    [ -f "$d/plaetze" ] || return 0
    p=$(gs_pid_von "$d/besitzer.txt")
    for k in "$d"/platz.*; do
        q=$(gs_pid_von "$k/besitzer.txt")
        [ -n "$q" ] && [ "$q" = "$p" ] && pid_lebt "$q" && return 0
    done
    for k in "$d"/platz.*; do
        q=$(gs_pid_von "$k/besitzer.txt")
        [ -n "$q" ] && pid_lebt "$q" && { cp "$k/besitzer.txt" "$d/besitzer.txt"; return 0; }
    done
    rm -rf "$d"
}
# löst, was verwaist ist: je Platz beim Namen (die Bleibenden behalten ihr Schloss), ein ganzes Schloss nach erneutem Lesen
schloss_verwaist() {
    local d=$GPU_SCHLOSS k g wer
    [ -d "$d" ] || return 0
    if [ -f "$d/plaetze" ]; then
        gs_tor_auf || return 0
        for k in "$d"/platz.*; do
            [ -d "$k" ] || continue
            g=$(gs_verwaist_grund "$k/besitzer.txt" "$k")
            [ -z "$g" ] && continue
            wer=$(head -n 1 "$k/besitzer.txt" 2>/dev/null | tr -d '\r')
            rm -rf "$k"
            echo "$(date +%T) verwaister Platz ${k##*/} '$wer' geloest - $g" >&2
        done
        gs_vertreter
        gs_tor_zu
        return 0
    fi
    wer=$(schloss_erster)
    g=$(gs_verwaist_grund "$d/besitzer.txt" "$d")
    [ -n "$g" ] && [ "$(schloss_erster)" = "$wer" ] && [ ! -f "$d/plaetze" ] && {
        rm -rf "$d"
        GPU_VERWAIST="'$wer' ($g)"
        echo "$(date +%T) VERWAIST: Halter $GPU_VERWAIST tot — Schloss gelöst" >&2
    }
    return 0
}
# DER WARTENDE BRICHT ES (10.11., Gebot 10): löst schloss_verwaist ein ganzes Schloss, versucht der Wartende sofort selbst zu nehmen
# (sein Versuch $1…) und nennt die Übernahme; Vorfahrt (ein CI-Job läuft oder wartet) lässt das Schloss dem Hook. 0: genommen
gs_uebernimm() {
    GPU_VERWAIST=
    schloss_verwaist
    [ -n "$GPU_VERWAIST" ] || return 1
    local w=$GPU_VERWAIST
    GPU_VERWAIST=
    "$@" || return 1
    echo "$(date +%T) VERWAIST: Halter $w tot — Schloss übernommen von '$2'" >&2
}

# ein Versuch, das GANZE Schloss zu nehmen (Zeit-Lauf): 0 genommen
ganz_versuch() {
    gs_gesperrt && return 1
    mkdir "$GPU_SCHLOSS" 2>/dev/null || return 1
    gs_schreib "$GPU_SCHLOSS/besitzer.txt" "$1"
    gs_hunger_nahm "$1"
}
ganz_loesen() { gs_meins "$GPU_SCHLOSS/besitzer.txt" "$1" && [ ! -f "$GPU_SCHLOSS/plaetze" ] && rm -rf "$GPU_SCHLOSS"; return 0; }
# ein Versuch, EINEN von N Plätzen zu nehmen (Bild-Lauf): 0 genommen (GPU_PLATZ = k)
platz_versuch() {
    local n=$1 N=${2:-1} M k
    gs_gesperrt && return 1
    # der Hungrige ist der älteste Eintrag: jüngere halten ihn nie auf
    [ -z "$GPU_HUNGER" ] && gs_vorrang_wartet && return 1
    gs_tor_auf || return 1
    if mkdir "$GPU_SCHLOSS" 2>/dev/null; then
        echo "$N" >"$GPU_SCHLOSS/plaetze"
        mkdir "$GPU_SCHLOSS/platz.1"
        gs_schreib "$GPU_SCHLOSS/platz.1/besitzer.txt" "$n"
        cp "$GPU_SCHLOSS/platz.1/besitzer.txt" "$GPU_SCHLOSS/besitzer.txt"
        GPU_PLATZ=1
        gs_tor_zu
        gs_hunger_nahm "$n"
        return 0
    fi
    # der Hungrige nimmt nur den freien Ordner, nie einen Platz in einem Schloss, das unter der Vorfahrt steht
    if [ -z "$GPU_HUNGER" ] && [ -f "$GPU_SCHLOSS/plaetze" ]; then
        M=$(tr -dc 0-9 <"$GPU_SCHLOSS/plaetze")
        [ -n "$M" ] && [ "$M" -lt "$N" ] && N=$M
        for k in $(seq 1 "$N"); do
            mkdir "$GPU_SCHLOSS/platz.$k" 2>/dev/null || continue
            gs_schreib "$GPU_SCHLOSS/platz.$k/besitzer.txt" "$n"
            touch "$GPU_SCHLOSS/besitzer.txt"
            GPU_PLATZ=$k
            gs_tor_zu
            return 0
        done
    fi
    gs_tor_zu
    return 1
}
platz_loesen() {
    local k=$GPU_PLATZ
    [ -n "$k" ] || return 0
    gs_tor_auf
    gs_meins "$GPU_SCHLOSS/platz.$k/besitzer.txt" "$1" && rm -rf "$GPU_SCHLOSS/platz.$k"
    gs_vertreter
    gs_tor_zu
    GPU_PLATZ=
    return 0
}
# der Halter lebt: besitzer.txt frisch, am Platz-Schloss ein lebender Vertreter
herz_schlag() {
    local p
    if [ -n "$GPU_PLATZ" ]; then
        gs_meins "$GPU_SCHLOSS/platz.$GPU_PLATZ/besitzer.txt" "$1" || return 0
        touch "$GPU_SCHLOSS/platz.$GPU_PLATZ/besitzer.txt"
        p=$(gs_pid_von "$GPU_SCHLOSS/besitzer.txt")
        if [ -z "$p" ] || ! pid_lebt "$p"; then gs_tor_auf && { gs_vertreter; gs_tor_zu; }; fi
        touch "$GPU_SCHLOSS/besitzer.txt" 2>/dev/null
    else
        gs_meins "$GPU_SCHLOSS/besitzer.txt" "$1" && touch "$GPU_SCHLOSS/besitzer.txt"
    fi
    return 0
}

# die Serien der OMEN: das GANZE Schloss, Warten ohne Frist (15 s Takt), mit Vorrang vor neuen Bild-Läufen
schloss_nehmen() {
    local n="$1" w=0
    gs_vorrang "$n"
    until ganz_versuch "$n"; do
        gs_uebernimm ganz_versuch "$n" && break
        [ $w = 0 ] && echo "$(date +%T) GPU-Schloss haelt '$(schloss_erster)' - warte" >&2
        w=1
        sleep "$(gs_takt 15)"
    done
    gs_vorrang_weg
    ci_ruhe
}
# löst nur, wenn Zeile 1 <name> trägt (und ein erneutes Lesen dasselbe zeigt) — nie ein Platz-Schloss
schloss_loesen() { local n="$1"; [ "$(schloss_erster)" = "$n" ] && [ ! -f "$GPU_SCHLOSS/plaetze" ] && [ "$(schloss_erster)" = "$n" ] && rm -rf "$GPU_SCHLOSS"; return 0; }
# CI-Ruhe (16.10.): nach dem Ende eines CI-Jobs räumt der Runner noch auf (Chrome, Upload) — ein Boot, der sofort startet, misst
# dessen CPU-Last mit (bündel4-direkt A2/A3: p95 7,5/7,1 statt 5,3–5,8). Mit dem ganzen Schloss in der Hand 180 s nach dem letzten „ende“.
ci_ruhe() {
    local z t e
    z=$(grep " ende " "$GPU_HOOK_LOG" 2>/dev/null | tail -n 1 | cut -c1-19)
    [ -z "$z" ] && return 0
    t=$(date -d "$z" +%s 2>/dev/null) || return 0
    e=$((180 - ($(date +%s) - t)))
    [ $e -gt 0 ] && { echo "$(date +%T) CI-Ruhe: letzter CI-Job vor $((180 - e)) s zu Ende - warte $e s" >&2; sleep $e; }
    return 0
}
# CPU-RUHE FÜR DIE CI (18.10., Ego-Rot 39102311056/1 fiel mit Rebase + npm ci eines OMEN-Arbeiters zusammen): schwere CPU-Arbeit
# OHNE GPU-Schloss (npm ci, check, playtest, rebase, Auswertungen) wartet, solange ein CI-Job das Schloss hält oder auf es wartet.
cpu_ruhe() {
    local w=0
    while { [ -d "$GPU_SCHLOSS" ] && grep -q "^ci-runner" "$GPU_SCHLOSS/besitzer.txt" 2>/dev/null; } || ci_wartet; do
        [ $w = 0 ] && echo "$(date +%T) CPU-Ruhe: CI-Job '$(cat "$GPU_SCHLOSS/besitzer.txt" 2>/dev/null)' laeuft - warte" >&2
        w=1
        sleep 15
    done
    return 0
}

# DER SELBSTTEST DER HUNGER-REGEL (1.12.): `bash gpu-schloss.sh --selbsttest [<gpu-schloss.sh>]` — je Fall ein eigenes Schloss und
# hook.log in mktemp, als Runner.Worker gilt die laufende bash (GPU_WORKER_BILD), GPU_HUNGER_S=60, Halten 1080 s (Deckel 900 + CI-Ruhe).
# Das Urteil ist, ob EIN Versuch (ganz_versuch / platz_versuch) nimmt, und ob er sich als HUNGER nennt:
#   a  Eintrag 10 s, Worker lebt, Hook wartet       → nimmt nicht (die Vorfahrt unter der Schwelle bleibt)
#   b  Eintrag 120 s, Worker lebt, Hook wartet      → nimmt hungrig, setzt die Marke
#   b2 ein älterer lebender Eintrag daneben          → nimmt nicht (je Lücke nur der älteste)
#   b5 der ältere lebende Eintrag kann nie hungern (ohne Zeile hunger=ja: alte Fassung, Serie ohne Deckel) → nimmt hungrig
#   b3 Bild-Lauf hungrig, Ordner frei                → nimmt hungrig      b4  … ein fremdes Platz-Schloss steht → nimmt nicht
#   c  Nachtruhe                                     → nimmt nicht, auch hungrig
#   d1 Marke jünger als jede „Schloss genommen“-Zeile → nimmt nicht (die CI zuerst)   d2 die CI nahm danach → nimmt hungrig
#   e  ohne GPU_HUNGER_HALT_S (eine Serie ohne Deckel) → nimmt nicht      f  ohne Vorfahrt → nimmt wie bisher
# Mutanten: „Hunger ohne Grenze“ (nur die Schwelle zählt) fällt ROT an b2 c d1 e, „Hunger wirkungslos“ an b b3 b5 d2, „der Älteste sperrt“
# (die Fassung 9e02bb3c: jeder ältere Eintrag zählt) an b5.
if [ "${BASH_SOURCE[0]}" = "$0" ] && [ "$1" = --selbsttest ]; then
    ST_GS=${2:-$0}
    ST_T=$(mktemp -d)
    ST_BILD=bash.exe
    gs_tasklist && ST_BILD=$(tasklist -FI "PID eq $GPU_ICH_PID" -NH 2>/dev/null | awk 'NF { print $1; exit }')
    [ -n "$ST_BILD" ] || ST_BILD=bash.exe
    sleep 600 &
    ST_SCHLAF=$!
    ST_FREMD=$(cat /proc/$ST_SCHLAF/winpid 2>/dev/null || echo $ST_SCHLAF)
    # $1 Datei · $2 Fall · $3 Art ganz|platz · $4 Vorbereitung → eine Zeile „genommen|nein [hunger]“
    st_versuch() {
        local d=$ST_T/$(basename "$1")-$2
        mkdir -p "$d"
        : >"$d/hook.log"
        GPU_SCHLOSS=$d/schloss GPU_HOOK_LOG=$d/hook.log GPU_WORKER_BILD=$ST_BILD GPU_NACHT= GPU_HUNGER_S=60 GPU_HUNGER_HALT_S=1080 ST_FREMD=$ST_FREMD \
            bash -c '. "$1" || exit 9
                ein() { local p=${2:-$GPU_ICH_PID}; mkdir -p "$GPU_SCHLOSS.vorrang"; printf "st-%s\npid=%s\n%s\n" "$p" "$p" "${3:-hunger=ja}" >"$GPU_SCHLOSS.vorrang/$p"; touch -d "@$(($(date +%s) - $1))" "$GPU_SCHLOSS.vorrang/$p"; }
                hook() { echo "$(date -d "@$(($(date +%s) + ${2:-0}))" "+%F %T") start ci-runner 1/1 probe: $1" >>"$GPU_HOOK_LOG"; }
                eval "$3"
                if [ "$2" = ganz ]; then ganz_versuch st-x 2>"$GPU_SCHLOSS.err"; else platz_versuch st-x 2 2>"$GPU_SCHLOSS.err"; fi && r=genommen || r=nein
                grep -q "HUNGER: .st-x. wartete" "$GPU_SCHLOSS.err" 2>/dev/null && [ -f "$GPU_SCHLOSS.hunger-letzter" ] && r="$r hunger"
                echo "$r"' st "$1" "$3" "$4" 2>/dev/null
    }
    ST_FAELLE="a|ganz|nein|ein 10; hook \"wartet auf Schloss von 'x'\"
b|ganz|genommen hunger|ein 120; hook \"wartet auf Schloss von 'x'\"
b2|ganz|nein|ein 120; ein 200 \$ST_FREMD
b5|ganz|genommen hunger|ein 120; ein 200 \$ST_FREMD ohne-hunger
b3|platz|genommen hunger|ein 120
b4|platz|nein|ein 120; mkdir -p \"\$GPU_SCHLOSS/platz.1\"; echo 2 >\"\$GPU_SCHLOSS/plaetze\"; printf 'x\npid=%s\n' \$ST_FREMD >\"\$GPU_SCHLOSS/platz.1/besitzer.txt\"; cp \"\$GPU_SCHLOSS/platz.1/besitzer.txt\" \"\$GPU_SCHLOSS/besitzer.txt\"
c|ganz|nein|GPU_NACHT=0000-2400; ein 120
d1|ganz|nein|ein 120; hook 'Schloss genommen (a)' -100; echo \$((\$(date +%s) - 30)) >\"\$GPU_SCHLOSS.hunger-letzter\"
d2|ganz|genommen hunger|ein 120; echo \$((\$(date +%s) - 30)) >\"\$GPU_SCHLOSS.hunger-letzter\"; hook 'Schloss genommen (a)' 0
e|ganz|nein|ein 120; unset GPU_HUNGER_HALT_S
f|ganz|genommen|GPU_WORKER_BILD=nie-da.exe; ein 10"
    # $1 Datei → die Fälle, die ROT fallen (Leerzeichen); druckt je Fall eine Zeile, wenn $2 = laut; $3: nur diese Fälle. Die Fälle laufen parallel (je
    # eigenes Schloss; tasklist kostet am Laptop 2–3 s je Blick: nacheinander dauerten zehn Fälle 3 min, parallel samt beiden Mutanten 2,6 min)
    st_lauf() {
        local n art soll prep ist rot="" e=$ST_T/erg-$RANDOM p=""
        mkdir -p "$e"
        while IFS='|' read -r n art soll prep; do
            [ -z "$3" ] || case " $3 " in *" $n "*) ;; *) continue ;; esac
            st_versuch "$1" "$n" "$art" "$prep" >"$e/$n" &
            p="$p $!"
        done <<<"$ST_FAELLE"
        wait $p
        while IFS='|' read -r n art soll prep; do
            [ -f "$e/$n" ] || continue
            ist=$(cat "$e/$n")
            if [ "$ist" = "$soll" ]; then [ "$2" = laut ] && echo "  GRÜN $n: $ist" >&2
            else rot="$rot $n"; [ "$2" = laut ] && echo "  ROT  $n: $ist (Soll $soll)" >&2; fi
        done <<<"$ST_FAELLE"
        echo "${rot# }"
    }
    echo "SELBSTTEST HUNGER-REGEL $ST_GS" >&2
    ST_ROT=$(st_lauf "$ST_GS" laut)
    ST_ERG=0
    [ -z "$ST_ROT" ] || ST_ERG=1
    # die Mutanten: eine Kopie mit überschriebener Funktion (später definiert gilt)
    st_mutante() { # $1 Name · $2 Funktion · $3 Soll-ROT (Leerzeichen)
        local m=$ST_T/mutante-$RANDOM.sh r s alle=1
        { cat "$ST_GS"; echo; echo "$2"; } >"$m"
        r=$(st_lauf "$m" still "$3")
        for s in $3; do case " $r " in *" $s "*) ;; *) alle=0 ;; esac; done
        if [ $alle = 1 ]; then echo "  GRÜN Mutante '$1' fällt ROT an: $r" >&2
        else echo "  ROT  Mutante '$1' fällt nur an: ${r:-keinem Fall} (Soll: $3)" >&2; ST_ERG=1; fi
    }
    st_mutante "Hunger ohne Grenze" 'gs_gesperrt() { GPU_HUNGER=; [ -n "$(gs_vorfahrt)" ] || return 1; local a; a=$(gs_hunger_seit) && [ "$a" -ge "$GPU_HUNGER_S" ] || return 0; GPU_HUNGER=1; return 1; }' "b2 c d1 e"
    st_mutante "Hunger wirkungslos" 'gs_hungrig() { return 1; }' "b b3 b5 d2"
    st_mutante "der Älteste sperrt" "$(declare -f gs_hungrig | grep -v 'grep -qx \"hunger=ja\"')" "b5"
    kill $ST_SCHLAF 2>/dev/null
    rm -rf "$ST_T"
    [ $ST_ERG = 0 ] && echo "HUNGER-REGEL GRÜN: 11 Fälle, 3 Mutanten beim Namen" >&2 || echo "HUNGER-REGEL ROT:${ST_ROT:+ Fälle $ST_ROT}" >&2
    exit $ST_ERG
fi
