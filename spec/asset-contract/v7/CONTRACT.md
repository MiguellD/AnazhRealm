# ASSET-VERTRAG v7 — DATEN-VERTRAG der MESHFREI-Kerne (Studio-Vertrag §8)

**Domänen:** `klang` (klang-core.js, `__klangCore`) · `koerper` (koerper-core.js,
`__koerperCore`) · `kreatur` (tetrapoda-core.js, `__tetrapodaCore`).

Anders als v1–v6 friert v7 keine GEOMETRIE ein, sondern die **reinen DATEN** der
components-only-Kerne (Studio-Vertrag §8: `MESHFREI = 1`, kein `buildInstance` —
der Host bleibt der OFEN, die Labs liefern Parameter):

- **Fingerabdruck:** `sha256(JSON.stringify({ PRESETS, PARAMS }))` je Kern —
  das kanonische JSON des Namensraums, geladen in einem frischen Node-vm.
- **Golden:** `golden/daten.json` — EINGEFROREN (Taille-Disziplin: gemintet NUR
  wenn die Datei fehlt; NIE regenerieren). Ein Edit an den Genre-/Gestalt-/
  Bewegungs-Daten eines Kerns wird ROT und ist ein bewusster Schöpfer-Akt
  (Golden löschen + neu minten + Wellen-Bericht).
- **Schema (der Wächter `gate:daten-contract`):** B1-Namensraum + kind je
  Domäne · `fx.place {mode:"none"}` · `fx.klang` (bpm > 0 · scale = Halbtöne
  0..11 == `SCALES[scaleFor(darkness)]`, die EINE Lab-Formel · dna-Achsen in
  [0,1]) · `fx.motion` (presets: je Profil endliche Zahlen/Zahl-Listen) ·
  s-Dials innerhalb der B4-Bänder · JSON-Klonbarkeit (die Taille).
- **Selbst-Test:** injizierte Verletzungen (bpm 0 · dna 7 · String im
  motion-Profil · eine Transzendente beim Laden) werden erkannt — die Linse ist nicht vakuös.

Konsumenten: `fx.klang` → `_klangStudioPreset`/`_lofiChordDurationMs`
(Stamm, EIN Audio-System); `fx.motion` → benannter Andock-Punkt
`_animateCompoundMotion`/Rig (Konsum = Folge-Schritt, s. Vertrag §8.2).

**Vertrags-Akt 07.10.2026 (Welle L kreatur — das SPRUNG-GESETZ):** `tetrapoda-core.js` neu gemintet
(`1689e8e50ed5…` → `508ac6c14735…`). Geändert sind genau 12 Felder in `PRESETS.<tier>.fx.verhalten` (wolf · fox ·
bear · deer): `aktionen.bound.hop` 3,2 → `true`, `aktionen.pounce.hop` 4,5 → `true`, `sprung { impulsProM }` fiel.
Ohne diese drei Felder ist das kanonische JSON byte-gleich (geprüft). Die Höhe eines Sprungs ist die EINE Quelle
`freude.hopHochM`/`hopBasisM`, der Abflug v0 = √(2·g·h) (Wirt `creatureJump`); der m/s-Abflug der Aktionen war ihr
Zwilling (der frohe Sprung stieg 0,52 statt 1,2 m). Wächter: gate:studio-vertrag (hop nur `true`, kein `sprung`),
gate:altlasten (`impulsProM` auch im Gesetzbuch), gate:kreatur-takt huepfer (Scheitel = Freude-Gesetz).

**Vertrags-Akt 08.10.2026 (Welle LF rudel — DAS TEMPERAMENT DER GATTUNG):** `tetrapoda-core.js` neu gemintet
(`508ac6c14735…` → `052f6bddb264…`, klang- und koerper-core byte-gleich). Geändert sind genau 28 Felder in
`PRESETS.<tier>.fx.verhalten` (wolf · fox · bear · deer): `temperament.signaturen` und `temperament.floor` fielen,
`temperament.gattung` kam; `furcht.boldFromDichte/boldFromHärte/shyFromLebendig` fielen, `furcht.mutGewicht` kam. Ohne
diese Felder ist das kanonische JSON byte-gleich (geprüft). Das Gemüt eines Tiers ist `temperamentDerGattung(dials,
bodySize, gattung)` (Ernährung × Masse; Lehre 8: die Tiere sind tag-gleich). Wächter: gate:studio-vertrag (Gattungs-Zeile
Pflicht, Signaturen und Substanz-Gewichte kehren nicht zurück, Selbsttest), gate:kreatur-takt temperament.

**Vertrags-Akt 08.10.2026 (Welle LF rudel — DER PERSÖNLICHE RAUM):** `tetrapoda-core.js` neu gemintet (`052f6bddb264…` →
`42238c7bdb5e…`, klang- und koerper-core byte-gleich). Geändert sind genau 24 Felder in `PRESETS.<tier>.fx.verhalten`:
`separation.radiusBaseM` → `separation.raumKugel`, `herde.minAbstSq`/`fensterSq` → `herde.fensterRaum`,
`furcht.neugierStoppM` fiel. Ohne diese Felder byte-gleich (geprüft). Der Raum eines Tiers ist seine Körper-Kugel ×
`raumKugel` (Art und Größe), herdeZug zieht nur jenseits des Paar-Raums und liefert das Mittel. Wächter: gate:studio-vertrag
(die alten Felder kehren nicht zurück), gate:kreatur-takt abstand.

**Vertrags-Akt 08.10.2026 (Welle LF rudel — DIE JAGD SCHLIESST SICH):** `tetrapoda-core.js` neu gemintet (`42238c7bdb5e…` →
`195c1576f10a…`, klang- und koerper-core byte-gleich). Geändert sind genau 20 Felder in `PRESETS.<tier>.fx.verhalten`:
`jagd.hetzM`, `jagd.pirschSichtM`, `jagd.beuteMasse` kamen, `jagd.scentProbeM` und `furcht.fleeSpeedBoost` fielen. Ohne
diese Felder byte-gleich (geprüft). Additiv außerhalb der Rezepte: `STEUER_GESETZ.sprint` und `sprintTempo(L)` (der Galopp
der Gestalt). Wächter: gate:studio-vertrag, gate:kreatur-takt jagdkreis und rudel.

**Vertrags-Akt 08.10.2026 (Welle LF rudel auf V18.536 — DIE EINE MASSE):** `tetrapoda-core.js` neu gemintet
(`195c1576f10a…` → `ff117e3da9fe…`, klang- und koerper-core byte-gleich). Geändert sind genau 28 Felder in
`PRESETS.<tier>.fx.verhalten`: `temperament.gattung.jagdMasse/wehrMasse/kolossMasse` (die Dial-Masse size × Größe) →
`jagdKg 21,5 · wehrKg 200 · kolossKg 600`, `jagd.beuteMasse` 1,25 → 2,0. Ohne diese Felder byte-gleich (geprüft). Das
Gemüt und die Beute lesen die EINE Masse des Leibs (Volumen der Gestalt × `MASSSTAB.dichteKgM3`, Wirt `_leibMasse`), die
auch das Impuls-Gesetz liest; `temperamentDerGattung(dials, kg, gattung)`. Wächter: gate:studio-vertrag (die Dial-Masse
kehrt nicht zurück), gate:kreatur-takt temperament (Täter `temperament-masse`), gate:fahr-leben --koerper (die Masse folgt der EINEN Stoff-Zeile, physik K1).

**Vertrags-Akt 27.11.2026 (wander-spieltag — DAS STREIFGEBIET DER ART):** `tetrapoda-core.js` neu gemintet
(`9115267c6c32…` → `c6cb6dcac11b…`, klang- und koerper-core byte-gleich). Geändert sind genau 8 Felder in
`PRESETS.<tier>.fx.verhalten` (wolf · fox · bear · deer): `wandern.leashBaseM` (18) und `wandern.leashSpanM` (10) fielen.
Ohne diese Felder ist das kanonische JSON byte-gleich (geprüft, Feld für Feld). Die Leine um den Anker ist das Streifgebiet
der Art (`leben-core` `streifRadiusM(M, kost)` = √(A/π), A nach Lindstedt, Miller & Buskirk 1986); die Grund-Leine
18 m ± 10 m × bodySize war ihr Zwilling (der Hirsch streifte 13 m am Spieltag, nachher 543 m). Additiv außerhalb der
Rezepte: `kostDerGattung(g, T)`, die EINE Diät-Schwelle für Temperament und Streifgebiet. Wächter: gate:studio-vertrag
(`wandern.leashBaseM` kehrt nicht zurück), gate:daten-contract (dieser Fingerabdruck).

**Vertrags-Akt 27.11.2026 (kunst-am-leib 3 — DAS BRETT TRÄGT SEINEN LEIB):** `koerper-core.js` neu gemintet
(`1827ac1f7d23…` → `94d4f918958c…`, klang- und tetrapoda-core byte-gleich). Additiv genau EINE Wurzel:
`PRESETS.mensch.fx.motion.presets.brett` (28 Felder, 455 → 483; kein Feld fiel, keines änderte sich). Ohne diese Wurzel
ist das kanonische JSON byte-gleich (geprüft, Feld für Feld). Der Spieler am Brett trägt einen eigenen Leib (über die
Partie gebeugt, der Lidschlag des Lesers) statt den des Handwerks (`pwalk`); der Blick am Blindpaar der Station
mensch.sport.kunst#1 trennte beide Künste vorher nicht. Derselbe Akt in v1: `recipes.json` (+ Manifest). Wächter:
gate:koerper-kern L7 („drei Künste, drei Leiber“), gate:daten-contract (dieser Fingerabdruck).

**Vertrags-Akt 29.11.2026 (tier-herde — DIE HERDE IST ART × LEBENSRAUM):** `tetrapoda-core.js` neu gemintet
(`df020d46ff54…`, der Stand nach wind-wahl → `6cc5277c7a5f…`, klang- und koerper-core byte-gleich). Geändert sind genau 16 Felder in
`PRESETS.<tier>.fx.verhalten` (wolf · fox · bear · deer): `herde.wurf.wolf` [3, 6], `herde.wurf.deer` [3, 7],
`herde.wurf.fox` [1, 1] und `herde.wurf.bear` [1, 1] fielen; `herde.wurf.abstandRaum` bleibt. Ohne diese Felder ist das
kanonische JSON byte-gleich (geprüft, Feld für Feld; `PARAMS_BY_KIND` unberührt). Die Kopfzahl der Herde ist
`HERDE_GESETZ` (außerhalb der Rezepte): die Spanne der Art im Wald und im Offenen (Rotwild [3, 7] ↔ [10, 40], Jarman 1974),
`herdeSpanne(gattung, offenheit)` dazwischen; die feste Wald-Spalte im Rezept war ihr Zwilling. Derselbe Akt in v1:
`recipes.json` (+ Manifest). Wächter: gate:daten-contract (dieser Fingerabdruck), Station karte2.leben.tiere.masse#1.
