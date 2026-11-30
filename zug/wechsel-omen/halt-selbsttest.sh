#!/bin/bash
# halt-selbsttest.sh — die Fälle des Wechsels an einem falschen Zustand (nie am Dienst); die Mutante (das alte blinde Warten auf
# GEHALTEN) hängt am Fall „Schleife tot“
S=$(cd "$(dirname "$0")" && pwd); T=$S/halt-test; rm -rf $T; mkdir -p $T
export HALT_Z=$T HALT_KOPF_DATEI=$T/kopf HALT_STILL_S=2 HALT_TAKT_S=1 HALT_MAX_S=4 HALT_NEHMEN_S=4 HALT_START=$T/start.sh
cat > $T/start.sh <<EOS
#!/bin/bash
sleep 30 >/dev/null 2>&1 & echo \$! > $T/landung.mpid; sleep 1; echo "x Runde 20 misst daee7541 (0/9)" > $T/landung.puls
EOS
. $S/halt.sh
rot=0
fall() { local soll=$1 grenze=$2 name=$3; shift 3; local t=$(date +%s); "$@" > $T/aus.txt 2>&1; local e=$?; local d=$(( $(date +%s) - t ))
  if [ $e = $soll ] && [ $d -le $grenze ]; then echo "OK  $name (Exit $e, $d s): $(tail -1 $T/aus.txt | cut -c10-130)"; else echo "ROT $name (Exit $e Soll $soll, $d s > $grenze?): $(tail -1 $T/aus.txt | cut -c1-130)"; rot=1; fi; }
schleife() { bash -c 'sleep 40 & wait' >/dev/null 2>&1 & echo $! > $T/landung.mpid; sleep 1; }
neu() { echo daee7541 > $T/kopf; echo "x Runde 20 misst daee7541 (3/9)" > $T/landung.puls; schleife; halt_legen test >/dev/null; }
neu; echo "x GEHALTEN (landung.halt)" > $T/landung.puls;                         fall 0 2 "Puls GEHALTEN" halt_warten
neu; kill $(cat $T/landung.mpid); sleep 1;                                        fall 0 2 "Schleife tot" halt_warten
neu; echo 5ef0404b > $T/kopf;                                                     fall 0 2 "Kopf gewechselt" halt_warten
neu; kill $(cat $T/landung.mpid); sleep 40 >/dev/null 2>&1 & echo $! > $T/landung.mpid; fall 0 4 "Schleife ohne Station (Frist 2 s)" halt_warten
neu;                                                                              fall 1 9 "Station läuft, Frist 4 s" halt_warten
[ -f $T/landung.halt ] && { echo "ROT die Frist ließ die Flagge liegen"; rot=1; } || echo "OK  die Frist nahm die Flagge"
neu; rm -f $T/landung.halt;                                                       fall 1 2 "Flagge fort" halt_warten
neu; grep -q "^gesetzt 20[0-9-]* [0-9:]* · verwaist ab 20[0-9-]* [0-9:]* · Handlauf test · PID [0-9]" $T/landung.halt && echo "OK  die Flagge trägt: $(cut -c1-100 $T/landung.halt)" || { echo "ROT Flagge ohne Zeiten: $(cat $T/landung.halt)"; rot=1; }
fall 0 4 "Nehmen: die Liste misst" halt_nehmen
neu; kill $(cat $T/landung.mpid); sleep 1; touch -d "-21 min" $T/landung.halt;  fall 0 8 "Flagge 21 min, Schleife tot" halt_verwaist
[ -f $T/landung.halt ] && { echo "ROT die verwaiste Flagge liegt"; rot=1; } || echo "OK  die verwaiste Flagge fiel"
neu; touch -d "-21 min" $T/landung.halt;                                          fall 0 2 "Flagge 21 min, Schleife lebt" halt_verwaist
[ -f $T/landung.halt ] && echo "OK  die Flagge der lebenden Schleife bleibt" || { echo "ROT die Flagge der lebenden Schleife fiel"; rot=1; }
neu; touch -d "-5 min" $T/landung.halt; kill $(cat $T/landung.mpid); sleep 1;   fall 0 2 "Flagge 5 min, Schleife tot" halt_verwaist
[ -f $T/landung.halt ] && echo "OK  die junge Flagge bleibt" || { echo "ROT die junge Flagge fiel"; rot=1; }
neu; echo "x Runde 20 misst daee7541 (0/9): 12:24:50 CPU-Ruhe: CI-Job '' laeuft - warte" > $T/landung.puls; fall 2 9 "leerer Besitzer (Frist 2 s)" halt_warten
[ -f $T/landung.halt ] && { echo "ROT der leere Besitzer ließ die Flagge liegen"; rot=1; } || echo "OK  der leere Besitzer nahm die Flagge"
blind() { until grep -q GEHALTEN $HZ/landung.puls; do sleep 1; done; }
neu; kill $(cat $T/landung.mpid); sleep 1; timeout 5 bash -c "$(declare -f blind); HZ=$T blind"; [ $? = 124 ] && echo "OK  Mutante (blindes Warten) hängt am Fall „Schleife tot“" || { echo "ROT Mutante hielt"; rot=1; }
[ $rot = 0 ] && echo "SELBSTTEST GRÜN" || echo "SELBSTTEST ROT"
