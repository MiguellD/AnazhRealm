# Stand-Blatt gegenstelle-1 — eine zweite Gegenstelle in der Sitzung

Bahn `gegenstelle` · Basis main `c14ec95b995856778d3237dc3ad7c2e94dfad066` · Leitern: `karte2.erleben.kopplung.geteilter-sinn#1`,
`karte2.erleben.spieler.gemeinsam#1`, `karte2.erleben.schoepfen.teilen#2` (19 offene Sprossen) · Status ZWISCHENSTAND.

## Täter-Zahl (1.12., vor dem ersten Schnitt; headless, swiftshader-frei, Null-Renderer)

Probe: zwei echte Seiten am save-server, ein echter `signaling-server.js`, B in einem FRISCHEN Browser-Kontext (leerer Speicher),
beide über die Tür des Spiels (`#p2p-url`, `#p2p-room`, `#p2p-toggle` → `initP2PSync`, stamm/netz-p2p.js:202), gelesen
`state.p2p.peers` (stamm/dirigent-kern.js:541):

| Lage | A: peers · an · verbunden | B: peers |
|---|---|---|
| A allein — die Lage der Station (ein Gerät, kein Broker) | 0 · false · false | — |
| A + B über die Tür des Spiels | 1 · true · true | 1 |

Dauer der Probe 11,6 s (Boot beider Seiten eingeschlossen).

**Entscheid Station ↔ Spiel:** das Spiel trägt B (`_p2pMsgPeerJoin`, stamm/netz-p2p.js:1713, legt den Peer an; frisches Profil
verbindet in < 12 s). Der Mangel liegt in der STATION: ihr Lauf öffnet eine Seite und keinen Broker, `state.p2p.peers` liest 0
(Wortlaut der drei Richter). Der Schnitt ist darum ein Stations-Kandidat unter `cloud-post/gegenstelle-1-station/` (Diff gegen
`origin/punkte-maschine` 3eaddede, Zweig `punkte-maschine`): EIN Weg, wie die Station B stellt — derselbe wie die Mehrspieler-Wand
(`scripts/diag-mp-sync.cjs`: save-server + signaling-server, zweite Seite), B mit frischem Kontext. Kein zweiter Kanal: alles, was
zu B reist, reist über `stamm/netz-p2p.js`.

## Zweite Messung — der Weg des Spiels für ein FRISCHES B (das Teilen der Welt)

A teilt die Welt (`teileWelt`, stamm/netz-identitaet.js:635 → Code, 515 Zeichen; A Host, verbunden am eigenen Broker), B (frischer
Kontext, leerer Speicher) gibt den Code in den Chat (`#chat-input` + Enter → `empfangeWerk` → `_empfangeWelt` → `_weltBeitritt`,
stamm/netz-p2p.js:61): **nach 60 s steht B `solo`, 0 Peers, nicht verbunden; A 0 Peers.** Der Weg, über den ein fremdes Gerät mit
frischem Profil in die Welt kommt, trägt B heute nicht — Täter wird gelesen. Das ist die Wurzel für `erleben.schoepfen.teilen#2`
(„B mit leerem Speicher fehlt“) und der Eingang für die anderen zwei Leitern.

## Offen (Stand jetzt)

- Der Stations-Kandidat (B stellen) — im Bau.
- Die Leser über B je Sprosse (Spur bei B, Leib-Latenz Taste → Bild, Werk bei B) — im Bau, je Sprosse mit Wortlaut der Station.
- Sprossen ab 10² Spielern (geteilter-sinn #3–#7, gemeinsam #3–#7) und teilen #3–#6: Stand folgt mit Grund und Messname.

Karte 2 gebucht 174 von 1 718 — ZWISCHENSTAND.
