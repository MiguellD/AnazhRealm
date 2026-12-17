# zeig.sh <query> <datei> : laedt die Seite mit Adresse (ui=0), wartet auf Bau, Bildschirmfoto
cd "$(dirname "$0")"
node cdp.cjs goto "http://localhost:4731/artifacts/entwurf/bodenhaut/index.html?ui=0&$1" >/dev/null
sleep 4
node cdp.cjs eval "await new Promise(r=>{const f=()=>studio.werk?setTimeout(r,2500):setTimeout(f,200);f();}); return document.getElementById('hud').textContent"
node cdp.cjs shot "$2"
