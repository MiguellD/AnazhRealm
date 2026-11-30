# landmarken-9 — leben.pflanzen.arten#1: der Deckel der Leiter (Auftrag 30.11. 13:39) — Zwischenstand

**Kandidat:** `pm-station-landmarken-1` = e4fea236fe799d391493c05e2636e4866ee9941a (ein Commit auf pm fa140960 ≥ 80a30215, nur `stationen/k2-leben.js`, +19/−3).

## Wo die Zeit hinging (gemessen an den Akten, die pm trägt)

- Die Leiter `leben.pflanzen.arten` (sek 25) schoss je Auge-Sprosse ein eigenes `/bild` 1920 × 1080 (S1, S2, S3, S4, S6), alle an derselben
  Pose (die Kamera des Spiels an der Mess-Wiese). Die fünf Bilder sind in jedem Lauf **byte-gleich**:
  - 0ee3ed8c-gtx: sha256 822d7c77… für alle fünf
  - f63a69ef-radeon: 64af0113… für alle fünf
  - fbbd597c-gtx: 1d03e07e… für alle fünf
- In allen drei Läufen lag `s` bei 25,0 s, der Deckel riss, und in `M.teil` standen nur die Sprossen 1 und 2. Der Riss kam also
  im dritten Bild, und nach ihm warteten noch zwei weitere.
- Die Ordnung war: die Arbeit des Fadens (Bestand, ein Gang über 200 Zellen, 100 Saaten × 8 Zellen = 1 000 Zellen), danach fünf
  gleiche Bilder, alles in 25 s. Von den fünf Bildern liest niemand vier.

**Zeit je Maß, vorher:** die Arbeit plus 2 Bilder ≤ 25 s < die Arbeit plus 3 Bilder, die Bilder 3–5 ungezählt. Die Akten tragen keine Zeit je
Schritt. Eine Messung in dieser Wolke geht nicht, weil die Werkbank hier beim Boot ihr WebGPU-Gerät verliert.

## Der Schnitt

1. **Unlesene Arbeit:** statt 5 Bildern gibt es EIN Bild. Das Auge fährt vor der Arbeit (`M.vorAuge`, k2-planet „das Auge zuerst“,
   Anteil `AUGE_A.grund`): Ego an der Mess-Wiese, −280,4/−1045,6, 1,7 m über dem Grund, das Ziel 20 m voraus. Jede Auge-Sprosse
   trägt dasselbe Bild als Beleg.
2. **Der Deckel bleibt 25 s** für die Arbeit allein und beginnt nach dem Auge. Die Leiter liegt damit bei ≤ 25 + 15 × Takt
   (GTX 1,54 → 48 s) und so unter 60 s.
3. **Zeit je Maß, nachher:** der Zeuge trägt `zeitMs {bestand, gang, saaten}`, also misst der nächste Lauf an der Radeon und der GTX 1060 die Zeit je Schritt.
   Der Deckel des Auges steht neben der Leiter als `auge` (s).
4. Der Umfang ist unverändert: 100 Saaten bleiben, denn S2 verlangt sie. Kein Soll ist weicher gestellt.

**Wand:** `punkte.cjs liste` ergab „1976 Stationen · 420 Kriterien · fehlt 15 · Fehler 0“, gleich der Basis fa140960, in 28 s.
Die Probe der Perspektive trägt das Auge: `auge: {"name":"pflanzen-arten","art":"grund"…}` und `M.bildVorab`, sek 159.

**Offen:** die Zahl nachher hängt am ersten Gerätelauf am Kandidaten. Nennen werde ich `zeitMs` und das Auge in s.
