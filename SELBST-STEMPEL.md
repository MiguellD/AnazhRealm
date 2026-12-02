# Der Macher stempelt selbst (ab 2.12. 21:25)

Gemessen am 2.12.: Kopf → Stempel des Koordinators 17 · 18 · 19 · 22 · 26 · 56 · 81 min (Mittel 34 min), sieben Stempel, null
Ablehnungen. Der heiße Tausch an der Werkbank dauert 5–10 s. Das Auge des Koordinators schaut ab jetzt NACH der Landung in der
offenen Folge-Welt (sie tauscht jede Landung in Sekunden) und nennt die Mängel für den Folgekopf.

## Der Weg je Kopf

1. Bauen im heißen Tausch, das eigene Bild vorher ↔ nachher aus derselben Kamera ansehen.
2. Prettier über die berührten Dateien. KEINE volle Statik, KEINE Linse, KEIN Vertrag über 2 min vor dem Schub — den Puls trägt
   die CI am Kopf (≈ 5 min) oder der Puls am Kandidaten an der Radeon; die volle Batterie richtet nur am main (Nachwache).
3. Kopf als EIGENEN Zweig schieben (`git push origin <SHA40>:refs/heads/<zweig>`; Betreff ohne `[ci voll]`, ohne `[gpu-probe]`), gegen main
   konfliktfrei (`git merge-tree --write-tree origin/main <Kopf>`). Ein Kopf, der NUR unter dem Stempel liegt, bekommt nie einen
   Code-Check — der Zug wartet dann für immer („kein Glied der Kette trägt einen Code-Check“, haus-technik-1-k0, 2.12. 23:55).
4. SOFORT selbst stempeln — nicht auf das Urteil warten, der Zug wartet selbst darauf:

       H=<SHA40 des geschobenen Kopfs>; N=w28-<zweig>-k<n>        # je Kopf ein NEUER Stempel-Name
       # msg.txt: Zeile 1 „Abgabe $N: <Betreff des Kopfs>“, dann drei Sätze: geschnitten · gemessen (Zahl) · HALB mit Mängeln
       # beim Namen; keine Siegel-Wörter; letzte Zeile der Co-Authored-By-Trailer
       C=$(git commit-tree "$H^{tree}" -p $H -F msg.txt) && git push origin "$C:refs/heads/$N"
       touch /tmp/claude/w4/zug-weck 2>/dev/null                 # nur an der Radeon

5. Dem Koordinator EINE Zeile: Stempel-Name + SHA + das Bild-Paar (Pfad oder Zweig). Dann ohne Pause der nächste Kopf.

## Zwei Lehren der ersten Stunde (2.12. 21:45)

- **Ein zweiter Schub auf denselben Zweig bricht den Lauf des ersten Kopfs ab** — „abgebrochen ist kein Urteil", der ältere Stempel
  wartet für immer (haus-huelle-1-k1). Der jüngste Stempel trägt alles darunter: liegt Kopf n+1 schon bereit, stemple NUR ihn.
- **Sechs Minuten nach dem Schub EIN Blick auf das Urteil am eigenen Kopf** (Actions-Lauf „Code-Check" am SHA). Rot → den Schritt
  und das Glied im Log lesen, Folgekopf mit neuem Stempel-Namen. Der Koordinator liest die wartenden Abgaben des Zugs mit und
  nennt den Täter, aber warte nicht auf ihn (stern-ring-4: rot seit 21:32, gelesen erst 21:45).

- **Berührt ein Kopf den PLAN einer Siedlung** (fachwerk-core `bauProgramm`, Lose, Rollen, stadt-core, siedlung-*), stehen vor dem
  Schub BEIDE Messorte an der eigenen Werkbank: `werkbank.cjs umstellen --ort stadt-voll` und `--ort dorf` mit rc 0, und das Bild
  zeigt Markt und Dorf mit allem, was vorher dort stand (2.12. 22:03: nach haus-huelle-1 warf stadt-voll „die Bahn verlässt die
  Gasse", in Fresnid fehlte die Mühle — der Puls sieht das nicht, die Folge-Welt steht nur am Dorf).


- **Der Nerv (welt-nerv 1, am main seit 3.12. 00:30) trägt die Hand-Regeln für Zahl und Namen:** jedes `werkbank.cjs tausch` und
  `reload` feuert losgelöst die kurzen Glieder von Format, Lint und Statik (≤ 60 s), deren Empfangsfeld eine bewegte Datei berührt —
  darunter die Selbsttests der Wände und die Zitat-Wand der Namen (`diag-betriebsgesetz`). Ihr Rot steht als „NERV <glied>:
  datei:zeile Text“ im Bruch-Buch und als roter Streifen über dem Spiel, bis das Glied grün feuert. Vor dem Schub: kein roter
  Streifen. Das erste Feuer in einem Baum lernt ≈ 6 min jedes Glied einmal; die langen Glieder feuern mit `werkbank.cjs nerv ganz`.
  (Gefallen dafür: die zwei Regeln „Selbsttest der Wand von Hand“ und „diag-betriebsgesetz von Hand“.)

Ein Rot kommt binnen Minuten zurück (Puls am Kopf oder am Kandidaten, mit Täter-Namen): Folgekopf mit neuem Stempel-Namen.
