# Film — keine Filmdatei

Es liegt kein film.webm, film.jpg und flug.jpg vor, und auch kein bild.jpg, studio.jpg, augen.jpg und keine Bilder unter reihe/.

Grund: Das Studio rechnet alle Bilder (Knöpfe „Aufnahme", „Film", „Flug", „Reihe", „Augen"; `window.studio.film()` usw.) und
schickt sie per POST an `/save` des Dienstes, der die Seite ausliefert. Der einzige laufende Dienst (`auge-main`, Port 7882) ist rein
statisch. Einen eigenen Speicher-Dienst zu starten wurde in dieser Sitzung von der Rechte-Prüfung abgelehnt. Ohne Dienst legt das
Studio jede Datei als Download-Verweis ab; Herunterladen braucht die Freigabe des Nutzers und wurde nicht ausgeführt.

So entstehen die Dateien:
1. Einen Dienst starten, der die Seite ausliefert und `POST /save?name=<pfad>` in diesen Ordner schreibt.
2. `index.html?auto=bild` öffnen: bild.jpg, studio.jpg, film/, reihe/, augen.jpg werden nacheinander gerechnet und gespeichert.
   Alternativ: im Studio die Knöpfe „Film", „Flug", „Reihe" und „Augen" drücken und die Verweise unten herunterladen.

Drehbuch des Films (12 s, 30 B/s, je Bild in Scheiben ≤ 0,3 s summiert): Einstellung; die Uhr läuft im Maßstab „Minuten";
ein Stein löst sich (Poisson-Strom aus der Saat), fällt mit Luftwiderstand, gleitet auf der Halde, Staub quillt auf.
Flug: 12 Augenblicke von „Korn" über „Kniend am Fuss", die Einstellung und das Streiflicht bis „Am Horizont".
