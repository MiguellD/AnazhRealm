#!/bin/bash
# vor-richter.sh <bahn> <kopf40> [kennung,kennung] — DER VOR-RICHTER: der Stations-Kandidat der Bahn im Kopf (cloud-post/<bahn>-station/*.diff,
# neu gegenüber origin/main) über dem Stand von punkte-maschine AM KOPF an der Radeon, VOR Stempel und Landung. Bucht nicht, setzt nicht.
# stdout je Station „VOR-RICHTER <kennung> <GRÜN|ROT|UNGEMESSEN> · <Zahl oder Grund>“, zuletzt „VOR-RICHTER ENDE <n grün>/<m> · <s> s“.
# Exit 0 alle grün · 1 mindestens eine ROT · 2 kein Kandidat / Anspruch nicht lesbar / Kandidat passt nicht (Datei beim Namen) · 3 Werkzeug,
# Deckel (VR_DECKEL_S, Vorgabe 900) oder UNGEMESSEN. Die Logik und ihre Regeln: vor-richter.cjs daneben (Kopf-Kommentar).
# Nie unter gpu-lauf.sh rufen — punkte.cjs nimmt das GPU-Schloss selbst.
export MSYS_NO_PATHCONV=1
exec node "$(dirname "$0")/vor-richter.cjs" "$@"
