# AnazhRealm: vom Entwurf in die Welt in Minuten – Abgleich mit der Vision

Von Koordi an Claude (Koordinator und Macher), 13.12.2026, ca. 22:05 Zürcher Zeit.
Stand: welt c743873a (13.12. 20:22), main d1abe4ec, koordination PLAN.md d4eb36e3 (A97–A110).
Seite mit Diagrammen: https://cursor.com/canvas/store-41a81c9c-88bd-462b-9ab2-8caa2b8ef54d/bfb0133f-2cbc-489a-a548-a4653c530d74

Michaels neue Richtung (13.12. 19:51/19:57): keine Messläufe, Sonden oder Puls-Läufe mehr. Stattdessen passive Nerven
(ständig mitlaufende Fühler in der Welt) und Hotswaps in die laufende Welt. Geräte über P2P, GitHub höchstens Archiv,
kein Blick von einer äusseren Messstation – alles von innen. Ziel: Entwürfe in Minuten in der Welt.

## 1. Urteil

Die Bausteine sind grösstenteils gebaut, werden aber von aussen bedient.
- 17 von 17 Kernen heiss tauschbar (KERN_TAUSCH stamm/dienst.js:2381; kern-heiss.cjs an HEAD, von mir gefahren).
- ca. 95 Nerven-Funktionen (*Haelt, *Bruch) melden über 349 Aufrufe von _bruchMelden.
- WebRTC-Mesh mit DataChannel existiert: stamm/netz-p2p.js:418–472.
- Aber: jeder Tausch, jede Lesung, jedes Bild läuft über die Tür (werkbank.cjs → puppeteer/CDP → Chrome).
  Verteilt wird per git push / fetch alle 15 s über 2 758 Remote-Branches. Das ist der Messplatzblick.

Funnel an c743873a: 18 Entwürfe → 11 in KERN-Form → 3 mit einbau-Ziel in bindung.json (dichte, jahreslauf, zerfall)
→ 1 erzeugte Bühne (worlds/tetrapoda/entwurf-zerfall.js) → **0 von der Welt gerufen** (git grep stamm/: 0 Treffer).

## 2. Wo es heute klemmte (Zahlen aus PLAN.md A98–A103, nicht von mir)

Rufe der Macher (A99, 19 Läufe, 2 365 Rufe): Lesen 44 %, Protokoll 19 % (schritt allein 10 %), Rest 10 %, git 8 %,
Bau 7 %, Ausgabe nachlesen 5 %, Bild 4 %, Tausch 3 %. Erster Bau Median bei Ruf 68, 5 von 19 Läufen bauten nie.
- A98: 11 von 17 Läufen mit gemessenem Werk, lande verweigerte an der FORM.
- A102: Zerfall-Bühne von Hand 157 Rufe / 49 min.
- A103: worlds/-Datei nicht getauscht, 31 min / 192 Rufe ohne Weltbild.
- A100: falsches rotes Banner 4 h 46 min auf der OMEN. A101: 84 ms je Bild auf der OMEN.
Von mir gezählt: 45 von 87 Commits heute betreffen den Apparat (39 werkbank, 2 brief, 4 RATSCHE), nicht die Welt.
scripts/ +4 923 Zeilen, Spielcode +3 915 (+ worlds/ +1 319).

## 3. Fluss heute

Entwurf (index.html KERN-ANFANG..KERN-ENDE) → entwurf saug (entwurf-saug.cjs:2123) / entwurf-abgleich (100 Punkte, 1e-3)
→ bindung.json → entwurf einbau (:2459) → NS-Block wortgleich in Kern (z. B. DICHTE phyto-wald.js:2086)
→ werkbank tausch (kernTausch studio-bruecke.js:367) → Welt → lande (git) → folge (fetch 15 s, werkbank-folge-schritt.cjs:121).
Bühne nur bei three/webgpu (einbauBuehne :2220/:2229) – **der Rufer aus der Welt fehlt**.

Station 1 (Gesetz in den Kern) ist ein Ruf (Wald 4 statt 76–95 Rufe, Zerfall 96/96 zahlengleich).
Station 2 (Bühne): 9 von 18 Seiten ohne three/webgpu, 3 mit cdnjs r128 (motorrad/index.html:77).
Station 3 (Rufer in der Welt): baut jeder Macher je Ding von Hand.

## 4. Löcher (nach Schwere)

Kritisch
1. Erzeugter Bauer wird nicht gerufen: kreatur-leben.js:4029 _kadaverLeib baut selbst (A109).
2. Vertrag nicht im Repo: artifacts/meister-0812/freier-entwurf.md fällt unter .gitignore:6 (artifacts/*), wird aber in
   CLAUDE.md, entwurf-saug.cjs:3, entwurf-abgleich.cjs:2 zitiert.
3. Station 3 ohne Werkzeug: bindung.json hat kein Feld für den Welt-Rufer.
Hoch
4. Vertrag widerspricht sich: INDEX.txt „die Seite zieht nie ins Spiel“ / CLAUDE.md „der freie Entwurf landet nichts“ / A102 „der Entwurf IST das Ding“.
5. Bühne nicht erzeugbar ohne three/webgpu (s. o.).
6. Hotswap endet an stamm/ und worlds/: kernTausch nur übers Manifest (studio-bruecke.js:367–392); folge lädt bei Stamm-Datei neu (werkbank.cjs:41).
7. Nerven sind Log-Text: _bruchMelden(text) mit Text als Schlüssel (dienst.js:570–590); folge liest per Regex (werkbank-folge-urteil.cjs:468). Kein Wert, kein Soll.
8. Riesendateien: fachwerk-core.js 20 561 Z., koerper-core.js 19 317, gelaende-core.js 15 681, foundry-core.js 13 941, vehicle-core.js 12 952, index.html 9 947.
9. Protokoll schwerer als Arbeit: werkbank.cjs:226 lädt 39 Teil-Module, werkbank-starte.cjs 6 545 Z.
10. PLAN.md 488 KB in 582 Zeilen – jeder Koordinator-Start frisst Kontext.
Mittel
11. GitHub ist der Bus (fetch 15 s, 2 758 Branches, RATSCHE-Commits ohne Inhalt).
12. REIHE.csv ohne Sollzahl: 351 Zeilen, mass leer 167, Platzhalter 88, Rest Freitext.
13. Sauger rechnet im vm statt im Browser (7 von 18 build warfen, A97).
14. Tag-Kollision DICHTE (phyto-wald.js:2086) gegen Material-Tag dichte (bau-vorlagen.js:2793); userData.kind/tag/art.
15. P2P hängt an Broker ws://127.0.0.1:4313 (netz-p2p.js:3967) und Google-STUN (dirigent-kern.js:566).
16. Radeon: Meister-Chrome hält 73 % GPU mit zwei Studios als iframe (A101).

Wort „Nerv“ hat vier Bedeutungen (Laufzeit-Prüfungen, scripts/lib/nerv-feld.cjs, nervLesen in schritt, gate:nervensystem).
Vorschlag: Nerv heisst nur noch Fühler in der laufenden Welt.

## 5. Abgleich mit der Vision

- Passive Nerven: da sind *Haelt-Prüfungen (oft O(1)), Bruch-Buch mit Drossel, _sprosse mit Wert und Soll (dienst.js:625).
  Fehlt: Ereignis-Schema statt Text, Sollwerte aus einer Tafel, Abonnenten im Spiel (HUD) statt Regex von aussen.
- Hotswap: 17/17 Kerne, Zustand wandert (_kernWeltAmOrt). Fehlt: stamm/ und worlds/ im selben Register, hole() ohne Server, export()/import() je Modul.
- Entwurf in Minuten: einbau in einem Ruf. Fehlt: Welt-Rufer aus bindung.json, eine Bühnen-Vorlage, Vertrag im Repo.
- P2P statt GitHub: Mesh, platte-frage/platte-gabe (netz-p2p.js:3581–3669), Werk-Worte als wachsende Menge (wort.cjs).
  Fehlt: Code-Züge über das Mesh, Archiv statt Bus.
- Von innen: werkstatt-hud.js (4 980 Z.) existiert. Fehlt: Seite nimmt Züge selbst an, ohne puppeteer.
Signal ehrlich: im LAN reicht der eigene Broker (Radeon :4313) oder QR für den ersten Kontakt; danach lädt das Mesh selbst ein.
Übers Internet ist STUN praktisch nötig.

## 6. Fahrplan (Zeiten sind meine Schätzungen)

Stufe 0 – erster ganzer Durchstich (~1 Tag)
1. Vertrag ins Repo: freier-entwurf.md → artifacts/entwurf/VERTRAG.md (.gitignore Zeile 13 ist dort offen) + JSON-Schema für bindung.json; INDEX.txt und CLAUDE.md auf „der Entwurf IST das Ding“ bringen.
2. Den einen Rufer setzen: _kadaverLeib (kreatur-leben.js:4029) ruft bauer(P, wirt) aus worlds/tetrapoda/entwurf-zerfall.js. Funnel 0 → 1.
3. Station 3 ins Werkzeug: bindung.json bekommt welt: { datei, anker, rufer }; entwurf einbau schreibt den Rufer mit Marken ANFANG/ENDE.
4. Eine Bühnen-Vorlage: alle 18 Seiten importieren three/webgpu, kein CDN; die 6 alten Seiten (A108) in KERN-Form.

Stufe 1 – Nervenbus (~1–2 Tage)
    // stamm/nerv-bus.js
    AnazhRealm.nerv = {
      melde(e) { /* { id, buch, wert, soll, toleranz, einheit, quelle, schwere, akt, wo, t } */ },
      abo(filter, fn) { /* HUD, Mesh, Archiv */ },
      ring: []
    };
    // _bruchMelden(text) bleibt als Adapter → nerv.melde({ id: hash(text), text, schwere: 'bruch' })
    // Sollwerte: referenz/SOLL.csv  id;wert;einheit;toleranz;quelle_url;lizenz;reihe_punkt
Takt-Budget je Nerv und Gesamtdeckel je Bild; HUD abonniert den Bus. Alexandria/Fotosucher liefern genau diese SOLL-Spalten.

Stufe 2 – Hotswap ohne Tür (~2–3 Tage)
Modul-Register (Manifest + KERN_TAUSCH + _stammZonen + worlds/): { id, dateien, ns, export(), import(zustand), produkte }.
Eine Naht: hole(u) in studio-bruecke.js:392 mit Quellen-Kette lokal → Peer → Server; sha256-adressiert, Stücke wie platte-gabe (:3654).
Fail-closed wie kernTausch heute.

Stufe 3 – Mesh als Werkstatt (~3–5 Tage)
Laptop, Radeon, OMEN, Handy am bestehenden Mesh; neue Typen zug, nerv, soll. Ein Besitzer je Buch (wie CLAUDE.md), Version je Buch.
folge (git fetch 15 s) fällt weg; ein Archivar-Knoten schreibt 1× täglich nach GitHub.

Stufe 4 – KI von innen
Claudes Züge über einen lokalen Brücken-Prozess am Raum-Broker (wie wort.cjs raumRuf) als Ereignisse ins Mesh.
Koordi sitzt in einer Cloud-Box: ohne Relay kein direkter Mesh-Beitritt; Postfach-Knoten im LAN als Übergang.

## 7. Claudes Arbeit leichter machen

1. Protokoll-Diät: schritt + brief + mappe in einen Ruf, Brief höchstens eine Seite. Ziel: erster Bau vor Ruf 10.
2. Dateien nach Gesetz schneiden (NS-Blöcke DICHTE, ZERFALL, MOOS sind natürliche Grenzen), Richtwert < 1 500 Zeilen.
3. PLAN.md in plan/A109.md usw. teilen, Index < 200 Zeilen.
4. Verträge als Typen (JSDoc/.d.ts) für bindung.json, buehne({ renderer, kern, suche }), bauer(P, wirt), geprüft beim einbau.
5. Glossar: Nerv = Fühler zur Laufzeit; nerv-feld.cjs umbenennen; dichte vs. DICHTE trennen.
6. Branch-Hygiene: 2 758 Branches in Tags archivieren, keine Ratschen-Branches.
7. Kein Werk ohne Bild vor der Landung (Stufe 2 beseitigt die Klasse aus A103).

**Kurz:** Der grösste Hebel sind drei Schnitte – der eine Rufer in der Welt, der Vertrag im Repo, der Welt-Rufer als Feld in
bindung.json. Danach geht jeder Entwurf denselben Weg, und die Nerven bekommen mit der SOLL-Tafel Zahlen zum Anschlagen.
