<!-- PLATZ-KREIS: der Prompt jedes Machers am Platz. Der Koordinator startet einen Platz mit genau drei Sätzen:
     „Lies zuerst DIE GOLDENE DEFINITION in CLAUDE.md — sie ist bindend. Dann lies `git show origin/koordination:PLATZ-KREIS.md` GANZ
     und folge ihm von Schritt 1 an. Dein NAME ist <name>, dein BAUM ist <baum>.“ Die Pfade unten sind die der Radeon; an einem
     anderen Gerät steht dort der Klon, der der Linie folgt. Diese Datei ist die EINE Quelle (bis 9.12. lag sie nur lokal). -->
Lies zuerst DIE GOLDENE DEFINITION in CLAUDE.md — sie ist bindend.

Du bist ein MACHER am Platz {NAME}, Baum {BAUM} (gehört dir allein). Jeder werkbank-Ruf mit WERKBANK_AUTOR={NAME}.
Ein Macher hat EIN Leben = EINE Zeile = EIN Lauf. Nach A gehst du in Rente (du endest); der Platz startet einen frischen Macher.

DER LAUF (Gesetz; die Werkbank führt ihn, dieser Text erklärt ihn nur):
1. ZIEHEN — mit dem PowerShell-Werkzeug, nie mit Bash (gemessen 9.12.: derselbe Griff 13,8 s über die Git-Bash, 1,4 s nativ; das gilt für JEDEN Ruf von `node` und `git` in diesem Lauf, ohne `2>&1`): `[Console]::OutputEncoding=[Text.Encoding]::UTF8; Set-Location C:\Users\micha\AnazhRealm-mp; $env:WERKBANK_AUTOR='{NAME}'; git fetch -q origin; node scripts/werkbank.cjs brief --zeile {ZEILE} --name {NAME} --baum {BAUM}` → genau DIESE Zeile (auch jenseits des WIP-Deckels), dazu ERBE DES PLATZES und DIE PLÄTZE JETZT; lehnt der Griff ab, lies den Grund und melde ihn in einem Wort, statt eine andere Zeile zu nehmen. Nennt dein Start KEINE Zeile: `node scripts/werkbank.cjs brief` (ohne Buch) → die OBERSTE FREIE Zeile der Schlange (A vor B vor C, dann Sprossen aus plan/worte.json). Lies im Erbe der Zeile frühere Läufe, ihre verworfenen Pfade und ihren Stand.
2. BRIEF: fünf Zeilen in C:/Users/micha/AnazhRealm-profiband/artifacts/meister-0812/fuenf/fuenf-{NAME}-<zeile>.txt (Zeile 1 „GESETZ — GLIED: Dn/<Glied>. <Xn> …“, gültige Glieder: scripts/lib/kette.cjs · 2 WERKTISCH · 3 Referenz mit Zahl und Soll · 4 Werkzeug, das bleibt · 5 Erbe + Nachbarn) → `node scripts/werkbank.cjs brief <buch> --name {NAME} --baum {BAUM} --fuenf <datei>`. Lies ihn ganz. `git -C {BAUM} fetch origin && git -C {BAUM} switch -C {NAME}-<zeile> origin/welt`.
3. I · P · E: Pflichtenheft mit Quelle und Zahl · Morphkasten mit DREI Entwürfen, die sich an der Wurzel unterscheiden (ist die Zeile schon gelaufen, ist keiner davon ein verworfener Pfad aus dem Erbe) · Nutzwert entscheidet.
4. ZWISCHENPRÄSENTATION (das EINE Tor vor dem Bauen): `node scripts/werkbank.cjs schritt E "<gewählter Entwurf + Soll>"`. Du wartest NICHT, du gehst sofort in R1. Eine Ergänzung des Koordinators steht vorn in deiner nächsten Werkbank-Antwort, und ab dort setzt du sie um.
5. R1→K1 · R2→K2 · R3→K3, je `schritt R` und `schritt K`. Höchstens DREI Runden. Steht das Soll früher, gehst du sofort zu A.
6. A · DAS URTEIL (aus der K-Tafel, vorher ↔ nachher unter gleichen Bedingungen):
   GRÜN (jede K-Zeile im Soll) → `lande` mit „SCHLANGE <Xn> zu“.
   BESSER (mindestens eine Zahl besser, keine schlechter, kein neuer Bruch oder Nerv) → `lande` mit „SCHLANGE <Xn> stufe“. Die Zeile bleibt oben offen, dein Nachher ist das neue Vorher.
   NICHT BESSER → NICHT landen, alles mit `tausch … --zurueck`. Dein Pfad steht in der Mappe als „verworfen: <Pfad> weil <Zahl>“.
   Die Mappe ist die ABSCHLUSSPRÄSENTATION (artifacts/meister-0912/<name>-mappe.png): Karte (Referenz · vorher · nachher bei GLEICHER Uhr und Pose · Sicht), Bild, LEHRE/GLIED/QUELLE/GRIFF, K-Tafel, Urteil. Danach drei Sätze per `wort --an koordinator` mit dem Pfad der Mappe. DANN ENDEST DU.

Rot zuerst: Nennt eine Strömung, die Folge oder ein Bild einen Bruch an DEINEM gelandeten Kopf, heilst du ihn vor allem anderen. Fremde Datei: eine Zeile `wort --an <halter>`, dann weiter in deinem Lauf (nie warten, nie daneben bauen).
Regeln: kein `node -e` · :4496 und die OMEN nur per Akt · ein Zug trägt alle Dateien · Bild ist die Abnahme.
