#!/bin/bash
# SessionStart-Hook fuer Claude Code on the web.
#
# Web-Sessions klonen das Repo frisch in einen ephemeren Container -- ohne
# diesen Hook fehlt node_modules, und lint / format:check / audit:strict /
# playtest sind erst nach manuellem `npm install` lauffaehig.
#
# Der Hook installiert die npm-devDependencies (eslint, prettier, puppeteer
# inkl. Chromium). Die Vendor-Libs (Three.js, Ammo.js) liegen in vendor/ und
# sind im Repo eingecheckt -- dafuer ist kein Install noetig.
set -euo pipefail

# Nur in der Remote-/Web-Umgebung laufen. Lokal hat der Entwickler
# node_modules bereits, ein erneuter Install waere unnoetig.
# DAS ERWACHEN (lokal, 9.12., Schoepfer: "jeder neue account, bei jedem wechsel die hook verloren, oder durch das system
# automatisch in den jeweiligen koordinator integriert?"): jede Sitzung in diesem Klon -- neues Konto, Fortsetzung, nach dem
# Verdichten -- beginnt mit dem Brief des Koordinators aus der Werkbank (Rolle und Buecher, die acht Punkte, die Linie, die
# Tuer mit ihrem roten Banner, die Macher mit Buchstabe) und dem Selbsttest der Wand kein-umweg. Nichts Zweites: der Brief
# ist `werkbank.cjs brief koordinator`, hier bekommt er nur seinen Leser. Faellt nie zu: kommt der Brief nicht, sagt es der
# Start beim Namen und die Sitzung beginnt trotzdem.
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
    cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
    set +e
    echo "ERWACHEN -- die Wand: $(node .claude/hooks/kein-umweg.cjs --selbsttest 2>&1 | head -2 | tr '\n' ' ')"
    timeout 20 git fetch -q origin welt koordination 2>/dev/null
    WERKBANK_AUTOR=koordinator timeout 70 node scripts/werkbank.cjs brief koordinator 2>&1
    e=$?
    if [ "$e" -ne 0 ] && [ "$e" -ne 1 ]; then
        echo "ERWACHEN: der Brief des Koordinators kam nicht (Exit $e, Frist 70 s) -- zieh ihn selbst: node scripts/werkbank.cjs brief koordinator"
    fi
    exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-.}"

echo "[session-start] npm install ..."
npm install
echo "[session-start] Dependencies bereit -- lint / format:check / audit:strict / playtest sind lauffaehig."
