# Stations-Kandidat tier-herde — `stationen/g2.js` `herdeSzene` (masse#1, tiere.K1#2)

Gegen punkte-maschine 836bbe7a (`git apply --check` OK). Das Soll bleibt: ≥ 10 Glieder im Pulk je Schuss, (a)–(d) wörtlich.

## Was die Szene tat, und warum es nicht das Gesetz maß

1. **Der Platz 7.** `r._kreaturWurf(…, "wesen", "happy", r._faunaRng("verband"), 7)` deckelte den Wurf auf 7 Glieder,
   unter dem Soll ≥ 10. Die Station maß damit ihren eigenen Deckel, nie die Kopfzahl des Kerns. Neu: Platz = die Kappe
   der Szene (`s.maxCreatures`, 64). Die Kopfzahl kommt aus dem Gesetz (tetrapoda `HERDE_GESETZ`, Art × Offenheit).
2. **Der erste Hang.** Die Suche nahm den ersten tragenden Hang, gleich wie dicht der Wald dort stand. Am Kopf
   tier-herde gab das Gesetz dort (Wald > 0,4) eine Gruppe von 5 Tieren. Das ist richtig fürs Gesetz, aber falsch für die Frage
   „10 Glieder: Rudel, Kahlwild“, die das offene Land meint. Neu: die Szene nimmt den OFFENSTEN tragenden Hang, und
   „offen“ ist die größte Bestandsdichte (`_forestStandDensity`, derselbe Leser wie die Boden-Klasse, an main und am Kopf)
   an Hang, Auge (43 m quer) und Mitte der Sichtlinie. Das Auge sieht die Herde durch das, was zwischen ihnen steht.
3. **Die Seite des Auges.** Die Szene stellte das Auge auf die TIEFERE der zwei Querseiten, gleich was dort wuchs. Am Kopf
   353f9953 und 0903eb51 stand es hinter Eichenlaub („Sicht verdeckt 12.8 %, Vordergrund 49 % näher als 8 m … baum_eiche“,
   13/13 Glieder flohen, die Abnahme sah sie nicht). Neu: die Seite ist die mit dem kleineren Wald an Auge und Mitte, und
   `Z.auge` am Ende liest DIESELBE Seite (`hang.seite`), nie eine zweite Wahl.
4. **Die Kosten der Suche.** Die Suche geht über die ganzen 600 m, außer sie findet einen Hang ohne Wald. Die Akte nennt
   `suchMs` (am Kopf 0903eb51 284 ms für 9 Ringe).

## Wand

- main e80f9c5d (Kopfzahl aus dem alten Band [3, 7]) + Kandidat: ROT erwartet am Umfang (≤ 7 Glieder).
- Kopf tier-herde + Kandidat: der Umfang aus dem Gesetz am offenen Hang.

Die Zahlen beider Läufe stehen im Vorprüf-Betreff und in `cloud-post/tier-herde.md`.
