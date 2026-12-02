#!/bin/bash
# bild.sh (unter p3/gpu-lauf.sh): EIN Bild dorf@0.34 am main 6fe56b14 wie die CI-Probe (bild_probe, gpu-probe.yml), 1920×1080, + der Strahl am Pixel 400/500
O=/tmp/fr/db; cd /c/Users/micha/Desktop/AnazhRealm-OMEN/n0112-sg || exit 1; W=4791; ort=dorf; uhr=0.34
sag() { echo "$(date +%T) $*" | tee -a $O/bild.log; }
sag "START am $(git log -1 --format=%h)"
node scripts/werkbank.cjs start --port $W --ort $ort --fenster 1920x1080 > $O/werkbank.log 2>&1 &
wb=$!
for i in $(seq 1 120); do grep -q "WERKBANK bereit" $O/werkbank.log && break; kill -0 $wb 2>/dev/null || break; sleep 3; done
grep -q "WERKBANK bereit" $O/werkbank.log || { sag "ROT Werkbank kam nicht: $(tail -c 300 $O/werkbank.log|tr '\n' ' ')"; kill $wb; exit 1; }
sag "bereit"
timeout 600 node scripts/werkbank.cjs umstellen --ort $ort --port $W > $O/umstellen.json 2>&1; sag "umstellen rc $?"
d=$(node -e 'const u = require(process.argv[2]), o = require("./spec/profiband/haushalt.json").messorte.find((x) => x.id === process.argv[1]); const [s, b] = [u.spieler || o.spieler, u.blick || o.blick]; console.log(Math.hypot(b[0] - s[0], b[1] - s[1]).toFixed(1))' $ort "$(cygpath -w $O/umstellen.json)")
kam=$(node scripts/werkbank.cjs eval "for (let i = 0; i < 30; i++) r._loopCamera(performance.now() + i * 100); const c = r.state.camera; const v = c.getWorldDirection(new T.Vector3()).multiplyScalar($d).add(c.position); return [c.position.x, c.position.y, c.position.z, v.x, v.y, v.z].map((x) => x.toFixed(2)).join(' ');" --port $W | sed -n 's/.*"ergebnis": "\(.*\)".*/\1/p')
sag "Kamera ($d m): $kam"
timeout 300 node scripts/werkbank.cjs bild $kam --wahl 0 --w 1920 --h 1080 --datei "$(cygpath -w $O/dorf-034-6fe56b14.png)" --port $W --uhr $uhr --ort $ort > $O/bild.json 2>&1; sag "bild rc $? · $(grep -oE '"(abnahme|fehler|gesamtMs)": [^,]*' $O/bild.json | tr '\n' ' ')"
sed "s|__KAM__|$kam|" $O/pick.js > $O/pick-k.js
timeout 300 node scripts/werkbank.cjs eval "$(cat $O/pick-k.js)" --port $W > $O/pick.json 2>&1; sag "Strahl rc $?"
timeout 120 node scripts/werkbank.cjs stop --port $W > /dev/null 2>&1; wait $wb; sag "ENDE"
