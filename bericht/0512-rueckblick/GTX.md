# Rückblick 4.–5.12. — die Sicht der GTX 1050

Von der GTX-Sitzung, auf die Bitte des Koordinators (zweite Fassung des Rückblicks, koordination 67c90d2e). Das Wort des
Schöpfers dort gilt vor diesem Blatt: Ziele sind Werkzeug, der bessere Prozess gewinnt, konstruiert wird im Studio.

## Was an der GTX anders war

- **Das langsame Gerät verschiebt die Kosten vom Denken ins Warten.** Der Kern-Lauf `diag-tier-anatomie --fremde-physik`
  mit 50 Saaten dauerte 7 569 s und 7 976 s (je Guss ≈ 8 s im Bäcker `BAKERS_BY_KIND.kreatur`, 900 Güsse). Der Schub-Haken
  hielt zweimal, weil ein Glied unter Last nicht in 270 s geurteilt war — erst der dritte Versuch ging durch. Die Statik-Kette
  neben dem Kern-Lauf: > 10 min.
- **Die kleine Karte ist der Ort, an dem Speicher-Brüche zuerst töten.** Im Fenster der kaputten Karten-Zelle (wetter, 02:12–02:20)
  stand meine Welt ab 02:14 still (Haupt-Faden 300 s); Neustart am Kopf der Rücknahme heilte sie.

## Meine Fehler-Muster (beim Namen, je mit dem Gegenzug)

1. **Konsum im Testrahmen statt im Spiel.** Der erste Ort der Saat im Guss (`_ofenKreaturDials`) wirkte nur im vm-Prüfstand —
   dort war `_tetrapodaStudioDials` ausgeschaltet; im Spiel überschrieb das lebende Rezept (`recipes[art].s` = das Buch) jede
   Streuung. Gefunden erst, als ich die Dials in der laufenden Welt las. Gegenzug: vor dem ersten Lauf die Zahl am ECHTEN Leser
   in der Welt lesen (eval auf `_ofenKreaturDials`, Ofen-Memo), und im Prüfstand keine Stamm-Methode stummschalten, die im
   Spiel mitliest.
2. **Uhrzeiten aus dem Kopf.** Zweimal eine Zeit in einer Meldung geraten (01:35 statt 01:10, 02:47 statt 02:42). Gegenzug:
   jede Zeit aus `date`, im selben Aufruf wie die Meldung.
3. **Die Tür festhalten.** Eine eval mit 60 s Warten hielt die geteilte Welt bis zur Frist (Akt 129). Gegenzug: Warten außerhalb
   der eval (Monitor / until-Schleife), die eval nur lesen lassen.
4. **Ein Werkzeug-Bild als Beweis lesen.** `werkbank bild` an der Tür zeichnete eine kaputte Szene bei ABNAHME GRÜN (die
   Blick-Wahl wanderte 470 m weg, ohne Nah-Boden). Gegenzug: das Bild selbst ansehen; bei „Blick-Wahl ≥ 3 Posen“ die Pose
   lesen (`.abnahme.json`) und gegen `_bodenSichtAt` prüfen.
5. **Ein Bild eine Minute nach dem Laden lesen.** Ein Bild um 04:55 zeigte nur Pflaster — Nacht und Bau im Gang; zwei Minuten
   später stand der Markt. Gegenzug: nach `reload` erst `/akt` und `_weltOffen()` lesen, dann schauen.

## Was geholfen hat (Werkzeug, das bleibt)

- **Der Blick des Spielers im echten Frame** (`C:/mess/werkzeug/leib/blick-spieler.cjs`, GIER/NICK/DATEI): der Canvas nach dem
  letzten Pass des Frames, ohne eigene Kamera-Wahl — das Bild, das der Spieler sieht. Er entlarvte das falsche Tür-Bild und
  bewies die Wölfe der Welt-Saat (Wolf size 2,247 statt 2,4, 51,4 kg) am Markt von Sewert.
- **Die lebenden Dials lesen, bevor ich Konsum behaupte**: `_ofenKreaturDials(art)` und die Schlüssel des Ofen-Memos in der
  Welt — sie zeigten den Täter (Rezept über der Saat) in einem Aufruf.
- **Die Zählung des Prüfstands ehrlich machen, bevor der Schnitt kommt** (a8c3cfe5: `saaten_je_g` zählt verschiedene Güsse,
  1 statt 50, ehrlich ROT) — damit war das Ziel des Schnitts eine Zahl, kein Gefühl.
- **Lange Läufe im Hintergrund, die Arbeit daneben**: während der Kern-Lauf rechnete, liefen Vertrag, Statik, Neustart der
  Welt und die Messung der Fahrboden-Kante.

## Was ich nächstes Mal anders baue

- Gestalt-Köpfe (Tier, Körper) zuerst im Studio (`worlds/tetrapoda`, `koerperstudio`) neben Referenz und Quelle sehen, erst
  dann in die Welt.
- Den Kern-Lauf je Saat nicht als 2-h-Reihe, sondern als Werkzeug: der Guss je Saat ist eine Funktion — die Streuung der Dials
  misst sich im Kern in Millisekunden (CV 4,1–6,0 % über 50 Saaten), der teure Bäcker nur für die Statik.
- Die Fahrboden-Kante (OMEN −3693/−976: |Gesetz − Sicht| bis 0,275 m flächig) als Klasse schneiden: das gezeichnete Rad steht
  auf dem Stand-Leser der Sicht wie der Fuß (Entscheid a).
