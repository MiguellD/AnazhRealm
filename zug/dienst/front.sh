#!/bin/bash
# front.sh — DIE FRONT DER RUNDE, EINE Quelle für beide Mess-Dienste (wird gesourct: landung-dienst.sh der OMEN, radeon-dienst.sh des
# Laptops; Koordinator 24.11.). Befund: nach den neun Runden-Sprüngen des 24.11. begann die Radeon 23 · 10 · 6 · 23 · 48 · 13 · 22 · 37 ·
# 59 min später zu messen — 241 min Leerlauf des schnellen Mess-Geräts (≈ 390 Stationen zu 37 s), weil sie „nach dem Gesetz“ auf die
# Liste der GTX wartete. Die Liste der GTX ist aber eine FUNKTION von Stand, den beide Geräte haben: die Tafel der Karte 2 im Baum von
# punkte-maschine, die Karte und die Ansprüche am koordination-Stand der Runde, die Mess-Dateien beider Geräte. Hier steht sie EINMAL:
#   front_bauen <geraet> <messung-dir> <kopf> → FRONT = "<vorn K1–K3>|<Schwanz K4–K6>" (runde.cjs reihe), FRONT_TEXT = die Zahl je
#   Schritt (Quelle → ohne /band → Reihe) mit Exit; Rückgabe ≠ 0, wenn ein Schritt scheiterte oder die Reihe keine Station trägt.
# Die OMEN friert damit ihre eigene Liste ein; die Radeon baut damit die Front der GTX SELBST, solange die GTX am Kopf noch keine trägt.
# Erwartet vom Rufer: PM (Baum von punkte-maschine mit vision/richter-tafel.json), RUNDE_REPO (der Klon, dessen refs/runde/koord
# `runde.cjs lies` eben holte), S (Zustand: listen/), L (Log) und die Funktion runde (node runde.cjs mit dem Log des Dienstes).
zahl() { echo "$1" | tr ',|' '\n\n' | grep -c .; }
# DIE LISTE REIST ALS DATEI (Koordinator 19.11. 05:54; Fund beim Live-Gang: „node: Argument list too long“ — 1 428 Stationen ≈ 50 000
# Zeichen als EIN Argument über der Windows-Grenze 32 767; die Kette lief leer weiter bis `laeuft 0/0 … liste |`). liste_datei <name>
# <liste> schreibt die Liste nach $S/listen/<name>.txt (printf ist eingebaut: kein exec) und nennt „@<datei>“ — so heißt jedes
# Listen-Argument an node (runde.cjs offen · reihe · teile · stand --liste · faelle · kappe) und an kandidat.sh. Unbegrenzt lang reist
# eine Liste nie in argv oder Umgebung; ein Teil (runde.cjs teile/kappe: ≤ 8 000 Zeichen) darf es.
liste_datei() { mkdir -p "${S:?}/listen" && printf '%s\n' "$2" >"$S/listen/$1.txt" && echo "@$S/listen/$1.txt"; }
# DIE KARTE 2 (15.11.): die Stationen der Tafel Station → Sprosse (vision/richter-tafel.json im Baum von punkte-maschine) mit einer
# Zeile „gleich“ — nur sie schreiben eine Akte —, je einmal, mit Komma; leer, wenn der Baum keine Tafel trägt.
karte2_nur() {
    [ -f "$PM/vision/richter-tafel.json" ] || return 0
    node -e 'const t=require(process.argv[1]);const z=Object.values(t).find((v)=>v&&typeof v==="object"&&Object.values(v).some((e)=>e&&e.station));console.log([...new Set(Object.values(z||{}).filter((e)=>e&&e.richter==="gleich").map((e)=>e.station).filter(Boolean))].join(","))' "$(cygpath -m "$PM/vision/richter-tafel.json")" 2>/dev/null | tr -d '\r'
}
# DIE RUNDE MISST, WAS SICH BEWEGT HAT (Koordinator 1.12., Wort des Schöpfers: „wir messen viel zu viel, nicht so viel wie nötig“).
# Runde 63 am ff161c95 trug 229 Stationen nach einer Landung: jede Station mit Richter, auch die, deren Gesetz der Zug nicht anfasste —
# sie messen denselben Wert noch einmal. Mit dem Gerät (front_bauen reicht es) ist die Quelle die Tafel, geschnitten mit (a) den
# offenen Bestellungen (zug/anspruch.txt) und (b, c) `runde.cjs bewegt`: ohne Urteil dieses Geräts (die Front-Sprosse ohne Akte) oder
# Gesetz (pfad) im Diff altes main (der Kopf der vorigen Runde, zug/runde.txt vorher) ↔ Kopf bzw. k2-Datei nach
# dem jüngsten Urteil angefasst. Alles andere fährt nicht. Scheitert bewegt, ist die Liste ROT (Exit 1),
# nie still die ganze Tafel. Ohne Gerät (ein alter Rufer) die ganze Tafel wie bisher. Beweis: bash front.sh --selbsttest (und der Fall
# BEWEGT in `node runde.cjs selbsttest`). Nicht gtx-nutzen: die volle Trocken-Buchung über alle Mess-Köpfe brach an der OMEN am
# 1.12. nach 87 s („Cannot create a string longer than 0x1fffffe8“, R6-Speicher kalt: 13 929 Datei-Paare an 435 Köpfen).
liste_schnitt() { # <tafel-datei> <bewegt-datei> <anspruch-datei> → die Stationen der Tafel, die bestellt oder bewegt sind
    node -e 'const fs=require("fs"),L=(f)=>fs.readFileSync(f,"utf8").split(/[,\r\n\t ]+/).filter(Boolean),[t,n,a]=process.argv.slice(1),N=new Set(L(n)),A=new Set();for(const z of fs.readFileSync(a,"utf8").split(/\r?\n/)){if(/^[ \t]*#/.test(z))continue;const s=z.trim(),i=s.indexOf(" ");if(i>0)for(const id of s.slice(i+1).split(/[,\t ]+/))if(id)A.add(id)}console.log(L(t).filter((id)=>N.has(id)||A.has(id)||A.has(id.replace(/^karte2\./,""))).join(","))' "$(cygpath -m "$1")" "$(cygpath -m "$2")" "$(cygpath -m "$3")" | tr -d '\r'
}
liste_quelle() { # <kopf> [<geraet> <messung-dir> [<altes main|->]] → die Stationen der Runde (vor /band und Reihe); setzt QUELLE (ohne Tafel: gtx-nutzen)
    local a o
    a=$(karte2_nur)
    if [ -n "$a" ] && [ -n "$2" ]; then
        liste_datei tafel "$a" >/dev/null || return 1
        # der Kopf der Runde steht im Spiel-Klon, BEVOR bewegt ihn liest (2.12., OMEN: nach dem SPRUNG stand die Liste 15 min
        # ROT, weil der Dienst main im Mess-Klon nicht holt — bewegt fand den Kopf nicht). Fehlt er, holt der Schnitt main.
        git -C "$RUNDE_REPO" cat-file -e "$1^{commit}" 2>/dev/null || git -C "$RUNDE_REPO" fetch -q origin main 2>/dev/null || :
        if ! o=$(runde bewegt "$3" "$2" "@$S/listen/tafel.txt" --kopf "$1" ${4:+--vorher "$4"} --spiel "$RUNDE_REPO" --punkte "$PM/meisterkarte-quelle/punkte"); then
            QUELLE="der Tafel ∩ (Bestellung ∪ bewegt) — runde.cjs bewegt ROT"; return 1
        fi
        liste_datei bewegt "$o" >/dev/null || return 1
        QUELLE="der Tafel der Karte 2 ($(zahl "$a")) ∩ (Bestellung ∪ $2 bewegt: $(zahl "$o"))"
        liste_schnitt "$S/listen/tafel.txt" "$S/listen/bewegt.txt" "$(anspruch_datei)"
        return
    fi
    if [ -n "$a" ]; then QUELLE="der Tafel der Karte 2 (Zeilen gleich)"; echo "$a"; return; fi
    QUELLE=gtx-nutzen
    (cd "$PM/meisterkarte-quelle/punkte" && timeout 900 node punkte.cjs gtx-nutzen --kopf "$1" 2>>"$L" | sed -n 's/^nur=//p' | tr -d '\r')
}
# ohne_band <liste> — Koordinator K10, 10.11. 13:25: nur die Stationen, die /band brauchen (profiband.*), ruhen; die übrigen mit Komma auf
# stdout, die ruhenden nach $L (bis 24.11. das Werkzeug n0611/stufe/ohne-band.cjs der OMEN — die Radeon hatte es nicht)
ohne_band() {
    printf '%s\n' "$1" | tr ', \t\r' '\n\n\n\n' | awk -v lf="$L" 'NF { if (/^profiband\./) r = r (r == "" ? "" : ", ") $0; else print } END { print "ruhen (brauchen /band): " (r == "" ? "keine" : r) >>lf }' | paste -sd, -
}
# anspruch_datei — zug/anspruch.txt (K1 der Reihe: die Stationen, die ein Zweig beim Stempel beansprucht; Schreiber ist der Koordinator)
# am eben geholten koordination-Stand (runde lies holt ihn nach refs/runde/koord); fehlt sie: leer → der Pfad
anspruch_datei() { mkdir -p "${S:?}/listen" && { git -C "$RUNDE_REPO" show refs/runde/koord:zug/anspruch.txt >"$S/listen/anspruch.txt" 2>/dev/null || : >"$S/listen/anspruch.txt"; } && echo "$S/listen/anspruch.txt"; }
# karte_datei — vision/meisterkarte-2.json am koordination-Stand der Runde (die Front: runde.cjs reihe --karte); fehlt sie, bleibt die
# Datei leer und die Reihe bricht mit Exit 6 beim Namen (LISTE ROT beim Rufer) — nie still die ganze Tafel
karte_datei() { mkdir -p "${S:?}/listen" && { git -C "$RUNDE_REPO" show refs/runde/koord:vision/meisterkarte-2.json >"$S/listen/karte.json" 2>/dev/null || : >"$S/listen/karte.json"; } && echo "$S/listen/karte.json"; }
# front_bauen <geraet> <messung-dir> <kopf> [<altes main>] — die Kette Quelle → ohne /band → runde.cjs reihe (die Front der Karte 2, die Klassen K1–K6
# aus den Mess-Dateien beider Geräte in <messung-dir>); setzt FRONT, FRONT_TEXT, FRONT_QUELLE_N, FRONT_BAND_N (ohne Unter-Shell rufen)
front_bauen() {
    local ra rb rr a b kd
    mkdir -p "${S:?}/listen"
    liste_quelle "$3" "$1" "$2" "${4:-}" >"$S/listen/quelle.txt" # ohne Unter-Shell: QUELLE bleibt gesetzt; mit dem Gerät: der Schnitt (oben)
    ra=$?
    a=$(<"$S/listen/quelle.txt")
    b=$(ohne_band "$a")
    rb=$?
    kd=$(karte_datei)
    FRONT=$(runde reihe "$2" "$1" "$(liste_datei reihe "$b")" ${kd:+--karte "$kd"} --anspruch "$(anspruch_datei)")
    rr=$?
    FRONT_QUELLE_N=$(zahl "$a") FRONT_BAND_N=$(zahl "$b")
    FRONT_TEXT="Quelle ${QUELLE:-?} $FRONT_QUELLE_N (Exit $ra), ohne /band $FRONT_BAND_N (Exit $rb), Reihe $(zahl "$FRONT") (Exit $rr)"
    [ $ra = 0 ] && [ $rb = 0 ] && [ $rr = 0 ] && [ "$(zahl "$FRONT")" != 0 ]
}
# DER SELBSTTEST DES SCHNITTS (bash front.sh --selbsttest, kein Netz, keine GPU): ein Sandkasten-PM mit der Tafel a · b · c · d (Zeilen
# „gleich“) und einem punkte.cjs, das „nur=b“ nennt (b: die Front-Sprosse ohne Akte); zug/anspruch.txt bestellt c. Die Quelle mit Gerät
# trägt b,c — a (gemessen, Gesetz unbewegt) und d fallen heraus; ohne Gerät die ganze Tafel; ein punkte.cjs ohne Zeile nur= ist ROT.
# Die Mutante (der Schnitt ohne nutzen: jede Station der Tafel) muss im Selbsttest ROT stehen.
front_selbsttest() { # der Schnitt an einer Attrappe: Tafel a b c d, bewegt nennt b (die Front-Sprosse ohne Akte), c ist bestellt
    local T f=0 q
    T=$(mktemp -d); mkdir -p "$T/pm/vision" "$T/s"
    printf '{"zeilen":[%s]}\n' '{"station":"karte2.x.a#1","richter":"gleich"},{"station":"karte2.x.b#1","richter":"gleich"},{"station":"karte2.x.c#1","richter":"gleich"},{"station":"karte2.x.d#1","richter":"gleich"}' >"$T/pm/vision/richter-tafel.json"
    printf '# Kommentar karte2.x.d#1\n  # eingerückt karte2.x.a#1\nzweig-c karte2.x.c#1\n' >"$T/anspruch.txt"
    (
        PM=$T/pm S=$T/s L=$T/log RUNDE_REPO=$T
        runde() { [ "$1" = bewegt ] || return 9; [ -n "${BEWEGT_ROT:-}" ] && return 1; case " $* " in *" --vorher v1 "*) echo "karte2.x.b#1" ;; *) echo "karte2.x.b#1,karte2.x.a#1" ;; esac; }
        anspruch_datei() { echo "$T/anspruch.txt"; }
        [ "${FRONT_MUTANTE:-}" = ohne-bewegt ] && liste_schnitt() { tr '\n' ',' <"$1" | sed 's/,$//'; echo; }
        q=$(liste_quelle kopf gtx "$T/messung" v1) && [ "$q" = "karte2.x.b#1,karte2.x.c#1" ] || { echo "ROT: mit Gerät und altem main „$q“, Soll karte2.x.b#1,karte2.x.c#1 (a und d ruhen)"; exit 1; }
        q=$(liste_quelle kopf gtx "$T/messung") && [ "$q" = "karte2.x.a#1,karte2.x.b#1,karte2.x.c#1" ] || { echo "ROT: ohne altes main „$q“, Soll karte2.x.a#1,karte2.x.b#1,karte2.x.c#1 (--vorher reist nicht mit)"; exit 1; }
        q=$(liste_quelle kopf) && [ "$(zahl "$q")" = 4 ] || { echo "ROT: ohne Gerät „$q“, Soll die ganze Tafel (4)"; exit 1; }
        BEWEGT_ROT=1 liste_quelle kopf gtx "$T/messung" v1 >/dev/null && { echo "ROT: bewegt scheiterte, die Liste blieb"; exit 1; }
        exit 0
    ) || f=1
    rm -rf "$T"
    return $f
}
if [ "${BASH_SOURCE[0]}" = "$0" ] && [ "$1" = --selbsttest ]; then
    front_selbsttest || { echo "SELBSTTEST ROT (der Schnitt)"; exit 1; }
    FRONT_MUTANTE=ohne-bewegt front_selbsttest >/dev/null && { echo "SELBSTTEST ROT: die Mutante ohne den Schnitt bleibt grün"; exit 1; }
    echo "SELBSTTEST GRÜN — die Front-Sprosse ohne Akte (bewegt) und die Bestellung bleiben, die unbewegten fallen heraus (auch hinter #-Kommentaren); das alte main reist als --vorher; ohne Gerät die ganze Tafel; bewegt ROT → Liste ROT; die Mutante ohne den Schnitt ROT"
    exit 0
fi
