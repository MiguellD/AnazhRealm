// DIE ÜBERSCHRIEBENEN GESETZE DES KERNS (ergaenzer.md Punkt 8) — lege.cjs trägt die Rümpfe aus dem Kern-Block der Seite in den
// Welt-Block (an die Marke // @@GETRAGEN@@) und setzt hier je Gesetz EINE Zeile neu. Der Kern bleibt die eine Quelle: jede Zeile `alt`
// muss genau einmal in ihrem Rumpf stehen, sonst bricht das Legen laut. Getragen ohne Änderung wird nur, was eines der geänderten
// Gesetze beim Namen ruft (der Kern ruft derive · zustand · kontext · hydro beim Namen, nie über KERN) — sonst läse der Bau das alte.
module.exports = {
  // die Kette, die die geänderten Gesetze beim Namen erreicht (Kern-Graph: build · feld · schicht · ansicht · lehren → kontext →
  // derive · zustand → simLauf → simSchritt; hydro und bewege rufen derive)
  namen: ["derive", "hydro", "simSchluessel", "simSchritt", "simLauf", "zustand", "kontext", "feld", "schicht", "build", "ansicht", "lehren", "bewege"],
  gedaechtnis: ["DER", "SIM", "ZUS", "KTX"],
  setze: [
    {
      fn: "derive",
      gesetz: "Fließwiderstand im flachen Kiesbach (h/D84 < 10)",
      alt: "    U = 8.1 * Math.pow(h / ks, 1 / 6) * us;",
      neu: "    U = 8.1 * Math.pow(h / ks, 1 / 6) * us * (D < 0.002 ? 1 : flachWiderstand(h / D84)); // Ferguson 2007",
    },
    {
      fn: "simSchluessel",
      gesetz: "das Gedächtnis der Geschichte trägt die Windung nach Schumm (die Schlute liest sie)",
      alt: "d.St.toFixed(3)].join('|');",
      neu: "d.St.toFixed(3), d.sinT.toFixed(3)].join('|');",
    },
    {
      fn: "simSchritt",
      gesetz: "Abschnürung: Hals bei Uferberührung, Schlute nach der Windung des Laufs",
      alt: "    if (cut) {",
      neu: "    if (!cut) cut = schlute(ax, az, ds, d);\n    if (cut) {",
    },
    {
      fn: "simSchritt",
      gesetz: "die Geschichte merkt sich alle 100 a die Maße ihres Fensters (Windung, λ/w, r_c/w) — Gedächtnis, Schlüssel = Schritt",
      alt: "  S.k++;",
      neu: "  S.k++;\n  if (S.k % 50 === 0) fensterMerk(S);",
    },
  ],
};
