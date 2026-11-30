#!/bin/bash
# halt.sh — DER WECHSEL DER SITZUNG an der Stations-Grenze (gesourct; Auftrag koordination auftrag/2411-omen-platte.md Schnitt 2; Befund
# 11:59–12:20: der Platten-Dienst beendete die Landungs-Schleife mit `start.sh --stopp landung`, start.sh startete sie bei liegender Flagge
# nicht neu, und KEINER schrieb den Puls GEHALTEN — das Wechsel-Skript wartete blind 19 min). Der Wechsel wartet nie blind: GEHALTEN im
# Puls · die Schleife lebt nicht (MSYS-PID tot) · der Runden-Kopf wechselte — gilt sofort als gehalten (laut); trägt die Schleife 60 s
# keine Station (kein Kind), gilt es nach 60 s (laut). Die Flagge trägt ihre Setz-Zeit; älter als 20 min ohne lebende Schleife ist sie
# verwaist und fällt laut (`halt_verwaist`, vor jedem Legen).
# DER LEERE BESITZER (Koordinator 12:48): wartet die Station in `cpu_ruhe` auf „CI-Job ''“ (p3/gpu-schloss.sh:20 `ci_wartet` liest nur die
# letzte Zeile des Hook-Logs; ein hängender Job ließ dort „wartet auf Schloss“ stehen, :64–66 wartet ohne Frist), wartet sie auf niemanden:
# nach 60 s laut, die Flagge fällt, kein Handlauf (Exit 2) — der Aufrufer setzt später neu an.
# halt_legen <name> · halt_warten (0 gehalten · 1 Frist/Flagge fort · 2 leerer Besitzer; 1 und 2 nehmen die Flagge) · halt_frist <name> <s> · halt_nehmen
HZ=${HALT_Z:-/c/Users/micha/Desktop/AnazhRealm-OMEN/p3/dienst-omen/zustand}
HSTART=${HALT_START:-/c/Users/micha/Desktop/AnazhRealm-OMEN/p3/dienst-omen/start.sh}
HKLON=${HALT_KLON:-/c/Users/micha/Desktop/AnazhRealm-OMEN/AnazhRealm-mess}
HSTILL=${HALT_STILL_S:-60}; HMAX=${HALT_MAX_S:-2700}; HTAKT=${HALT_TAKT_S:-5}; HVERWAIST=${HALT_VERWAIST_S:-1200}
hlaut() { echo "$(date +%T) LAUT: $*"; }
hkopf() { [ -n "$HALT_KOPF_DATEI" ] && { cat "$HALT_KOPF_DATEI"; return; }; git -C "$HKLON" show refs/runde/koord:zug/runde.txt 2>/dev/null | awk '$1 == "runde" { print $4; exit }'; }
hmpid() { local m; read -r m <"$HZ/landung.mpid" 2>/dev/null; echo "$m"; }
hlebt() { local m; m=$(hmpid); [ -n "$m" ] && [ -d "/proc/$m" ]; }
# ein Kind der Schleife (ihre Station): je Prozess die Eltern-PID gelesen, ohne Fork (ein `cat` je Prozess trug 5 s je Frage)
hkind() { local m p pp; m=$(hmpid); for p in /proc/[0-9]*; do read -r pp <"$p/ppid" 2>/dev/null && [ "$pp" = "$m" ] && return 0; done; return 1; }
hflagge() { printf 'gesetzt %s · verwaist ab %s · Handlauf %s · PID %s\n' "$(date '+%F %T')" "$(date -d "+${2:-20} min" '+%F %T')" "$1" "$(cat /proc/$$/winpid)" >"$HZ/landung.halt"; }
halt_verwaist() {
    [ -f "$HZ/landung.halt" ] || return 0
    local alt=$(($(date +%s) - $(date -r "$HZ/landung.halt" +%s)))
    [ $alt -ge "$HVERWAIST" ] && ! hlebt || return 0
    hlaut "landung.halt verwaist ($(cut -c1-90 "$HZ/landung.halt"), $alt s alt, keine lebende Schleife) — fällt"; halt_nehmen
}
halt_legen() { halt_verwaist; HNAME=$1; hflagge "$1" 20; HKOPF0=$(hkopf); echo "$(date +%T) halt gelegt ($HNAME, Runden-Kopf ${HKOPF0:0:8})"; }
halt_warten() {
    local t0=$(date +%s) s0="" l0=""
    while :; do
        [ -f "$HZ/landung.halt" ] || { hlaut "die Flagge ist fort, bevor die Liste hielt — kein Handlauf"; return 1; }
        grep -q GEHALTEN "$HZ/landung.puls" 2>/dev/null && { echo "$(date +%T) gehalten (Puls)"; return 0; }
        hlebt || { hlaut "Wechsel ohne Puls: die Landungs-Schleife (MSYS $(hmpid)) lebt nicht — Puls: $(cut -c1-90 "$HZ/landung.puls" 2>/dev/null)"; return 0; }
        local k; k=$(hkopf); [ -n "$k" ] && [ "$k" != "$HKOPF0" ] && { hlaut "Wechsel ohne Puls: der Runden-Kopf wechselte ${HKOPF0:0:8} → ${k:0:8}"; return 0; }
        if grep -q "CPU-Ruhe: CI-Job '' laeuft" "$HZ/landung.puls" 2>/dev/null; then l0=${l0:-$(date +%s)}; [ $(($(date +%s) - l0)) -ge "$HSTILL" ] && { hlaut "Wechsel ohne Puls nach $HSTILL s: die Station wartet in cpu_ruhe auf einen leeren Besitzer (p3/gpu-schloss.sh:20/64–66) — kein Handlauf, die Flagge fällt"; halt_nehmen; return 2; }; else l0=""; fi
        if hkind; then s0=""; else s0=${s0:-$(date +%s)}; [ $(($(date +%s) - s0)) -ge "$HSTILL" ] && { hlaut "Wechsel ohne Puls nach $HSTILL s: die Schleife trägt keine Station"; return 0; }; fi
        [ $(($(date +%s) - t0)) -ge "$HMAX" ] && { hlaut "nach $HMAX s nicht gehalten — die Flagge wird genommen, kein Handlauf"; halt_nehmen; return 1; }
        sleep "$HTAKT"
    done
}
halt_frist() { hflagge "$1" $((($2 + 59) / 60)); }
halt_nehmen() {
    rm -f "$HZ/landung.halt"; bash "$HSTART" 2>&1 | grep -E "^ *landung" | head -1 | cut -c1-140
    local t0=$(date +%s); until grep -q "misst" "$HZ/landung.puls" 2>/dev/null && [ "$HZ/landung.puls" -nt "$HZ/landung.mpid" ]; do
        sleep "$HTAKT"; [ $(($(date +%s) - t0)) -ge "${HALT_NEHMEN_S:-180}" ] && { hlaut "die Liste misst ${HALT_NEHMEN_S:-180} s nach dem Nehmen nicht: $(cut -c1-120 "$HZ/landung.puls" 2>/dev/null)"; return 1; }; done
    echo "$(date +%T) Flagge genommen, $(cut -c1-110 "$HZ/landung.puls")"
}
