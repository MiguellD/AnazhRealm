// schwer.cjs — der Node-Leib des Hand-Slots (grenze.sh ruft node mit Argumenten): fährt schwer.sh, Ausgabe durch
const { spawnSync } = require("child_process");
const r = spawnSync("C:/Program Files/Git/bin/bash.exe", [process.argv[2]], { stdio: "inherit" });
console.log("✅ schwer.sh rc " + r.status + (r.error ? " " + r.error.message : ""));
process.exit(r.status || 0);
