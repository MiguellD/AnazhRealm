// AnazhRealm — klang-core.js: DER KLANG-STUDIO-KERN (Katalysator-Bogen W-A7, ε-Checkliste).
// Die MUSIK-DATEN des Genesis-Labs (worlds/klang/index.html — Genesis Engine Pro,
// generatives Musiksystem): SCALES (die Skalen-Tabelle) · scaleFor (das Dunkelheits-
// Gesetz Skala←DNA) · LAWS (Form/Harmonie/Rhythmus/Bass/Melodie-Optionen) ·
// INSTRUMENTS · DNA (die sechs Mod-Dials) · die 23 Genre-PRESETS (bpm + Gesetze +
// DNA + Instrumentierung). Byte-treu aus dem Schöpfer-Werk extrahiert (Zeilen-Slice,
// sha256-Paritäts-Beleg im Wellen-Bericht) — die Shell UND AnazhRealm lesen DIESE
// eine Quelle (G2.1), ein Nachbau ist verboten.
//
// FORM (Vertrag v1.1 §7 N7.2): namespaced IIFE __klangCore. DIE ERSTE NICHT-
// GEOMETRISCHE DOMÄNE (Vertrag §8, v1.1): der Kern ist MESHFREI (MESHFREI = 1,
// kein buildInstance — B2 ist N/A; der build-asset-Dispatch der Brücke überspringt
// ihn strukturell [typeof buildInstance-Guard], der Validator liest die MESHFREI-
// Deklaration). Seine Rezepte reisen als reine DATEN durchs EINE Buch
// (__replyRecipes): kind "klang", fx.klang = das benannte v1.1-Komponenten-Feld
// (bpm · scaleName/scale [ABGELEITET aus der EINEN Lab-Formel scaleFor(darkness) —
// das exportDrive-Muster N6.2, M3: Export der SELBEN Formel, keine zweite Wahrheit]
// · dna · form/harmony/rhythm/bass/melody · inst · tilt). Host-Konsument: das
// bestehende Lofi-System (_klangStudioPreset → _lofiChordDurationMs liest das
// Studio-Tempo — EIN Audio-System, kein Parallel-Audio).
//
// DETERMINISMUS (G2.3): reine Daten + reine Ableitung — kein Math.random, keine
// Zeit im Manifest-Pfad (der seedbare mulberry32 des Labs bleibt Shell-Runtime).
// THREE-frei, DOM-frei: lädt in Worker, Validator-vm und Node-Gate identisch.
(function (root) {
    "use strict";

    var VERSION = "1.0.0";
    var STUDIO_VERTRAG = 1; // G4.3 — EINE Versions-Semantik
    var MESHFREI = 1; // v1.1 §8 — components-only-Kern: keine Gestalt, nur Daten (B2 N/A)

    // ═══════════════════════════════════════════════════════════════════════
    //  DIE MUSIK-QUELLE — byte-treu worlds/klang/index.html (Zeilen-Slice,
    //  sha256-bewiesen im Wellen-Bericht): SCALES · SCALE_LABELS · scaleFor ·
    //  LAWS · INSTRUMENTS · SIM_INSTRUMENTS · DNA · PRESETS (die Genre-Tafel;
    //  hier das LAB-Objekt — der Vertrags-B1-Block wird unten ABGELEITET).
    // ═══════════════════════════════════════════════════════════════════════
    // prettier-ignore
    const SCALES = {
  ionian:         [0,2,4,5,7,9,11],
  mixolydian:     [0,2,4,5,7,9,10],
  dorian:         [0,2,3,5,7,9,10],
  blues:          [0,3,5,6,7,10],
  aeolian:        [0,2,3,5,7,8,10],
  harmonic_minor: [0,2,3,5,7,8,11],
  chromatic:      [0,1,2,3,4,5,6,7,8,9,10,11]
};
    // prettier-ignore
    const SCALE_LABELS = {
  ionian:'Ionisch', mixolydian:'Mixolydisch', dorian:'Dorisch', blues:'Blues',
  aeolian:'Äolisch', harmonic_minor:'Harm. Moll', chromatic:'Chromatisch'
};
    // prettier-ignore
    function scaleFor(d){
  if (d < 0.15) return 'ionian';
  if (d < 0.30) return 'mixolydian';
  if (d < 0.45) return 'dorian';
  if (d < 0.55) return 'blues';
  if (d < 0.70) return 'aeolian';
  if (d < 0.85) return 'harmonic_minor';
  return 'chromatic';
}

    // prettier-ignore
    const LAWS = {
  form:    { name:'Form',     cols:3, options:{ AAB:{desc:'AAB'}, AABA:{desc:'AABA'}, Vamp:{desc:'Vamp'}, Build:{desc:'Build'}, Sonata:{desc:'Sonate'}, Free:{desc:'Frei'} } },
  harmony: { name:'Harmonie', cols:3, options:{ Blues:{desc:'Blues'}, iiVI:{desc:'ii-V-I'}, Modal:{desc:'Modal'}, Functional:{desc:'Funktional'}, Polychord:{desc:'Polychord'}, Free:{desc:'Frei'} } },
  rhythm:  { name:'Rhythmus', cols:3, options:{ Straight:{desc:'Straight'}, Swing:{desc:'Swing'}, Shuffle:{desc:'Shuffle'}, OneDrop:{desc:'One Drop'}, Breakbeat:{desc:'Breakbeat'}, Bossa:{desc:'Bossa/Clave'}, Funk:{desc:'Funk'}, Rock:{desc:'Rock'}, None:{desc:'Pulslos'} } },
  bass:    { name:'Bass',     cols:3, options:{ Walking:{desc:'Walking'}, Root:{desc:'Grundton'}, RootFive:{desc:'Grundton–Quinte'}, FunkRiff:{desc:'Funk-Riff'}, Achtel:{desc:'Treibende Achtel'}, Sub808:{desc:'808 Sub'}, Riddim:{desc:'Riddim'}, Drone:{desc:'Drone'}, None:{desc:'Kein'} } },
  melody:  { name:'Melodie',  cols:3, options:{ PlayChanges:{desc:'Changes'}, BlueNotes:{desc:'Blue Notes'}, Motivic:{desc:'Motivisch'}, CallResponse:{desc:'Ruf/Antwort'}, MicroPoly:{desc:'Mikropoly'}, Lazy:{desc:'Karge Tupfer'}, None:{desc:'Keine'} } }
};

    // prettier-ignore
    const INSTRUMENTS = {
  drums:   { name:'Schlagzeug', cols:3, options:{ Acoustic:{desc:'Akustik'}, Electronic:{desc:'Elektronisch'}, LoFi:{desc:'Lo-Fi'}, Brush:{desc:'Besen'}, Perc:{desc:'Percussion'} } },
  bass:    { name:'Bass',       cols:4, options:{ DoubleBass:{desc:'Kontrabass'}, PickBass:{desc:'E-Bass'}, Sub808:{desc:'808 Sub'}, SynthBass:{desc:'Synth'}, ReeseBass:{desc:'Reese'} } },
  harmony: { name:'Akkorde',    cols:5, options:{ GrandPiano:{desc:'Klavier'}, Rhodes:{desc:'Rhodes'}, Strings:{desc:'Streicher'}, Guitar:{desc:'Gitarre'}, SynthPad:{desc:'Pad'}, Organ:{desc:'Orgel'}, Clavinet:{desc:'Clavinet'}, Vibraphone:{desc:'Vibraphon'}, SynthBrass:{desc:'Brass'}, DistGuitar:{desc:'E-Git. Zerre'} } },
  lead:    { name:'Melodie',    cols:5, options:{ GrandPiano:{desc:'Klavier'}, Rhodes:{desc:'Rhodes'}, LeadSynth:{desc:'Lead'}, Guitar:{desc:'Gitarre'}, Flute:{desc:'Flöte'}, Vibraphone:{desc:'Vibraphon'}, Marimba:{desc:'Marimba'}, Kalimba:{desc:'Kalimba'}, Organ:{desc:'Orgel'}, SynthBrass:{desc:'Brass'}, DistGuitar:{desc:'E-Git. Zerre'} } }
};
    // prettier-ignore
    const SIM_INSTRUMENTS = ['GrandPiano','Rhodes','Guitar','Strings','SynthPad','LeadSynth','Flute','Vibraphone','Marimba','Kalimba','Organ','Clavinet','SynthBrass','Sub808','Drums'];

    // prettier-ignore
    const DNA = [
  { k:'swing',    label:'Swing' },
  { k:'darkness', label:'Dunkelheit' },
  { k:'color',    label:'Farbe' },
  { k:'flow',     label:'Fluss' },
  { k:'tension',  label:'Spannung' },
  { k:'space',    label:'Raum' }
];

    /* Presets: Gesetze + DNA + Tempo + Instrumentierung pro Genre */
    // prettier-ignore
    const PRESETS = {
  Blues:    { bpm:96,  form:'AAB',   harmony:'Blues',      rhythm:'Shuffle',   bass:'Walking', melody:'BlueNotes',    swing:.72, darkness:.50, color:.30, flow:.50, tension:.40, space:.22, inst:{drums:'Acoustic',   bass:'DoubleBass', harmony:'GrandPiano', lead:'Guitar'} },
  Bebop:    { bpm:168, form:'AABA',  harmony:'iiVI',       rhythm:'Swing',     bass:'Walking', melody:'PlayChanges',  swing:.66, darkness:.28, color:.70, flow:.85, tension:.70, space:.15, inst:{drums:'Acoustic',   bass:'DoubleBass', harmony:'GrandPiano', lead:'GrandPiano'} },
  CoolJazz: { bpm:118, form:'AABA',  harmony:'Modal',      rhythm:'Swing',     bass:'Walking', melody:'Motivic',      swing:.60, darkness:.40, color:.55, flow:.50, tension:.35, space:.30, inst:{drums:'Acoustic',   bass:'DoubleBass', harmony:'GrandPiano', lead:'Flute'} },
  FreeJazz: { bpm:150, form:'Free',  harmony:'Free',       rhythm:'Swing',     bass:'Walking', melody:'MicroPoly',    swing:.30, darkness:.85, color:.95, flow:.90, tension:.90, space:.20, inst:{drums:'Acoustic',   bass:'DoubleBass', harmony:'GrandPiano', lead:'GrandPiano'} },
  BoomBap:  { bpm:90,  form:'Vamp',  harmony:'Modal',      rhythm:'Swing',     bass:'Sub808',  melody:'Lazy',         swing:.58, tilt:{harmony:2,lead:-5}, darkness:.60, color:.45, flow:.40, tension:.50, space:.30, inst:{drums:'LoFi',       bass:'Sub808',     harmony:'Rhodes',     lead:'Rhodes'} },
  Trap:     { bpm:140, form:'Vamp',  harmony:'Modal',      rhythm:'Straight',  bass:'Sub808',  melody:'Motivic',      swing:.12, darkness:.75, color:.35, flow:.50, tension:.70, space:.30, inst:{drums:'Electronic', bass:'Sub808',     harmony:'SynthPad',   lead:'LeadSynth'} },
  Techno:   { bpm:128, form:'Build', harmony:'Modal',      rhythm:'Straight',  bass:'Sub808',  melody:'None',         swing:0,   darkness:.60, color:.20, flow:.30, tension:.65, space:.35, inst:{drums:'Electronic', bass:'Sub808',     harmony:'SynthPad',   lead:'LeadSynth'} },
  DnB:      { bpm:172, form:'Build', harmony:'Modal',      rhythm:'Breakbeat', bass:'Sub808',  melody:'Motivic',      swing:.08, darkness:.60, color:.30, flow:.65, tension:.80, space:.35, inst:{drums:'Electronic', bass:'Sub808',     harmony:'SynthPad',   lead:'LeadSynth'} },
  Reggae:   { bpm:76,  form:'Vamp',  harmony:'Modal',      rhythm:'OneDrop',   bass:'Riddim',  melody:'Lazy',         swing:.15, tilt:{bass:3.5,harmony:1.5,lead:-5}, darkness:.50, color:.30, flow:.35, tension:.30, space:.35, inst:{drums:'Acoustic',   bass:'SynthBass',  harmony:'Guitar',     lead:'Rhodes'} },
  Ambient:  { bpm:60,  form:'Free',  harmony:'Modal',      rhythm:'None',      bass:'Drone',   melody:'MicroPoly',    swing:0,   darkness:.30, color:.40, flow:.15, tension:.15, space:.85, inst:{drums:'Acoustic',   bass:'Sub808',     harmony:'SynthPad',   lead:'Flute'} },
  Barock:   { bpm:96,  form:'Sonata',harmony:'Functional', rhythm:'None',      bass:'Root',    melody:'Motivic',      swing:0,   darkness:.12, color:.25, flow:.60, tension:.40, space:.30, inst:{drums:'Acoustic',   bass:'DoubleBass', harmony:'GrandPiano', lead:'GrandPiano'} },
  Minimal:  { bpm:124, form:'Build', harmony:'Modal',      rhythm:'Straight',  bass:'Root',    melody:'Motivic',      swing:0,   darkness:.35, color:.15, flow:.40, tension:.35, space:.30, inst:{drums:'Electronic', bass:'SynthBass',  harmony:'SynthPad',   lead:'LeadSynth'} },
  LoFi:     { bpm:78,  form:'Vamp',  harmony:'iiVI',       rhythm:'Swing',     bass:'Root',    melody:'Lazy',         swing:.50, tilt:{harmony:2.5,lead:-6,drums:-1}, darkness:.45, color:.60, flow:.35, tension:.25, space:.50, inst:{drums:'LoFi',       bass:'DoubleBass', harmony:'Rhodes',     lead:'Rhodes'} },
  Modern:   { bpm:152, form:'Build', harmony:'Polychord',  rhythm:'Breakbeat', bass:'Sub808',  melody:'MicroPoly',    swing:.15, darkness:.55, color:.85, flow:.55, tension:.70, space:.45, inst:{drums:'Electronic', bass:'Sub808',     harmony:'GrandPiano', lead:'LeadSynth'} },
  Bossa:    { bpm:128, form:'AABA',  harmony:'iiVI',       rhythm:'Bossa',     bass:'RootFive',melody:'CallResponse', swing:.18, darkness:.35, color:.60, flow:.50, tension:.30, space:.45, inst:{drums:'Brush',      bass:'DoubleBass', harmony:'Guitar',     lead:'Flute'} },
  Vibes:    { bpm:126, form:'AABA',  harmony:'Modal',      rhythm:'Swing',     bass:'Walking', melody:'PlayChanges',  swing:.60, darkness:.38, color:.60, flow:.55, tension:.40, space:.40, inst:{drums:'Brush',      bass:'DoubleBass', harmony:'Rhodes',     lead:'Vibraphone'} },
  Funk:     { bpm:104, form:'Vamp',  harmony:'Modal',      rhythm:'Funk',      bass:'FunkRiff',melody:'BlueNotes',    swing:.22, darkness:.45, color:.50, flow:.70, tension:.60, space:.20, inst:{drums:'Acoustic',   bass:'SynthBass',  harmony:'Clavinet',   lead:'SynthBrass'} },
  Latin:    { bpm:184, form:'Vamp',  harmony:'Functional', rhythm:'Bossa',     bass:'RootFive',melody:'Motivic',      swing:.10, darkness:.30, color:.55, flow:.65, tension:.55, space:.25, inst:{drums:'Perc',       bass:'DoubleBass', harmony:'GrandPiano', lead:'SynthBrass'} },
  Dub:      { bpm:74,  form:'Vamp',  harmony:'Modal',      rhythm:'OneDrop',   bass:'Riddim',  melody:'Lazy',         swing:.15, tilt:{bass:4,harmony:1,lead:-4}, darkness:.55, color:.35, flow:.30, tension:.35, space:.70, inst:{drums:'Acoustic',   bass:'Sub808',     harmony:'Organ',      lead:'Rhodes'} },
  Synthwave:{ bpm:92,  form:'Build', harmony:'Modal',      rhythm:'Straight',  bass:'Root',    melody:'Motivic',      swing:0,   darkness:.55, color:.35, flow:.45, tension:.55, space:.50, inst:{drums:'Electronic', bass:'ReeseBass',  harmony:'SynthBrass', lead:'LeadSynth'} },
  Cinematic:{ bpm:72,  form:'Sonata',harmony:'Polychord',  rhythm:'None',      bass:'Drone',   melody:'Motivic',      swing:0,   darkness:.40, color:.70, flow:.30, tension:.45, space:.80, inst:{drums:'Acoustic',   bass:'Sub808',     harmony:'Strings',    lead:'Marimba'} },
  Rock:     { bpm:132, form:'AAB',   harmony:'Functional', rhythm:'Rock',      bass:'Achtel',  melody:'BlueNotes',    swing:.05, darkness:.45, color:.30, flow:.60, tension:.65, space:.22, inst:{drums:'Acoustic',   bass:'PickBass',   harmony:'DistGuitar', lead:'DistGuitar'} }
};

    // ═══════════════════════════════════════════════════════════════════════
    //  B1 REZEPTE (Vertrags-Form) — ABGELEITET aus der Genre-Tafel: ids =
    //  lowercase-Genre-Namen (Vertrags-Namensraum [a-z0-9_-]+; "LoFi" → "lofi").
    //  DIE LABEL-KOLLISIONS-LEHRE (W-A4c): das EINE Buch ist first-wins über
    //  alle Kerne — "modern"/"barock" sind schon fachwerk-Kulturen, die zwei
    //  Genres reisen darum als "modern-klang"/"barock-klang" (ID_AUSNAHMEN;
    //  die Lab-Namen GENRES bleiben unberührt).
    //  kind "klang", s = die numerischen Dials (bpm + die sechs DNA-Achsen —
    //  die Werkstatt-Slider lesen sie über PARAMS/ov), fx.klang = das v1.1-
    //  Komponenten-Feld (die Skala ist per scaleFor(darkness) VOR-ABGELEITET,
    //  damit der Host die EINE Lab-Formel liest statt sie zu duplizieren).
    //  fx.place {mode:"none"}: Klang streut nie (N5.5).
    // ═══════════════════════════════════════════════════════════════════════
    var ID_AUSNAHMEN = { Modern: "modern-klang", Barock: "barock-klang" };
    var VERTRAG_PRESETS = (function () {
        var out = {};
        for (var name in PRESETS) {
            if (!Object.prototype.hasOwnProperty.call(PRESETS, name)) continue;
            var g = PRESETS[name];
            var id = ID_AUSNAHMEN[name] || name.toLowerCase();
            var scaleName = scaleFor(g.darkness);
            out[id] = {
                kind: "klang",
                lab: name,
                s: {
                    bpm: g.bpm,
                    swing: g.swing,
                    darkness: g.darkness,
                    color: g.color,
                    flow: g.flow,
                    tension: g.tension,
                    space: g.space,
                },
                fx: {
                    place: { mode: "none" },
                    klang: {
                        bpm: g.bpm,
                        scaleName: scaleName,
                        scale: SCALES[scaleName].slice(),
                        dna: {
                            swing: g.swing,
                            darkness: g.darkness,
                            color: g.color,
                            flow: g.flow,
                            tension: g.tension,
                            space: g.space,
                        },
                        form: g.form,
                        harmony: g.harmony,
                        rhythm: g.rhythm,
                        bass: g.bass,
                        melody: g.melody,
                        inst: Object.assign({}, g.inst),
                        tilt: g.tilt ? Object.assign({}, g.tilt) : undefined,
                    },
                },
            };
        }
        return out;
    })();

    // ═══════════════════════════════════════════════════════════════════════
    //  B4 PARAMS — die Regler-Tabelle als DATEN (Vertrags-Form): bpm + die
    //  sechs DNA-Achsen (die Lab-UI-Slider; law = die DNA-Labels). def = das
    //  Blues-Boot-Genre des Labs (der Startzustand).
    // ═══════════════════════════════════════════════════════════════════════
    // `uniform: true` (Vertrag §3 B4, studios.K2): jede Klang-Zeile ist ein Gesetz-Wert — kein Guss, der Sequenzer liest sie
    // im nächsten Schritt (die Bau-Bytes bewegt keine, gate:regler-wirkt reglerGesetz).
    var PARAMS = [
        { id: "bpm", lab: "Tempo", min: 40, max: 200, step: 1, def: 96, law: "Schläge pro Minute", grp: "PULS", uniform: true },
        {
            id: "swing",
            lab: "Swing",
            min: 0,
            max: 1,
            step: 0.01,
            def: 0.72,
            law: "Shuffle-Anteil der Achtel",
            grp: "DNA",
            uniform: true,
        },
        {
            id: "darkness",
            lab: "Dunkelheit",
            min: 0,
            max: 1,
            step: 0.01,
            def: 0.5,
            law: "wählt die Skala (scaleFor: ionisch → chromatisch)",
            grp: "DNA",
            uniform: true,
        },
        {
            id: "color",
            lab: "Farbe",
            min: 0,
            max: 1,
            step: 0.01,
            def: 0.3,
            law: "harmonische Farbtöne/Extensions",
            grp: "DNA",
            uniform: true,
        },
        {
            id: "flow",
            lab: "Fluss",
            min: 0,
            max: 1,
            step: 0.01,
            def: 0.5,
            law: "melodische Dichte/Bewegung",
            grp: "DNA",
            uniform: true,
        },
        {
            id: "tension",
            lab: "Spannung",
            min: 0,
            max: 1,
            step: 0.01,
            def: 0.4,
            law: "dissonante Reibung/Steigerung",
            grp: "DNA",
            uniform: true,
        },
        {
            id: "space",
            lab: "Raum",
            min: 0,
            max: 1,
            step: 0.01,
            def: 0.22,
            law: "Hall/Delay-Anteil (Raumtiefe)",
            grp: "DNA",
            uniform: true,
        },
    ];

    // ── Der Namensraum (Vertrag v1.1 §7 + §8 MESHFREI): Manifest-Blöcke + Lab-Quelle ──

    // ULTRAGUSS U5 — DAS PROGRESSIONS- UND SCHICHTUNGS-GESETZ (verbatim aus dem
    // Lab): progressionDeg(harmony, bar, srandFn, inDev) → Skalenstufe des Takts
    // (Blues 12-taktig mit Quick-Change · iiVI · Modal · Functional · Polychord ·
    // Free); stack(rootMidi, deg, scale, ext) → Terzschichtung 1-3-5-7(-9,-13).
    // RNG reist als PARAMETER (srandFn) — der Seed-Strom des Rufers bleibt heilig.
    function progressionDeg(harmony, bar, srandFn, inDev) {
        var deg = 0;
        if (harmony === 'Blues') {
            var b = bar % 12;
            var quick = srandFn(Math.floor(bar / 12) * 2.3) > 0.5;
            deg = [0, quick ? 3 : 0, 0, 0, 3, 3, 0, 0, 4, 3, 0, 4][b];
        } else if (harmony === 'iiVI') {
            deg = [1, 4, 0, 5, 1, 4, 0, 4][bar % 8];
        } else if (harmony === 'Modal') {
            deg = [0, 0, 3, 0, 0, 0, 6, 3][bar % 8];
        } else if (harmony === 'Functional') {
            deg = [0, 3, 4, 0, 0, 5, 1, 4][bar % 8];
        } else if (harmony === 'Polychord') {
            deg = [0, 2, 5, 4][bar % 4];
        } else if (harmony === 'Free') {
            deg = Math.floor(srandFn(bar * 1.71) * 7);
        }
        if (inDev) deg = (deg + 4) % 7;
        return { deg: deg };
    }

    function stack(rootMidi, deg, scale, ext) {
        var L = scale.length;
        var idx = function (k) {
            var q = deg + k, o = Math.floor(q / L);
            return rootMidi + scale[((q % L) + L) % L] + o * 12;
        };
        var t = [idx(0), idx(2), idx(4), idx(6)];
        if (ext >= 2) t.push(idx(8));
        if (ext >= 3) t.push(idx(12));
        return t;
    }

    // DIE AKKORD-BREITE (verbatim aus dem Lab buildTones): die Farbe der
    // Genre-DNA (mods/dna.color) waehlt die Terzschichtung — ueber 0.35 kommt
    // die None dazu, ueber 0.7 die Tredezime. EINE Quelle fuer Lab (stack-ext)
    // und Welt (_lofiChordFromDegree: 3 + ext Toene); kein Zwilling.
    function colorExt(color) {
        var c = isFinite(color) ? color : 0;
        return 1 + (c > 0.35 ? 1 : 0) + (c > 0.7 ? 1 : 0);
    }

    // ── RHYTHMUS-MUSTER (Zensus-Rest V18.488, rein additive DATEN-Zeile):
    //    das Trommel-Muster je LAWS.rhythm-Option auf dem 8-Schritt-Raster des
    //    Wirts (Schritt-Indizes je Trommel; die volle Lab-Sim bleibt die
    //    16-Step-Wahrheit — dies ist ihre 8-Step-Verdichtung fuers Welt-Pad).
    //    Der Swing-Eintrag IST das historische Wirts-Pattern (byte-gleich
    //    kick 0/3/4 · snare 2/6 · hihat alle) — jedes Genre ohne eigene Zeile
    //    faellt auf ihn zurueck. None = pulslos (kein Groove, der Bass folgt
    //    dem Puls-Anker Schritt 0). ──
    // prettier-ignore
    var RHYTHMUS_MUSTER = {
        Swing:     { kick: [0, 3, 4],    snare: [2, 6],    hihat: [0, 1, 2, 3, 4, 5, 6, 7] },
        Shuffle:   { kick: [0, 4],       snare: [2, 6],    hihat: [0, 1, 2, 3, 4, 5, 6, 7] },
        Straight:  { kick: [0, 2, 4, 6], snare: [2, 6],    hihat: [1, 3, 5, 7] },
        OneDrop:   { kick: [4],          snare: [4],       hihat: [0, 2, 4, 6] },
        Breakbeat: { kick: [0, 3, 5],    snare: [2, 6, 7], hihat: [0, 2, 4, 6] },
        Bossa:     { kick: [0, 3, 4, 7], snare: [2, 5],    hihat: [0, 1, 2, 3, 4, 5, 6, 7] },
        Funk:      { kick: [0, 2, 5],    snare: [2, 6],    hihat: [0, 1, 2, 3, 4, 5, 6, 7] },
        Rock:      { kick: [0, 4],       snare: [2, 6],    hihat: [0, 1, 2, 3, 4, 5, 6, 7] },
        None:      { kick: [],           snare: [],        hihat: [] }
    };

    // ── RAUM-AKUSTIK (Schluss-Welle 17.07., rein additive DATEN-Zeile):
    //    die Raum-Gesetze des Lab-Mixers reisen als Daten (worlds/klang/
    //    klang.js Z.143-160 + DELAY_SENDS Z.4133, byte-treu) —
    //    hall = der Faltungshall (Impulsantwort 3.4 s / decay 2.4, Predelay
    //    0.02 s, Return = space × returnProSpace) · echo = das tempo-
    //    synchrone Echo (punktierte Achtel = beatFrac 0.75, Klemme
    //    0.06-1.8 s, Feedback 0.42, Band 260-2800 Hz, Return = echo ×
    //    returnProEcho) · DELAY_SENDS = die genre-typischen Echo-Anteile je
    //    Kanal (Dub lebt vom Delay, Ambient badet darin, Jazz braucht fast
    //    keins; def deckt jedes Genre ohne eigene Zeile). Der Welt-Spieler
    //    konsumiert hall.returnProSpace + echo (Tempo-Sync/Feedback/Band)
    //    + DELAY_SENDS auf seinem EINEN Delay-Raum-Bus; die volle Faltung
    //    bleibt die Lab-Sim (das Welt-Pad bleibt asset-frei). ──
    // prettier-ignore
    var RAUM = {
        hall: { impulseSec: 3.4, decay: 2.4, predelaySec: 0.02, returnProSpace: 0.5 },
        echo: { beatFrac: 0.75, minSec: 0.06, maxSec: 1.8, feedback: 0.42, hpHz: 260, lpHz: 2800, returnProEcho: 0.85 },
        DELAY_SENDS: {
            Reggae:{ harmony:.4, lead:.34, drums:.1 }, Ambient:{ lead:.45, harmony:.3 },
            LoFi:{ lead:.2, harmony:.12 }, BoomBap:{ lead:.16 }, Trap:{ lead:.2 },
            DnB:{ lead:.22 }, Techno:{ lead:.26, harmony:.1 }, Modern:{ lead:.2 },
            Dub:{ harmony:.5, lead:.42, drums:.2 }, Synthwave:{ lead:.3, harmony:.2 },
            Bossa:{ lead:.18 }, Latin:{ lead:.14 }, Funk:{ lead:.14 },
            Cinematic:{ lead:.3, harmony:.22 }, Vibes:{ lead:.16 }, Rock:{ lead:.18 },
            def:{ lead:.12 }
        }
    };

    // ── DIE MUSIK AM OHR (affekt.K5 Staffel 2, 03.11., rein additiv — kein bestehender Wert bewegt sich): die Lofi-Schicht
    //    des Wirts ist EINE Funktion des Felds am Ohr (auraAt(Spieler).emotion · Wetter · Uhr); ihre Zahlen stehen hier.
    //    tempo   — die ERREGUNG führt das Tempo (Arousal ↔ BPM; die Valenz bleibt bei Tonart und Modus): Genre-bpm ×
    //              2^(erregung · oktavProErregung), geklemmt auf [min, max]. Ruhe (peace −0,7) dehnt, Staunen (awe 0,9) treibt.
    //    schicht — Wetter und Uhr wechseln die Schicht DESSELBEN Generators (kein zweiter Musik-Zwilling), je Kanal ein
    //              weicher Schritt von ab bis voll: regen (WX rain) legt die Hihats auf Sechzehntel (das Rascheln,
    //              hihatPegel), sturm (WX wind) legt ein Streicher-Tremolo (Sägezahn, Grundton + Quinte eine Oktave unter
    //              dem Pad, tremoloProSchlag Pulse je Schlag) unter den Akkord, nacht (die EINE Tag-Achse) nimmt Snare und
    //              Hihats aus dem Groove, der Puls bleibt als Herzschlag (kickPegel).
    //    phrase  — das Gedächtnis der Melodie: eine Phrase (Stufe + Lead-Töne im Sechzehntel-Raster) kehrt binnen sperrSek
    //              nicht wieder; die Markov-Wanderung zieht neu (höchstens versuche), sonst gilt die am längsten ungehörte.
    //    duck    — der Sidechain-Bus der Musik: Schritt, Ruf und Gespräch senken sie um db binnen angriffSek, halten
    //              haltSek (das Gespräch: Zeichen × sekProZeichen, die Sprechdauer) und lösen in freiSek. ──
    // prettier-ignore
    var MUSIK = {
        tempo: { oktavProErregung: 0.32, min: 0.7, max: 1.4 },
        schicht: {
            regen: { ab: 0.3, voll: 0.8, hihatPegel: 0.55 },
            sturm: { ab: 0.5, voll: 0.9, pegel: 0.08, tremoloProSchlag: 4 },
            nacht: { ab: 0.4, voll: 0.8, kickPegel: 0.7 }
        },
        phrase: { sperrSek: 600, versuche: 12 },
        duck: {
            angriffSek: 0.03, freiSek: 0.35,
            schritt: { db: -9, haltSek: 0.55 },
            ruf: { db: -10, haltSek: 0.9 },
            // das Gespraech senkt die Musik um 10 dB: die Mitte des Bands 8–12 dB fuer die Stimme (erleben.klang.getuemmel#1;
            // bis klang-leib −12, am Rand — die Station las am Bus 13,27 dB)
            gespraech: { db: -10, haltSek: 1.2, sekProZeichen: 0.07 }
        }
    };
    // DIE SCHICHT ALS FUNKTION (huelle11 8.12.): die Zeile des Wetters (phyto-core WX_GESETZ: rain, wind) und die Nacht der EINEN
    // Tag-Achse (welt-licht `tagAchse`) → je Kanal der weiche Schritt von ab bis voll (smoothstep). Leser: der Stamm (`_musikSchicht`,
    // die Musik der Welt am Akkord) und das Klang-Studio (seine Zeile der Bühne) — EINE Rechnung, bis huelle11 stand sie im Stamm.
    function musikSchicht(wx, nacht, S) {
        var Z = S || MUSIK.schicht;
        if (!wx || !isFinite(wx.rain) || !isFinite(wx.wind) || !isFinite(nacht)) throw new Error("klang-core musikSchicht: die Zeile des Wetters (rain, wind) oder die Nacht fehlt");
        var weich = function (x, z) {
            var k = Math.max(0, Math.min(1, (x - z.ab) / (z.voll - z.ab)));
            return k * k * (3 - 2 * k);
        };
        return { regen: weich(wx.rain, Z.regen), sturm: weich(wx.wind, Z.sturm), nacht: weich(nacht, Z.nacht) };
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  DIE UMWELT (Welle 5 Klang, 05.10.) — die Klang-Gesetze der WELT: was man
    //  an einem Ort hoert, folgt aus dem, was dort IST (Wind · Kronen-Deckung ·
    //  Wasser · Glut · Regen · Sonne · Leben · Jahreszeit). Drei Schichten, alle
    //  hier, alle rein (rein additiv; PRESETS/PARAMS unberuehrt):
    //   (1) TEXTUR — jede Stimme ist ein Gesetz ueber die Zeit, als nahtlose
    //       Schleife gerendert (umweltTextur → {sr, daten}; deterministisch je
    //       Saat): Rauschen-Farben (Wind), Laub-Koerner (Blatt-Kollisionen),
    //       MINNAERT-Blasen (f = 3,26/r — Bach, Fall, Ufer, Tropfen),
    //       Poisson-Knistern mit Pareto-Amplituden (Glut), Vogel-Phrasen,
    //       DOLBEAR-Grillen (Zirp-Takt aus der Temperatur).
    //   (2) MISCHUNG — die Lage am Ohr → Pegel (dB am Welt-Bus) · Filter ·
    //       Panorama · Takt je Stimme (umweltMischung, reine Mathematik):
    //       Wind ∝ v^1,25 (dieselbe Boee, die das Gras biegt) · Laub ∝ Deckung ·
    //       Ufer/Fluss als LINIEN-Quelle (−3 dB je Abstands-Verdopplung) ·
    //       Fall/Glut als PUNKT-Quelle (−6 dB) · Voegel als Summe ihrer
    //       singenden Leiber (Punkt-Quellen) · Grillen nachts, warm.
    //   (3) SCHALTUNG — der EINE Graph-Bauer (umweltGraph(ctx, ausgang)): Lab,
    //       Welt und Linse bauen DENSELBEN Graphen (Lab = Welt). Eine Quelle
    //       laeuft nur, solange ihre Stimme hoerbar ist (Hoerschwelle mit
    //       Hysterese, Stimmen-Deckel) — Kosten an Hoerbares gebunden, nie an
    //       die Weltgroesse; je anwenden() hoechstens EINE neue Textur.
    //  Und der TIER-RUF: die Stimme folgt dem Koerper (Grundton und Formanten
    //  ∝ Koerperlaenge^−0,9, die Allometrie der Lautgebung), die Kontur der
    //  Stimmung (tierRufPuffer/tierRuf).
    // ═══════════════════════════════════════════════════════════════════════
    // prettier-ignore
    var UMWELT = {
        texturRmsDb: -20,      // jede Textur ist auf diesen RMS geeicht (dBFS)
        hoerschwelleDb: -64,   // darunter schweigt eine Stimme (Pegel am Welt-Bus)
        hystereseDb: 4,        // eine laufende Stimme schweigt erst unter Schwelle − Hysterese
        stimmenMax: 7,         // Stimmen-Deckel je Moment (die lautesten gewinnen)
        abklangSek: 0.12,      // Zeitkonstante des Verstummens
        masterBasis: 0.35,     // der Welt-Master (Wirt UND Lab: EIN Mischpult)
        // DIE SPITZEN-WAND hinter dem Master (umweltSpitze): das Knistern der Glut auf Armlaenge (Scheitelfaktor
        // 29 dB) und der Sturm im Wald trugen Spitzen ueber 0 dBFS. Eine Kennlinie ohne Gedaechtnis: bis linearBisDb
        // exakt linear (kein Pegel aendert sich), darueber saettigt sie weich (tanh) gegen deckeDb; kopfraumDb
        // Eingangs-Spielraum, ueberabtastung gegen Aliasing der Saettigung.
        spitze: { linearBisDb: -6, deckeDb: -1, kopfraumDb: 12, punkte: 8193, ueberabtastung: "4x" },
        // DAS OHR des Wirts — Kosten je Frame, nie die Weltgroesse: der Hoer-Ring (Mitte + radien × richtungen,
        // Meter) wird mit probenJeFrame Punkten je Frame abgetastet (die Glut liest der Wirt aus seinem Verzeichnis); die
        // Mischung laeuft im Takt mischSek (Sekunden). Er ist auch die Zeitkonstante der Pegel-/Filter-Rampen des Graphs: die
        // Rampe gleitet zum Wert ihres Takts, keine eigene Glaettung darueber. Bis w18-wind-ohr trug sie eine eigene (rampeSek
        // 0,35 s): das Ohr hinkte der Boee 0,6 s nach (Rampe 0,4 · Takt 0,2; Radeon 5fb21e29, klang.K2#1 r 0,99 bei +0,6 s gegen
        // das Gesetz am Ohr), dem Bild 1,2 s.
        // DER KOPF (erleben.klang.raum#1, rein additiv): der Radius des Kopfs (m; Kugel-Modell nach Woodworth, der mittlere
        // Erwachsene 8,75 cm) in der Luft des Raum-Gesetzes (c(T), `schallC`; bis klang-leib ein eigenes c = 343) — die
        // Laufzeit zwischen den Ohren (`ohrLaufzeit`) folgt aus ihnen, bis 0,66 ms von der Seite; der Schatten des Kopfs (Brown & Duda 1998: die Kugel
        // daempft ueber f0 = c/(2πa) auf α(θ) = (1 + αmin/2) + (1 − αmin/2)·cos(θ/θmin·π), θ der Winkel Quelle ↔ Ohr,
        // αmin 0,1, θmin 150°) — `ohrSchatten`.
        ohr: { radien: [4, 10, 22, 40], richtungen: 8, probenJeFrame: 2, mischSek: 0.1, kopfRadiusM: 0.0875,
               schattenMin: 0.1, schattenGrad: 150 },
        // DER RAUM AM OHR (klang.K3 Staffel 2, w5-s2-g1, rein additiv): der Nachhall folgt aus dem, was um das Ohr STEHT —
        // RT60 = basis + krone·Deckung + bau·Bau-Anteil + fels·Fels-Anteil + hoehle·(Fels ueber dem Ohr), geklemmt auf maxSek
        // (umweltRaumNachhall). Bau- und Fels-Anteil = der Anteil der `strahlen` waagerechten Strahlen in Ohr-Hoehe, die binnen
        // weiteM einen Bau (Huelle) bzw. den Hang treffen (der Wirt misst, `_raumAmOhr`). Gespielt als vier Kammfilter
        // (umweltRaum: Verzoegerung kammSek, Rueckkopplung g = 10^(−3·d/RT60) — jeder Kamm klingt genau in RT60 um 60 dB ab),
        // ihr Nachhall-Anteil `nass` (Amplitude: die Energie der Kaemme = nass² × die des Direktschalls), auf dem Welt-Bus.
        // VERDECKUNG: ein Ruf, dessen Sichtlinie Ohr (augeM) → Quelle (quelleM ueber ihrem Fuss) Hang oder Bau schneidet, klingt
        // verdecktDb leiser und durch einen Tiefpass bei tiefpassHz (die Beugung ueber die Kante traegt die Hoehen nicht).
        raum: { basisSek: 0.3, kroneSek: 0.5, bauSek: 2.2, felsSek: 0.8, hoehleSek: 2.0, maxSek: 4, strahlen: 16, weiteM: 15,
                augeM: 1.7, quelleM: 0.8, nass: 0.6, kammSek: [0.0297, 0.0371, 0.0411, 0.0437], kammPan: 0.7, rampeSek: 0.3,
                verdecktDb: -10, tiefpassHz: 700 },
        stimmen: {
            // Wind ueber offenem Land: v = vMin + (vMax − vMin)·windFeld, vEff = v·Boee am Ohr.
            wind:   { textur: ["wind"], sr: 22050, sek: 9.7, saat: 11, quellen: 2, spreizung: 0.6, filter: "bandpass",
                      vMin: 1, vMax: 15, vRef: 2, refDb: -32, exponent: 1.25, hzBasis: 180, hzProMs: 55, q: 0.8, schutz: 0.6, kalibHz: 290 },
            // Wind im Laub: dieselbe Boee × Kronen-Deckung (Blatt-Koerner 2–7 kHz).
            laub:   { textur: ["laub"], sr: 32000, sek: 6.1, saat: 23, quellen: 2, spreizung: 0.7, filter: "bandpass",
                      refDb: -27, exponent: 1.2, hzBasis: 2600, hzProMs: 120, q: 0.5, kalibHz: 2840 },
            // stilles Wasser am Ufer (See/Meer): Linien-Quelle, Wellen-Schlag aus dem Wind.
            ufer:   { textur: ["ufer"], sr: 16000, sek: 13.3, saat: 31, quellen: 1, filter: "lowpass", gerichtet: true,
                      refDb: -24, dRef: 2, dMin: 0.7, anteilRef: 0.3, wellenDb: 6, hoerweiteM: 45, hzFern: 700, hzNah: 3000, hzHalbM: 8, kalibHz: 3000 },
            // fliessendes Wasser: Linien-Quelle, Pegel ∝ Stroemung (Minnaert-Blasen des Bachs).
            fluss:  { textur: ["fluss"], sr: 22050, sek: 7.3, saat: 47, quellen: 1, filter: "lowpass", gerichtet: true,
                      refDb: -22, dRef: 2, dMin: 0.7, tempoRef: 1.2, hoerweiteM: 55, hzFern: 1500, hzNah: 8000, hzHalbM: 10, kalibHz: 8000 },
            // Wasserfall: Punkt-Quelle, Pegel ∝ Fallhoehe.
            fall:   { textur: ["fall"], sr: 16000, sek: 6.7, saat: 53, quellen: 1, filter: "lowpass", gerichtet: true,
                      refDb: -14, dRef: 5, dMin: 2, hRef: 6, hoerweiteM: 90, hzFern: 600, hzNah: 3600, hzHalbM: 20, kalibHz: 3600 },
            // Regen: der rain-Kanal des Wetter-Felds; unter Kronen heller (Tropfen auf Laub).
            regen:  { textur: ["regen"], sr: 32000, sek: 5.9, saat: 61, quellen: 2, spreizung: 0.8, filter: "lowpass",
                      refDb: -26, deckungDb: 3, hzBasis: 5000, hzDeckung: 4000, kalibHz: 7000 },
            // Glut: Punkt-Quelle (Poisson-Knistern + Glut-Rauschen); Staerke = √(Brenn-Flaeche / Flaeche des Bezugs-
            // Glutbetts), ≤ 1. Ein Bett-Feuer setzt Waerme — und mit ihr das Knistern der platzenden Harz- und Wasser-
            // Taschen — proportional zu seiner BRENNENDEN Flaeche frei (Q = q''·A): Schall-Leistung ∝ A. Bezug ist das
            // Glutbett der Studio-Feuerstelle (fachwerk DIE MASSE: Glutbett Ø 0,76 m) — refDb gilt fuer genau dieses
            // Feuer. Die Kugel-Huelle eines Bauplans traegt Flammen-Luft ueber dem Bett, keinen Brennstoff: der Wirt
            // misst die Grundflaeche seiner Glut-Teile, nie ihr Volumen. EREIGNIS (erleben.kopplung.ein-ereignis#1, rein additiv):
            // ein Feuer erscheint mit einem Schlag (gebaut, entzuendet) — sein Paket liegt bereit, bevor es brennt (`umweltGraph`
            // bestellt es, sobald er steht): das erste Feuer der Sitzung klang 251 ms nach seinem Bild (die Werkstatt rechnete).
            glut:   { textur: ["glut"], sr: 32000, sek: 7.9, saat: 71, quellen: 1, filter: "lowpass", gerichtet: true, ereignis: true,
                      refDb: -18, dRef: 1.5, dMin: 0.6, bettRefM: 0.76, hoerweiteM: 26, hzFern: 4500, hzNah: 12000, hzHalbM: 8, kalibHz: 12000 },
            // Voegel: JEDER RUF HAT EINEN LEIB (klang.K1, 25.10.) — der Chor ist die Summe der singenden Leiber am Ohr
            // (lage.voegel: je Leib {d, pan}, d der Abstand in Metern), jeder eine PUNKT-Quelle (refDb in dRef Metern, −6 dB je
            // Abstands-Verdopplung, still jenseits der Hoerweite). Ob, wo und wann ein Vogel singt, sagt sein Gesetz (tetrapoda
            // VOGEL_GESETZ: Revier aus Leben × Lebensraum, Morgenchor, Regen- und Wind-Ruhe, Singflug), nie der Klang — bis
            // 25.10. sang hier ein Chor aus dem Feld (Morgenchor × √lebendig × Lebensraum), ohne einen Vogel in der Welt.
            // DIE ANTWORT DES ORTS (affekt K1): das gewertete δ einer Tat (lage.antwort = {d, delta}, der Wirt wertet sie am Ort
            // und laesst sie abklingen) hebt oder senkt den Chor um dbJeDelta·δ dB (geklemmt dbMin..dbMax) — voll bis dVoll
            // Meter von der Tat, still ab dAus: die Voegel DIESES Orts antworten, die der Nachbar-Zelle (16 m Raster) nicht; in der
            // Nacht antworten die Grillen mit derselben Antwort.
            vogel:  { textur: ["vogelA", "vogelB"], sr: 24000, sek: [23.3, 17.9], saat: [83, 89], quellen: 2, spreizung: 0.55,
                      filter: "lowpass", refDb: -39, dRef: 10, dMin: 1, hoerweiteM: 100, hz: 9000, kalibHz: 9000,
                      antwort: { dbJeDelta: 40, dbMin: -24, dbMax: 9, dVoll: 8, dAus: 24 } },
            // Grillen: nachts × Waerme × offenes Gras; Zirp-Takt nach DOLBEAR (N/min = 7·(T − 10) + 40) — T ist die Waerme, in der
            // die Grille sitzt (`lage.temperatur`, °C: in der Welt das EINE Temperatur-Feld des Gelaende-Kerns, stoffe.K3, mit der
            // Traegheit traegTage ihres Lebensraums): die Feldgrille singt am Eingang ihrer Roehre, 5 cm im Boden, und der Boden
            // daempft die Tages-Welle (Waermeleitung, κ ≈ 6·10⁻⁷ m²/s feuchter Lehm: Daempfungstiefe √(2κ/ω) = 12,8 cm, in 5 cm
            // A = e^(−5/12,8) = 0,68 der Luft — der traege Koerper erster Ordnung mit 1/√(1 + (2π·τ)²) = 0,68: τ = 0,17 Tage). Bis
            // 27.10. las sie die Luft am Ohr ohne Traegheit, und die Sommernacht der Mess-Wiese (Luft 10,3 °C) schwieg.
            // DER KOERPER: der Ton ist die Resonanz ihrer Harfe (traegerHz, Gryllus campestris 4–5 kHz), die Waerme beschleunigt
            // nur den Takt — die Textur ist die Huelle des Chors, die Harfe ein Ton je Quelle. Bis 27.10. trug die rate den Ton
            // mit: bei 14 °C (68 Zirpe/min) fiel er um den Faktor 0,62 auf 2,9 kHz (diag-klang-zensus, Szene nacht).
            grille: { textur: ["grille"], sr: 22050, sek: 4.3, saat: 97, quellen: 2, spreizung: 0.5, filter: "highpass",
                      refDb: -34, tStumm: 12, tVoll: 16, nRef: 110, nachtAb: 0.05, nachtVoll: -0.15, hz: 2500, kalibHz: 2500,
                      traegTage: 0.17, traegerHz: [4400, 4800] }
        },
        // Der Tier-Ruf: f0 = fRef·(L/lRef)^−exponent, Formanten ∝ 1/L; Kontur je Stimmung.
        tier: {
            fRef: 420, lRef: 1, exponent: 0.9, f1Ref: 700, f2Ref: 1800, refDb: -12, dRef: 2, dMin: 0.7,
            hoerweiteM: 60, sr: 22050,
            rufProMin: { freude: 0.9, ruhe: 0.4, trauer: 0.6, furcht: 1.5 },
            konturen: {
                freude: { teile: 2, sek: 0.17, pause: 0.11, start: 1.0, gipfel: 1.22, ende: 0.92, vibrato: 0 },
                ruhe:   { teile: 1, sek: 0.32, pause: 0, start: 0.96, gipfel: 1.08, ende: 0.9, vibrato: 0.01 },
                trauer: { teile: 1, sek: 0.95, pause: 0, start: 1.15, gipfel: 1.18, ende: 0.78, vibrato: 0.03 },
                furcht: { teile: 3, sek: 0.09, pause: 0.06, start: 1.35, gipfel: 1.5, ende: 1.2, vibrato: 0 }
            }
        },
        // DIE ORTE DES LABS (Lab = Welt): typische Lagen der vier Mess-Orte — das Lab
        // spielt sie ueber denselben Graphen, die Linse misst die echten Lagen der Welt.
        // voegel: die singenden Leiber eines typischen Mittags (Abstand, Richtung; im Wald kreisen sie über dem Dach) — im
        // Sturm und nachts singt keiner.
        orte: {
            wiese:   { windFeld: 0.06, boe: 0.7, deckung: 0.12, regen: 0, sonne: 1, temperatur: 24,
                       voegel: [{ d: 18, pan: 0.4 }, { d: 31, pan: -0.5 }, { d: 47, pan: 0.1 }, { d: 64, pan: -0.2 }] },
            seeufer: { windFeld: 0.06, boe: 0.7, deckung: 0.2, regen: 0, sonne: 1, temperatur: 24,
                       voegel: [{ d: 26, pan: -0.6 }, { d: 44, pan: -0.1 }, { d: 70, pan: 0.5 }],
                       ufer: { d: 3, anteil: 0.4, pan: 0.3 } },
            wald:    { windFeld: 0.06, boe: 0.7, deckung: 0.85, regen: 0, sonne: 1, temperatur: 24,
                       voegel: [{ d: 29, pan: -0.3 }, { d: 33, pan: 0.6 }, { d: 38, pan: 0 }, { d: 44, pan: -0.7 }, { d: 52, pan: 0.3 }, { d: 63, pan: 0.8 }] },
            dorf:    { windFeld: 0.06, boe: 0.7, deckung: 0.15, regen: 0, sonne: 1, temperatur: 24,
                       voegel: [{ d: 15, pan: 0.5 }, { d: 28, pan: -0.3 }, { d: 39, pan: 0.2 }],
                       glut: { d: 4, flaeche: 0.4536, pan: -0.4 } },
            glutArm: { windFeld: 0.06, boe: 0.7, deckung: 0.15, regen: 0, sonne: 1, temperatur: 24,
                       voegel: [{ d: 16, pan: 0.5 }, { d: 29, pan: -0.3 }, { d: 40, pan: 0.2 }],
                       glut: { d: 1, flaeche: 0.4536, pan: -0.2 } },
            fallArm: { windFeld: 0.06, boe: 0.7, deckung: 0.3, regen: 0, sonne: 1, temperatur: 24,
                       voegel: [{ d: 22, pan: -0.4 }, { d: 37, pan: 0.6 }],
                       fall: { d: 3, hoehe: 12, pan: 0.3 } },
            sturm:   { windFeld: 1, boe: 1, deckung: 0.5, regen: 1, sonne: 0.4, temperatur: 14.720779115442543, voegel: [] },
            nacht:   { windFeld: 0.06, boe: 0.7, deckung: 0.12, regen: 0, sonne: -0.6, temperatur: 24, voegel: [] }
        }
    };

    // ── Werkzeuge der Texturen (rein, deterministisch) ──
    // Der Strom einer Saat ist der EINE Generator (Welle SAMEN: samen-core.js `__samenCore.mulberry32`, gelesen je Ruf am
    // globalen Namen — die Lese-Spur der Platte sieht ihn); die Saat bleibt ihre 32 Bit (`saat >>> 0`).
    function umweltRng(saat) {
        var S = root.__samenCore;
        if (!S) throw new Error("klang-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
        return S.mulberry32(saat >>> 0);
    }
    // RBJ-Biquad, Direct Form I, in place (lowpass · highpass · bandpass mit 0 dB Spitze).
    function bq(x, sr, typ, f, q, von, bis) {
        var w0 = (2 * Math.PI * Math.min(f, sr * 0.45)) / sr;
        var cs = Math.cos(w0), al = Math.sin(w0) / (2 * q);
        var b0, b1, b2, a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al;
        if (typ === "lowpass") { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = (1 - cs) / 2; }
        else if (typ === "highpass") { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = (1 + cs) / 2; }
        else { b0 = al; b1 = 0; b2 = -al; }
        b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
        var x1 = 0, x2 = 0, y1 = 0, y2 = 0, i0 = von || 0, i1 = bis == null ? x.length : bis;
        for (var i = i0; i < i1; i++) {
            var xi = x[i], yi = b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
            x2 = x1; x1 = xi; y2 = y1; y1 = yi; x[i] = yi;
        }
        return x;
    }
    // Rauschen-Farben: weiss · rosa (Kellet) · braun (leckender Integrator).
    function farbe(n, art, rnd) {
        var x = new Float32Array(n), i, w;
        if (art === "rosa") {
            var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
            for (i = 0; i < n; i++) {
                w = rnd() * 2 - 1;
                b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
                b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856;
                b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
                x[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
            }
        } else if (art === "braun") {
            var b = 0;
            for (i = 0; i < n; i++) { w = rnd() * 2 - 1; b = (b + 0.02 * w) / 1.02; x[i] = b * 3.5; }
        } else {
            for (i = 0; i < n; i++) x[i] = rnd() * 2 - 1;
        }
        return x;
    }
    function rms(x) {
        var s = 0;
        for (var i = 0; i < x.length; i++) s += x[i] * x[i];
        return Math.sqrt(s / Math.max(1, x.length));
    }
    function mischeIn(ziel, quelle, k) {
        for (var i = 0; i < ziel.length; i++) ziel[i] += quelle[i] * k;
        return ziel;
    }
    // Langsame Zufalls-Huelle in [0,1]: tiefpass-gefiltertes Rauschen um 0,5.
    function huelle(n, sr, hz, tiefe, rnd) {
        var e = bq(farbe(n, "weiss", rnd), sr, "lowpass", hz, 0.707);
        var r = rms(e) || 1;
        for (var i = 0; i < n; i++) {
            var v = 1 - tiefe + tiefe * (0.5 + 0.5 * Math.max(-1, Math.min(1, e[i] / (2 * r))));
            e[i] = v;
        }
        return e;
    }
    // Ein Rausch-Korn: band-gefiltertes Rauschen (RBJ-Bandpass, Zustand je Korn frisch) mit
    // schnellem Anstieg und exponentiellem Abklang — allokationsfrei.
    function korn(x, sr, t0, dauer, f, q, amp, rnd) {
        var i0 = Math.floor(t0 * sr), n = Math.max(4, Math.floor(dauer * sr));
        if (i0 >= x.length) return;
        var w0 = (2 * Math.PI * Math.min(f, sr * 0.45)) / sr, cs = Math.cos(w0), al = Math.sin(w0) / (2 * q), a0 = 1 + al;
        var b0 = al / a0, b2 = -al / a0, a1 = (-2 * cs) / a0, a2 = (1 - al) / a0;
        var x1 = 0, x2 = 0, y1 = 0, y2 = 0, an = Math.max(1, Math.floor(n * 0.08)), abkl = Math.exp(-4 / n), env = 1;
        for (var k = 0; k < n && i0 + k < x.length; k++) {
            var xi = rnd() * 2 - 1, yi = b0 * xi + b2 * x2 - a1 * y1 - a2 * y2;
            x2 = x1; x1 = xi; y2 = y1; y1 = yi;
            if (k >= an) env *= abkl;
            x[i0 + k] += yi * (k < an ? k / an : env) * amp;
        }
    }
    // MINNAERT-Blase: f0 = 3,26/r (r in m), Daempfung β = 0,043·f + 0,0014·f^1,5, aufsteigender
    // Zirp f(t) = f0·(1 + σ·β·t) (van den Doel) — der Klang des Wassers ist der Klang seiner Blasen.
    // Rekursiv: ein Zeiger dreht um einen Winkel, der selbst linear waechst (zwei komplexe Produkte
    // je Sample, kein sin/exp in der Schleife).
    function blase(x, sr, t0, rMm, amp, sigma) {
        var f0 = 3.26 / (rMm / 1000), beta = 0.043 * f0 + 0.0014 * Math.pow(f0, 1.5);
        var n = Math.min(Math.floor((4.6 / beta) * sr), Math.floor(sr * 0.4)), i0 = Math.floor(t0 * sr);
        var dph0 = (2 * Math.PI * f0) / sr, d = (dph0 * sigma * beta) / sr;
        var pc = 1, ps = 0, rc = Math.cos(dph0), rs = Math.sin(dph0), dc = Math.cos(d), ds = Math.sin(d);
        var a = amp, abkl = Math.exp(-beta / sr);
        for (var k = 0; k < n && i0 + k < x.length; k++) {
            var nc = pc * rc - ps * rs;
            ps = pc * rs + ps * rc; pc = nc;
            var nr = rc * dc - rs * ds;
            rs = rc * ds + rs * dc; rc = nr;
            x[i0 + k] += a * ps * (k < 8 ? k / 8 : 1);
            a *= abkl;
        }
    }
    // Ein Vogel-Ton: Sinus mit exponentiellem Gleiten f0→f1, sin²-Huelle, 2. Harmonische −18 dB.
    function ton(x, sr, t0, dauer, f0, f1, amp, vib, vibHz) {
        var i0 = Math.floor(t0 * sr), n = Math.floor(dauer * sr), ph = 0, ph2 = 0;
        var lr = Math.log(f1 / f0);
        for (var k = 0; k < n && i0 + k < x.length; k++) {
            var u = k / n, f = f0 * Math.exp(lr * u) * (1 + vib * Math.sin(2 * Math.PI * vibHz * (k / sr)));
            if (f > sr * 0.45) f = sr * 0.45;
            ph += (2 * Math.PI * f) / sr; ph2 += (4 * Math.PI * f) / sr;
            x[i0 + k] += amp * tonHuelle(u) * (Math.sin(ph) + (f * 2 < sr * 0.45 ? 0.125 * Math.sin(ph2) : 0));
        }
    }
    // Die Huelle eines Tons an der Stelle u (0..1): weich auf, gehalten, linear aus.
    function tonHuelle(u) {
        return Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.25)), 2) * (u > 0.8 ? 1 - (u - 0.8) / 0.2 : 1);
    }
    // Nahtlose Schleife: die ersten L Samples kreuzen gleich-leistig mit dem Ueberhang n…n+L.
    function nahtlos(x, n) {
        var L = x.length - n, y = new Float32Array(n);
        for (var i = 0; i < n; i++) y[i] = x[i];
        for (var k = 0; k < L; k++) {
            var a = (Math.PI / 2) * (k / L);
            y[k] = x[k] * Math.sin(a) + x[n + k] * Math.cos(a);
        }
        return y;
    }
    function eiche(x, rmsDb) {
        var r = rms(x) || 1, k = Math.pow(10, rmsDb / 20) / r;
        for (var i = 0; i < x.length; i++) x[i] *= k;
        return x;
    }
    function poisson(rnd, rate) {
        return -Math.log(1 - rnd() * 0.999999) / rate;
    }

    // ── Die Textur-Gesetze (je Name: sr, Laenge, Saat aus UMWELT.stimmen) ──
    var TEXTUR_GESETZ = {
        wind: function (n, sr, rnd) {
            var x = mischeIn(farbe(n, "rosa", rnd), farbe(n, "braun", rnd), 0.45);
            var e = huelle(n, sr, 1.1, 0.4, rnd);
            for (var i = 0; i < n; i++) x[i] *= e[i];
            return x;
        },
        laub: function (n, sr, rnd) {
            var x = bq(farbe(n, "weiss", rnd), sr, "highpass", 2500, 0.7);
            for (var i = 0; i < n; i++) x[i] *= 0.12;
            var t = 0, dauer = n / sr;
            while ((t += poisson(rnd, 420)) < dauer) {
                korn(x, sr, t, 0.004 + rnd() * 0.016, 2000 + rnd() * 5000, 1.2, -Math.log(1 - rnd() * 0.98) * 0.5, rnd);
            }
            var e = huelle(n, sr, 6, 0.55, rnd);
            for (i = 0; i < n; i++) x[i] *= e[i];
            return bq(x, sr, "lowpass", 9500, 0.707);
        },
        ufer: function (n, sr, rnd) {
            var bett = bq(farbe(n, "braun", rnd), sr, "lowpass", 250, 0.707);
            var see = bq(farbe(n, "braun", rnd), sr, "lowpass", 500, 0.707);
            var plat = bq(farbe(n, "weiss", rnd), sr, "bandpass", 600, 0.8);
            var x = new Float32Array(n), dauer = n / sr, t = rnd() * 1.2;
            var env = new Float32Array(n);
            while (t < dauer) {
                var amp = 0.6 + 0.4 * rnd(), an = 0.35, i0 = Math.floor(t * sr);
                for (var k = 0; i0 + k < n && k < sr * 3; k++) {
                    var u = k / sr, w = u < an ? Math.sin((Math.PI / 2) * (u / an)) : Math.exp(-(u - an) / 0.6);
                    env[i0 + k] = Math.max(env[i0 + k], amp * w);
                }
                var nb = 6 + Math.floor(rnd() * 10);
                for (var b = 0; b < nb; b++) blase(x, sr, t + an + rnd() * 1.2, 4 + rnd() * 8, 0.05 * amp * rnd(), 0.1);
                t += 2.4 * (0.7 + 0.6 * rnd());
            }
            for (var i = 0; i < n; i++) x[i] += bett[i] * 0.15 + see[i] * env[i] + plat[i] * env[i] * env[i] * 0.6;
            return x;
        },
        fluss: function (n, sr, rnd) {
            var x = bq(farbe(n, "weiss", rnd), sr, "bandpass", 1600, 0.6);
            for (var i = 0; i < n; i++) x[i] *= 0.35;
            mischeIn(x, bq(farbe(n, "braun", rnd), sr, "lowpass", 300, 0.707), 0.5);
            var t = 0, dauer = n / sr;
            while ((t += poisson(rnd, 60)) < dauer) blase(x, sr, t, 2.5 + rnd() * 8, 0.12 + 0.2 * rnd(), 0.1);
            return x;
        },
        fall: function (n, sr, rnd) {
            var x = bq(mischeIn(farbe(n, "braun", rnd), farbe(n, "rosa", rnd), 0.8), sr, "lowpass", 1200, 0.707);
            var t = 0, dauer = n / sr;
            while ((t += poisson(rnd, 140)) < dauer) blase(x, sr, t, 3 + rnd() * 11, 0.08 + 0.1 * rnd(), 0.1);
            var e = huelle(n, sr, 2.5, 0.25, rnd);
            for (var i = 0; i < n; i++) x[i] *= e[i];
            return x;
        },
        regen: function (n, sr, rnd) {
            var x = bq(farbe(n, "rosa", rnd), sr, "highpass", 800, 0.707);
            for (var i = 0; i < n; i++) x[i] *= 0.3;
            var t = 0, dauer = n / sr;
            while ((t += poisson(rnd, 900)) < dauer) {
                korn(x, sr, t, 0.0015 + rnd() * 0.002, 1500 + rnd() * 5500, 1.4, 0.4 + rnd() * 0.8, rnd);
                if (rnd() < 0.15) blase(x, sr, t, 1 + rnd() * 2, 0.08 * rnd(), 0.1);
            }
            return x;
        },
        glut: function (n, sr, rnd) {
            var x = bq(farbe(n, "weiss", rnd), sr, "bandpass", 3000, 0.7);
            for (var i = 0; i < n; i++) x[i] *= 0.08;
            var roar = bq(farbe(n, "braun", rnd), sr, "lowpass", 160, 0.707), e = huelle(n, sr, 0.5, 0.5, rnd);
            for (i = 0; i < n; i++) x[i] += roar[i] * e[i] * 0.35;
            var t = 0, dauer = n / sr;
            while ((t += poisson(rnd, 8)) < dauer) {
                var amp = Math.min(1, 0.2 * Math.pow(1 - rnd() * 0.999, -1 / 1.8)), m = rnd() < 0.18 ? 2 + Math.floor(rnd() * 3) : 1;
                for (var k = 0; k < m; k++) {
                    korn(x, sr, t + k * (0.006 + rnd() * 0.012), 0.0005 + rnd() * 0.0025, 1500 + rnd() * 3500, 0.8, amp * (k ? 0.6 : 1) * 3, rnd);
                }
            }
            return x;
        },
        vogelA: function (n, sr, rnd) { return vogelSchleife(n, sr, rnd); },
        vogelB: function (n, sr, rnd) { return vogelSchleife(n, sr, rnd); },
        // die Grillen: die HUELLE ihres Chors (zehn Saenger, je Periode drei oder vier Pulse von 14 ms) — den Ton traegt die
        // Harfe (UMWELT.stimmen.grille.traegerHz, im Graph), der DOLBEAR-Takt (rate) beschleunigt nur die Huelle
        grille: function (n, sr, rnd) {
            var x = new Float32Array(n), dauer = n / sr, G = UMWELT.stimmen.grille, m = Math.floor(0.014 * sr);
            var periode = 60 / G.nRef;
            for (var c = 0; c < 10; c++) {
                var p = periode * (0.95 + 0.1 * rnd()), amp = 0.25 + 0.75 * rnd();
                var pulse = 3 + (rnd() < 0.5 ? 1 : 0), t = rnd() * p;
                while (t < dauer) {
                    for (var k = 0; k < pulse; k++)
                        for (var i = 0, i0 = Math.floor((t + k * 0.036) * sr); i < m && i0 + i < n; i++) x[i0 + i] += amp * tonHuelle(i / m);
                    t += p;
                }
            }
            return x;
        }
    };
    // Vogel-Phrasen (vier Gesangs-Muster): Pfeifer (Amsel), Triller (Zaunkoenig), Zweiton (Meise),
    // Fall-Reihe (Fink); je Phrase eine Entfernung (Pegel + Luft-Tiefpass).
    function vogelSchleife(n, sr, rnd) {
        var x = new Float32Array(n), dauer = n / sr, t = rnd() * 2;
        while (t < dauer) {
            var p = new Float32Array(Math.floor(sr * 3)), muster = Math.floor(rnd() * 4), u = 0, k, f;
            if (muster === 0) {
                var nt = 3 + Math.floor(rnd() * 4);
                for (k = 0; k < nt; k++) {
                    f = 1800 + rnd() * 1400;
                    var d = 0.12 + rnd() * 0.14;
                    ton(p, sr, u, d, f, f * (0.8 + rnd() * 0.45), 0.8, 0.02, 7);
                    u += d + 0.04 + rnd() * 0.05;
                }
            } else if (muster === 1) {
                var nz = 10 + Math.floor(rnd() * 9), fz = 4000 + rnd() * 2000;
                for (k = 0; k < nz; k++) {
                    var dz = 0.025 + rnd() * 0.02;
                    ton(p, sr, u, dz, fz * (k % 2 ? 0.9 : 1.08), fz * (k % 2 ? 1.05 : 0.88), 0.6, 0, 0);
                    u += dz + 0.01 + rnd() * 0.01;
                }
            } else if (muster === 2) {
                var paare = 2 + Math.floor(rnd() * 2), fh = 4700 + rnd() * 600, fl = 3400 + rnd() * 400;
                for (k = 0; k < paare; k++) {
                    ton(p, sr, u, 0.09, fh, fh * 0.97, 0.7, 0, 0);
                    ton(p, sr, u + 0.13, 0.13, fl, fl * 0.98, 0.7, 0, 0);
                    u += 0.32;
                }
            } else {
                var nf = 8 + Math.floor(rnd() * 5);
                for (k = 0; k < nf; k++) {
                    f = 6000 - (k / nf) * 3000;
                    var df = 0.07 - (k / nf) * 0.035;
                    ton(p, sr, u, df, f, f * 0.92, 0.65, 0, 0);
                    u += df + 0.02;
                }
                ton(p, sr, u + 0.03, 0.22, 3200, 4600, 0.7, 0, 0);
            }
            bq(p, sr, "lowpass", 3500 + rnd() * 6000, 0.707);
            var amp = 0.25 + 0.75 * rnd(), i0 = Math.floor(t * sr);
            for (k = 0; k < p.length && i0 + k < n; k++) x[i0 + k] += p[k] * amp;
            t += u + poisson(rnd, 1 / 2.6);
        }
        return x;
    }

    // DER SYNTHESE-ZAEHLER dieses Threads (Samples aus Textur- und Ruf-Gesetzen): die Linse gate:klang-zensus
    // liest ihn im Haupt-Thread des Spiels — dort rechnet die Klang-Werkstatt (ein Worker), nie der Spiel-Takt.
    var SYNTHESE = { samples: 0, texturen: 0, rufe: 0 };
    function umweltSynthese() {
        return { samples: SYNTHESE.samples, texturen: SYNTHESE.texturen, rufe: SYNTHESE.rufe };
    }

    // Die Textur je Name, frisch gerechnet: {sr, daten} — nahtlos, auf texturRmsDb geeicht (rein, ohne Gedaechtnis:
    // die Puffer gehoeren dem Empfaenger, ein Worker uebertraegt sie zero-copy).
    function umweltTextur(name) {
        var gesetz = TEXTUR_GESETZ[name];
        if (!gesetz) return null;
        var st = null, idx = 0;
        for (var s in UMWELT.stimmen) {
            var j = UMWELT.stimmen[s].textur.indexOf(name);
            if (j >= 0) { st = UMWELT.stimmen[s]; idx = j; break; }
        }
        var sek = Array.isArray(st.sek) ? st.sek[idx] : st.sek;
        var saat = Array.isArray(st.saat) ? st.saat[idx] : st.saat;
        var n = Math.floor(sek * st.sr), L = Math.floor(0.25 * st.sr);
        var roh = gesetz(n + L, st.sr, umweltRng(saat));
        SYNTHESE.samples += n + L;
        SYNTHESE.texturen++;
        return { sr: st.sr, daten: eiche(nahtlos(roh, n), UMWELT.texturRmsDb) };
    }

    // DIE EICHUNG je Stimme (dB, ≤ 0): was ihr Filter bei kalibHz von ihren Texturen uebrig laesst (Leistungs-
    // Mittel ueber die Texturen). Der Graph gleicht sie aus — der Pegel der Mischung IST der Pegel am Ausgang
    // (die Linse misst ihn offline nach). Rein.
    function kalibAus(S, texturen) {
        var vor = 0, nach = 0, T = S.traegerHz || [0];
        for (var i = 0; i < texturen.length; i++)
            for (var j = 0; j < T.length; j++) {
                var tex = texturen[i], d = Float32Array.from(tex.daten);
                // traegt eine Harfe die Huelle, misst die Eichung den Ton, den der Graph spielt (Huelle × Harfe)
                if (T[j]) for (var k = 0; k < d.length; k++) d[k] *= Math.sin((2 * Math.PI * T[j] * k) / tex.sr);
                var x = bq(d, tex.sr, S.filter, S.kalibHz, S.q || 0.707);
                var a = rms(tex.daten), b = rms(x);
                vor += a * a;
                nach += b * b;
            }
        return vor > 0 && nach > 0 ? 10 * Math.log10(nach / vor) : 0;
    }

    // DAS STIMMEN-PAKET: die Texturen einer Stimme + ihre Eichung — die Einheit, die die Klang-Werkstatt rechnet und
    // der Graph aufnimmt (umweltGraph … aufnehmen). Rein; die Puffer sind frisch je Paket.
    function umweltPaket(name) {
        var S = UMWELT.stimmen[name];
        if (!S) return null;
        var tex = [];
        for (var i = 0; i < S.textur.length; i++) {
            var t = umweltTextur(S.textur[i]);
            tex.push({ name: S.textur[i], sr: t.sr, daten: t.daten });
        }
        return { name: name, texturen: tex, kalibDb: kalibAus(S, tex) };
    }

    // ── DIE MISCHUNG: Lage am Ohr → je Stimme {db, gain, hz, q, pan, rate} ──
    // lage = { windFeld, boe, deckung, regen, sonne, temperatur (°C, ohne sie keine Waerme), voegel:[{d, pan}] (die singenden
    //          Leiber), ufer:{d, anteil, pan}, fluss:{d, tempo, pan}, fall:{d, hoehe, pan}, glut:{d, flaeche (m², Brenn-Flaeche), pan},
    //          antwort:{d, delta} (die Antwort der Wertung, optional) }
    function umweltMischung(lage) {
        var U = UMWELT, W = U.stimmen, L = lage || {};
        var zahl = function (v, d) { return typeof v === "number" && isFinite(v) ? v : d; };
        var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
        var db = function (v) { return 20 * Math.log10(Math.max(v, 1e-9)); };
        var glatt = function (a, b, v) { var t = c01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
        var windFeld = Math.max(0, zahl(L.windFeld, 0)), boe = Math.max(0, zahl(L.boe, 0.7));
        var deck = c01(zahl(L.deckung, 0)), regen = c01(zahl(L.regen, 0)), sonne = Math.max(-1, Math.min(1, zahl(L.sonne, 1)));
        var T = zahl(L.temperatur, -Infinity);
        var v = W.wind.vMin + (W.wind.vMax - W.wind.vMin) * windFeld, vEff = Math.max(0.05, v * boe);
        var out = {};
        // d: der Abstand der verorteten Quelle (der Weg zum Ohr, `raumWeg`), temperatur: die Luft, durch die sie klingt
        // (lage.luft, °C; ohne sie die Bezugs-Luft des Raum-Gesetzes — die Waerme der Grillen ist ihr Boden, nie die Luft)
        var Tl = zahl(L.luft, NaN);
        var setze = function (name, pegel, hz, q, pan, rate, d) {
            var p = isFinite(pegel) ? pegel : -Infinity;
            out[name] = { db: p, gain: p === -Infinity ? 0 : Math.pow(10, (p - U.texturRmsDb) / 20), hz: hz, q: q, pan: pan || 0, rate: rate || 1,
                          d: d > 0 && isFinite(d) ? d : 0, temperatur: isFinite(Tl) ? Tl : undefined };
        };
        // Abstands-Gesetz mit Hoerweite (weicher Rand ab 70 %): linie −10·lg, punkt −20·lg.
        var abstand = function (S, d, linie) {
            if (!(d < S.hoerweiteM)) return -Infinity;
            var dd = Math.max(d, S.dMin);
            return (linie ? -10 : -20) * Math.log10(dd / S.dRef) - 12 * glatt(0.7 * S.hoerweiteM, S.hoerweiteM, d);
        };
        var hell = function (S, d) { return S.hzFern + (S.hzNah - S.hzFern) * Math.exp(-Math.max(0, d) / S.hzHalbM); };
        // Wind ueber offenem Land
        var Sw = W.wind, offen = 1 - Sw.schutz * deck;
        setze("wind", Sw.refDb + 20 * Sw.exponent * Math.log10(vEff / Sw.vRef) + db(offen), Sw.hzBasis + Sw.hzProMs * vEff, Sw.q);
        // Wind im Laub
        var Sl = W.laub;
        setze("laub", deck > 0 ? Sl.refDb + 20 * Sl.exponent * Math.log10(vEff / Sw.vRef) + db(deck) : -Infinity, Sl.hzBasis + Sl.hzProMs * vEff, Sl.q);
        // Ufer (Linie): Anteil des Hoer-Rings, Wellen aus dem Wind
        var Su = W.ufer, u = L.ufer || {};
        var du = zahl(u.d, Infinity), anteil = c01(zahl(u.anteil, 0));
        setze("ufer", anteil > 0 ? Su.refDb + abstand(Su, du, true) + 10 * Math.log10(anteil / Su.anteilRef) + Su.wellenDb * Math.min(1, windFeld) : -Infinity,
              hell(Su, du), 0.707, zahl(u.pan, 0), 1, du);
        // Fluss (Linie): Pegel ∝ Stroemung
        var Sf = W.fluss, fl = L.fluss || {}, df = zahl(fl.d, Infinity), tempo = Math.max(0, zahl(fl.tempo, 0));
        setze("fluss", tempo > 0 ? Sf.refDb + abstand(Sf, df, true) + db(tempo / Sf.tempoRef) : -Infinity, hell(Sf, df), 0.707, zahl(fl.pan, 0), 1, df);
        // Wasserfall (Punkt): Pegel ∝ Fallhoehe
        var Sa = W.fall, fa = L.fall || {}, da = zahl(fa.d, Infinity), hoehe = Math.max(0, zahl(fa.hoehe, 0));
        setze("fall", hoehe > 0 ? Sa.refDb + abstand(Sa, da, false) + 10 * Math.log10(hoehe / Sa.hRef) : -Infinity, hell(Sa, da), 0.707, zahl(fa.pan, 0), 1, da);
        // Regen
        var Sr = W.regen;
        setze("regen", regen > 0 ? Sr.refDb + db(regen) + Sr.deckungDb * deck : -Infinity, Sr.hzBasis + Sr.hzDeckung * deck, 0.707);
        // Glut (Punkt)
        var Sg = W.glut, gl = L.glut || {}, dg = zahl(gl.d, Infinity);
        var staerke = c01(Math.sqrt(Math.max(0, zahl(gl.flaeche, 0)) / ((Math.PI / 4) * Sg.bettRefM * Sg.bettRefM)));
        setze("glut", staerke > 0 ? Sg.refDb + abstand(Sg, dg, false) + db(staerke) : -Infinity, hell(Sg, dg), 0.707, zahl(gl.pan, 0), 1, dg);
        // Voegel: die Summe der singenden Leiber (Punkt-Quellen, Leistung), ihr Panorama leistungs-gewichtet
        var Sv = W.vogel, vs = Array.isArray(L.voegel) ? L.voegel : [], pv = 0, panV = 0;
        for (var i = 0; i < vs.length; i++) {
            var lv = abstand(Sv, zahl(vs[i] && vs[i].d, Infinity), false);
            if (lv === -Infinity) continue;
            var ev = Math.pow(10, lv / 10);
            pv += ev;
            panV += ev * zahl(vs[i].pan, 0);
        }
        // die Antwort des Orts: δ der Tat × Naehe (ohne lage.antwort 0 dB — die Lab-Orte bleiben byte-gleich)
        var An = Sv.antwort, an = L.antwort || {}, dAn = zahl(an.d, Infinity), dlt = zahl(an.delta, 0);
        var antwortDb = dlt !== 0 && dAn < An.dAus ? Math.max(An.dbMin, Math.min(An.dbMax, An.dbJeDelta * dlt * (1 - glatt(An.dVoll, An.dAus, dAn)))) : 0;
        setze("vogel", pv > 0 ? Sv.refDb + 10 * Math.log10(pv) + antwortDb : -Infinity, Sv.hz, 0.707, pv > 0 ? panV / pv : 0);
        // Grillen: nachts × Waerme × offenes Gras; DOLBEAR-Takt
        var Sc = W.grille;
        var nacht = glatt(Sc.nachtAb, Sc.nachtVoll, sonne);
        var aktivG = nacht * glatt(Sc.tStumm, Sc.tVoll, T) * (1 - regen) * (0.3 + 0.7 * (1 - deck));
        var zirp = Math.max(20, 7 * (T - 10) + 40);
        // die Antwort des Orts auch in der Nacht (affekt K1#2): wo der Chor schlaeft, heben oder senken die Grillen um dieselben dB
        setze("grille", aktivG > 0 ? Sc.refDb + db(aktivG) + antwortDb : -Infinity, Sc.hz, 0.707, 0, zirp / Sc.nRef);
        return out;
    }

    // ── DIE SCHALTUNG: der EINE Graph-Bauer (Lab · Welt · Linse) ──
    // DAS ZIEL EINES PARAMETERS (klang.K5): eine Rampe wird nur geschrieben, wenn ihr Ziel sich um mehr als
    // ZIEL_SCHWELLE (relativ: 0,3 % ≈ 5 Cent, 0,03 dB — unter der Hoerschwelle) vom zuletzt geschriebenen
    // unterscheidet. Jede Schreibung kostet den Haupt-Faden und die Zeitleiste des Audio-Fadens; die Mischung im
    // Takt schrieb jedes Ziel neu, die Fahrt je Bild sechs (diag-klang-zensus --takt).
    // Eine Stimme mit eigener Hoerschwelle je Parameter-Art reicht sie als `schwelle` (FAHRT.schwelle).
    var ZIEL_SCHWELLE = 0.003, zielAlt = new WeakMap();
    // Ein Pegel unter seinem `boden` (der Hoerschwelle) ist so still wie jeder andere darunter: kein Schreiben, bis er ihn
    // kreuzt oder ganz schweigt.
    function ziel(param, wert, t, tau, schwelle, boden) {
        var alt = zielAlt.get(param);
        if (alt !== undefined && Math.abs(wert - alt) <= (schwelle || ZIEL_SCHWELLE) * Math.abs(alt)) return false;
        if (wert > 0 && wert < boden && !(alt >= boden)) return false;
        zielAlt.set(param, wert);
        param.setTargetAtTime(wert, t, tau);
        return true;
    }
    // umweltGraph(ctx, ausgang, liefern?) → { anwenden(mix, t), aufnehmen(paket), zensus(), stopAlle(), knoten }.
    // Je hoerbarer Stimme: Quelle(n) (Schleife, versetzt) → Panner → Filter → Gain → ausgang; schweigende Stimmen
    // tragen KEINE Knoten. `knoten` (WeakSet) traegt jeden Quell-Knoten, den das Gesetz baute.
    // DIE LIEFERUNG: eine hoerbare Stimme ohne Puffer wird bestellt — `liefern(name)` rechnet ihr Paket (umweltPaket)
    // und reicht es an aufnehmen(); erst dann klingt sie. Ohne `liefern` rechnet der Graph selbst, sofort (Lab,
    // Offline-Render); der Wirt reicht seine Klang-Werkstatt (ein Worker), das Paket kommt einen Takt spaeter.
    // ═══════════════════════════════════════════════════════════════════════
    //  DAS RAUM-GESETZ (klang-leib, erleben.klang.raum#1, rein additiv): der EINE Weg jeder verorteten Quelle vom Ort zum
    //  Ohr — der Ruf, jede Stimme des Graphs, der Kamm des Nachhalls, der Donner, die Stimme des Menschen. Drei Glieder, eine
    //  Lage { d (m), pan (sin des Azimuts), temperatur (°C), feuchte (%) }:
    //   (1) DIE LAUFZEIT ueber den Weg: verzug = d / c(T), c(T) = c0·√(1 + T/T0) (die ideale Luft, 331,3 m/s bei 0 °C;
    //       20 °C: 343,2 m/s) — der Schlag klingt nach seinem Bild, der Donner Sekunden nach dem Blitz.
    //   (2) DIE LUFT: die Daempfung der Hoehen nach ISO 9613-1:1993 (α(f, T, h) in dB/m: der klassische Term und die Relaxation
    //       von Sauerstoff und Stickstoff; die Tafel ISO 9613-2 Tab. 2 bei 20 °C, 70 %: 1 kHz 5,0 · 4 kHz 22,9 · 8 kHz
    //       76,6 dB/km), gespielt als LEITER aus Hoch-Regalen je Oktave (`luftLeiter`): die Daempfung A_j = α(f_j)·d an den
    //       Mitten f_j = 62,5 Hz … 16 kHz, je Stufe der Zuwachs zwischen zwei Mitten, der Grund A_0 breit. Ein Tiefpass 2. Ordnung
    //       traegt die Kurve nicht (α waechst zwischen den Relaxationen etwa wie f, ueber ihnen wie f²: an 1 km 1 kHz 11 dB statt
    //       5 dB); die Leiter trifft die Tafel auf ±2,9 dB bis 12 dB Daempfung und ±3,3 dB bis 20 dB (−10 … 35 °C, 20 … 95 %,
    //       3 m … 10 km, gemessen gegen Gl. (3)–(5)), darueber daempft sie mindestens 17 dB (gate:klang-zensus V).
    //   (3) DAS OHR zweier Seiten (Woodworth, Brown & Duda, UMWELT.ohr): die Laufzeit zwischen den Ohren und der Schatten
    //       des Kopfs, in derselben Luft (c(T)).
    //  Der Pegel ueber den Abstand bleibt das Gesetz der Quelle (Punkt −6 dB, Linie −3 dB je Verdopplung, `umweltMischung`,
    //  `tierRufPegel`) — der Weg verteilt nur, verzoegert und daempft die Hoehen. Bis klang-leib trug der Raum keine Laufzeit
    //  ueber den Weg (Einsatz 1,6 ms an 3 wie an 20 m) und die Flaeche einen StereoPanner ohne Kopf. Kosten: je hoerbarer
    //  Quelle ein Tiefpass, zwei Regale, zwei Verzoegerungen — nie je Weltgroesse.
    // ═══════════════════════════════════════════════════════════════════════
    // prettier-ignore
    var SCHALLWEG = {
        c0: 331.3, T0: 273.15,          // c(T) = c0·√(1 + T/T0), m/s (ideale Luft)
        luft: { T: 20, feuchte: 70 },   // die Bezugs-Luft ohne Lage (das Lab): ISO 9613-1 Referenz, 70 % relative Feuchte
        tMin: -40,                      // die kaelteste Luft der Welt: die laengste Laufzeit je Meter (der Vorrat der Verzoegerung)
        // die Leiter der Luft: Mitten je Oktave ab mitteHz (9 Mitten, 8 Regale), das Regal bei lage·√(f_j·f_j+1) (das Hoch-Regal
        // S = 1 der Web-Audio-Biquad steigt langsamer als die Tafel: 1,1 legt seine Mitte dorthin, wo der Fehler der Nachbarn
        // sich gleicht), kappeDb die tiefste Daempfung einer Mitte (darunter ist jede Quelle unhoerbar; die Kappe haelt die
        // Regale numerisch stabil — bei 10 km traegt 16 kHz sonst > 2 000 dB)
        leiter: { mitteHz: 62.5, mitten: 9, lage: 1.1, kappeDb: 30 },
        sperreMaxDb: 20                 // die Beugung an EINER Kante hoechstens (ISO 9613-2 Gl. (14))
    };
    function schallC(T) {
        var t = typeof T === "number" && isFinite(T) ? T : SCHALLWEG.luft.T;
        return SCHALLWEG.c0 * Math.sqrt(1 + t / SCHALLWEG.T0);
    }
    // ISO 9613-1:1993 Gl. (3)–(5): α in dB/m bei f (Hz), T (°C), relativer Feuchte h_r (%), Meereshoehe (p = p_r)
    function luftAlpha(f, T, feuchte) {
        var Tk = (typeof T === "number" && isFinite(T) ? T : SCHALLWEG.luft.T) + 273.15, T0 = 293.15, T01 = 273.16;
        var hr = typeof feuchte === "number" && isFinite(feuchte) ? Math.max(0, Math.min(100, feuchte)) : SCHALLWEG.luft.feuchte;
        var h = hr * Math.pow(10, -6.8346 * Math.pow(T01 / Tk, 1.261) + 4.6151); // molarer Anteil des Wasserdampfs (%)
        var frO = 24 + (4.04e4 * h * (0.02 + h)) / (0.391 + h);
        var frN = Math.pow(Tk / T0, -0.5) * (9 + 280 * h * Math.exp(-4.17 * (Math.pow(Tk / T0, -1 / 3) - 1)));
        var f2 = f * f;
        return 8.686 * f2 * (1.84e-11 * Math.sqrt(Tk / T0) + Math.pow(Tk / T0, -2.5) *
            ((0.01275 * Math.exp(-2239.1 / Tk)) / (frO + f2 / frO) + (0.1068 * Math.exp(-3352 / Tk)) / (frN + f2 / frN)));
    }
    // die Leiter der Luft ueber d Meter: { grundDb (≤ 0, breit), f[] (Hz der Regale), db[] (≤ 0 je Regal) } — die Summe der
    // Regale unter f plus der Grund ist −min(kappeDb, α(f)·d) an jeder Mitte.
    // DIE SPERRE (sperreM, optional: ein Hindernis zwischen Quelle und Ohr, der Umweg ueber seine Kante z in m, der Wagen hinter dem
    // Haus): die Beugung nach ISO 9613-2:1996 Gl. (14), D_z = 10·lg(3 + C₂/λ · C₃ · z), C₂ = 20, C₃ = 1 (einfache Beugung), hoechstens
    // 20 dB (ebd.) — je Mitte zur Luft gezaehlt, dieselbe Leiter traegt beide. Ohne sperreM byte-gleich.
    function luftLeiter(d, T, feuchte, sperreM) {
        var L = SCHALLWEG.leiter, dd = Math.max(0, +d || 0), A = [], f = [], db = [];
        var z = typeof sperreM === "number" && sperreM >= 0 ? sperreM : -1, cz = z >= 0 ? schallC(T) : 1;
        for (var j = 0; j < L.mitten; j++) {
            var fj = L.mitteHz * Math.pow(2, j), aj = luftAlpha(fj, T, feuchte) * dd;
            if (z >= 0) aj += Math.min(SCHALLWEG.sperreMaxDb, 10 * Math.log10(3 + (20 * z * fj) / cz));
            A.push(Math.min(L.kappeDb, aj));
        }
        for (j = 1; j < L.mitten; j++) {
            f.push(L.lage * L.mitteHz * Math.pow(2, j - 0.5));
            db.push(-(A[j] - A[j - 1]));
        }
        return { grundDb: -A[0], f: f, db: db };
    }
    // die Lage am Ohr: { verzug (s), luft (die Leiter), c (m/s), pan, d }
    function raumLage(lage) {
        var L = lage || {}, d = typeof L.d === "number" && isFinite(L.d) && L.d > 0 ? L.d : 0, c = schallC(L.temperatur);
        return { d: d, pan: Math.max(-1, Math.min(1, +L.pan || 0)), c: c, verzug: d / c, luft: luftLeiter(d, L.temperatur, L.feuchte, L.sperreM) };
    }
    // DIE LAUFZEIT ZWISCHEN DEN OHREN (erleben.klang.raum#1): eine Quelle unter dem Panorama pan (sin des Azimuts, −1 links …
    // +1 rechts) erreicht das ferne Ohr um τ = (a/c)·(θ + sin θ) später (Woodworth: der Weg um die Kugel des Kopfs, θ = asin pan,
    // a = UMWELT.ohr.kopfRadiusM, c = c(T) des Raum-Gesetzes). Vorzeichen: τ > 0 — das linke Ohr hoert spaeter (die Quelle
    // steht rechts).
    function ohrLaufzeit(pan, c) {
        var O = UMWELT.ohr, th = Math.asin(Math.max(-1, Math.min(1, +pan || 0)));
        return (O.kopfRadiusM / (c > 0 ? c : schallC())) * (th + Math.sin(th));
    }
    // DER SCHATTEN DES KOPFS am Ohr, dessen Achse θ (rad, 0 … π) von der Quelle abweicht: die Daempfung ueber f0 in dB gegen
    // das Ohr quer zur Quelle (θ = π/2, die Quelle vorn: beide Ohren 0 dB) — Brown & Duda, UMWELT.ohr.schattenMin/-Grad.
    function ohrSchatten(theta) {
        var O = UMWELT.ohr, a = function (th) {
            return 1 + O.schattenMin / 2 + (1 - O.schattenMin / 2) * Math.cos(((th * 180) / Math.PI / O.schattenGrad) * Math.PI);
        };
        return 20 * Math.log10(a(theta) / a(Math.PI / 2));
    }
    // DER WEG ZUM OHR (das Raum-Gesetz als Schaltung): eingang (mono, sein Pegel der Grund der Luft) → die Luft (die Leiter
    // `luftLeiter`, nur wo der Weg einen Abstand tragen kann: ein Anschlag mit d > 0, ein Strom mit Vorrat) → je Ohr
    // der Schatten des Kopfs (ein Hoch-Regal bei f0 = c/(2πa), `ohrSchatten`: ILD, −3 dB je Ohr wie die Mitte) → die
    // Verzoegerung (das ferne Ohr um `ohrLaufzeit`, ITD) → Vereiner → ausgang. Zwei Formen DESSELBEN Gesetzes:
    //  · der ANSCHLAG (vorrat 0: Ruf, Donner, Stimme — ein Ereignis): die Laufzeit ueber den Weg ist der Einsatz, `weg.verzug`
    //    (der Rufer startet die Quelle um ihn spaeter: exakt, ohne Puffer);
    //  · der STROM (vorrat > 0 s: die Stimmen des Graphs): die Laufzeit liegt in den Verzoegerungen beider Ohren (verzug ± τ),
    //    ihr Vorrat die Hoerweite der Stimme in der kaeltesten Luft; sie gleitet mit der Lage (`ziel`).
    // setzen(lage[, t, tau]) stellt alles; eine Zahl statt der Lage ist das Panorama allein (d 0: der Kamm, die Flaeche).
    // Vorher trug der Raum nur den Pegel eines StereoPanners (Lag 0 an 23 von 24 Lagen), bis klang-leib keine Laufzeit ueber
    // den Weg und keine Luft.
    function raumWeg(ctx, lage, vorrat) {
        var O = UMWELT.ohr, strom = vorrat > 0;
        var ein = ctx.createGain(), mg = ctx.createChannelMerger(2), luft = [], vor = ein;
        var sl = ctx.createBiquadFilter(), sr = ctx.createBiquadFilter();
        var dl = ctx.createDelay(0.002 + (strom ? vorrat : 0)), dr = ctx.createDelay(0.002 + (strom ? vorrat : 0));
        var weit = strom || (lage && typeof lage === "object" && lage.d > 0);
        ein.gain.value = Math.SQRT1_2;
        for (var j = 0; weit && j < SCHALLWEG.leiter.mitten - 1; j++) {
            var st = ctx.createBiquadFilter();
            st.type = "highshelf";
            vor.connect(st);
            luft.push((vor = st));
        }
        [sl, sr].forEach(function (f) {
            f.type = "highshelf";
            vor.connect(f);
        });
        sl.connect(dl);
        sr.connect(dr);
        dl.connect(mg, 0, 0);
        dr.connect(mg, 0, 1);
        var weg = { eingang: ein, ausgang: mg, knoten: [ein].concat(luft, [sl, sr, dl, dr, mg]), verzug: 0, lage: null };
        weg.setzen = function (lg, t, tau) {
            var R = raumLage(typeof lg === "number" ? { pan: lg } : lg), q = R.pan, it = ohrLaufzeit(q, R.c), phi = Math.asin(q);
            // die Lautheit gibt die Mischung (das EINE Pegel-Gesetz), der Kopf verteilt sie nur: beide Regale um k, dass die
            // Leistung beider Ohren ueber f0 der vorderen Quelle gleicht (ohne k trug die seitliche Glut +2 dB ueber dem Gesetz)
            var gl = ohrSchatten(Math.PI / 2 + phi), gr = ohrSchatten(Math.PI / 2 - phi);
            var k = 10 * Math.log10(2 / (Math.pow(10, gl / 10) + Math.pow(10, gr / 10)));
            var f0 = R.c / (2 * Math.PI * O.kopfRadiusM), v = strom ? Math.min(vorrat, R.verzug) : 0;
            var grund = Math.SQRT1_2 * (luft.length ? Math.pow(10, R.luft.grundDb / 20) : 1);
            weg.verzug = R.verzug;
            weg.lage = R;
            gl += k;
            gr += k;
            if (typeof t !== "number") {
                ein.gain.value = grund;
                luft.forEach(function (st, i) {
                    st.frequency.value = R.luft.f[i];
                    st.gain.value = R.luft.db[i];
                });
                sl.frequency.value = sr.frequency.value = f0;
                sl.gain.value = gl;
                sr.gain.value = gr;
                dl.delayTime.value = v + Math.max(0, it);
                dr.delayTime.value = v + Math.max(0, -it);
                return weg;
            }
            ziel(ein.gain, grund, t, tau);
            luft.forEach(function (st, i) {
                ziel(st.gain, R.luft.db[i], t, tau);
            });
            ziel(sl.frequency, f0, t, tau);
            ziel(sr.frequency, f0, t, tau);
            ziel(sl.gain, gl, t, tau);
            ziel(sr.gain, gr, t, tau);
            ziel(dl.delayTime, v + Math.max(0, it), t, tau);
            ziel(dr.delayTime, v + Math.max(0, -it), t, tau);
            return weg;
        };
        return weg.setzen(lage);
    }
    // die Lage einer Stimme am Weg zum Ohr: die verortete (gerichtet) mit Abstand und Panorama, die Flaeche (Wind, Laub,
    // Regen, Chor, Grillen) je Quelle k um ihr Panorama gespreizt, ohne Weg (sie umgibt das Ohr)
    function umweltWegLage(S, m, k) {
        if (S.gerichtet) return { d: m.d, pan: m.pan, temperatur: m.temperatur };
        var p = (m.pan || 0) + (k % 2 ? 1 : -1) * (S.spreizung || 0);
        return { d: 0, pan: Math.max(-1, Math.min(1, p)), temperatur: m.temperatur };
    }
    function umweltGraph(ctx, ausgang, liefern) {
        var U = UMWELT, W = U.stimmen;
        var puffer = {}, kalib = {}, bestellt = {}, stimmen = {}, knoten = new WeakSet();
        var versatz = umweltRng(0x51ed);
        var letzterMix = {};
        var bestelle =
            typeof liefern === "function"
                ? liefern
                : function (name) {
                      aufnehmen(umweltPaket(name));
                  };
        // Ein Paket aufnehmen: je Textur EIN Puffer dieses Kontexts, dazu die Eichung der Stimme.
        function aufnehmen(p) {
            if (!p || !W[p.name] || !Array.isArray(p.texturen)) return false;
            for (var i = 0; i < p.texturen.length; i++) {
                var t = p.texturen[i];
                var b = ctx.createBuffer(1, t.daten.length, t.sr);
                b.getChannelData(0).set(t.daten);
                puffer[t.name] = b;
            }
            kalib[p.name] = p.kalibDb;
            return true;
        }
        // Bereit = jede Textur der Stimme liegt als Puffer dieses Kontexts vor, die Eichung ist bekannt.
        function bereit(name) {
            if (!(name in kalib)) return false;
            var T = W[name].textur;
            for (var i = 0; i < T.length; i++) if (!puffer[T[i]]) return false;
            return true;
        }
        function starte(name, m, t) {
            var S = W[name], st = { name: name, an: true, quellen: [], panner: [], huellen: [], ohren: [] };
            // Ausgleich: die Filter-Eichung zurueck und die Leistung auf die Quellen verteilt (n unkorrelierte
            // Schleifen tragen zusammen den Pegel der Mischung).
            st.ausgleich = Math.pow(10, -kalib[name] / 20) / Math.sqrt(S.quellen);
            st.filter = ctx.createBiquadFilter();
            st.filter.type = S.filter;
            st.filter.frequency.value = m.hz;
            st.filter.Q.value = m.q || 0.707;
            st.gain = ctx.createGain();
            st.gain.gain.value = 0;
            st.filter.connect(st.gain);
            st.gain.connect(ausgang);
            for (var k = 0; k < S.quellen; k++) {
                var b = puffer[S.textur[k % S.textur.length]];
                var src = ctx.createBufferSource();
                src.buffer = b;
                src.loop = true;
                src.playbackRate.value = m.rate || 1;
                // JEDE Stimme geht den EINEN Weg zum Ohr (`raumWeg`): die verortete mit ihrem Abstand (Laufzeit und Luft im
                // Strom, ihr Vorrat die Hoerweite), die Flaeche (Wind, Regen) mit ihrer Spreizung um ihr Panorama, ohne Weg
                var ohr = raumWeg(ctx, umweltWegLage(S, m, k), S.gerichtet ? S.hoerweiteM / schallC(SCHALLWEG.tMin) : 0);
                var pan = ohr.eingang;
                st.ohren.push(ohr);
                if (S.traegerHz) {
                    // DIE HARFE (der Koerper der Grille) klingt, die Huelle oeffnet sie: ihr Takt laesst den Ton stehen
                    var harfe = ctx.createOscillator(), auf = ctx.createGain();
                    harfe.frequency.value = S.traegerHz[k % S.traegerHz.length];
                    auf.gain.value = 0;
                    src.connect(auf.gain);
                    harfe.connect(auf);
                    auf.connect(pan);
                    harfe.start(t);
                    knoten.add(harfe);
                    st.quellen.push(harfe);
                    st.huellen.push(auf);
                } else src.connect(pan);
                ohr.ausgang.connect(st.filter);
                src.start(t, versatz() * b.duration);
                knoten.add(src);
                st.quellen.push(src);
                st.panner.push(pan);
            }
            ziel(st.gain.gain, m.gain * st.ausgleich, t, U.ohr.mischSek);
            return (stimmen[name] = st);
        }
        function stoppe(st, t) {
            st.an = false;
            st.gain.gain.cancelScheduledValues(t);
            st.gain.gain.setTargetAtTime(0, t, U.abklangSek);
            var alle = [st.filter, st.gain].concat(st.panner, st.huellen);
            st.ohren.forEach(function (o) { alle = alle.concat(o.knoten); });
            st.quellen.forEach(function (src, i) {
                src.stop(t + 8 * U.abklangSek);
                if (i === 0) src.onended = function () { alle.forEach(function (nd) { try { nd.disconnect(); } catch (_e) {} }); };
            });
            st.quellen = [];
            delete stimmen[st.name];
        }
        // DER VORRAT DER EREIGNISSE: jede Stimme eines Ereignisses (`ereignis`) ist bestellt, sobald der Graph steht (die
        // Werkstatt haelt die Bestellung, bis ihr Kern da ist) — sie klingt im Bild, in dem ihr Ereignis geschieht
        for (var ev in W)
            if (W[ev].ereignis) {
                bestellt[ev] = true;
                bestelle(ev);
            }
        return {
            knoten: knoten,
            aufnehmen: aufnehmen,
            anwenden: function (mix, t) {
                var zeit = typeof t === "number" ? t : ctx.currentTime, wahl = [], name;
                letzterMix = mix || {};
                for (name in W) {
                    var m = letzterMix[name];
                    if (!m) continue;
                    var schwelle = stimmen[name] ? U.hoerschwelleDb - U.hystereseDb : U.hoerschwelleDb;
                    if (m.db >= schwelle) wahl.push(name);
                }
                wahl.sort(function (a, b) { return letzterMix[b].db - letzterMix[a].db; });
                wahl = wahl.slice(0, U.stimmenMax);
                for (name in stimmen) if (wahl.indexOf(name) < 0) stoppe(stimmen[name], zeit);
                var neu = 0;
                for (var i = 0; i < wahl.length; i++) {
                    name = wahl[i];
                    var mm = letzterMix[name], st = stimmen[name];
                    if (!st) {
                        if (!bereit(name) && !bestellt[name] && neu === 0) {
                            neu++; // hoechstens EINE Bestellung je Takt
                            bestellt[name] = true;
                            bestelle(name);
                        }
                        if (bereit(name)) starte(name, mm, zeit);
                        continue;
                    }
                    ziel(st.gain.gain, mm.gain * st.ausgleich, zeit, U.ohr.mischSek);
                    ziel(st.filter.frequency, mm.hz, zeit, U.ohr.mischSek);
                    st.ohren.forEach(function (o, k) { o.setzen(umweltWegLage(W[name], mm, k), zeit, U.ohr.mischSek); });
                    for (var q = 0; q < st.quellen.length; q++)
                        if (st.quellen[q].playbackRate) ziel(st.quellen[q].playbackRate, mm.rate || 1, zeit, U.ohr.mischSek);
                }
            },
            zensus: function () {
                var z = [];
                for (var name in W) {
                    var m = letzterMix[name], st = stimmen[name];
                    z.push({
                        name: name,
                        gesetz: "klang:UMWELT.stimmen." + name,
                        an: !!st,
                        bereit: bereit(name),
                        quellen: st ? st.quellen.length : 0,
                        db: m ? m.db : -Infinity,
                        hz: m ? m.hz : null,
                        pan: m ? m.pan : 0,
                        rate: m ? m.rate : 1,
                    });
                }
                return z;
            },
            stopAlle: function () {
                var zeit = ctx.currentTime;
                for (var name in stimmen) stoppe(stimmen[name], zeit);
            },
        };
    }

    // ── DER SPEKTRAL-SCHWERPUNKT (stoffe.K1, rein additiv, Mathe): Σ f·P(f) / Σ P(f) in Hz über die Leistung einer Folge —
    //    Hann-gefensterte FFT der Länge N (die größte Zweierpotenz ≤ 8192 und ≤ der Folge), gemittelt über ihre Blöcke; die
    //    Farbe eines Klangs. Leser: die Klang-Linse (je Stimme) und die Stoff-Linse (der Schritt je Stoff). ──
    function schwerpunkt(daten, sr) {
        var N = 2;
        while (N < 8192 && N * 2 <= daten.length) N *= 2;
        var re = new Float64Array(N), im = new Float64Array(N), sw = 0, sf = 0;
        for (var o = 0; o + N <= daten.length; o += N) {
            for (var i = 0; i < N; i++) {
                re[i] = daten[o + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
                im[i] = 0;
            }
            for (var a = 1, j = 0; a < N; a++) {
                var bit = N >> 1;
                for (; j & bit; bit >>= 1) j ^= bit;
                j ^= bit;
                if (a < j) {
                    var tr = re[a], ti = im[a];
                    re[a] = re[j]; im[a] = im[j]; re[j] = tr; im[j] = ti;
                }
            }
            for (var len = 2; len <= N; len <<= 1) {
                var wr = Math.cos((-2 * Math.PI) / len), wi = Math.sin((-2 * Math.PI) / len);
                for (var b = 0; b < N; b += len) {
                    var cr = 1, ci = 0;
                    for (var k = 0; k < len / 2; k++) {
                        var h = b + k + len / 2, vr = re[h] * cr - im[h] * ci, vi = re[h] * ci + im[h] * cr;
                        re[h] = re[b + k] - vr;
                        im[h] = im[b + k] - vi;
                        re[b + k] += vr;
                        im[b + k] += vi;
                        var nr = cr * wr - ci * wi;
                        ci = cr * wi + ci * wr;
                        cr = nr;
                    }
                }
            }
            for (var q = 1; q < N / 2; q++) {
                var p = re[q] * re[q] + im[q] * im[q];
                sw += p;
                sf += (p * q * sr) / N;
            }
        }
        return sf / Math.max(1e-20, sw);
    }

    // ── DIE SPITZEN-WAND hinter dem Welt-Master (Wirt UND Lab), Zahlen aus UMWELT.spitze ──
    // Die Kennlinie (rein): f(x) = x bis T, darueber T + (C − T)·tanh((|x| − T)/(C − T)) — stetig mit stetiger
    // Steigung bei T, |f| < C fuer jedes x. Abgetastet ueber x ∈ [−H, H] (H = Kopfraum).
    function umweltSpitzeKurve() {
        var S = UMWELT.spitze, H = Math.pow(10, S.kopfraumDb / 20);
        var T = Math.pow(10, S.linearBisDb / 20), C = Math.pow(10, S.deckeDb / 20), n = S.punkte, k = new Float32Array(n);
        for (var i = 0; i < n; i++) {
            var x = ((2 * i) / (n - 1) - 1) * H, a = Math.abs(x);
            var y = a <= T ? a : T + (C - T) * Math.tanh((a - T) / (C - T));
            k[i] = x < 0 ? -y : y;
        }
        return k;
    }
    // umweltSpitze(ctx) → { eingang, ausgang }: Vor-Gain 1/H (der WaveShaper liest [−1, 1]) → WaveShaper(Kennlinie).
    function umweltSpitze(ctx) {
        var S = UMWELT.spitze, vor = ctx.createGain(), w = ctx.createWaveShaper();
        vor.gain.value = Math.pow(10, -S.kopfraumDb / 20);
        w.curve = umweltSpitzeKurve();
        w.oversample = S.ueberabtastung;
        vor.connect(w);
        return { eingang: vor, ausgang: w };
    }

    // ── DER RAUM AM OHR (UMWELT.raum): die Lage des Raums → RT60 (Sekunden), reine Mathematik ──
    // raumLage = { deckung, bau, fels, hoehle } (je 0…1; hoehle 1 = Fels ueber dem Ohr)
    function umweltRaumNachhall(raumLage) {
        var R = UMWELT.raum, L = raumLage || {};
        var c01 = function (v) { return typeof v === "number" && isFinite(v) ? (v < 0 ? 0 : v > 1 ? 1 : v) : 0; };
        var t = R.basisSek + R.kroneSek * c01(L.deckung) + R.bauSek * c01(L.bau) + R.felsSek * c01(L.fels) + R.hoehleSek * c01(L.hoehle);
        return Math.min(R.maxSek, t);
    }
    // umweltRaum(ctx, eingang, ausgang) → { setzen(rt60, t), rt60 }: vier Kammfilter (DelayNode im Kreis mit seiner
    // Rueckkopplung, links/rechts gestreut) von `eingang` nach `ausgang`; der Audio-Faden rechnet, der Takt schreibt nur
    // Parameter (ziel). Der erste setzen() stellt die Werte sofort, jeder weitere rampt (rampeSek).
    function umweltRaum(ctx, eingang, ausgang) {
        var R = UMWELT.raum, kamm = [], erst = true;
        for (var i = 0; i < R.kammSek.length; i++) {
            // der Kamm ist eine Wand des Orts: sein Widerhall kommt von der Seite und geht den EINEN Weg zum Ohr (`raumWeg`,
            // Panorama ±kammPan) — bis klang-leib ein StereoPanner ohne Kopf
            var d = ctx.createDelay(1), fb = ctx.createGain(), aus = ctx.createGain(), pan = raumWeg(ctx, (i % 2 ? 1 : -1) * R.kammPan, 0);
            d.delayTime.value = R.kammSek[i];
            fb.gain.value = 0;
            aus.gain.value = 0;
            eingang.connect(d);
            d.connect(fb);
            fb.connect(d);
            d.connect(aus);
            aus.connect(pan.eingang);
            pan.ausgang.connect(ausgang);
            kamm.push({ sek: R.kammSek[i], fb: fb, aus: aus });
        }
        var raum = {
            rt60: 0,
            setzen: function (rt60, t) {
                var T = typeof rt60 === "number" && isFinite(rt60) && rt60 > 0 ? rt60 : R.basisSek;
                var zeit = typeof t === "number" ? t : ctx.currentTime;
                raum.rt60 = T;
                for (var k = 0; k < kamm.length; k++) {
                    var g = Math.pow(10, (-3 * kamm[k].sek) / T), a = R.nass * Math.sqrt((1 - g * g) / kamm.length);
                    if (erst) {
                        kamm[k].fb.gain.value = g;
                        kamm[k].aus.gain.value = a;
                    } else {
                        ziel(kamm[k].fb.gain, g, zeit, R.rampeSek);
                        ziel(kamm[k].aus.gain, a, zeit, R.rampeSek);
                    }
                }
                erst = false;
            }
        };
        return raum;
    }

    // ── DER TIER-RUF: die Stimme folgt dem Koerper ──
    // ruf = { laengeM, stimmung: freude|ruhe|trauer|furcht, saat } → Float32Array (sr = UMWELT.tier.sr),
    // geeicht auf texturRmsDb. Quelle: Saegezahn-Glottis (Harmonische 1/k bis Nyquist) + Atem-Rauschen,
    // zwei Formanten (Bandpaesse ∝ 1/L) — der Vokaltrakt waechst mit dem Tier.
    function tierRufPuffer(ruf) {
        var T = UMWELT.tier, sr = T.sr, r = ruf || {};
        var L = Math.max(0.15, typeof r.laengeM === "number" && isFinite(r.laengeM) ? r.laengeM : T.lRef);
        var K = T.konturen[r.stimmung] || T.konturen.ruhe, rnd = umweltRng((r.saat >>> 0) || 7);
        // die Formanten aus der EINEN Roehre des Stimm-Gesetzes (`roehre`): der Trakt waechst mit der Laenge des Leibs
        var F = roehre(STIMME.tier.traktJeLaenge * L, STIMME.tier.form);
        var f0 = T.fRef * Math.pow(L / T.lRef, -T.exponent), f1 = F[0], f2 = F[1];
        var gesamt = K.teile * K.sek + (K.teile - 1) * K.pause + 0.05, n = Math.floor(gesamt * sr);
        var x = new Float32Array(n), ph = 0;
        for (var teil = 0; teil < K.teile; teil++) {
            var i0 = Math.floor(teil * (K.sek + K.pause) * sr), m = Math.floor(K.sek * sr);
            var jit = 1 + (rnd() - 0.5) * 0.06;
            for (var k = 0; k < m && i0 + k < n; k++) {
                var u = k / m;
                var bogen = u < 0.35 ? K.start + (K.gipfel - K.start) * (u / 0.35) : K.gipfel + (K.ende - K.gipfel) * ((u - 0.35) / 0.65);
                var f = f0 * jit * bogen * (1 + K.vibrato * Math.sin(2 * Math.PI * 5.5 * (k / sr)));
                ph += (2 * Math.PI * f) / sr;
                var s = 0, hmax = Math.min(24, Math.floor((sr * 0.45) / f));
                for (var h = 1; h <= hmax; h++) s += Math.sin(ph * h) / h;
                var env = Math.min(1, u / 0.06) * Math.min(1, (1 - u) / 0.25);
                x[i0 + k] = (s * 0.6 + (rnd() * 2 - 1) * 0.15) * env;
            }
        }
        var a = bq(Float32Array.from(x), sr, "bandpass", f1, 2.2), b = bq(Float32Array.from(x), sr, "bandpass", f2, 3);
        for (var i = 0; i < n; i++) x[i] = a[i] + 0.6 * b[i] + 0.15 * x[i];
        SYNTHESE.samples += n;
        SYNTHESE.rufe++;
        return { sr: sr, daten: eiche(x, UMWELT.texturRmsDb), f0: f0, f1: f1, f2: f2 };
    }
    // Pegel des Rufs am Ohr (Punkt-Quelle, Hoerweite): dB am Welt-Bus.
    function tierRufPegel(d) {
        var T = UMWELT.tier;
        if (!(d < T.hoerweiteM)) return -Infinity;
        return T.refDb - 20 * Math.log10(Math.max(d, T.dMin) / T.dRef);
    }
    // Der Ruf als Einmal-Quelle: rechnen (tierRufPuffer) und spielen (rufSpielen); null unter der Hoerschwelle.
    // Der Wirt rechnet in der Klang-Werkstatt und spielt, was sie zurueckreicht — dieselben zwei Schritte.
    function tierRuf(ctx, ausgang, ruf) {
        var r = ruf || {};
        if (!(tierRufPegel(typeof r.d === "number" ? r.d : UMWELT.tier.dRef) >= UMWELT.hoerschwelleDb)) return null;
        return rufSpielen(ctx, ausgang, r, tierRufPuffer(r));
    }
    // DER EINE RUF (klang-leib): ein Ruf mit Leib (`ruf.leib`: der Mensch) ist ein Laut des Stimm-Gesetzes (`stimmPuffer`),
    // sonst der Ruf des Tiers — die Werkstatt rechnet beide hier, der Pegel am Ohr folgt der Art (`rufPegel`)
    function rufPuffer(ruf) {
        return ruf && ruf.leib ? stimmPuffer(ruf) : ruf && ruf.blitz ? donnerPuffer(ruf) : tierRufPuffer(ruf);
    }
    function rufPegel(ruf) {
        var r = ruf || {}, T = r.leib ? STIMME.pegel : r.blitz ? DONNER.pegel : UMWELT.tier, d = typeof r.d === "number" ? r.d : T.dRef;
        if (!r.leib && !r.blitz) return tierRufPegel(d);
        if (!(d < (r.blitz ? DONNER.hoerweiteM : T.hoerweiteM))) return -Infinity;
        // die Anstrengung der Stimme (DIE MENGE, markt-klang): der Sprecher hebt sie ueber die Sprechstimme (dB, Lombard)
        var an = r.leib && typeof r.anstrengungDb === "number" && isFinite(r.anstrengungDb) ? r.anstrengungDb : 0;
        return T.refDb + an - 20 * Math.log10(Math.max(d, T.dMin) / T.dRef);
    }
    // Den gerechneten Ruf spielen: Puffer → der Weg zum Ohr (`raumWeg`: Luft, Kopf; die Laufzeit ueber den Weg ist sein
    // Einsatz, d / c(T) nach dem Ruf) → Gain (Pegel am Ohr) → ausgang; null unter der Hoerschwelle.
    function rufSpielen(ctx, ausgang, ruf, tex) {
        // der Donner kommt vom naechsten Punkt seines Kanals (`tex.dNah`), sein Einsatz zaehlt ab dem Blitz (`ruf.t0`)
        var r = ruf && tex && typeof tex.dNah === "number" && isFinite(tex.dNah) ? Object.assign({}, ruf, { d: tex.dNah }) : ruf || {};
        var pegel = rufPegel(r);
        if (r.blitz && tex && typeof tex.scheitelDb === "number") pegel = Math.min(pegel, DONNER.pegel.spitzeDb - tex.scheitelDb);
        if (!(pegel >= UMWELT.hoerschwelleDb) || !tex || !tex.daten) return null;
        var t = ctx.currentTime, t0 = typeof r.t0 === "number" && isFinite(r.t0) ? Math.min(t, r.t0) : t;
        var b = ctx.createBuffer(1, tex.daten.length, tex.sr);
        b.getChannelData(0).set(tex.daten);
        var src = ctx.createBufferSource(), g = ctx.createGain();
        var ohr = raumWeg(ctx, { d: typeof r.d === "number" ? r.d : UMWELT.tier.dRef, pan: typeof r.pan === "number" && isFinite(r.pan) ? r.pan : 0, temperatur: r.temperatur, feuchte: r.feuchte }, 0);
        // DIE VERDECKUNG (UMWELT.raum, w5-s2-g1): der Wirt legt sie an den Ruf ({ db, hz }), wenn Hang oder Bau die Sichtlinie schneiden
        var vd = r.verdeckung && typeof r.verdeckung.db === "number" && isFinite(r.verdeckung.db) ? r.verdeckung : null;
        var lp = vd ? ctx.createBiquadFilter() : null;
        src.buffer = b;
        g.gain.value = Math.pow(10, (pegel + (vd ? vd.db : 0) - UMWELT.texturRmsDb) / 20);
        src.connect(ohr.eingang);
        if (lp) {
            lp.type = "lowpass";
            lp.frequency.value = vd.hz;
            lp.Q.value = 0.707;
            ohr.ausgang.connect(lp);
            lp.connect(g);
        } else ohr.ausgang.connect(g);
        g.connect(ausgang);
        src.onended = function () { try { ohr.knoten.forEach(function (nd) { nd.disconnect(); }); g.disconnect(); if (lp) lp.disconnect(); } catch (_e) {} };
        var einsatz = Math.max(t, t0 + ohr.verzug);
        src.start(einsatz);
        return { quelle: src, pegelDb: pegel, f0: tex.f0, sek: b.duration, verzug: ohr.verzug, einsatz: einsatz, t0: t0, d: r.d };
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  DAS STIMM-GESETZ (klang-leib, erleben.klang.stimme#1, rein additiv): EINE Roehre fuer jeden Leib — die Stimme des
    //  Menschen wie der Ruf des Tiers. Quelle und Filter (Fant 1960): die Falten schwingen mit f0, der Trakt — eine Roehre, an
    //  der Glottis zu, an den Lippen offen — formt die Resonanzen F_n = k_n·(2n − 1)·c_t / (4·L_t) (`roehre`; c_t = c(traktT) des
    //  Raum-Gesetzes, die warme Luft im Mund). Ein Vokal ist eine FORM der Roehre (k_n: ihre Abweichung von der geraden), die
    //  Formen traegt die Tafel von Peterson & Barney 1952 (die Mittel der 33 Maenner und 28 Frauen, zehn Vokale in /hVd/), je
    //  an der Roehre ihres Bezugs geeicht; die Laenge folgt dem Leib (Nordstroem & Lindblom 1975), die Form der Reife (Fant 1966:
    //  die nicht gleichmaessige Skalierung) — das Kind folgt aus SEINEM Leib, die Vorhersage des Gesetzes.
    //  DER LEIB (der Wirt reicht den Leib, den der Bewohner zeigt — stamm `_bewohnerZeigt`): die Hoehe H (m), die Achse sex nach ihrer Reife
    //  (`alterGeschlecht`: 0 Mann, 1 Frau, das Kind zur Mitte), die Jahre. Die Pubertaet des Manns (mann = mannReif · reife, gesaettigt: `stimmLeib`)
    //  streckt Rachen und Kehlkopf ueber das Mass der Hoehe hinaus (Fitch & Giedd 1999: der Trakt folgt der Groesse, die
    //  Geschlechter trennen sich erst mit der Pubertaet):
    //    L_t = H·traktJeHoehe·(1 + rachen·mann)    der Trakt
    //    L_f = H_f·falteJeHoehe·(1 + kehle·mann)   die schwingende Falte (H_f: die Hoehe, schwach im Erwachsenen, `stimmLeib`), f0 = welle / (2·L_f) (die Saite, Titze 1994)
    //  rachen und kehle sind an der Frau geeicht (PB: ihre Formanten 1,17-, ihr f0 1,70-mal die des Manns bei 0,93 seiner
    //  Hoehe); das Kind ist die Vorhersage des Gesetzes (gleichmaessig skaliert laege sein /er/ F1 21 % ueber der Tafel, mit der
    //  Form der Reife 6 %). Gemessen am Abgriff: gate:klang-zensus (St), der Grundton (YIN) und die Resonanzen im freien
    //  Ausklingen der gerechneten Laute gegen die Tafel. Der Laut traegt keinen Sprach-Inhalt: Silben aus Vokalen der Tafel, ihr Bogen
    //  (Gruss, Plaudern, Lachen, Muehe, Seufzer, ein gehaltener Ton) — `laute`.
    //  Das TIER liest dieselbe Roehre: sein Trakt L_t = tier.traktJeLaenge·Laenge, seine Form [1, f2/(3·f1)] — der Ruf klingt wie
    //  bis klang-leib (f1 700 Hz, f2 1 800 Hz am Meter), nun als Gesetz des Trakts statt einer Zahl je Laenge.
    //  Kosten: je Laut ein Puffer in der Klang-Werkstatt (≤ 1,2 s bei 22 050 Hz), nie je Bewohner der Welt.
    // ═══════════════════════════════════════════════════════════════════════
    // prettier-ignore
    var STIMME = {
        traktT: 35, sr: 22050,
        traktJeHoehe: 0.09, rachen: 0.111,  // L_t des Bezugs-Manns 0,171 m
        falteJeHoehe: 0.006226, kehle: 0.764, welle: 4.5,   // L_f Mann 17,1 mm · Frau 10,1 mm · Kind 8,4 mm (QUELLE UNGEPRUEFT
                                                             // im Wert: welle = √(σ/ρ), traegt mit L_f nur das Produkt)
        // der Bezugs-Sprecher der Tafel (PB berichten keine Groesse — QUELLE UNGEPRUEFT im Wert: das Mittel erwachsener Maenner
        // der USA um 1950, das Geschlecht in der Mitte der maennlichen Gestalten, koerper `alterGeschlecht`)
        bezug: { hoeheM: 1.75, sex: 0.125, jahre: 30 },
        // Peterson & Barney 1952, Mittel der Maenner je Vokal [f0, F1, F2, F3] (Hz) — gerechnet aus den 1 520 Messungen der
        // Studie (CRAN phonTools `pb52`); die Formen k leiten sich aus ihr ab (`STIMME_FORM`), F4 und F5 stehen gerade (k = 1)
        mann: {
            i: [136, 267, 2294, 2937], I: [136, 392, 1993, 2569], E: [128, 526, 1854, 2481], ae: [125, 664, 1727, 2420],
            A: [124, 718, 1091, 2442], O: [127, 568, 836, 2403], U: [136, 437, 1023, 2245], u: [139, 307, 876, 2239],
            V: [129, 631, 1192, 2377], er: [133, 489, 1360, 1709]
        },
        // ... und der 28 Frauen: die zweite Form der Roehre. Die Skalierung ist NICHT gleichmaessig (Fant 1966): der Rachen des
        // Manns streckt sich in der Pubertaet, das Verhaeltnis Rachen zu Mund verschiebt die Form des Vokals — die Form folgt
        // der Achse mann (Frau und Kind 0, der Bezugs-Mann 0,75), die Laenge dem Leib. Das Kind ist die Vorhersage.
        bezugFrau: { hoeheM: 1.62, sex: 0.875, jahre: 30 },
        frau: {
            i: [231, 310, 2783, 3312], I: [232, 441, 2474, 3063], E: [220, 608, 2334, 2999], ae: [208, 863, 2049, 2832],
            A: [212, 864, 1229, 2783], O: [217, 587, 915, 2736], U: [234, 469, 1162, 2685], u: [235, 378, 961, 2666],
            V: [223, 758, 1409, 2768], er: [219, 503, 1641, 1977]
        },
        // die Bandbreiten der Resonatoren F1–F5 (Hz; Klatt 1980, die Groessenordnung seiner Kaskade)
        breite: [70, 90, 130, 180, 250],
        quelle: { offen: 0.4, schliessen: 0.16, jitter: 0.01, schimmer: 0.04, hauch: 0.03 }, // Rosenberg-Puls (Anteile der Periode)
        pegel: { refDb: -16, dRef: 2, dMin: 0.5, hoerweiteM: 30 },   // ein Laut in Sprechstimme am Ohr (dB am Welt-Bus)
        // DIE LAUTE: silben (Zahl), vokale (die Wahl je Silbe), sek [von, bis] je Silbe, pause (s), f0 [Anfang, Ende] des
        // Bogens (× f0 des Leibs), gipfel (die Hebung jeder Silbe), hauch (Anteil Atem: das h)
        laute: {
            gruss:    { silben: 2, vokale: ["V", "A"], sek: [0.12, 0.2], pause: 0.03, f0: [1.05, 0.92], gipfel: 0.12, hauch: 0.25 },
            plaudern: { silben: 4, vokale: ["E", "V", "A", "I", "ae", "O"], sek: [0.09, 0.17], pause: 0.04, f0: [1.08, 0.88], gipfel: 0.06, hauch: 0.08 },
            lachen:   { silben: 3, vokale: ["A"], sek: [0.08, 0.11], pause: 0.07, f0: [1.3, 1.15], gipfel: 0.08, hauch: 0.55 },
            muehe:    { silben: 1, vokale: ["V"], sek: [0.16, 0.24], pause: 0, f0: [0.88, 0.8], gipfel: 0.02, hauch: 0.3 },
            seufzer:  { silben: 1, vokale: ["A"], sek: [0.45, 0.6], pause: 0, f0: [1.0, 0.74], gipfel: 0, hauch: 0.5 },
            halten:   { silben: 1, vokale: ["A"], sek: [0.6, 0.6], pause: 0, f0: [1, 1], gipfel: 0, hauch: 0.03 }
        },
        // der Tag spricht (koerper TAGES_GESETZ, `b.akt` des Bewohners): je Akt sein Laut und seine Rate je Minute; ein
        // Bewohner, dem der Spieler auf grussM nahe kommt, gruesst (einmal je Begegnung)
        akte: { arbeit: ["muehe", 0.5], spiel: ["lachen", 1.2], mittag: ["plaudern", 1.5], besuch: ["plaudern", 1.5],
                abend: ["seufzer", 0.3] },
        sonst: ["plaudern", 0.6], grussM: 6,
        // DER KERN EINER SILBE (sprache#2): der Buchstabe des Vokals (fachwerk `SPRACHE_GESETZ.vokale`; ein Zwielaut beginnt mit
        // seinem ersten) → die Qualitaet der Tafel Peterson & Barney, deren F1/F2 ihm am naechsten liegen: die Zungen-Lage des
        // Kardinal-Vokals (IPA a e i o u, ä [ɛ], æ, å [ɔ]); die gerundeten Vorderen ü/y [y] auf I, ö/ø [ø] auf er (F1/F2 der Mitte)
        kern: { a: "A", e: "E", i: "i", o: "O", u: "u", "ä": "E", "æ": "ae", "å": "O", "ü": "I", y: "I", "ö": "er", "ø": "er" },
        tier: { traktJeLaenge: 0, form: null }   // gesetzt aus UMWELT.tier (unten): dieselben Zahlen, nun als Roehre
    };
    // die Roehre: F_n = form_n·(2n − 1)·c_t / (4·L_t), n = 1 … form.length
    function roehre(traktM, form) {
        var c = schallC(STIMME.traktT), F = [];
        for (var n = 0; n < form.length; n++) F.push((form[n] * (2 * n + 1) * c) / (4 * traktM));
        return F;
    }
    // DIE REIFE UND DIE FALTE (stimme-leib-2): die Pubertaet trennt die Geschlechter als SCHWELLE — der Grundton faellt zwischen
    // Tanner G3 und G4 abrupt und bleibt (Harries et al. 1997, 26 Knaben laengs); also saettigt die Reife am Rand der Pole: ein
    // Erwachsener (|sex − 0,5| ≥ reifeSpanne, der Rand der Gestalten, koerper `alterGeschlecht`: Mann ≤ 0,25, Frau ≥ 0,75) traegt die
    // volle Achse mann seines Pols, das Kind (zur Mitte gezogen) den Teil seiner Reife. Bis stimme-leib-2 mann = 1 − 2·sex: ein Mann
    // mit sex 0,19 sprach als 0,62-Mann (am Dorf −4,−4 f0 150 Hz gegen Peterson & Barney 124–139). DIE FALTE folgt der Hoehe nur im
    // Wachsen (das Kind: Fitch & Giedd 1999, 129 Leiber 2–25 J); im Erwachsenen bindet sie schwach — innerhalb eines Geschlechts
    // erklaert f0 < 2 % der Varianz der Hoehe (Pisanski et al. 2014, Meta-Analyse, 39 Stichproben): |r| ≤ 0,14 · σ(ln f0) 0,127
    // (die 33 Maenner von Peterson & Barney 1952, je Sprecher) ÷ σ(ln H) 0,04 (~7 cm, Jelenkovic et al. 2016) → der Exponent
    // falteExp 0,45 um die Hoehe des Bezugs seines Pols. Der Trakt folgt der Hoehe voll (die Formanten, Fitch & Giedd 1999).
    //   reife = min(1, |sex − 0,5| ÷ reifeSpanne) · mann = mannReif · reife (nur sex < 0,5)
    //   L_f = H·(H_bezug ÷ H)^((1 − falteExp)·reife)·falteJeHoehe·(1 + kehle·mann)
    STIMME.reifeSpanne = 0.25;
    STIMME.falteExp = 0.45;
    STIMME.mannReif = 1 - 2 * STIMME.bezug.sex; // die Achse mann des reifen Manns (0,75, der Bezug der Tafel)
    // der Leib der Stimme: { hoeheM, mann, traktM, falteM, f0 } aus { hoeheM, sex, jahre }
    function stimmLeib(leib) {
        var S = STIMME, L = leib || {};
        var H = Math.max(0.5, Math.min(2.4, typeof L.hoeheM === "number" && isFinite(L.hoeheM) ? L.hoeheM : S.bezug.hoeheM));
        var sx = Math.max(0, Math.min(1, typeof L.sex === "number" && isFinite(L.sex) ? L.sex : 0.5));
        var reife = Math.min(1, Math.abs(sx - 0.5) / S.reifeSpanne), mann = sx < 0.5 ? S.mannReif * reife : 0;
        var Hf = H * Math.pow((sx < 0.5 ? S.bezug.hoeheM : S.bezugFrau.hoeheM) / H, (1 - S.falteExp) * reife);
        var trakt = H * S.traktJeHoehe * (1 + S.rachen * mann), falte = Hf * S.falteJeHoehe * (1 + S.kehle * mann);
        return { hoeheM: H, mann: mann, traktM: trakt, falteM: falte, f0: S.welle / (2 * falte) };
    }
    // die Formen der Vokale je Bezug: k_n = F_n·4·L_t(Bezug) / ((2n − 1)·c_t), F4 und F5 gerade
    var STIMME_FORM = (function () {
        var c = schallC(STIMME.traktT), aus = { mann: {}, frau: {} };
        [["mann", STIMME.bezug], ["frau", STIMME.bezugFrau]].forEach(function (g) {
            var L = stimmLeib(g[1]).traktM;
            Object.keys(STIMME[g[0]]).forEach(function (v) {
                var M = STIMME[g[0]][v], k = [];
                for (var n = 0; n < 3; n++) k.push((M[n + 1] * 4 * L) / ((2 * n + 1) * c));
                aus[g[0]][v] = k.concat([1, 1]);
            });
        });
        aus.mannBezug = stimmLeib(STIMME.bezug).mann;
        return aus;
    })();
    // die Form eines Vokals auf der Achse der Reife: von der Frau (mann 0) zum Bezugs-Mann (mann 0,75), darueber fortgesetzt
    function stimmForm(vokal, mann) {
        var F = STIMME_FORM, v = F.mann[vokal] ? vokal : "V", w = Math.max(0, mann || 0) / F.mannBezug;
        return F.frau[v].map(function (kw, n) { return kw + (F.mann[v][n] - kw) * w; });
    }
    STIMME.tier.traktJeLaenge = schallC(STIMME.traktT) / (4 * UMWELT.tier.f1Ref * UMWELT.tier.lRef);
    STIMME.tier.form = [1, UMWELT.tier.f2Ref / (3 * UMWELT.tier.f1Ref)];
    // die Formanten eines Vokals im Trakt eines Leibs
    function stimmFormanten(leib, vokal) {
        var l = stimmLeib(leib);
        return roehre(l.traktM, stimmForm(vokal, l.mann));
    }
    // ═══════════════════════════════════════════════════════════════════════
    //  DIE LAUTUNG DER REDE (sprache#5): bis hier sprach die Menge nur die Kerne ihres Satzes — je Silbe ein Vokal, kein
    //  Konsonant (im Ohr 0,346 der Laute; der Anteil der Vokal-Zeit %V nahe 1, wo jede gemessene Sprache 0,40–0,54 traegt:
    //  Ramus, Nespor & Mehler 1999, die Mittel ihrer drei Rhythmus-Klassen bei Dellwo et al., Abb. 1: 41,2 · 44,2 · 53,1 %).
    //  Nun spricht sie die Silben ihres Satzes (fachwerk `sprachSilben`: An- und Abglied als Laute der Schrift, `SPRACH_LAUTE`):
    //  DIE DAUER ist das Gesetz von Klatt (1979, ICPhS 9, Symposium 5): je Laut die innere und die kleinste Dauer (Tafel 1),
    //  DUR = MINDUR + (INHDUR − MINDUR)·PRCNT, PRCNT das Produkt der Regeln 2–11 (Satzende, Wortende, Mehrsilber, Anlaut,
    //  Betonung, Folge-Konsonant, Cluster, Behauchung); betont ist die erste Silbe des Worts (das Gesetz kennt keinen Wortakzent).
    //  DIE QUELLE je Art (Klatt 1980, die Kaskade mit parallelem Rausch-Zweig): der Vokal und die Sonoranten die Stimme durch die
    //  Kaskade (Nasal, Liquid, Gleitlaut leiser, auf der Form ihrer Tafel-Qualitaet); der Frikativ das Rauschen am Gipfel seines
    //  Orts (Jongman, Wayland & Wong 2000, Tafel 1 und 3: 7 678 · 7 503 · 6 882 · 3 712 Hz, −17 · −18 · −10 · −9,1 dB unter dem
    //  Vokal; stimmhaft −15,9, stimmlos −11,1 dB, also ±2,4 um den Ort; der Gipfel mit dem Trakt des Leibs: Frauen 6 809, Maenner
    //  6 066 Hz); der Plosiv sein Verschluss (still, in der vorstimmhaften Reihe der Stimmbalken), sein Knall und der Einsatz der
    //  Stimme (VOT, Lisker & Abramson 1964: behaucht +60 … +100, kurz verzoegert 0 … +25, vorstimmhaft −125 … −75 ms; vom Ort
    //  nach hinten steigend); das h und die Behauchung Rauschen durch die Kaskade. Die Pegel des Rauschens messen sich am
    //  gerechneten Vokal desselben Lauts (RMS), wie Jongman sie mass.
    //  QUELLE UNGEPRUEFT im Wert: x (velar, nicht in Jongmans Englisch), die Breite der Rausch-Gipfel, Knall und Behauchung
    //  (Pegel, Lage), die Pegel und Formen der Sonoranten, die Dauern von x · ts · pf (Klatt kennt sie nicht).
    // prettier-ignore
    STIMME.dauer = {
        vokal: { i: [160, 50], I: [130, 40], E: [150, 60], ae: [230, 60], A: [240, 80], O: [240, 80], U: [160, 50], u: [210, 60], V: [140, 50], er: [270, 100] },
        laut: { p: [85, 50], t: [65, 40], k: [65, 50], b: [80, 50], d: [65, 40], g: [65, 50], f: [120, 60], "θ": [110, 40], s: [125, 50],
                "ʃ": [125, 50], v: [60, 40], z: [75, 40], h: [80, 20], m: [70, 60], n: [65, 35], "ŋ": [80, 50], l: [80, 40], r: [80, 30],
                j: [80, 40], w: [80, 60], "tʃ": [130, 90], "dʒ": [100, 70], x: [125, 50], ts: [130, 90], pf: [130, 90] },
        verschluss: 70 / 130, behauchung: 25
    };
    // prettier-ignore
    STIMME.reibung = { labiodental: [7678, -17], dental: [7503, -18], alveolar: [6882, -10], postalveolar: [3712, -9.1], velar: [2000, -12],
        stimmeDb: 2.4, sibilant: { alveolar: 1, postalveolar: 1 }, breiteSibilant: 0.25, breite: 0.5, rampeS: 0.01 };
    // prettier-ignore
    STIMME.knall = { labial: [1200, 1500], labiodental: [1200, 1500], alveolar: [4000, 2000], postalveolar: [3000, 1500], velar: [2000, 800], db: -6, sek: 0.008 };
    // prettier-ignore
    STIMME.einsatz = {
        behaucht:   { stimmlos: { labial: 60, labiodental: 60, alveolar: 70, postalveolar: 70, velar: 80 }, stimmhaft: { labial: 5, labiodental: 5, alveolar: 10, postalveolar: 10, velar: 20 }, balken: 0 },
        unbehaucht: { stimmlos: { labial: 5, labiodental: 5, alveolar: 10, postalveolar: 10, velar: 20 }, stimmhaft: { labial: 0, labiodental: 0, alveolar: 0, postalveolar: 0, velar: 0 }, balken: 0.12 }
    };
    // die Sonoranten: die Qualitaet der Tafel, deren Form sie tragen, und ihre Stimme (Anteil der des Vokals); h: die Behauchung
    // prettier-ignore
    STIMME.sonor = { m: ["u", 0.3], n: ["er", 0.3], "ŋ": ["U", 0.3], l: ["U", 0.5], r: ["er", 0.5], j: ["i", 0.7], w: ["u", 0.7],
        reibStimme: 0.3, hauchDb: -12 };
    // DIE DAUERN DER REDE (Klatt 1979): die Lautung (fachwerk `sprachSilben`) → je Silbe ihre Segmente { art, l, ort, stimme, v, ms }
    // und ihre Dauer; einsatz: die Reihe der Sprache (fachwerk `SPRACHE_GESETZ[..].einsatz`). Ein Laut ohne Zeile bricht laut.
    function stimmRede(lautung, einsatz) {
        var D = STIMME.dauer, E = STIMME.einsatz[einsatz];
        if (!E) throw new Error("klang stimmRede: der Einsatz „" + einsatz + "“ steht nicht in STIMME.einsatz");
        var flach = [];
        lautung.forEach(function (s, i) {
            var v = STIMME.kern[String(s.k).charAt(0)];
            if (!v) throw new Error("klang stimmRede: der Kern „" + s.k + "“ steht nicht in STIMME.kern");
            s.an.forEach(function (c) { flach.push({ c: c, s: s, i: i, teil: "an" }); });
            flach.push({ v: v, s: s, i: i });
            s.ab.forEach(function (c) { flach.push({ c: c, s: s, i: i, teil: "ab" }); });
        });
        var aus = lautung.map(function () { return { segs: [], ms: 0 }; });
        flach.forEach(function (g, x) {
            var s = g.s, bet = s.anfang, vor = flach[x - 1], nach = flach[x + 1], P = 1, z, min;
            if (g.v) {
                z = D.vokal[g.v];
                min = z[1];
                P *= s.satzEnde ? 1.4 : 0.6;                          // Regel 2 und 3: das Satzende dehnt, sonst kuerzt
                if (!s.ende) P *= 0.85;                               // Regel 4: nicht am Wortende
                if (s.nWort > 1) P *= 0.8;                            // Regel 5: im Mehrsilber
                if (!bet) { min /= 2; P *= s.ende ? 0.7 : 0.5; }      // Regel 7: unbetont (in der Wortmitte 0,5)
                var f = nach && nach.c && nach.s.w === s.w ? nach.c : null, P9 = 1; // Regel 9: der Folge-Konsonant im Wort
                if (!f && s.ende) P9 = 1.2;
                else if (f) P9 = f.art === "frikativ" && f.stimme ? 1.6 : f.art === "plosiv" && f.stimme ? 1.2 : f.art === "nasal" && !bet ? 0.85 : f.art === "plosiv" ? 0.7 : 1;
                P *= s.satzEnde ? P9 : 0.7 + 0.3 * P9;
                if (nach && nach.v) P *= 1.2;                         // Regel 10: Vokal vor Vokal, nach Vokal
                if (vor && vor.v) P *= 0.7;
                var ms = min + (z[0] - min) * P;
                if (bet && einsatz === "behaucht" && vor && vor.c && vor.c.art === "plosiv" && !vor.c.stimme) ms += D.behauchung; // Regel 11
                aus[g.i].segs.push({ art: "vokal", v: g.v, ms: ms });
                aus[g.i].ms += ms;
                return;
            }
            z = D.laut[g.c.l];
            if (!z) throw new Error("klang stimmRede: der Laut „" + g.c.l + "“ steht nicht in STIMME.dauer.laut");
            min = z[1];
            if (s.satzEnde && g.teil === "ab") P *= 1.4;              // Regel 2
            if (!(s.anfang && g.teil === "an")) P *= 0.85;            // Regel 6: nicht im Anlaut des Worts
            if (!bet) { min /= 2; P *= g.teil === "an" && (g.c.art === "liquid" || g.c.art === "gleit") && nach && nach.v ? 0.1 : 0.7; } // Regel 7
            P *= vor && vor.c && nach && nach.c ? 0.5 : (vor && vor.c) || (nach && nach.c) ? 0.7 : 1; // Regel 10: im Cluster
            var d = min + (z[0] - min) * P;
            aus[g.i].segs.push({ art: g.c.art, l: g.c.l, ort: g.c.ort, stimme: g.c.stimme, ms: d });
            aus[g.i].ms += d;
        });
        return aus;
    }
    // DER LAUT: ruf = { leib, laut, vokal?, saat, rede?, einsatz? } → { sr, daten, f0, formanten, traktM, laut, segmente } (geeicht
    // auf texturRmsDb). Quelle: der Rosenberg-Puls (Fluss der Glottis, abgeleitet: die Abstrahlung der Lippen) mit Jitter und
    // Schimmer, Atem im offenen Spalt; Filter: fuenf Resonatoren in Kaskade (Klatt 1980), ihre Frequenzen gleiten zwischen den
    // Segmenten (30 ms). Die Rede (`rede`: Silben aus `stimmRede`) traegt ihre Konsonanten: das Rauschen der Behauchung durch
    // dieselbe Kaskade (ein zweiter Zug ihrer Zustaende), das Rauschen der Reibung und des Knalls parallel; ihre Pegel am Vokal.
    // Der Laut ohne Satz (Gruss, Lachen, ...) traegt Silben aus Vokalen seiner Tafel mit seiner Pause.
    function stimmPuffer(ruf) {
        var S = STIMME, Q = S.quelle, r = ruf || {}, sr = S.sr, rnd = umweltRng((r.saat >>> 0) || 11);
        var leib = stimmLeib(r.leib), Lt = S.laute[r.laut] || S.laute.gruss;
        var segs = [], silbeVon = [], silbeBis = [], t = 0, rede = Array.isArray(r.rede) && r.rede.length ? r.rede : null, E = null;
        if (rede) {
            E = S.einsatz[r.einsatz];
            if (!E) throw new Error("klang stimmPuffer: die Rede ohne den Einsatz ihrer Sprache („" + r.einsatz + "“)");
            rede.forEach(function (sb, i) {
                silbeVon.push(t);
                sb.segs.forEach(function (g) { segs.push({ g: g, von: t, bis: (t += g.ms / 1000), silbe: i }); });
                silbeBis.push(t);
            });
        } else {
            var nS = typeof r.silben === "number" && r.silben >= 1 ? Math.min(MENGE.silbenMax, Math.round(r.silben)) : Lt.silben;
            for (var i = 0; i < nS; i++) {
                var v = r.vokal && STIMME_FORM.mann[r.vokal] ? r.vokal : Lt.vokale[Math.floor(rnd() * Lt.vokale.length) % Lt.vokale.length];
                var sek = Lt.sek[0] + (Lt.sek[1] - Lt.sek[0]) * rnd();
                segs.push({ g: { art: "vokal", v: v }, von: t, bis: t + sek, silbe: i });
                t += sek;
                if (i < nS - 1 && Lt.pause > 0) segs.push({ g: { art: "pause" }, von: t, bis: (t += Lt.pause), silbe: i });
            }
        }
        // je Segment: die Formanten (der Vokal und der Sonorant ihre Form, das Hindernis die des naechsten Vokals, sonst des vorigen),
        // die Stimme (Anteil), der Knall am Ende des Verschlusses, die Reibung, die Behauchung zu Beginn
        // der Gipfel der Reibung folgt dem Trakt (Jongmans Gipfel sind das Mittel ueber Frauen und Maenner: der mittlere Trakt beider Bezuege)
        var hz0 = (stimmLeib(S.bezug).traktM + stimmLeib(S.bezugFrau).traktM) / 2 / leib.traktM;
        var Fq = function (q) { return roehre(leib.traktM, stimmForm(q, leib.mann)); };
        segs.forEach(function (sg) {
            var g = sg.g, so = S.sonor[g.l];
            sg.F = g.art === "vokal" ? Fq(g.v) : so ? Fq(so[0]) : g.art === "pause" ? segs[segs.indexOf(sg) - 1].F : null;
            sg.stimme = g.art === "vokal" ? 1 : so ? so[1] : g.art === "frikativ" && g.stimme ? S.sonor.reibStimme : 0;
        });
        for (var a = segs.length - 1, naechst = null; a >= 0; a--) if (segs[a].F && segs[a].g.art === "vokal") naechst = segs[a].F; else if (!segs[a].F) segs[a].F = naechst;
        for (a = 0, naechst = null; a < segs.length; a++) if (segs[a].F) naechst = segs[a].F; else segs[a].F = naechst;
        var fenster = [];
        if (rede)
            segs.forEach(function (sg, x) {
                var g = sg.g, nach = segs[x + 1], s0 = Math.round(sg.von * sr), s1 = Math.round(sg.bis * sr);
                var reib = function (ort, von) {
                    var R = S.reibung[ort], hz = Math.min(sr * 0.45, R[0] * hz0);
                    fenster.push({ zug: "n", a: von, b: s1, hz: hz, bw: hz * (S.reibung.sibilant[ort] ? S.reibung.breiteSibilant : S.reibung.breite), db: R[1] + (g.stimme ? -S.reibung.stimmeDb : S.reibung.stimmeDb), rampe: Math.round(S.reibung.rampeS * sr) });
                };
                if (g.art === "frikativ") reib(g.ort, s0);
                if (g.art === "hauch") fenster.push({ zug: "h", a: s0, b: s1, db: S.sonor.hauchDb, rampe: Math.round(S.reibung.rampeS * sr) });
                if (g.art === "plosiv" || g.art === "affrikat") {
                    var ende = g.art === "affrikat" ? s0 + Math.round((s1 - s0) * S.dauer.verschluss) : s1, K = S.knall[g.ort];
                    if (g.stimme && E.balken > 0) sg.balken = [s0, ende];
                    var stumm = nach && (nach.g.art === "plosiv" || nach.g.art === "affrikat") && !nach.g.stimme && !g.stimme; // Klatt Regel 4: nicht geloest
                    if (!stumm) fenster.push({ zug: "n", a: Math.max(s0, ende - Math.round(S.knall.sek * sr)), b: ende, hz: Math.min(sr * 0.45, K[0]), bw: K[1], db: S.knall.db, knall: true });
                    if (g.art === "affrikat") reib(g.ort === "labial" ? "labiodental" : g.ort, ende);
                    var vot = E[g.stimme ? "stimmhaft" : "stimmlos"][g.ort];
                    if (nach && nach.stimme > 0 && vot > 0) {
                        var n0 = Math.round(nach.von * sr), n1 = Math.min(Math.round(nach.bis * sr), n0 + Math.round((vot / 1000) * sr));
                        nach.still = n1;
                        if (vot > 25) fenster.push({ zug: "h", a: n0, b: n1, db: S.sonor.hauchDb, rampe: 0 });
                    }
                }
            });
        // der Bogen spannt ueber den Laut (der Laut ohne Satz bis hinter seine letzte Pause, wie bis sprache#5)
        var tBogen = rede ? t : t + Lt.pause, n = Math.floor((t + 0.06) * sr), x = new Float32Array(n), xh = rede ? new Float32Array(n) : null, xn = rede ? new Float32Array(n) : null;
        var T0 = 1 / leib.f0, ph = 1, amp = 1, f0 = leib.f0, alt = 0, gv = 0;
        var y1 = [0, 0, 0, 0, 0], y2 = [0, 0, 0, 0, 0], h1 = [0, 0, 0, 0, 0], h2 = [0, 0, 0, 0, 0], A = [0, 0, 0, 0, 0], B = [0, 0, 0, 0, 0], C = [0, 0, 0, 0, 0];
        var rz = { a: 0, b: 0, c: 0, y1: 0, y2: 0, x1: 0, x2: 0 }, fi = 0, nf = fenster.filter(function (fw) { return fw.zug === "n"; }).sort(function (u, w) { return u.a - w.a; });
        for (var k = 0, si = 0; k < n; k++) {
            var tt = k / sr;
            while (si < segs.length - 1 && tt >= segs[si + 1].von) si++;
            var sb = segs[si], u = Math.max(0, Math.min(1, (tt - sb.von) / (sb.bis - sb.von)));
            if (k % 16 === 0) {
                // die Frequenzen gleiten vom vorigen Segment (30 ms), dann die Koeffizienten der Resonatoren
                var vor = si > 0 ? segs[si - 1].F : sb.F, w = Math.min(1, (tt - sb.von) / 0.03);
                for (var j = 0; j < 5; j++) {
                    var Fj = Math.min(sr * 0.45, vor[j] + (sb.F[j] - vor[j]) * Math.max(0, w)), e = Math.exp((-Math.PI * S.breite[j]) / sr);
                    C[j] = -e * e;
                    B[j] = 2 * e * Math.cos((2 * Math.PI * Fj) / sr);
                    A[j] = 1 - B[j] - C[j];
                }
            }
            // der Bogen des Lauts (Deklination ueber die Zeit) und die Hebung jeder Silbe
            var su = rede ? Math.max(0, Math.min(1, (tt - silbeVon[sb.silbe]) / (silbeBis[sb.silbe] - silbeVon[sb.silbe]))) : sb.g.art === "pause" ? 1 : u;
            var bogen = Lt.f0[0] + (Lt.f0[1] - Lt.f0[0]) * (tt / Math.max(1e-3, tBogen)), heb = 1 + Lt.gipfel * Math.sin(Math.PI * su);
            if (ph >= 1) {
                ph -= 1;
                f0 = leib.f0 * bogen * heb * (1 + (rnd() - 0.5) * 2 * Q.jitter);
                T0 = 1 / f0;
                amp = 1 + (rnd() - 0.5) * 2 * Q.schimmer;
            }
            var g = ph < Q.offen ? 0.5 * (1 - Math.cos((Math.PI * ph) / Q.offen)) : ph < Q.offen + Q.schliessen ? Math.cos((Math.PI * (ph - Q.offen)) / (2 * Q.schliessen)) : 0;
            ph += 1 / (T0 * sr);
            // die Stimme: der Vokal ohne Satz steigt in 20 ms und faellt in 40 ms (wie bis sprache#5); die Rede gleitet je Segment
            // in 10 ms zu ihrem Anteil (der Stimmbalken im vorstimmhaften Verschluss, still im Einsatz nach dem Plosiv)
            var stimmhaft;
            if (rede) {
                var ziel = sb.balken && k >= sb.balken[0] && k < sb.balken[1] ? E.balken : sb.still && k < sb.still ? 0 : sb.stimme;
                gv += (ziel - gv) * Math.min(1, 1 / (0.01 * sr) * 4);
                stimmhaft = gv * Math.min(1, tt / 0.02) * Math.min(1, Math.max(0, t - tt) / 0.04);
            } else stimmhaft = sb.g.art === "vokal" && tt <= sb.bis ? Math.min(1, (tt - sb.von) / 0.02) * Math.min(1, (sb.bis - tt) / 0.04) : 0;
            var hauch = (Lt.hauch * Math.max(0, 1 - u * 3) + Q.hauch) * (0.4 + g);
            var q = (g - alt) * amp * stimmhaft * (1 - Lt.hauch * 0.5) * 40 + (rnd() * 2 - 1) * hauch * stimmhaft;
            alt = g;
            var qh = xh ? rnd() * 2 - 1 : 0;
            for (j = 0; j < 5; j++) {
                var yj = A[j] * q + B[j] * y1[j] + C[j] * y2[j];
                y2[j] = y1[j];
                y1[j] = yj;
                q = yj;
                if (xh) {
                    var hj = A[j] * qh + B[j] * h1[j] + C[j] * h2[j];
                    h2[j] = h1[j];
                    h1[j] = hj;
                    qh = hj;
                }
            }
            x[k] = q;
            if (xh) xh[k] = qh;
            // der parallele Zweig: ein Resonator am Gipfel des Fensters, das gerade rauscht (die Fenster folgen einander)
            if (xn) {
                while (fi < nf.length && k >= nf[fi].b) fi++;
                var fw = nf[fi];
                if (fw && k >= fw.a) {
                    // der Bandpass (Bristow-Johnson, Spitze 0 dB): Nullstellen bei 0 Hz und Nyquist — das Rauschen der Enge traegt
                    // keinen Grund (ein Resonator mit Gleichanteil 1 rauschte bis 0 Hz)
                    if (k === fw.a) {
                        var w0 = (2 * Math.PI * fw.hz) / sr, al = Math.sin(w0) / (2 * (fw.hz / fw.bw)), a0 = 1 + al;
                        [rz.a, rz.b, rz.c, rz.y1, rz.y2, rz.x1, rz.x2] = [al / a0, (2 * Math.cos(w0)) / a0, -(1 - al) / a0, 0, 0, 0, 0];
                    }
                    var xr = rnd() * 2 - 1, yn = rz.a * (xr - rz.x2) + rz.b * rz.y1 + rz.c * rz.y2;
                    [rz.x2, rz.x1, rz.y2, rz.y1] = [rz.x1, xr, rz.y1, yn];
                    xn[k] = yn;
                }
            }
        }
        // DIE PEGEL DES RAUSCHENS am Vokal desselben Lauts (RMS ueber seine Vokale): je Fenster sein Zug auf seinen Abstand, mit Rampe
        if (rede) {
            var ev = 0, nv = 0;
            segs.forEach(function (sg) {
                if (sg.g.art !== "vokal") return;
                for (var q2 = Math.round(sg.von * sr), q3 = Math.min(n, Math.round(sg.bis * sr)); q2 < q3; q2++) (ev += x[q2] * x[q2], nv++);
            });
            var vRms = nv ? Math.sqrt(ev / nv) : 0;
            fenster.forEach(function (fw) {
                var Z = fw.zug === "h" ? xh : xn, b1 = Math.min(n, fw.b), es = 0, m = 0, hull = function (q4) {
                    if (fw.knall) return Math.exp(-(q4 - fw.a) / (0.25 * (fw.b - fw.a) || 1));
                    var rp = fw.rampe || 0;
                    return rp ? Math.min(1, (q4 - fw.a) / rp, (b1 - q4) / rp) : 1;
                };
                for (var q5 = fw.a; q5 < b1; q5++) (es += Math.pow(Z[q5] * hull(q5), 2), m++);
                if (!m || !(es > 0)) return;
                var gain = (vRms * Math.pow(10, fw.db / 20)) / Math.sqrt(es / m);
                for (q5 = fw.a; q5 < b1; q5++) x[q5] += Z[q5] * hull(q5) * gain;
            });
        }
        SYNTHESE.samples += n;
        SYNTHESE.rufe++;
        var erster = segs.filter(function (sg) { return sg.g.art === "vokal"; })[0] || segs[0];
        return {
            sr: sr, daten: eiche(x, UMWELT.texturRmsDb), f0: leib.f0, formanten: erster.F, traktM: leib.traktM, laut: r.laut || "gruss",
            segmente: segs.map(function (sg) { return { art: sg.g.art, l: sg.g.l || sg.g.v, von: sg.von, bis: sg.bis }; })
        };
    }
    // ═══════════════════════════════════════════════════════════════════════
    //  DIE MENGE (markt-klang, erleben.klang.getuemmel#1, rein additiv): der Markt klingt aus seiner MENGE, nie aus einer
    //  Schleife. Jeder Bewohner in Hoerweite, dessen Akt redet (`akte`, koerper TAGES_GESETZ: am Tisch, zu Besuch, am Abend,
    //  im Spiel, am Feld, am Brett; am Werk die Rollen des Markts, `rollen`), ist ein SPRECHER im Wechsel von Rede und Pause —
    //  das An-Aus-Modell des Gespraechs (ITU-T P.59 1993: Rede 1,004 s, Pause 1,587 s im Mittel ueber Englisch, Italienisch
    //  und Japanisch, 38,53 % Rede; die Dauern hier exponentiell um ihr Mittel — die Form der P.59-Verteilung traegt das
    //  Gesetz nicht). Seine Rede ist ein Laut SEINES Leibs (`stimmPuffer`, die Silben nach der Dauer, `mengeSilben`), sein
    //  Pegel das Stimm-Gesetz (`rufPegel`) + seine Anstrengung (`ruf.anstrengungDb`, `mengeAnstrengung`).
    //  DIE STUFEN der Stimme in 1 m auf der Achse: die Sprechstimme (STIMME.pegel: refDb in dRef) ist die normale, 60 dB(A)
    //  (Forum Acusticum 2025, Beitrag 654: „60 dBA which is representative of a normal vocal effort at 1 m on-axis"); die
    //  laute 74 dB(A) (ANSI S3.5, Acoustics Today Jan. 2007 S. 31) — mit ihr ruft der Haendler am Stand (die Wochenmaerkte:
    //  „vendors shout", Goek Tokgoez, Fiebig & Altinsoy 2023). Daraus die EICHUNG Welt-Bus ↔ dB(A) (`mengeDbA`).
    //  LOMBARD: im Laerm hebt der Sprecher die Stimme, ueber dem Knick 48,3 dB(A) um 0,5 dB je dB (Bottalico, Passione,
    //  Graetzer & Hunter 2016, JASA 140: „change point … at Ln 48.3 dBA … nearly 0.5 dB per dBA"; darunter 0,24 dB/dB —
    //  getragen vom Bezug der Sprechstimme), hoechstens bis zur lauten Stimme (der Schrei liegt jenseits des Gesetzes). Der
    //  Laerm ist der AM SPRECHER (`mengeLaerm`), nie der am Ohr des Spielers: die Rede der anderen, gleich dicht auf der
    //  Scheibe der Hoerweite H, ab dem Gegenueber in r0 (`gespraechM`: die Stufen gelten in 1 m) — I = Σ I_i(1 m) ·
    //  2·ln(H / r0) / H², das Integral von 1/r² ueber die Flaeche. Der eigene Laut und der Naechste am Ohr heben die Menge
    //  nicht; ihre Anstrengung des letzten Takts traegt den naechsten (Fixpunkt, der Hub 0,5 dB je dB zieht ihn an).
    //  DER DECKEL des Mischers (UMWELT.stimmenMax, „die lautesten gewinnen"): die lautesten Sprecher in Rede klingen je als
    //  EINE Stimme ihres Leibs, der Rest traegt nur den Laerm (seine Energie fehlt dem Ohr, der Zensus nennt sie: `rest`).
    //  DER MARKT IST EICHUNG, nie Sonderfall: Wochenmaerkte L_Aeq 52,9–74,1 dB(A) (Goek Tokgoez et al. 2023: Berlin
    //  61,3–74,1, Dresden 52,9–68,1); gate:klang-zensus (Mk) misst ihn am Ort stadt-voll mit demselben Gesetz wie jedes Dorf.
    //  Kein Laut der Menge duckt die Musik (ihr Gerede und ihr Gruss sind Raum): die Musik weicht dem Gespraech, dem eigenen
    //  Schritt und dem Ruf des Tiers (MUSIK.duck).
    // ═══════════════════════════════════════════════════════════════════════
    // prettier-ignore
    var MENGE = {
        rede: { sprechSek: 1.004, pauseSek: 1.587 },
        laut: "plaudern", silbenMax: 7,
        stufen: { sprech: 60, laut: 74 },             // dB(A) in 1 m auf der Achse
        gespraechM: 1,                                 // das Gegenueber: die Entfernung der Stufen
        lombard: { abDbA: 48.3, dbJeDb: 0.5 },
        // wer redet und mit welcher Stufe: die Akte (b.akt) — und am Werk (Akt arbeit) die Rollen des Markts
        akte: { mittag: "sprech", besuch: "sprech", abend: "sprech", spiel: "sprech", zuschauen: "sprech", brett: "sprech" },
        rollen: { haendler: "laut", kaufhaus: "sprech", kontor: "sprech" },
        markt: { lAeqDbA: [52.9, 74.1] }
    };
    // die Stufe eines Sprechers (dB ueber der Sprechstimme) nach Akt und Rolle — null: er redet nicht
    function mengeRedet(akt, rolle) {
        var M = MENGE, st = akt === "arbeit" ? M.rollen[rolle] : M.akte[akt];
        return st && typeof M.stufen[st] === "number" ? M.stufen[st] - M.stufen.sprech : null;
    }
    // der Pegel am Welt-Bus (dB, die Sprechstimme in dRef) als dB(A): die Sprechstimme traegt in dRef sprech − 20·lg(dRef / 1 m)
    function mengeDbA(busDb) {
        var P = STIMME.pegel;
        return busDb - P.refDb + MENGE.stufen.sprech - 20 * Math.log10(P.dRef);
    }
    // der Laerm am Sprecher (dB(A)) aus der Summe der Quellen in 1 m (quelleDbA = 10·lg Σ 10^(L_i/10)), gleich dicht in der
    // Scheibe der Hoerweite, ab dem Gegenueber: + 10·lg(2·ln(H / r0) / H²)
    function mengeLaerm(quelleDbA) {
        var H = STIMME.pegel.hoerweiteM, r0 = MENGE.gespraechM;
        return quelleDbA + 10 * Math.log10((2 * Math.log(H / r0)) / (H * H));
    }
    // Lombard: der Hub der Stimme (dB) im Laerm lnDbA
    function mengeLombard(lnDbA) {
        var L = MENGE.lombard;
        return isFinite(lnDbA) ? Math.max(0, (lnDbA - L.abDbA) * L.dbJeDb) : 0;
    }
    // die Anstrengung (dB ueber der Sprechstimme): die Stufe + Lombard, hoechstens die laute Stimme
    function mengeAnstrengung(stufeDb, lnDbA) {
        var S = MENGE.stufen;
        return Math.min(S.laut - S.sprech, stufeDb + mengeLombard(lnDbA));
    }
    // die Silben des naechsten Teils einer Rede von sek Sekunden (sprache#5): so viele ihrer naechsten Silben (`stimmRede`, je Silbe
    // ihre Dauer nach Klatt), wie in sek passen — mindestens eine, hoechstens silbenMax
    function mengeSilben(sek, rede) {
        var n = 0, t = 0;
        while (n < rede.length && n < MENGE.silbenMax && (n === 0 || t + rede[n].ms / 1000 <= sek)) t += rede[n++].ms / 1000;
        return n;
    }
    // die Sekunden eines gesprochenen Teils (die Dauer, die der Laut traegt — der Wirt plant den naechsten Teil danach)
    function mengeSek(rede) {
        return rede.reduce(function (s, sb) { return s + sb.ms / 1000; }, 0);
    }
    // die Dauer des naechsten Zustands aus u in (0, 1]: Rede (spricht) oder Pause, exponentiell um ihr Mittel (P.59)
    function mengeDauer(spricht, u) {
        var R = MENGE.rede;
        return -(spricht ? R.sprechSek : R.pauseSek) * Math.log(Math.max(1e-9, Math.min(1, u)));
    }
    // ═══════════════════════════════════════════════════════════════════════
    //  DER DONNER (klang-leib, erleben.kopplung.ein-ereignis#2, rein additiv): ein Ereignis des EINEN Wetters. Der Blitz
    //  schlaegt als Poisson-Folge mit der Dichte `blitzJeKm2Min` × dem Anteil des Sturms im Wetter-Feld am Ort (`blitzAnteil`:
    //  der Wirt fragt das EINE Feld, phyto-core `wetterFeldAm` — die Front am Ort, das Wort des Spielers als Eingriff in seiner
    //  Region) auf der Scheibe der Hoerweite (`hoerweiteM`: der Donner traegt etwa 10 Meilen, NWS). Der Blitz ist EIN Kanal vom
    //  Boden zur Ladung der Wolke (`hoeheM`), gewunden (je `segmentM` ein Knick um `knickGrad`), mit `aeste` Seitenarmen.
    //  Jeder Punkt des Kanals strahlt eine N-Welle; ihre Dauer folgt dem Relaxations-Radius R0 = √(E_l / (π·p0)) (Few 1969:
    //  die Energie je Laenge E_l setzt die Skala, f_m = fFaktor·c / R0), ihr Gewicht 1/r. Die Ankunft je Punkt ist r / c(T):
    //  das Grollen IST die Geometrie des Kanals, der Knall der Teil, der quer zum Ohr liegt (seine Wellen kommen zugleich).
    //  Der naechste Punkt traegt den Einsatz: der Weg zum Ohr (`raumWeg`, der Anschlag) setzt ihn auf d / c(T) nach dem
    //  Blitz (`ruf.t0`), die Luft nimmt die Hoehen ueber die Strecke. Kosten: je Blitz EIN Puffer in der Klang-Werkstatt
    //  (≤ maxSek bei sr), nie je Bild.
    // ═══════════════════════════════════════════════════════════════════════
    // prettier-ignore
    var DONNER = {
        blitzJeKm2Min: 0.01, // QUELLE UNGEPRUEFT im Wert: ein gewoehnliches Gewitter, wenige Blitze je Minute auf ~100 km²
        hoerweiteM: 16000,   // NWS „Understanding Lightning: Thunder": der Donner traegt etwa 10 Meilen
        hoeheM: 5000, segmentM: 40, knickGrad: 16, aeste: 3, astM: 1500, // QUELLE UNGEPRUEFT im Wert: die Gestalt des Kanals
        energieJeM: 1e6, streuung: 0.6, p0: 101325, fFaktor: 0.63,   // E_l: die Groesse, die Few aus dem Spektrum des Donners las
        punktM: 0.7,         // der Abstand der Strahler (≤ c·τ/4: die Welle laeuft, sie stottert nicht)
        sr: 11025, maxSek: 14, ausSek: 0.6,
        // QUELLE UNGEPRUEFT im Wert: der Donner in 500 m am Welt-Bus; der Bus hat keinen Begrenzer, darum traegt der Puffer
        // seinen Scheitel (`scheitelDb`, Spitze ueber RMS) und der Pegel deckelt dort, wo die Spitze −1 dBFS erreichte
        pegel: { refDb: -14, dRef: 500, dMin: 150, spitzeDb: -1 }
    };
    // DER ANTEIL DES STURMS AM ORT (klang-leib, die Dichte der Blitze = DONNER.blitzJeKm2Min × dieser Anteil): das Wetter-Feld am
    // Ort (der Wirt fragt phyto-core `wetterFeldAm` ohne Relief: die Front, das Wort des Spielers als Eingriff in seiner Region)
    // ist eine affine Mischung der Zeilen der Wetter-Tafel — die Front mischt sie stufig, der Eingriff und sein Übergang linear.
    // Der Anteil EINER Zeile ist darum EIN lineares Mass über die Kanäle: der duale Vektor L der Tafel (L · Zeile = 1 für die
    // Sturm-Zeile, 0 für jede andere; die kleinste Lösung L = Rᵀ (R Rᵀ)⁻¹ e, einmal je Tafel). Nur das Lee ist nicht affin: dort
    // nimmt der Eingriff den Regen um (1 − lee) (`feld.lee`) — und mit ihm den Sturm: der Anteil ist (1 − lee) · L · (Kanäle
    // ohne Regen) + L_regen · Regen, genau der Anteil der ungetrockneten Mischung × (1 − lee). feld → [0, 1]; fail-closed.
    var _blitzDual = { zeilen: null, sturm: null, L: null, kanaele: null };
    function blitzAnteil(feld, zeilen, sturm) {
        var M = _blitzDual, i, j, k;
        if (M.zeilen !== zeilen || M.sturm !== sturm) {
            var worte = Object.keys(zeilen || {});
            if (!zeilen || !zeilen[sturm]) throw new Error("blitzAnteil: die Tafel trägt die Sturm-Zeile „" + sturm + "“ nicht");
            var kan = Object.keys(zeilen[sturm]);
            if (kan.indexOf("rain") < 0) throw new Error("blitzAnteil: die Sturm-Zeile trägt keinen Regen (rain)");
            var R = worte.map(function (w) {
                return kan.map(function (c) {
                    if (!isFinite(zeilen[w][c])) throw new Error("blitzAnteil: die Zeile " + w + " trägt " + c + " nicht");
                    return zeilen[w][c];
                });
            });
            var m = R.length, G = [], e = [];
            for (i = 0; i < m; i++) {
                G.push([]);
                for (j = 0; j < m; j++) {
                    var s = 0;
                    for (k = 0; k < kan.length; k++) s += R[i][k] * R[j][k];
                    G[i].push(s);
                }
                e.push(worte[i] === sturm ? 1 : 0);
            }
            for (var c0 = 0; c0 < m; c0++) {
                var p = c0;
                for (i = c0 + 1; i < m; i++) if (Math.abs(G[i][c0]) > Math.abs(G[p][c0])) p = i;
                var tG = G[c0]; G[c0] = G[p]; G[p] = tG;
                var te = e[c0]; e[c0] = e[p]; e[p] = te;
                if (!(Math.abs(G[c0][c0]) > 1e-12)) throw new Error("blitzAnteil: die Zeilen der Tafel sind nicht unabhängig — der Sturm hat keinen eigenen Anteil");
                for (i = 0; i < m; i++)
                    if (i !== c0) {
                        var f = G[i][c0] / G[c0][c0];
                        for (k = c0; k < m; k++) G[i][k] -= f * G[c0][k];
                        e[i] -= f * e[c0];
                    }
            }
            var y = e.map(function (v, q) { return v / G[q][q]; });
            var L = kan.map(function (_, q) {
                var s = 0;
                for (i = 0; i < m; i++) s += y[i] * R[i][q];
                return s;
            });
            M = _blitzDual = { zeilen: zeilen, sturm: sturm, L: L, kanaele: kan };
        }
        var lee = feld && isFinite(feld.lee) ? feld.lee : 0, a = 0;
        for (k = 0; k < M.kanaele.length; k++) {
            var v = feld ? feld[M.kanaele[k]] : NaN;
            if (!isFinite(v)) throw new Error("blitzAnteil: das Feld trägt " + M.kanaele[k] + " nicht");
            a += M.kanaele[k] === "rain" ? M.L[k] * v : (1 - lee) * M.L[k] * v;
        }
        return a < 0 ? 0 : a > 1 ? 1 : a;
    }
    // DER DONNER EINES BLITZES: ruf = { blitz, d (m bis zum Fusspunkt), saat, temperatur } → { sr, daten, dNah, f0, sek }
    function donnerPuffer(ruf) {
        var D = DONNER, r = ruf || {}, rnd = umweltRng((r.saat >>> 0) || 13), c = schallC(typeof r.temperatur === "number" && isFinite(r.temperatur) ? r.temperatur : UMWELT.luft.T);
        var dH = Math.max(1, typeof r.d === "number" && isFinite(r.d) ? r.d : 1000), sr = D.sr;
        var gauss = function () { return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()); };
        var knick = Math.tan((D.knickGrad * Math.PI) / 180);
        // ein gewundener Arm: von p in Richtung v, je Segment ein Knick, `hebt` zieht ihn zur Wolke
        var arme = [];
        var arm = function (p, v, laenge, hebt) {
            var pts = [p.slice()], q = p.slice(), w = v.slice();
            for (var l = 0; l < laenge && q[1] >= 0; l += D.segmentM) {
                for (var a = 0; a < 3; a++) w[a] += knick * gauss();
                w[1] += hebt;
                var n = Math.hypot(w[0], w[1], w[2]) || 1;
                for (a = 0; a < 3; a++) q[a] += (D.segmentM * (w[a] /= n));
                pts.push(q.slice());
                if (hebt > 0 && q[1] >= D.hoeheM) break;
            }
            arme.push(pts);
            return pts;
        };
        var stamm = arm([dH, 0, 0], [0, 1, 0], 4 * D.hoeheM, 0.35);
        for (var k = 0; k < D.aeste; k++) {
            var ab = stamm[Math.floor(stamm.length * (0.3 + 0.6 * rnd()))], phi = 2 * Math.PI * rnd();
            arm(ab, [Math.cos(phi), -0.15, Math.sin(phi)], D.astM, 0);
        }
        // die Strahler: je Segment seine Energie (log-normal), je Punkt Abstand, Dauer und Gewicht
        var R = [], TAU = [], G = [], rMin = Infinity, rMax = 0, tauMax = 0;
        arme.forEach(function (pts) {
            for (var i = 1; i < pts.length; i++) {
                var A = pts[i - 1], B = pts[i], m = Math.max(1, Math.round(D.segmentM / D.punktM));
                var R0 = Math.sqrt((D.energieJeM * Math.exp(D.streuung * gauss())) / (Math.PI * D.p0)), tau = R0 / (D.fFaktor * c);
                for (var j = 0; j < m; j++) {
                    var u = (j + 0.5) / m, x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u, z = A[2] + (B[2] - A[2]) * u;
                    var rr = Math.max(1, Math.hypot(x, y, z));
                    R.push(rr); TAU.push(tau); G.push(D.punktM / rr);
                    if (rr < rMin) rMin = rr;
                    if (rr > rMax) rMax = rr;
                    if (tau > tauMax) tauMax = tau;
                }
            }
        });
        var sek = Math.min(D.maxSek, (rMax - rMin) / c + tauMax + 0.05), n = Math.ceil(sek * sr), x = new Float32Array(n);
        for (var q = 0; q < R.length; q++) {
            var i0 = Math.floor(((R[q] - rMin) / c) * sr), L = Math.max(2, Math.round(TAU[q] * sr));
            for (var s = 0; s < L && i0 + s < n; s++) x[i0 + s] += G[q] * (1 - (2 * s) / (L - 1));
        }
        // das Ende des Puffers klingt aus (der ferne Rest des Kanals jenseits maxSek)
        if ((rMax - rMin) / c + tauMax > D.maxSek)
            for (var e = Math.max(0, n - Math.round(D.ausSek * sr)); e < n; e++) x[e] *= (n - e) / (D.ausSek * sr);
        SYNTHESE.samples += n;
        SYNTHESE.rufe++;
        var spitze = 0, qs = 0;
        for (q = 0; q < n; q++) (spitze = Math.max(spitze, Math.abs(x[q]))), (qs += x[q] * x[q]);
        var scheitelDb = 20 * Math.log10(spitze / Math.sqrt(qs / n || 1e-30) || 1);
        return { sr: sr, daten: eiche(x, UMWELT.texturRmsDb), dNah: rMin, scheitelDb: scheitelDb, f0: (D.fFaktor * c) / Math.sqrt(D.energieJeM / (Math.PI * D.p0)), sek: sek, strahler: R.length };
    }
    // ── DER SUBSTANZ-KLANG: Ereignisse der Welt klingen aus den Tags ihrer Substanz — eine Form singt (Resonanz →
    //    Tonhoehe), eine resonierende Form verklingt beim Abbau (die Zahlen wanderten byte-gleich aus dem Stamm; der Treffer
    //    klingt seit w28 aus der Stoff-Zeile, `trefferPaar` unten — bis dahin aus den Tag-Achsen haerte und dichte, 160 +
    //    480·haerte − 70·dichte Hz, dieselbe Tonhoehe fuer jeden Stoff gleicher Tags). Wasser stroemt zurueck:
    //    ein Chor aus MINNAERT-Blasen (f0 = 3,26/r, Daempfung β = 0,043·f0 + 0,0014·f0^1,5, Zirp f0·(1 + σ·β·t)),
    //    die Blasen wachsen ueber das Ereignis (das Gurgeln faellt wie der alte 700 → 200-Hz-Bandpass) — Oszillatoren
    //    im Audio-Thread, kein Sample im Aufrufer. Der Wirt reicht nur Tags und Ausgang.
    //    Das INVENTAR (Integration W5-Klang): ein Ding in der Hand klingt nach seiner staerksten Substanz-Achse — ab
    //    der Schwelle, die Tonhoehe je Achse (resoniert C5 klar · magieleitung F5 · brennbar E4 warm, Saegezahn ·
    //    lebendig A4), die Reihenfolge der Achsen entscheidet Gleichstand; abstandSek drosselt das Wischen ueber die
    //    Slots (sonst ein Akkord-Schwall). Die Zahlen wanderten byte-gleich aus dem Stamm. ──
    // prettier-ignore
    var SUBSTANZ = {
        singen:   { hzBasis: 300, hzSpanne: 400, resonanzSkala: 3, gain: 0.08, anSek: 0.05, abSek: 1.2, stopSek: 1.3 },
        abschied: { hzBasis: 220, hzResonanz: 80, resonanzMax: 3, glissEnde: 0.5, hzGlissMin: 110, gain: 0.08, anSek: 0.04, abSek: 0.8, stopSek: 0.85 },
        wasser:   { blasen: 9, sek: 0.6, rVonMm: 3, rBisMm: 11, streuung: 0.15, sigma: 0.1, gain: 0.06, anSek: 0.003, maxSek: 0.4 },
        inventar: { achsenHz: { resoniert: 523, magieleitung: 698, brennbar: 330, lebendig: 440 }, welle: { brennbar: "sawtooth" },
                    schwelle: 0.5, abstandSek: 0.05, gain: 0.07, anSek: 0.005, abSek: 0.18, stopSek: 0.2 },
        // DER KNALL (same.physik.reaktion#2, rein additiv): die Druckwelle am Ohr. Der Wirt reicht ihren Ueberdruck dp (Pa) und
        // die Dauer ihrer Ueberdruck-Phase (s) am Ort des Hoerers (schmiede STOFF_GESETZ `druckwelle`). Die Quelle IST ihr
        // Druck-Zeit-Verlauf — die FRIEDLANDER-Welle p(t) = (1 − t/T)·e^(−t/T): der Sprung der Front, der Abfall durch null bei
        // T, der Sog danach —, darunter das GROLLEN: Rauschen, tiefgepasst an der Eck-Frequenz des Pulses 1/(2π·T) (zwischen
        // hzMin und hzMax), das ueber `grollSek` um 60 dB faellt (das Echo des Gelaendes; seine Laenge ist gesetzt, die Welt
        // traegt kein Hall-Gesetz des Freien). DER PEGEL folgt der Lautheit nach STEVENS (sone ∝ p^0,6): voll bei `dpVoll`
        // (1 kPa — das Ende der Welle im Gesetz, dort ist sie Schall), darunter (dp/dpVoll)^potenz; unter `still` schweigt sie.
        // Beide Teile sind Knoten im Audio-Thread, kein Sample im Aufrufer: der Puls eine Gleich-Quelle unter der Huelle der
        // Friedlander-Kurve (`knallHuelle`, pulsPunkte Stuetzen ueber pulsDauern Dauern), das Grollen der Rausch-Vorrat des
        // Kerns (`schrittPuffer`) hinter einem Tiefpass.
        knall:    { dpVoll: 1000, potenz: 0.6, gain: 0.9, still: 0.02, groll: 0.6, grollSek: 1.8, hzMin: 25, hzMax: 400, pulsDauern: 6, pulsPunkte: 64 }
    };
    // Die Huelle des Knalls: die Friedlander-Welle (1 − x)·e^(−x) ueber x ∈ [0, pulsDauern], ihr Ende auf null gelegt — EINE
    // Tafel je Kern (pulsPunkte Stuetzen), der Audio-Thread spannt sie ueber die Dauer des Ereignisses (setValueCurveAtTime).
    var knallTafel = null;
    function knallHuelle() {
        if (knallTafel) return knallTafel;
        var S = SUBSTANZ.knall, n = S.pulsPunkte;
        knallTafel = new Float32Array(n);
        for (var i = 0; i < n - 1; i++) {
            var x = (S.pulsDauern * i) / (n - 1);
            knallTafel[i] = (1 - x) * Math.exp(-x);
        }
        return knallTafel;
    }
    // substanzKlang(ctx, ausgang, art, tags) → { quelle, hz } — die Einmal-Quelle des Ereignisses.
    function substanzKlang(ctx, ausgang, art, tags) {
        var S = SUBSTANZ[art], T = tags || {}, t = ctx.currentTime;
        if (!S) return null;
        if (art === "knall") {
            var pegel = Math.min(1, Math.pow((T.dp > 0 ? T.dp : 0) / S.dpVoll, S.potenz));
            if (!(pegel >= S.still) || !(T.dauer > 0)) return null;
            var eck = Math.min(S.hzMax, Math.max(S.hzMin, 1 / (2 * Math.PI * T.dauer)));
            var kg = ctx.createGain();
            kg.gain.value = S.gain * pegel;
            kg.connect(ausgang);
            // DER PULS: eine Gleich-Quelle, ihre Huelle die Friedlander-Kurve ueber `pulsDauern` Dauern (die Tafel einmal je Kern)
            var puls = ctx.createConstantSource(), pg = ctx.createGain(), ende = S.pulsDauern * T.dauer;
            puls.offset.value = 1;
            pg.gain.setValueCurveAtTime(knallHuelle(), t, ende);
            puls.connect(pg);
            pg.connect(kg);
            puls.start(t);
            puls.stop(t + ende);
            // DAS GROLLEN: der Rausch-Vorrat des Kerns in Schleife → Tiefpass an der Eck-Frequenz → e-Abfall um 60 dB ueber
            // `grollSek`; sein Pegel haelt den Effektivwert gleich, wo immer die Eck-Frequenz liegt (die Rausch-Bandbreite des
            // Butterworth-Tiefpasses 2. Ordnung: 1,1107 · eck)
            var gs = ctx.createBufferSource(), tief = ctx.createBiquadFilter(), gg = ctx.createGain(), vorrat = schrittPuffer(ctx);
            gs.buffer = vorrat;
            gs.loop = true;
            tief.type = "lowpass";
            tief.frequency.value = eck;
            tief.Q.value = Math.SQRT1_2;
            gg.gain.setValueAtTime(S.groll * Math.sqrt(ctx.sampleRate / (2.2214 * eck)), t);
            gg.gain.setTargetAtTime(0, t, S.grollSek / 6.9);
            gs.connect(tief);
            tief.connect(gg);
            gg.connect(kg);
            gs.onended = function () { try { tief.disconnect(); gg.disconnect(); pg.disconnect(); kg.disconnect(); } catch (_e) {} };
            // die Stelle im Vorrat folgt der Uhr des Ereignisses: zwei Wellen grollen verschieden, ohne Wuerfel (G2.3)
            gs.start(t, t % vorrat.duration);
            gs.stop(t + Math.max(S.grollSek, ende));
            return { quelle: gs, hz: eck, puls: puls };
        }
        if (art === "wasser") {
            var rnd = umweltRng(Math.floor(t * 1000) + 1), erste = null, hz0 = 0;
            for (var i = 0; i < S.blasen; i++) {
                var u = i / Math.max(1, S.blasen - 1);
                var rMm = (S.rVonMm + (S.rBisMm - S.rVonMm) * u) * (1 + S.streuung * (2 * rnd() - 1));
                var f0 = 3.26 / (rMm / 1000), beta = 0.043 * f0 + 0.0014 * Math.pow(f0, 1.5);
                var dauer = Math.min(4.6 / beta, S.maxSek), ti = t + S.sek * u * (0.85 + 0.3 * rnd());
                var amp = S.gain * (1 - 0.5 * u) * (0.6 + 0.4 * rnd());
                var o = ctx.createOscillator(), gb = ctx.createGain();
                o.type = "sine";
                o.frequency.setValueAtTime(f0, ti);
                o.frequency.linearRampToValueAtTime(f0 * (1 + S.sigma * beta * dauer), ti + dauer);
                gb.gain.setValueAtTime(0, ti);
                gb.gain.linearRampToValueAtTime(amp, ti + S.anSek);
                gb.gain.exponentialRampToValueAtTime(amp * 0.01, ti + dauer);
                o.connect(gb);
                gb.connect(ausgang);
                o.start(ti);
                o.stop(ti + dauer + 0.02);
                if (!erste) {
                    erste = o;
                    hz0 = f0;
                }
            }
            return { quelle: erste, hz: hz0 };
        }
        // Das Inventar: die staerkste Achse (die erste in der Tafel gewinnt Gleichstand); unter der Schwelle schweigt es.
        var achse = null;
        if (art === "inventar") {
            var max = -Infinity;
            for (var ak in S.achsenHz) if ((T[ak] || 0) > max) { max = T[ak] || 0; achse = ak; }
            if (!(max >= S.schwelle)) return null;
        }
        var g = ctx.createGain(), src, hz;
        src = ctx.createOscillator();
        if (art === "inventar") {
            src.type = S.welle[achse] || "sine";
            hz = S.achsenHz[achse];
            src.frequency.value = hz;
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(S.gain, t + S.anSek);
            g.gain.exponentialRampToValueAtTime(0.0001, t + S.abSek);
        } else if (art === "singen") {
            src.type = "sine";
            hz = S.hzBasis + ((T.resoniert || 0) / S.resonanzSkala) * S.hzSpanne;
            src.frequency.value = hz;
            g.gain.value = 0;
            g.gain.linearRampToValueAtTime(S.gain, t + S.anSek);
            g.gain.linearRampToValueAtTime(0, t + S.abSek);
        } else {
            src.type = "sine";
            hz = S.hzBasis + Math.min(S.resonanzMax, T.resoniert || 0) * S.hzResonanz;
            src.frequency.setValueAtTime(hz, t);
            src.frequency.exponentialRampToValueAtTime(Math.max(S.hzGlissMin, hz * S.glissEnde), t + S.abSek);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(S.gain, t + S.anSek);
            g.gain.exponentialRampToValueAtTime(0.0005, t + S.abSek);
        }
        src.connect(g);
        g.connect(ausgang);
        src.start(t);
        src.stop(t + S.stopSek);
        return { quelle: src, hz: hz };
    }

    // ── DAS STOFF-PAAR (halten.K2 Staffel 2, rein additiv): ein Treffer klingt aus BEIDEN Stoffen — dem Werk, das trifft,
    //    und dem Stoff, den es trifft —, nie nur aus dem Ziel. Der KONTAKT ist ein Rausch-Puls (−60 dB über kontaktSek), sein
    //    Band die Dauer der Berührung nach HERTZ: zwei Federn in Reihe, E* = 1/(1/E₁ + 1/E₂) — der weichere Stoff bestimmt
    //    sie —, die Dauer τ ∝ E*^(−2/5), das Band f = kontaktHz · (E*/1 GPa)^(2/5) (Stahl auf Granit ≈ 3 kHz hell, Stahl auf
    //    Eiche ≈ 1,8 kHz, Holz auf Haut ein dumpfer Schlag um 45 Hz). Danach SINGT jeder Partner mit dem TON SEINER ZEILE
    //    (w28-stoff-gesetz, `trefferTon`): die Eigen-Schwingung eines Körpers liegt bei f = c · κ — c die Schallgeschwindigkeit
    //    √(E/ρ) der Zeile (`schall`, m/s), κ die Gestalt des Körpers in 1/m (Biege-Schwingung des freien Stabs: 1,03 · Dicke /
    //    Länge²; ohne Maß des Wirts die Bezugs-Gestalt `gestalt`) —, und sie verklingt mit dem Verlustfaktor η der Zeile, τ =
    //    1/(π·η·f): Stahl (5 144 m/s, η 0,0003) singt bei 514 Hz über zwei Sekunden, Bronze tiefer (3 586 m/s), Granit klickt
    //    73 ms, Leder (482 m/s) brummt bei 48 Hz, Gewebe (32 m/s) schwingt unter `minHz` und schweigt.
    //    WIE LAUT und WIE HELL er singt, entscheidet das PAAR, nie der Partner allein — zwei Folgen desselben Kontakts:
    //    (1) DIE TEILUNG: zwei Federn in Reihe tragen dieselbe Kraft, die Form-Energie des Stoßes liegt im Partner i zum Anteil
    //    E*/Eᵢ (der weichere nimmt sie) — sein Pegel ist √(E*/Eᵢ): die Klinge singt auf Stahl mit 0,71, auf Granit mit 0,44, auf
    //    Eiche mit 0,22, im Leib gar nicht. (2) DIE ANREGUNG: ein Kraft-Stoß der Dauer T regt einen Teilton f mit der Hülle
    //    seines Spektrums an, 1/(1 + (f/f_K)²) mit f_K = 1/(2T) dem Band des Kontakts (Halbsinus-Stoß) — die Teiltöne des freien
    //    Stabs (`stab`: 1 · 2,756 · 5,404 · 8,933, am Stab-Ende alle gleich stark) klingen bis zum Band des Paars: Stahl auf
    //    Granit hell bis 3 kHz, auf Eiche bis 1,8 kHz, ein weicher Schlag (44 Hz) regt keinen an. Ein Teilton unter `stillDb`
    //    spielt nicht. Bis zur ersten Fassung von w28 sang jeder Partner in jedem Paar gleich (zwei Teiltöne, fester Pegel):
    //    Stahl auf Holz und Stahl auf Stein lagen 7 Hz auseinander (642 / 649 Hz, gate:kampf-gefuehl halten.K2 ROT); bis w28
    //    sang er nur mit der Tag-Achse `resoniert` und der Tonhöhe der Tag-Achsen haerte und dichte.
    //    Der Wirt reicht die zwei Zeilen seiner Stoff-Tafel ({ E in Pa, schall in m/s, eta }) und den Ausgang. ──
    // prettier-ignore
    var TREFFER_PAAR = { kontaktHz: 700, minHz: 30, q: 1.2, kontaktSek: 0.05, gain: 1, ring: 0.04, gestalt: 0.1, stab: [1, 2.756, 5.404, 8.933], stillDb: -60, anSek: 0.004, ringSek: 1.6 };
    // trefferTon(zeile) → { hz, sek } | null — rein: der Ton der Zeile und die Zeit, in der seine Hülle auf 1/e fällt; null,
    // wenn die Zeile keine Schallgeschwindigkeit oder Dämpfung trägt oder ihr Ton unter `minHz` liegt.
    function trefferTon(z) {
        var P = TREFFER_PAAR, c = z ? z.schall : NaN, eta = z ? z.eta : NaN;
        if (!(c > 0) || !(eta > 0)) return null;
        var hz = c * (z.gestalt > 0 ? z.gestalt : P.gestalt);
        return hz < P.minHz ? null : { hz: hz, sek: 1 / (Math.PI * eta * hz) };
    }
    // trefferPaar(ctx, ausgang, a, b) → { quelle, hz, E, ton } — hz das Band des Kontakts, E die Steifigkeit E* des Paars in
    // Pa, ton die Grundtöne der zwei Partner in Hz (null: er schweigt — seine Zeile trägt keinen Ton oder das Paar regt ihn
    // nicht an).
    function trefferPaar(ctx, ausgang, a, b) {
        var P = TREFFER_PAAR, t = ctx.currentTime, E = 1 / (1 / a.E + 1 / b.E);
        var hz = Math.max(P.minHz, P.kontaktHz * Math.pow(E / 1e9, 0.4)), n = Math.max(1, Math.round(P.kontaktSek * ctx.sampleRate));
        var puf = ctx.createBuffer(1, n, ctx.sampleRate), d = puf.getChannelData(0), rnd = umweltRng(n + Math.round(hz));
        for (var i = 0; i < n; i++) d[i] = (2 * rnd() - 1) * Math.exp((-6.9 * i) / n);
        var src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), g = ctx.createGain();
        src.buffer = puf;
        band.type = "bandpass";
        band.frequency.value = hz;
        band.Q.value = P.q;
        g.gain.value = P.gain;
        src.connect(band);
        band.connect(g);
        g.connect(ausgang);
        src.onended = function () { try { band.disconnect(); g.disconnect(); } catch (_e) {} };
        src.start(t);
        var still = Math.pow(10, P.stillDb / 20);
        var ton = [a, b].map(function (Z) {
            var T = trefferTon(Z), teil = Math.sqrt(E / Z.E), klingt = false;
            if (!T) return null;
            P.stab.forEach(function (m) {
                var f = T.hz * m, pegel = teil / (1 + (f / hz) * (f / hz)), tau = T.sek / m;
                if (pegel < still || f >= ctx.sampleRate / 2) return;
                var o = ctx.createOscillator(), gr = ctx.createGain();
                o.type = "sine";
                o.frequency.value = f;
                gr.gain.setValueAtTime(0, t);
                gr.gain.linearRampToValueAtTime(P.ring * pegel, t + P.anSek);
                gr.gain.setTargetAtTime(0, t + P.anSek, tau);
                o.connect(gr);
                gr.connect(ausgang);
                o.onended = function () { try { gr.disconnect(); } catch (_e) {} };
                o.start(t);
                o.stop(t + Math.min(P.ringSek, P.anSek + 6.9 * tau));
                klingt = true;
            });
            return klingt ? T.hz : null;
        });
        return { quelle: src, hz: hz, E: E, ton: ton };
    }

    // ── DER SCHRITT AUS DEM STOFF (klang.K4, w26-klang-schritt): der Fuß klingt nach dem Gesetz der Zeile, die ihn trägt —
    //    HÄRTE, DÄMPFUNG und KÖRNUNG aus der Stoff-Tafel des Wirts (stoffe.K1: E in Pa, ρ in kg/m³, η der Verlustfaktor,
    //    d die Körnung in m, null für einen festen Boden), keine Klang-Tafel daneben. Bis w26 trug der Kern 21 Hand-Filter je
    //    Stoff (SCHRITT_TIMBRE), jeder Schritt ein Rausch-Klick fester Dauer: Stein 60 ms, am Abgriff der Station 0–38 ms —
    //    auf der GTX fiel er zwischen ihre Abfragen (klang.K4 Stein n 4 von 6 Tritten, 4-fach gedrosselt lokal dieselben 4).
    //    DER GANG: ein Schritt ist die LASTÜBERNAHME des Fußes — die Ferse schlägt auf, der Fuß rollt, der Ballen setzt nach
    //      ladeSek auf: ⅙ des Stands (Perry: die Lastübernahme füllt 0–10 % des Gangzyklus bei 60 % Stand); der Wirt reicht
    //      ladeSek aus seinem Gang (Tastgrad · Zyklus), sonst gilt der Schritt der Grundgeschwindigkeit. Der Fuß verlässt den
    //      Boden dazwischen nie: das Rollen klingt leise weiter (`rollen` der Spitze).
    //    HÄRTE: die Ferse ist ein starrer Stempel, ihr Schlag ein HERTZ-Kontakt mit dem Boden — sein Band f = kontaktHz ·
    //      (E/1 GPa)^(2/5), dasselbe Gesetz wie der Treffer (TREFFER_PAAR, E* = E des Bodens), seine Spitzenkraft wächst mit
    //      E^(2/5): weicher Boden schluckt den Schlag (Pegel (E/eVoll)^(2/5), voll ab Stein).
    //    DÄMPFUNG: der Boden klingt nach mit seinem Verlustfaktor — die Hülle fällt mit 1/τ = π·η·f (die Energie einer
    //      Schwingung verliert je Periode 2π·η): Stein η 0,01 bei 3,3 kHz τ 9,5 ms, die Stahl-Platte (η 0,0003) klingt über
    //      eine Sekunde; ein Korn schwingt als Resonator mit Q = 1/η.
    //    KÖRNUNG: ein loser Boden (d > 0) knistert — die Last zerdrückt Körner (PhISEM, Cook 1997): `koerner` Stöße über
    //      Lastübernahme und Ballen, je einer der Hertz-Stoß zweier Körner, dessen Dauer mit d·(ρ/E)^(2/5) wächst — das Band
    //      f = kornHz · (kornM/d) · ((E/ρ)/10⁶ m²/s²)^(2/5): das dünne Blatt der Laubstreu am hellsten, der Halm darunter, die
    //      Krume der Erde dumpf; zwischen den Stößen fällt das Knistern auf das Rollen, nie in die Stille.
    //    Die LANDUNG ist derselbe Schritt mit dem Mischpult des Wirts (lage.gain bis zu seiner Decke, freqFaktor, dauerFaktor).
    //    Leser: die Stimme (`schrittKlang`) und die Stoff-Linse (`schrittBand`, gate:gegenstand-stoff --tafel). ──
    // prettier-ignore
    var SCHRITT = {
        gain: 0.05, ladeAnteil: 1 / 6, zyklusSek: 1.05, tast: 0.6, ballen: 0.5, rollen: 0.08, eVoll: 5e10,
        kornHz: 4200, kornM: 0.001, koerner: 28, kornSpann: 1.5, kornQ: 1.2, maxSek: 1.6
    };
    function schrittZahl(x) {
        return typeof x === "number" && isFinite(x) ? x : NaN;
    }
    // schrittBand(boden, lage) → { ferseHz, fersePegel, ferseSek, kornHz, kornQ, kornSek, ladeSek, dauerSek } | null — rein:
    // boden = { E, rho, eta, koernung } (die Zeile), lage = { ladeSek, freqFaktor, dauerFaktor } (der Wirt); null, wenn die
    // Zeile Härte, Dichte oder Dämpfung nicht trägt (der Wirt hat beim Namen gebrochen, der Fuß schweigt).
    function schrittBand(boden, lage) {
        var S = SCHRITT, P = TREFFER_PAAR, b = boden || {}, L = lage || {};
        var E = schrittZahl(b.E), rho = schrittZahl(b.rho), eta = schrittZahl(b.eta), d = schrittZahl(b.koernung);
        if (!(E > 0) || !(rho > 0) || !(eta > 0)) return null;
        var fk = schrittZahl(L.freqFaktor) > 0 ? L.freqFaktor : 1, dk = schrittZahl(L.dauerFaktor) > 0 ? L.dauerFaktor : 1;
        var lade = schrittZahl(L.ladeSek) > 0 ? L.ladeSek : S.ladeAnteil * S.tast * S.zyklusSek;
        var ferseHz = Math.max(P.minHz, P.kontaktHz * Math.pow(E / 1e9, 0.4)) * fk;
        var ferseSek = dk / (Math.PI * eta * ferseHz);
        var kornHz = d > 0 ? S.kornHz * (S.kornM / d) * Math.pow(E / rho / 1e6, 0.4) * fk : null;
        var aus = {
            ferseHz: ferseHz,
            fersePegel: Math.min(1, Math.pow(E / S.eVoll, 0.4)),
            ferseSek: ferseSek,
            kornHz: kornHz,
            kornQ: kornHz ? 1 / eta : null,
            kornSek: kornHz ? dk / (Math.PI * eta * kornHz) : null,
            ladeSek: lade * dk
        };
        // die Stimme klingt bis −60 dB nach dem Ballen (6,9 τ) bzw. dem letzten Korn, höchstens maxSek
        aus.dauerSek = Math.min(S.maxSek, Math.max(aus.ladeSek + 6.9 * ferseSek, kornHz ? aus.ladeSek * S.kornSpann + 6.9 * Math.max(aus.kornSek, ferseSek) : 0));
        return aus;
    }
    // Der Rausch-Vorrat des Schritts: EIN Puffer je Kontext (0,5 s, Saat fest), jede Stimme liest ihn in Schleife ab einem
    // zufälligen Versatz — der Nachklang einer Platte (Stahl η 0,0003: über eine Sekunde) läuft nie über sein Ende hinaus.
    var schrittRausch = new WeakMap();
    function schrittPuffer(ctx) {
        var p = schrittRausch.get(ctx);
        if (p) return p;
        var n = Math.max(1, Math.round(0.5 * ctx.sampleRate)), rnd = umweltRng(4711);
        p = ctx.createBuffer(1, n, ctx.sampleRate);
        var d = p.getChannelData(0);
        for (var i = 0; i < n; i++) d[i] = 2 * rnd() - 1;
        schrittRausch.set(ctx, p);
        return p;
    }
    // schrittKlang(ctx, ausgang, boden, lage) → { quellen, band } | null — die Stimme EINES Schritts: die Ferse (Rauschen →
    // Band der Härte → Hülle aus Ferse, Rollen, Ballen und Dämpfung) und, auf losem Boden, das Knistern (Rauschen → Band der
    // Körnung, Q = 1/η → je Korn ein Stoß, dazwischen das Rollen). lage.gain ist die Spitze (der Wirt mischt Schritt und
    // Landung). Versatz und Körner zieht ein Strom des Samen-Kerns (`umweltRng`) aus der Zeit des Schritts in ms (E1: kein
    // Math.random im Kern — derselbe Schritt zur selben Zeit klingt gleich, je Schritt eine andere Folge).
    function schrittKlang(ctx, ausgang, boden, lage) {
        var S = SCHRITT, B = schrittBand(boden, lage), L = lage || {};
        var spitze = schrittZahl(L.gain) >= 0 ? L.gain : S.gain; // 0 bleibt 0: die stumme Landung schweigt (S13), nur ein fehlender Pegel nimmt den des Stoffs
        if (!B || !ctx || !ausgang) return null;
        var t = ctx.currentTime, puf = schrittPuffer(ctx), quellen = [], rnd = umweltRng(Math.floor(t * 1000) + 1);
        var stimme = function (hz, q, pegel, huelle) {
            var src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), g = ctx.createGain();
            src.buffer = puf;
            src.loop = true;
            band.type = "bandpass";
            band.frequency.value = Math.min(hz, 0.45 * ctx.sampleRate);
            band.Q.value = q;
            g.gain.setValueAtTime(0, t);
            huelle(g.gain, pegel);
            src.connect(band);
            band.connect(g);
            g.connect(ausgang);
            src.onended = function () { try { band.disconnect(); g.disconnect(); } catch (_e) {} };
            src.start(t, rnd() * puf.duration);
            src.stop(t + B.dauerSek + 0.02);
            quellen.push(src);
        };
        // DIE FERSE, das Rollen und der BALLEN: Anstieg über den Hertz-Kontakt (1/f, 1–8 ms), Abfall mit τ der Dämpfung zum Rollen
        var an = Math.min(0.008, Math.max(0.001, 1 / B.ferseHz)), lade = Math.max(2 * an, B.ladeSek), tau = Math.max(an, B.ferseSek);
        stimme(B.ferseHz, TREFFER_PAAR.q, spitze * B.fersePegel, function (p, P) {
            var roll = P * S.rollen, vor = roll + (P - roll) * Math.exp(-(lade - an) / tau);
            p.linearRampToValueAtTime(P, t + an);
            p.setTargetAtTime(roll, t + an, tau);
            p.setValueAtTime(vor, t + lade);
            p.linearRampToValueAtTime(Math.max(vor, P * S.ballen), t + lade + an);
            p.setTargetAtTime(0, t + lade + an, tau);
        });
        // DIE KÖRNER: `koerner` Stöße über Lastübernahme und Ballen (kornSpann × ladeSek), jeder fällt mit τ des Korns zum Rollen;
        // das schmale Band (Q = 1/η) trägt weniger Rauschen — die Spitze hebt es um √(Q/kornQ) auf den Pegel des breiten
        if (B.kornHz) {
            var spann = lade * S.kornSpann, ts = [];
            for (var i = 0; i < S.koerner; i++) ts.push(rnd() * spann);
            ts.sort(function (a, b) { return a - b; });
            var tk = Math.max(0.0005, B.kornSek), ende = Math.max(tk, B.ferseSek);
            stimme(B.kornHz, B.kornQ, spitze * Math.sqrt(Math.max(1, B.kornQ / S.kornQ)), function (p, P) {
                p.linearRampToValueAtTime(P * S.rollen, t + an);
                for (var k = 0; k < ts.length; k++) {
                    p.setValueAtTime(P * (0.35 + 0.65 * rnd()), t + an + ts[k]);
                    p.setTargetAtTime(P * S.rollen, t + an + ts[k], tk);
                }
                p.setTargetAtTime(0, t + an + spann, ende);
            });
        }
        return { quellen: quellen, band: B };
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  DIE FAHRT (Leben-Schau 2, fahr-bahn, 10.10.; rein additiv) — der Klang eines
    //  Wagens folgt seiner Fahrt (Befund: Fahren war stumm).
    //   MOTOR: ein Viertakter zuendet je Kurbel-Umdrehung zylinder/2-mal — sein
    //     Grundton ist die Zuend-Folge f = Upm/60 · zylinder/2 (V8: Leerlauf
    //     800/min → 53 Hz, Begrenzer 6800/min → 453 Hz). Drehzahl, Gang und
    //     Last folgen dem Fahr-Gesetz des Wagens (omen-klang-4, `fahrtAntrieb`):
    //     das Getriebe aus vKnick und vmax, das Moment aus den Termen von
    //     `fahrKraefte`. Bis dahin: gleich weite Tempo-Baender je Gang und ein
    //     Pegel nach Gas und Drehzahl, beide geraten.
    //   DER MOTOR ALS KOERPER (omen-klang-2/3): der Prozessor "omen-motor"
    //     (klang-motor.worklet.js) rechnet ihn Probe fuer Probe aus seiner FORM
    //     (vehicle-core MOTOR_BAU: Zuendfolge, Baenke, Kruemmer, Rohr, Topf) —
    //     unten `fahrtMotorBau`. Bis omen-klang-1 klang jeder Wagen als derselbe
    //     V8 aus Saegezahn und Sinus, bis omen-klang-3 ohne Prozessor eine
    //     Fourier-Tafel je Gattung; beides ist fort: ohne Prozessor schweigt der
    //     Motor, und der Wirt meldet den Bruch beim Namen.
    //     Eine Gattung ohne Motor (`lage.motor` false: Zugtier, Ruderer) schweigt
    //     im Motor; im Wasser (`lage.medium` "wasser") greift kein Reifen — dort
    //     rauscht der Rumpf (`wasser`) statt des Abrollens.
    //   ABROLLEN: das Reifen-Fahrbahn-Rauschen — seine Leistung waechst etwa mit
    //     v³–v⁴ (30–40 dB je Dekade; exponent 1,75 = 35 dB/Dekade), sein Band
    //     steigt mit dem Tempo. Das Rauschen ist eine Perioden-Welle (harmonische
    //     Teiltoene der Grundfrequenz grundHz mit Saat-Phasen, Amplitude ∝ 1/√k):
    //     der Haupt-Thread rechnet keinen Sample, nur die Teilton-Tafel.
    //   IM FLUG greift kein Reifen: das Abrollen schweigt.
    //   DIE HOERSCHWELLE je Parameter (klang.K5 Staffel 2, wie die RTPC-Schwelle
    //     der Renn-Motoren): eine Rampe wird nur geschrieben, wenn ihr Ziel sich
    //     ueber die Schwelle seiner Art bewegt — TON (Drehzahl, Doppler, Grund des
    //     Abrollens) 5 Cent, FARBE (Eck- und Mitten-Frequenz der Filter) 1/24
    //     Oktave, PEGEL 0,25 dB: je die Haelfte der Unterschieds-Schwelle des
    //     Ohrs. Die Fahrt schrieb je Bild sechs Ziele (die Rampe glaettet ohnehin
    //     ueber rampeSek), der Haupt-Faden trug 0,10 ms je Bild (Radeon, z242).
    //  fahrtMischung(lage) ist rein (die Linse rechnet nach), fahrtStimme baut
    //  die Quellen (Lab, Welt, Linse: derselbe Graph).
    // ═══════════════════════════════════════════════════════════════════════
    // prettier-ignore
    var FAHRT = {
        // der Motor ohne Gattung (und der GT): V8 mit Querebenen-Kurbel, wie bisher
        zylinder: 8, leerlaufUpm: 800, nennUpm: 6000, begrenzerUpm: 6800, gaenge: 3,
        // der Pegel des Motors am Bus: EIN Bezug fuer den Koerper (Last und Drehzahl traegt er selbst, `fahrtMischung`) — der
        // alte Volllast-Pegel in der Mitte des Bands (−20 dB + 6 dB · ½)
        motor: { bezugDb: -17 },
        // DIE GATTUNGEN (vehicle-core PRESETS-Namen; ohne Zeile der Motor oben): Zylinder und Band, wo kein Rezept die Form
        // traegt (der Koerper laeuft dann gleichmaessig mit einer Bank). Der Kompakte als Reihen-Vierer (Leerlauf 850, Begrenzer
        // 6500, fuenf Gaenge), das SUV als Sechser (120° Zuend-Abstand), der GT als V8. Die Form eines Wagens lehrt vehicle-core
        // (`fahrtMotorLernen`); bis omen-klang-3 trugen die Zeilen auch Pegel je Zuendung und ein Rohr nach Gehoer (die Tafel).
        gattung: {
            gt: {},
            suv: { zylinder: 6, leerlaufUpm: 700, nennUpm: 5500, begrenzerUpm: 6000, gaenge: 4 },
            kompakt_fwd: { zylinder: 4, leerlaufUpm: 850, nennUpm: 5500, begrenzerUpm: 6500, gaenge: 5 }
        },
        abrollen: { refDb: -26, vRef: 15, exponent: 1.75, vMin: 0.3, hzBasis: 260, hzProMs: 45, q: 0.7,
                    grundHz: 1.5, teiltoene: 1024, saat: 131 },
        // DER RUMPF IM WASSER (statt des Abrollens): das Rauschen der Bugwelle, ab vMin, 40 dB je Dekade, tiefer und breiter
        // als der Reifen (gewaehlt nach Gehoer; die Messung gegen eine Aufnahme steht aus)
        wasser: { refDb: -34, vRef: 2, exponent: 2, vMin: 0.15, hzBasis: 380, hzProMs: 110, q: 0.5 },
        rampeSek: 0.06, abklangSek: 0.08,
        // DAS SCHALTEN am Koerper: das Getriebe nimmt fuer `sek` Last weg (`last`: Zuend-Rueckzug beim Hochschalten einer Automatik,
        // kein Schub), die Drehzahl faellt mit tau (Zugkraft-Unterbrechung eines Handschalters 0,2–0,5 s, eine Automatik kuerzer)
        schalten: { sek: 0.22, tauSek: 0.07, last: 0.2 },
        // DER WEG ZUM OHR je Stimme (`fahrtStimme`): neu gestellt, wo er sich hoerbar aendert (GEWAEHLT: 3 % Abstand ≈ 0,26 dB,
        // 0,03 der Seite, 5 cm Umweg der Sperre, 0,5 K)
        weg: { d: 0.03, pan: 0.03, sperreM: 0.05, temperatur: 0.5 },
        schwelle: { cent: 5, oktave: 1 / 24, db: 0.25 }
    };
    // ═══════════════════════════════════════════════════════════════════════
    //  DER MOTOR ALS KOERPER (omen-klang-2) — der Prozessor "omen-motor" (klang-motor.worklet.js) rechnet den Motor Probe fuer
    //  Probe aus seiner FORM (vehicle-core MOTOR_BAU, ueber `fahrtMotorLernen`): hier wird nur abgeleitet, nichts gewaehlt.
    //   ZUENDWINKEL: die Kurbeln der Rezepte zuenden gleichmaessig — der k-te Zylinder der Zuendfolge bei k · 720°/z.
    //   BANK und KRUEMMER je Zylinder aus seiner Nummer (die Zaehlung des Herstellers); die Ungleichheit je Bank (der V8 mit
    //     Querebene: eine Bank zuendet 90-180-270-180°) folgt aus Zuendfolge und Bank, nicht aus einem Pegel.
    //   STRAENGE: "doppel" je Bank ein Rohr (Sammler + Rohr) bis zur Muendung; "einzel" die Baenke laufen im Topf zusammen (der
    //     Weg jeder Bank bis dorthin liegt im Kruemmer). Das Ohr hoert beide Muendungen gleich weit (im Wagen, dahinter); die Lage
    //     seitlich (ISO 362, 7,5 m: Weg-Unterschied bis `muendungAbstandM`) traegt der Prozessor (`wegM`), der Wirt reicht sie noch nicht.
    //   STOSS aus dem Hubraum je Zylinder (π/4 · Bohrung² · Hub, auf 0,5 l bezogen).
    //   SCHALLDAEMPFER: Topf (Volumen V) und Innenrohr (Querschnitt S, Laenge l): Ecke f = c/(2π) · √(S/(V·l)) (Munjal, „Acoustics
    //     of Ducts and Mufflers“, Helmholtz-Tiefpass); der absorbierende Topf der Serie faellt darueber mit 6 dB/Oktave (erster
    //     Ordnung — zweite Ordnung liess die halben Ordnungen des V8 28 dB ueber die Zuend-Ordnung steigen); er haelt hoechstens
    //     `FAHRT.koerper.topfTlDb` (die Durchgangs-Daempfung eines Topfs: Mantel, Stroemung).
    //   Fehlt die Form (kein Rezept), laeuft ein gleichmaessiger Motor der Zylinderzahl mit einer Bank (0,4 m Kruemmer).
    // ═══════════════════════════════════════════════════════════════════════
    // prettier-ignore
    var KOERPER = { cAbgas: 500, ohrM: 7.5, topfRohrM: 0.2, topfTlDb: 25, bezugL: 0.5, eich: 2.5 };
    function fahrtMotorBau(gattung) {
        var G = fahrtMotor(gattung), Z = G.zylinder, KO = KOERPER, zuend = [], i;
        var zf = Array.isArray(G.zuendfolge) && G.zuendfolge.length === Z ? G.zuendfolge : null;
        var bank = function (nr) { return G.bank && G.bank[nr - 1] === 1 ? 1 : 0; };
        var doppel = G.anlage === "doppel" && zf && zf.some(function (nr) { return bank(nr) === 1; });
        var kr = function (nr) { var k = G.kruemmerM; return (Array.isArray(k) ? k[nr - 1] : k) || 0.4; };
        for (i = 0; i < Z; i++) {
            var nr = zf ? zf[i] : i + 1;
            zuend.push({ grad: (720 * i) / Z, bank: doppel ? bank(nr) : 0, kruemmerM: kr(nr) + (doppel || !zf ? 0 : G.sammlerM || 0) });
        }
        var c = KO.cAbgas, d = (G.rohrDmm || 55) / 1000, S = (Math.PI / 4) * d * d, V = (G.topfL || 15) / 1000;
        var topfHz = (c / (2 * Math.PI)) * Math.sqrt(S / (V * KO.topfRohrM));
        var rohr = (doppel ? G.sammlerM || 0 : 0) + (G.rohrM || 1);
        var baenke = [{ rohrM: rohr, daempferHz: topfHz, pegel: 1, wegM: 0 }];
        if (doppel) baenke.push({ rohrM: rohr, daempferHz: topfHz, pegel: 1, wegM: 0 });
        var hub = G.bohrungMm && G.hubMm ? (Math.PI / 4) * Math.pow(G.bohrungMm / 100, 2) * (G.hubMm / 100) : KO.bezugL; // Liter
        return { name: G.name, zylinder: Z, zuend: zuend, baenke: baenke, ansaugM: G.ansaugM || 0.35, leerlaufUpm: G.leerlaufUpm,
                 begrenzerUpm: G.begrenzerUpm, diesel: !!G.diesel, turbo: G.aufladung === "turbo", lader: G.lader || null, knall: G.schubAbschaltung === false, stoss: hub / KO.bezugL,
                 durch: Math.pow(10, -KO.topfTlDb / 20), cAbgas: c, eich: KO.eich };
    }
    // DAS LADEN des Prozessors je Kontext (einmal): der Wirt ruft es beim Einschalten, der Zensus vor jedem Abgriff. Es gibt
    // KEINEN stillen Zwilling (omen-klang-3): bis er steht, schweigt der Motor (das Rollen klingt); laedt er nicht, sagt das
    // Versprechen den Grund — der Wirt meldet ihn als Bruch beim Namen. Bis hier klang ohne Prozessor die alte Fourier-Tafel,
    // und jeder Pruefer ohne `addModule` las sie statt des Koerpers. url: ohne sie neben dem Kern.
    // → Promise<{ ok, grund }>
    var KERN_SRC = typeof document !== "undefined" && document.currentScript && document.currentScript.src ? document.currentScript.src : "";
    var motorBereit = new WeakSet(), motorLaeuft = new WeakMap();
    function fahrtMotorLaden(ctx, url) {
        if (!ctx || !ctx.audioWorklet || typeof AudioWorkletNode !== "function")
            return Promise.resolve({ ok: false, grund: "kein AudioWorklet in diesem Kontext" });
        var p = motorLaeuft.get(ctx);
        if (p) return p;
        // neben dem Kern, mit seinem Stand (?v= des Kerns: ein neuer Kern laedt keinen alten Prozessor aus dem Zwischenspeicher)
        var u = url;
        if (!u && KERN_SRC && !/^(blob|data):/.test(KERN_SRC)) {
            var k = new URL(KERN_SRC);
            u = new URL("klang-motor.worklet.js" + k.search, k).href;
        }
        u = u || "klang-motor.worklet.js";
        p = ctx.audioWorklet.addModule(u).then(
            function () { motorBereit.add(ctx); return { ok: true, grund: "" }; },
            function (e) { return { ok: false, grund: u + ": " + ((e && (e.message || e.name)) || String(e)) }; });
        motorLaeuft.set(ctx, p);
        return p;
    }
    // Der Motor einer Gattung (Name aus vehicle-core PRESETS): die Zeile ueber den Motor ohne Gattung
    // die Felder der Form (vehicle-core MOTOR_BAU), die der Koerper liest
    var FORM_FELDER = ["schubAbschaltung", "zuendfolge", "bank", "bohrungMm", "hubMm", "diesel", "aufladung", "kruemmerM", "sammlerM", "rohrM",
                       "rohrDmm", "topfL", "anlage", "muendungAbstandM", "ansaugM", "lader"];
    var fahrtMotoren = {};
    function fahrtMotor(gattung) {
        var F = FAHRT, name = typeof gattung === "string" && F.gattung[gattung] ? gattung : "", m = fahrtMotoren[name];
        if (m) return m;
        var G = (name && F.gattung[name]) || {};
        var nimm = function (k) { return G[k] !== undefined ? G[k] : F[k]; };
        m = { name: name, zylinder: nimm("zylinder"), leerlaufUpm: nimm("leerlaufUpm"), begrenzerUpm: nimm("begrenzerUpm"),
              nennUpm: nimm("nennUpm"), gaenge: nimm("gaenge") };
        FORM_FELDER.forEach(function (k) { if (G[k] !== undefined) m[k] = G[k]; });
        fahrtMotoren[name] = m;
        return m;
    }
    // DER MOTOR DES WAGENS (omen-d): vehicle-core traegt den Motor jeder Gattung in ihrer Zeit (`exportDrive.art.bauart`, ein Name
    // und dieselben Felder wie eine Zeile oben); der Wirt lehrt ihn hier, einmal je Name, und waehlt ihn dann mit `lage.gattung` =
    // sein Name. Die Zeilen oben tragen den Motor ohne Rezept — die Welt liest den Motor des Wagens.
    function fahrtMotorLernen(bau) {
        if (!bau || typeof bau.name !== "string" || !bau.name) return "";
        if (!FAHRT.gattung[bau.name]) {
            var z = {};
            ["zylinder", "leerlaufUpm", "nennUpm", "begrenzerUpm", "gaenge"].concat(FORM_FELDER).forEach(function (k) {
                if (bau[k] !== undefined) z[k] = bau[k];
            });
            FAHRT.gattung[bau.name] = z;
        }
        return bau.name;
    }
    // ═══════════════════════════════════════════════════════════════════════
    //  DER ANTRIEB AUS DEM FAHR-GESETZ (omen-klang-4) — Drehzahl, Gang und Last des Motors folgen dem Zustand der Fahrt, wie
    //  ihn vehicle-core je Bild rechnet (`fahrGesetz` → `fahrKraefte`), nicht einer geratenen Kurve. `fahr` ist der Fahr-Satz
    //  des Wagens (aEngine, aLeist, schlepp, vmax), `gas` der Tritt, den der Schritt faehrt (`throttle`).
    //   DAS GETRIEBE aus Gesetz und Form: das Gesetz kennt volles Moment bis vKnick = aLeist / aEngine und darueber volle
    //     Leistung — der ERSTE Gang erreicht die Nenn-Drehzahl (Leistungs-Spitze) bei vKnick, der LETZTE bei vmax (ein Wagen
    //     ist so uebersetzt, dass er seine Hoechst-Geschwindigkeit an der Leistungs-Spitze faehrt); die Gaenge dazwischen
    //     geometrisch (gleicher Drehzahl-Sprung je Gang). In Gang k: U/min = nenn · |v| / v_k.
    //   DAS MOMENT ist das des Gesetzes: netto zieht der Motor gas · min(aEngine, aLeist/|v|) − (1 − gas) · schlepp (genau die
    //     Terme von `fahrKraefte`); voll kann er in Gang k aLeist · min(1, U/min / nenn) / |v| (gleiches Moment unter der
    //     Nenn-Drehzahl, gleiche Leistung darueber). Der Quotient ist die LAST (Anteil am Volllast-Moment, im Schub negativ).
    //   DIE WAHL DES GANGS (Automatik): der hoechste Gang, der das Moment traegt (Last ≤ 1) und ueber der Ruckel-Grenze
    //     (1,5 · Leerlauf, GEWAEHLT) bleibt; traegt keiner (Vollgas ueber vKnick), der mit dem meisten Moment unter dem
    //     Begrenzer — so dreht der Wagen unter Vollgas bis an den Begrenzer und schaltet, und rollt bei 80 km/h im letzten Gang.
    //   DER SCHUB: ohne Gas und ueber der Wiedereinsetz-Drehzahl (1,2 · Leerlauf) schneidet die Einspritzung den Kraftstoff ab
    //     (`last` −1: der Koerper pumpt nur); darunter und im Stand haelt der Leerlauf-Regler (Last 0). Unter der Drehzahl des
    //     ersten Gangs am Leerlauf schleift die Kupplung: der Motor dreht im Leerlauf. Rueckwaerts der Rueckwaertsgang wie
    //     der erste.
    //  fahrtAntrieb(v, gas, fahr, gattung) → { upm, gang, moment, last }
    // ═══════════════════════════════════════════════════════════════════════
    var ANTRIEB = { ruckel: 1.5, wiederein: 1.2 };
    function fahrtAntrieb(v, gas, fahr, gattung) {
        var M = fahrtMotor(gattung), A = ANTRIEB, a = Math.abs(v), g = Math.max(0, Math.min(1, gas || 0));
        var leer = M.leerlaufUpm, nenn = M.nennUpm, begr = M.begrenzerUpm, n = Math.max(1, M.gaenge | 0);
        var stand = { upm: leer, gang: 0, moment: 0, last: g > 0.03 ? g : 0 };
        if (!(a > 0)) return stand;
        if (!fahr || !(fahr.aLeist > 0) || !(fahr.aEngine > 0) || !(fahr.vmax > 0))
            throw new Error("fahrtAntrieb: die Fahrt ohne Fahr-Gesetz (aLeist, aEngine, vmax) — keine Drehzahl");
        var vKnick = fahr.aLeist / fahr.aEngine, schlepp = fahr.schlepp > 0 ? fahr.schlepp : 0;
        var netto = g * Math.min(fahr.aEngine, fahr.aLeist / Math.max(0.1, a)) - (1 - g) * schlepp;
        // traegt der Fahr-Satz den Antriebsstrang (vehicle-core `antriebsStrang`), sind seine Gaenge die des Wagens
        var S = fahr.strang && fahr.strang.vN && fahr.strang.vN.length ? fahr.strang : null;
        if (S) { n = S.vN.length; nenn = S.nenn; }
        var vGang = function (k) { return S ? S.vN[k - 1] : n > 1 ? vKnick * Math.pow(fahr.vmax / vKnick, (k - 1) / (n - 1)) : fahr.vmax; };
        var voll = function (u) { return (fahr.aLeist * Math.min(1, u / nenn)) / Math.max(0.1, a); };
        var gang = 1, upm = (nenn * a) / vGang(1), last;
        if (v > 0) {
            var best = -1, bestL = Infinity;
            for (var k = n; k >= 1; k--) {
                var u = (nenn * a) / vGang(k), L = netto / voll(u);
                if (u > begr || u < A.ruckel * leer) continue;
                if (L <= 1) { best = k; bestL = L; break; }
                if (L < bestL) { best = k; bestL = L; }
            }
            if (best > 0) { gang = best; upm = (nenn * a) / vGang(best); }
            else if (upm > begr) { gang = 1; upm = begr; } // ueber dem Begrenzer im ersten (Rollen bergab im Stand-Gang)
        }
        upm = Math.min(begr, Math.max(leer, upm));
        var moment = netto / voll(upm);
        // die Last des Koerpers: gezuendet der Anteil am Volllast-Moment (≥ 0); im Schub ohne Kraftstoff −1
        if (g > 0.03) last = Math.max(0, Math.min(1, moment));
        else last = upm > A.wiederein * leer ? -1 : 0;
        return { upm: upm, gang: v > 0 ? gang : -1, moment: moment, last: last };
    }
    // lage = { v, vmax, gas (0..1), fahr (der Fahr-Satz), luft, gattung, medium, motor } → { upm, gang, moment, last, motorHz,
    // motorDb, rollDb, rollHz, gattung, zylinder } (motorHz: die Zuend-Folge, die der Koerper aus upm und seiner Form zuendet).
    // DER PEGEL des Motors am Bus ist EIN Bezug (FAHRT.motor.bezugDb): Last und Drehzahl hoert man aus dem Koerper selbst (die
    // Fuellung im Stoss, die Zahl der Stoesse) — bis omen-klang-4 hob eine geratene Kurve ihn mit dem Gas um 12 dB und mit der
    // Drehzahl um 6 dB.
    function fahrtMischung(lage) {
        var F = FAHRT, L = lage || {}, G = fahrtMotor(L.gattung);
        var R = L.medium === "wasser" ? F.wasser : F.abrollen;
        var zahl = function (x, d) { return typeof x === "number" && isFinite(x) ? x : d; };
        var v = zahl(L.v, 0), a = Math.abs(v);
        // DER ANTRIEB DER FAHRT (vehicle-core `strangTakt`, `lage.antrieb` = z.antrieb des Wagens): Drehzahl, Gang und Last
        // rechnet der Fahr-Schritt — der Klang folgt ihnen, das Schalten (der Einbruch der Drehzahl, die Last weg) hoert man so,
        // wie der Wagen schaltet. Ohne ihn rechnet `fahrtAntrieb` den Gang aus dem Tempo.
        var A = L.antrieb && typeof L.antrieb.upm === "number" && isFinite(L.antrieb.upm) ? L.antrieb : null;
        var an = L.motor === false ? { upm: G.leerlaufUpm, gang: 0, moment: 0, last: 0 }
            : A ? { upm: A.upm, gang: A.gang, moment: A.last, last: A.last, schaltet: !!A.schaltet, lader: A.lader || null }
            : fahrtAntrieb(v, zahl(L.gas, 0), L.fahr, G.name);
        var rollDb = L.luft || a < R.vMin ? -Infinity : R.refDb + 20 * R.exponent * Math.log10(a / R.vRef);
        return {
            upm: an.upm, gang: an.gang, moment: an.moment, last: an.last, schaltet: !!an.schaltet,
            // der Lader des Fahr-Schritts (vehicle-core `laderTakt`): Wellen-Drehzahl, Ladedruck, abgeblasene Ladung — der Körper pfeift
            // und bläst ab (null: Sauger, oder kein Fahr-Schritt)
            lader: an.lader ? { welleUpm: an.lader.welleUpm, druck: an.lader.druck, abblasen: an.lader.abblasen } : null,
            motorHz: (an.upm / 60) * (G.zylinder / 2), motorDb: F.motor.bezugDb,
            rollDb: rollDb, rollHz: R.hzBasis + R.hzProMs * a,
            gattung: G.name, zylinder: G.zylinder
        };
    }
    // fahrtStimme(ctx, ausgang) → { anwenden(lage, t), stop(t), zensus(), knoten } — die Stimme EINES Wagens: der KOERPER des
    // Motors (Prozessor "omen-motor", klang-motor.worklet.js, aus der Form `fahrtMotorBau`) → Gain, das Abrollen (Perioden-Welle)
    // → Bandpass → Gain. Pegel: dB am Bus fuer die Quelle mit RMS 1.
    // DIE WELLE DES ABROLLENS — EINMAL je Kontext (fahrtWelle(ctx)): die Teilton-Tafel (Saat-Phasen, ∝ 1/√k, auf RMS 1
    // geeicht), die Welle laeuft ohne Normalisierung. Ihr Bau (1024 Teiltoene → die band-begrenzten Tafeln des Browsers)
    // trug beim Aufsitzen 6,3 ms in EINEM Bild (Radeon, diag-klang-zensus --takt); der Wirt backt sie im Leerlauf vor.
    var wellen = new WeakMap();
    function fahrtWelle(ctx) {
        var w = wellen.get(ctx);
        if (w) return w;
        var R = FAHRT.abrollen, n = R.teiltoene, re = new Float32Array(n + 1), im = new Float32Array(n + 1), rnd = umweltRng(R.saat), summe = 0;
        for (var k = 1; k <= n; k++) {
            var amp = 1 / Math.sqrt(k), ph = rnd() * 2 * Math.PI;
            re[k] = amp * Math.cos(ph);
            im[k] = amp * Math.sin(ph);
            summe += amp * amp;
        }
        var eich = 1 / Math.sqrt(summe / 2);
        for (var j = 1; j <= n; j++) { re[j] *= eich; im[j] *= eich; }
        w = ctx.createPeriodicWave(re, im, { disableNormalization: true });
        wellen.set(ctx, w);
        return w;
    }
    // DER KOERPER entsteht im ersten Ziel, in dem ein Motor klingt (das Ruderboot rechnet keinen) UND der Prozessor im Kontext
    // steht — auch in einer Stimme, die vor dem Laden gebaut wurde (sie schweigt bis dahin). Es gibt KEINE zweite Rechnung des
    // Motors (omen-klang-3): bis hier klang ohne Prozessor die Fourier-Tafel (`fahrtZuendWelle`, ein Oszillator mit Endrohr und
    // Tiefpass) — ein stiller Zwilling, den jeder Pruefer ohne `addModule` las.
    var WEG_NULL = { d: 0, pan: 0, boden: null };
    function fahrtStimme(ctx, ausgang) {
        var F = FAHRT, R = F.abrollen, knoten = new WeakSet(), letzte = null, an = true, gattung = null;
        var dbZuGain = function (db) { return db === -Infinity ? 0 : Math.pow(10, db / 20); };
        var ton = Math.pow(2, F.schwelle.cent / 1200) - 1, farbe = Math.pow(2, F.schwelle.oktave) - 1, pegel = Math.pow(10, F.schwelle.db / 20) - 1;
        var still = Math.pow(10, UMWELT.hoerschwelleDb / 20); // der Boden: die Hoerschwelle am Welt-Bus
        var t0 = ctx.currentTime;
        var motorG = ctx.createGain(), koerper = null, kUpm = null, kLast = null, kDop = null, kWelle = null, kLade = null, kAbbl = null;
        // DER WEG der Stimme (Motor und Abrollen): gerade und vom Boden gespiegelt (eine Verzoegerung, ein Pegel) in den Weg des
        // Raum-Gesetzes (`raumWeg`: die Luft nach ISO 9613-1 samt Sperre, die Seiten des Kopfs) — je Stimme 15 Knoten
        var wegEin = ctx.createGain(), bodenD = ctx.createDelay(0.02), bodenG = ctx.createGain(), weg = raumWeg(ctx, { d: 1 }, 0).setzen({ d: 0 });
        bodenG.gain.value = 0;
        wegEin.connect(weg.eingang);
        wegEin.connect(bodenD);
        bodenD.connect(bodenG);
        bodenG.connect(weg.eingang);
        weg.ausgang.connect(ausgang);
        motorG.gain.value = 0;
        motorG.connect(wegEin);
        // gebaut mit dem Bau der Gattung dieser Lage (eine Nachricht vor dem ersten Takt kaeme zu spaet)
        var koerperBauen = function (name) {
            gattung = fahrtMotor(name).name;
            koerper = new AudioWorkletNode(ctx, "omen-motor", { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [1],
                processorOptions: { bau: fahrtMotorBau(gattung), saat: 1 + Math.floor(umweltRng(Math.floor(ctx.currentTime * 1000) + 1)() * 1e6) } }); // die Saat des Körpers aus dem Samen-Kern (E1)
            kUpm = koerper.parameters.get("upm");
            kLast = koerper.parameters.get("last");
            kDop = koerper.parameters.get("doppler");
            kWelle = koerper.parameters.get("welle");
            kLade = koerper.parameters.get("lade");
            kAbbl = koerper.parameters.get("abblasen");
            koerper.connect(motorG);
        };
        // wechselt die Gattung (`lage.gattung`), baut der Prozessor die neue Form
        var gattungSetzen = function (name) {
            var G = fahrtMotor(name);
            if (gattung === G.name) return;
            gattung = G.name;
            koerper.port.postMessage({ bau: fahrtMotorBau(G.name) });
        };
        var schaltBis = -1, upmAlt = 0;
        var roll = ctx.createOscillator(), band = ctx.createBiquadFilter(), rollG = ctx.createGain();
        roll.setPeriodicWave(fahrtWelle(ctx));
        roll.frequency.value = R.grundHz;
        band.type = "bandpass";
        band.Q.value = R.q;
        rollG.gain.value = 0;
        roll.connect(band);
        band.connect(rollG);
        rollG.connect(wegEin);
        // DIE HUFE (lage.gespann, `fahrtGespann`): je Aufsatz ein Puffer (`hufAudio`) zur Zeit der Fussfolge (`hufTakt`, vorlaufS
        // voraus geplant), sein Doppler als Rate, ueber denselben Weg zum Ohr wie Motor und Rad; das Geschirr je Takt und Tier
        var hufG = ctx.createGain(), hufSt = null, hufAus = [], hufNeu = { frei: true }, pHufG = hufG.gain, hufZahl = 0;
        hufG.gain.value = 0;
        hufG.connect(wegEin);
        var hufSpielen = function (G, m, zeit) {
            if (!hufSt) hufSt = { p: 0, t: zeit };
            if (hufSt.t < zeit) hufSt.t = zeit; // (eine Luecke im Takt holt nie nach: der Tritt von gestern klingt nicht)
            hufNeu.frei = true;
            var tritte = hufTakt(hufSt, G, zeit + HUF.vorlaufS, hufAus);
            for (var i = 0; i < tritte.length; i++) {
                var T = tritte[i], b = hufAudio(ctx, G, (T.tier * 5 + T.bein * 3 + hufZahl) % HUF.spielarten, hufNeu);
                hufZahl++;
                if (b) hufQuelle(b, m.doppler, T.t);
                if (T.bein === 0 && G.geschirr && (b = hufAudio(ctx, G, "geschirr", hufNeu))) hufQuelle(b, m.doppler, T.t + 0.03);
            }
        };
        var hufQuelle = function (b, rate, t) {
            var q = ctx.createBufferSource();
            q.buffer = b;
            q.playbackRate.value = rate;
            q.connect(hufG);
            q.start(t);
            q.onended = function () { q.disconnect(); };
        };
        var medium = "land", erst = true, pBodenD = bodenD.delayTime, pBodenG = bodenG.gain, wegAlt = null;
        // die Ziele der Stimme, einmal gegriffen (je Griff ein Weg durch die Bindung des Browsers)
        var pRoll = roll.frequency, pMotor = motorG.gain, pBand = band.frequency, pRollG = rollG.gain;
        knoten.add(roll);
        roll.start(t0);
        return {
            knoten: knoten,
            anwenden: function (lage, t) {
                if (!an) return;
                var zeit = typeof t === "number" ? t : ctx.currentTime, m = (letzte = fahrtImOhr(lage));
                var kNeu = !koerper && m.motorDb > -Infinity && motorBereit.has(ctx);
                if (kNeu) koerperBauen(m.gattung);
                else if (koerper) gattungSetzen(m.gattung);
                var md = lage && lage.medium === "wasser" ? "wasser" : "land";
                if (md !== medium) band.Q.value = (md === "wasser" ? F.wasser : R).q;
                medium = md;
                // DER KOERPER: Drehzahl ohne Doppler (er traegt ihn selbst als Zeit), die Last, der Doppler; im ersten Ziel stehen
                // sie sofort (omen-klang-1: kein Gleiten vom Ruhe-Wert). BEIM SCHALTEN bricht die Drehzahl ein statt zu springen:
                // faellt das Ziel um mehr als 12 % unter Gas, nimmt das Getriebe fuer schalten.sek Last weg, die Drehzahl faellt
                // mit der Rampe des Schaltens
                if (koerper) {
                    // (der Fahr-Schritt schaltet selbst — `m.schaltet`: dann traegt er Drehzahl und Last durch den Wechsel)
                    if (!kNeu && !m.schaltet && !(lage && lage.antrieb) && m.upm < 0.88 * upmAlt && m.last > 0) schaltBis = zeit + F.schalten.sek;
                    upmAlt = m.upm;
                    var imSchalten = zeit < schaltBis;
                    if (kNeu) { kUpm.setValueAtTime(m.upm, zeit); kDop.setValueAtTime(m.doppler, zeit); kLast.setValueAtTime(m.last, zeit); }
                    ziel(kUpm, m.upm, zeit, imSchalten ? F.schalten.tauSek : F.rampeSek, ton);
                    ziel(kDop, m.doppler, zeit, F.rampeSek, ton);
                    ziel(kLast, imSchalten ? F.schalten.last : m.last, zeit, F.rampeSek / 2, 0.02);
                    // der Lader (ohne ihn Null: der Körper schweigt dort); ein Prozessor ohne diese Parameter (alter Stand im Zwischenspeicher) fehlt sie
                    var LD = m.lader || { welleUpm: 0, druck: 0, abblasen: 0 };
                    if (kWelle) { ziel(kWelle, LD.welleUpm, zeit, F.rampeSek, ton); ziel(kLade, LD.druck, zeit, F.rampeSek, 0.02); ziel(kAbbl, LD.abblasen, zeit, F.rampeSek / 2, 0.02); }
                }
                if (erst) { erst = false; pRoll.setValueAtTime(R.grundHz * m.doppler, zeit); pBand.setValueAtTime(m.rollHz, zeit); }
                ziel(pRoll, R.grundHz * m.doppler, zeit, F.rampeSek, ton);
                ziel(pMotor, dbZuGain(m.motorDb), zeit, F.rampeSek, pegel, still);
                ziel(pBand, m.rollHz, zeit, F.rampeSek, farbe);
                ziel(pRollG, dbZuGain(m.rollDb), zeit, F.rampeSek, pegel, still);
                ziel(pHufG, dbZuGain(m.hufDb), zeit, F.rampeSek, pegel, still);
                if (m.gespann && m.hufDb > -Infinity) hufSpielen(m.gespann, m, zeit);
                else hufSt = null;
                // der Weg nur, wo er sich hoerbar aendert (FAHRT.weg: der Abstand um 3 %, die Seite um 0,03, die Sperre um 5 cm, die
                // Luft um 0,5 K) — je Stimme 14 Ziele, sonst je Bild; die Rampe der Stimme traegt den Weg dazwischen
                var Wg = m.weg || WEG_NULL, bd = Wg.boden, A = wegAlt, FW = F.weg;
                if (!A || Math.abs((Wg.d || 0) - A.d) > FW.d * Math.max(1, A.d) || Math.abs((Wg.pan || 0) - A.pan) > FW.pan ||
                    Math.abs((Wg.sperreM != null ? Wg.sperreM : -1) - A.sperreM) > FW.sperreM || Math.abs((Wg.temperatur || 0) - A.temperatur) > FW.temperatur) {
                    wegAlt = { d: Wg.d || 0, pan: Wg.pan || 0, sperreM: Wg.sperreM != null ? Wg.sperreM : -1, temperatur: Wg.temperatur || 0 };
                    weg.setzen(Wg, zeit, F.rampeSek);
                    ziel(pBodenD, bd ? Math.min(0.019, bd.verzug) : 0, zeit, F.rampeSek, ton);
                    ziel(pBodenG, bd ? bd.pegel : 0, zeit, F.rampeSek, pegel);
                }
            },
            stop: function (t) {
                if (!an) return;
                an = false;
                var zeit = typeof t === "number" ? t : ctx.currentTime;
                [motorG, rollG, hufG].forEach(function (g) { g.gain.cancelScheduledValues(zeit); g.gain.setTargetAtTime(0, zeit, F.abklangSek); });
                var wegKnoten = [wegEin, bodenD, bodenG].concat(weg.knoten);
                if (koerper) {
                    var k = koerper;
                    setTimeout(function () { k.port.postMessage({ aus: true }); try { k.disconnect(); } catch (_e) {} }, 1000 * 8 * F.abklangSek + 50);
                }
                roll.stop(zeit + 8 * F.abklangSek);
                roll.onended = function () { [roll, band, rollG, motorG, hufG].concat(wegKnoten).forEach(function (nd) { try { nd.disconnect(); } catch (_e) {} }); };
            },
            zensus: function () {
                return { name: "fahrt", gesetz: "klang:FAHRT", an: an, quellen: an ? 1 + (koerper ? 1 : 0) : 0, koerper: !!koerper,
                         gattung: gattung, upm: letzte ? letzte.upm : null, motorHz: letzte ? letzte.motorHz : null,
                         motorDb: letzte ? letzte.motorDb : null, rollDb: letzte ? letzte.rollDb : null, hufDb: letzte ? letzte.hufDb : null, tritte: hufZahl };
            }
        };
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  DAS OHR DER FAHRT (klang.K4 Staffel 2, rein additiv) — die Stimme eines Wagens am Ohr eines Hoerers.
    //   DIE LAUFZEIT (Koordinator 6.12., „der Doppler und die Ferne“): was jetzt am Ohr ankommt, verliess den Wagen um τ frueher,
    //     dort, wo er damals war — |D + v·τ| = c·τ (D vom Wagen jetzt zum Ohr, v sein Tempo): τ = (D·v + √((D·v)² + (c² − v²)·|D|²))
    //     / (c² − v²). Lage, Richtung und Abstand gelten am Ort der Aussendung (r = c·τ): der Ton faellt erst, wenn der Schall der
    //     Vorbeifahrt das Ohr erreicht. Bis hier galt der Ort von jetzt (bei 200 km/h und 20 m Abstand 3 m daneben).
    //   DOPPLER aus der Relativ-Geschwindigkeit laengs der Sichtlinie der Aussendung: f' = f · (c + v_ohr·û) / (c − v_quelle·û),
    //     û die Einheit von der Quelle zum Ohr — naehert sich einer dem anderen, steigt der Ton; er traegt jede
    //     Frequenz der Stimme (Zuend-Folge, Filter, Teiltoene und Band des Abrollens).
    //   ABSTAND wie jede Punkt-Quelle: −20·log10(r/dMin) ab dMin (1/r), jenseits der Hoerweite schweigt der Wagen.
    //   DER BODEN: der Schall kommt zweimal — gerade und vom Boden gespiegelt (die Spiegel-Quelle unter dem Grund, Zwei-Strahl-
    //     Modell): der zweite Weg r₂ = √(ρ² + (h_Ohr + h_Quelle)²) gegen r₁ = √(ρ² + (h_Ohr − h_Quelle)²), um (r₂ − r₁)/c spaeter und
    //     um Q · r₁/r₂ leiser. Q die Spiegelung des harten Grunds (Asphalt, Pflaster; GEWAEHLT 0,95, der weiche Boden traegt eine
    //     Impedanz, die hier nicht gerechnet wird), die Hoehen GEWAEHLT: die Quelle 0,5 m (Reifen und Muendung), das Ohr 1,6 m. Der
    //     Kamm der beiden wandert mit dem Abstand: das Rauschen der Vorbeifahrt „phast“.
    //   Sitzt das Ohr im Wagen (ohr === quelle), klingt er wie im Sattel: Faktor 1, 0 dB.
    //  fahrtImOhr(lage) = fahrtMischung(lage) am Ohr (lage.doppler, lage.dDb; lage.motor false: kein Fahrer, der
    //  Motor schweigt) — ohne diese Felder byte-gleich der Mischung.
    // ═══════════════════════════════════════════════════════════════════════
    // c: die Bezugs-Luft des Raum-Gesetzes (`schallC`, 20 °C) fuer Leser ohne Lage (die Druckwelle); am Ohr gilt die Luft
    // des Orts (ohr.temperatur) — bis klang-leib ein eigenes c = 343
    var FAHRT_OHR = { c: schallC(), dMin: 4, hoerweiteM: 160, quelleHoeheM: 0.5, ohrHoeheM: 1.6, bodenQ: 0.95 };
    // quelle, ohr = { x, y, z, vx, vy, vz, hoehe? (m ueber dem Grund) }, ohr.temperatur (°C) → { doppler, dDb, d (der Weg der
    // Aussendung, m), verzug (τ, s), rx, rz (vom Ort der Aussendung zum Ohr, waagrecht), boden: { verzug (s), pegel } | null }
    function fahrtAmOhr(quelle, ohr) {
        var O = FAHRT_OHR, q = quelle || {}, o = ohr || {};
        if (q === o) return { doppler: 1, dDb: 0, d: 0, verzug: 0, rx: 0, rz: 0, boden: null };
        var w = function (x) { return typeof x === "number" && isFinite(x) ? x : 0; };
        var dx = w(o.x) - w(q.x), dy = w(o.y) - w(q.y), dz = w(o.z) - w(q.z), d0 = Math.hypot(dx, dy, dz), c = schallC(o.temperatur);
        if (!(d0 < O.hoerweiteM)) return { doppler: 1, dDb: -Infinity, d: d0, verzug: d0 / c, rx: dx, rz: dz, boden: null };
        var vx = w(q.vx), vy = w(q.vy), vz = w(q.vz), Dv = dx * vx + dy * vy + dz * vz, a = c * c - (vx * vx + vy * vy + vz * vz);
        var tau = a > 1 ? (Dv + Math.sqrt(Dv * Dv + a * d0 * d0)) / a : d0 / c;
        var rx = dx + vx * tau, ry = dy + vy * tau, rz = dz + vz * tau, d = Math.hypot(rx, ry, rz), n = d > 1e-6 ? 1 / d : 0;
        var vq = (vx * rx + vy * ry + vz * rz) * n, vo = -(w(o.vx) * rx + w(o.vy) * ry + w(o.vz) * rz) * n;
        var rho = Math.hypot(rx, rz), hq = q.hoehe > 0 ? q.hoehe : O.quelleHoeheM, ho = o.hoehe > 0 ? o.hoehe : O.ohrHoeheM;
        var r1 = Math.hypot(rho, ho - hq), r2 = Math.hypot(rho, ho + hq);
        return { doppler: (c + vo) / Math.max(1, c - vq), dDb: -20 * Math.log10(Math.max(d, O.dMin) / O.dMin), d: d, verzug: tau, rx: rx, rz: rz,
                 boden: { verzug: (r2 - r1) / c, pegel: (O.bodenQ * r1) / r2 } };
    }
    function fahrtImOhr(lage) {
        var L = lage || {}, m = fahrtMischung(L);
        var k = typeof L.doppler === "number" && isFinite(L.doppler) && L.doppler > 0 ? L.doppler : 1;
        var dDb = typeof L.dDb === "number" && !isNaN(L.dDb) ? L.dDb : 0;
        m.doppler = k;
        m.motorHz *= k;
        m.rollHz *= k;
        m.motorDb = L.motor === false ? -Infinity : m.motorDb + dDb;
        m.rollDb += dDb;
        // die Hufe des Gespanns (`lage.gespann`, `fahrtGespann`): ihr Pegel am Ohr — ohne Gespann schweigen sie
        m.gespann = L.gespann && L.gespann.zahl > 0 ? L.gespann : null;
        m.hufDb = m.gespann ? HUF.db + dDb : -Infinity;
        // DER WEG ZUM OHR (lage.weg: { d, pan, temperatur, feuchte, sperreM, boden } des Wirts) — die Luft, die Sperre, der Boden
        // und die Seiten des Kopfs (`raumWeg`); ohne ihn klingt die Stimme ohne Weg (im Sattel, das Lab)
        m.weg = L.weg && typeof L.weg === "object" ? L.weg : null;
        return m;
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  DER HUF (Koordinator 6.12., „Hufe und Klauen hoeren“) — der Aufschlag eines Fusses aus Masse, Huf und Grund, kein Muster.
    //   DER KONTAKT als Feder-Masse: die Masse des Beins unter dem Gelenk m (HUF.beinAnteil der Masse des Tiers, GEWAEHLT) trifft
    //     mit v_auf (GEWAEHLT 0,4 m/s + 0,1 · Tempo) auf die Steife k aus Horn und Grund in Reihe; die Kraft ist eine Halbwelle der
    //     Dauer τ = π·√(m/k) mit dem Stoss m·v_auf, abgestrahlt wird ihre Ableitung (dF/dt: der Grund als Kolben). Die Steifen:
    //       das Horn k = E_Horn · A / h (E des nassen Horns ≈ 0,4 GPa, GEWAEHLT die Groessenordnung; A die tragende Wand, h ihre
    //       Tiefe), der Grund als starrer Stempel auf dem Halbraum k = 2·E·a/(1 − ν²) (Boussinesq; a der Halbmesser des Hufs ∝ M^⅓):
    //       Pflaster (Granit E ≈ 50 GPa), Erde (verdichtet ≈ 20 MPa), Schnee (≈ 1 MPa) — GEWAEHLT die Groessenordnung je Stoff.
    //     Huf auf Pflaster: τ ≈ 0,9 ms (ein Klopfen um 1 kHz), auf Erde ≈ 4,5 ms (ein dumpfer Schlag um 200 Hz), auf Schnee ≈ 20 ms.
    //   DAS EISEN (Huf mit Eisen nach Epoche, `huf: "eisen"`): das Eisen (HUF.eisen.kg) trifft zuerst, Stahl auf dem Grund in Reihe —
    //     auf Pflaster in Mikrosekunden: ein heller Klick; und es klingt: die Biege-Moden des freien Stabs (Rayleigh: f_n ∝ (β_n L)²,
    //     β_n L = 4,730 · 7,853 · 10,996 · 14,137) aus seinem Mass (GEWAEHLT 0,30 m × 22 × 8 mm, E 200 GPa, ρ 7 850), gedaempft durch
    //     die Naegel im Horn (Q GEWAEHLT 25), angeregt mit dem Spektrum seines Stosses an der Mode (Halbwelle: |S(f)| ∝ cos(πfτ) /
    //     (1 − (2fτ)²)) — auf Erde, wo der Stoss lang ist, klingt es kaum.
    //   DIE KLAUE (Rind, Ren, Wasserbueffel): zwei Zehen, je die halbe Masse, um 2 ms versetzt (GEWAEHLT), ohne Eisen.
    //   DER GRUND: Erde streut ein Rauschen unter 1,5 kHz ueber den Stoss (GEWAEHLT −12 dB), Schnee knirscht — die Koerner brechen
    //     waehrend des Einsinkens (Rausch-Stoesse 1–5 kHz ueber 3·τ, GEWAEHLT).
    //   DAS GESCHIRR je Schritt-Zyklus und Tier (nur wo billig): das Kummet der Pferde klirrt (Kette und Ringe: drei Moden 2,3 /
    //     5,1 / 8,4 kHz, Q 60), das Joch der Ochsen knarzt (Holz auf Holz: Reib-Stoesse um 400 Hz) — GEWAEHLT, 18 dB unter dem Huf.
    //  Jeder Aufschlag ist ein Puffer (je Art, Grund, Masse vier Spielarten der Saat), die Stimme der Fahrt spielt ihn zu den
    //  Zeiten der Fussfolge (`fahrtStimme`, `lage.gespann`) ueber denselben Weg zum Ohr wie Motor und Rad (Doppler als Rate,
    //  1/r, Luft, Boden, Kopf).
    // ═══════════════════════════════════════════════════════════════════════
    // prettier-ignore
    var HUF = {
        beinAnteil: 0.01, vAuf: [0.4, 0.1],
        horn: { E: 0.4e9, A: 0.002, h: 0.012 },          // die tragende Wand des 500-kg-Pferds (A ∝ M^⅔)
        a500: 0.06, nu: 0.3,                              // der Halbmesser des Hufs beim 500-kg-Tier, Querzahl des Grunds
        grund: { pflaster: { E: 5e10 }, erde: { E: 2e7, streu: 0.25 }, schnee: { E: 1e6, knirsch: 0.5 } },
        eisen: { kg: 0.4, E: 2e11, rho: 7850, L: 0.3, b: 0.022, d: 0.008, q: 25, aKontakt: 0.0015, moden: [4.730, 7.853, 10.996, 14.137] },
        klaue: { versatzS: 0.002 },
        geschirr: { kummet: { hz: [2300, 5100, 8400], q: 60, db: -34 }, joch: { hz: 400, sek: 0.08, db: -24 } },
        // die Anspannung des Gespanns (vehicle-core `gespannVon`) → was klingt: das Kummet und der Saumsattel tragen Ketten und
        // Ringe, Joch und Jochsattel Holz auf Holz; die Sele des Rens ist Leder (still)
        geschirrVon: { kummet: "kummet", saumsattel: "kummet", joch: "joch", jochsattel: "joch" },
        // der Grund unter dem Wagen (der Stoff der Welt, stamm `_kontaktStoffAt`): fester Grund klingt wie Pflaster, der weiche
        // wie Erde; Schnee, wo die Decke traegt (ab schneeM Tiefe des Tritts)
        hart: { stein: 1, eis: 1, holz: 1, eisen: 1, stahl: 1, bronze: 1, quarz: 1, blech: 1, knochen: 1 }, schneeM: 0.02,
        // der Pegel: dB am Bus fuer den Puffer (Bezug `hufBezug`, ±1) in dMin der Fahrt — GEWAEHLT −6: der Gipfel des Klackens
        // eines beschlagenen Hufs auf Pflaster in 4 m bei −6 dB (Raum ueber den anderen Stimmen); vier Pferde im Schritt (11 Tritte
        // je s) tragen so im Mittel −33 dB, der Wagen bei 50 km/h −16 — die Klaue auf Erde −59
        db: -6,
        // die Bein-Laenge, wo das Gespann noch keinen Leib traegt: die Huefte ueber der Sohle je Widerrist, GEMESSEN am Guss der
        // sieben Zugtiere (bauTier: Pferd 1,335 / 1,58, Rind 1,14 / 1,41, Esel 0,878 / 1,04 — 0,81 … 0,86)
        beinJeWiderrist: 0.84,
        // geplant wird vorlaufS voraus (die Stimme der Stadt hoert jedes zweite Bild), je anwenden hoechstens EIN neuer Puffer
        sek: 0.15, spielarten: 4, vorlaufS: 0.15
    };
    // die Federn in Reihe
    function hufReihe(a, b) { return 1 / (1 / a + 1 / b); }
    // der Aufschlag EINES Fusses als Puffer (Float32Array, sr Proben je s): art "eisen" | "horn" | "klaue", grund "pflaster" | "erde"
    // | "schnee", masseKg des Tiers, tempo (m/s), saat
    function hufPuffer(sr, art, grund, masseKg, tempo, saat) {
        var H = HUF, G = H.grund[grund] || H.grund.erde, M = masseKg > 0 ? masseKg : 500, rnd = umweltRng(saat || 1);
        var n = Math.round(H.sek * sr), kraft = new Float64Array(n + 1), skal = Math.pow(M / 500, 1 / 3), t0 = 0.002;
        var a = H.a500 * skal, kGrund = (2 * G.E * a) / (1 - H.nu * H.nu);
        var kHorn = (H.horn.E * H.horn.A * skal * skal) / (H.horn.h * skal);
        var vAuf = (H.vAuf[0] + H.vAuf[1] * (tempo > 0 ? tempo : 0)) * (0.9 + 0.2 * rnd());
        // eine Halbwelle der Kraft ab ta (s), Dauer tau, Stoss J — je Probe ihr Mittel ueber das Intervall (auch kuerzer als eine Probe)
        var stoss = function (ta, tau, J) {
            var F0 = (Math.PI * J) / (2 * tau), i0 = Math.floor(ta * sr), i1 = Math.min(n, Math.ceil((ta + tau) * sr));
            for (var i = i0; i <= i1; i++) {
                var u = Math.max(0, i / sr - ta), v = Math.min(tau, (i + 1) / sr - ta);
                if (v > u) kraft[i] += ((F0 * tau) / Math.PI) * (Math.cos((Math.PI * u) / tau) - Math.cos((Math.PI * v) / tau)) * sr;
            }
        };
        var mBein = H.beinAnteil * M, zehen = art === "klaue" ? 2 : 1, i, j;
        for (var z = 0; z < zehen; z++) {
            var m = mBein / zehen, k = hufReihe(kHorn / zehen, kGrund / zehen), tau = Math.PI * Math.sqrt(m / k), tz = t0 + z * H.klaue.versatzS * (0.8 + 0.4 * rnd());
            stoss(tz, tau, m * vAuf);
            // der Grund: Erde streut (ein Rauschen der Kraft unter 1,5 kHz ueber den Stoss), Schnee knirscht (Koerner brechen)
            var Fm = (m * vAuf) / tau, iz = Math.round(tz * sr), lp = 0, kl = 1 - Math.exp((-2 * Math.PI * 1500) / sr);
            if (G.streu) for (j = 0; j < 3 * tau * sr && iz + j < n; j++) {
                lp += kl * (rnd() * 2 - 1 - lp);
                kraft[iz + j] += G.streu * Fm * lp * Math.exp(-j / (tau * sr));
            }
            if (G.knirsch) for (var b = 0; b < 12; b++) {
                var tb = iz + Math.round(rnd() * 3 * tau * sr), fb = 1000 + 4000 * rnd(), ab = G.knirsch * Fm * (0.3 + rnd());
                for (j = 0; j < 0.003 * sr && tb + j < n; j++) kraft[tb + j] += ab * Math.sin((2 * Math.PI * fb * j) / sr) * Math.exp(-j / (0.0008 * sr)) * (rnd() * 2 - 1);
            }
        }
        // das Eisen: der erste Stoss Stahl auf Grund, dann seine Moden (die Kraft der Mode: der Gipfel des Stosses × sein Spektrum dort)
        if (art === "eisen") {
            // die Beruehrung des Eisens mit dem Grund: auf wenigen Spitzen der rauen Flaechen zuerst (Hertz k = 2·E*·a, a GEWAEHLT
            // 1,5 mm) — auf Pflaster ein Klacken von ~0,2 ms, auf Erde traegt der weiche Grund
            var E = H.eisen, Es = 1 / ((1 - H.nu * H.nu) / E.E + (1 - H.nu * H.nu) / G.E);
            var kE = hufReihe(2 * Es * E.aKontakt, kGrund), tE = Math.PI * Math.sqrt(E.kg / kE), JE = E.kg * vAuf;
            stoss(t0, tE, JE);
            var I = (E.b * Math.pow(E.d, 3)) / 12, rA = E.rho * E.b * E.d, f1 = Math.sqrt((E.E * I) / (rA * Math.pow(E.L, 4))) / (2 * Math.PI), ie = Math.round(t0 * sr);
            E.moden.forEach(function (bl) {
                var f = f1 * bl * bl, x = 2 * f * tE, S = Math.abs(Math.abs(x - 1) < 1e-3 ? Math.PI / 4 : Math.cos(Math.PI * f * tE) / (1 - x * x));
                if (f > 0.45 * sr) return;
                var amp = ((Math.PI * JE) / (2 * tE)) * S * (0.8 + 0.4 * rnd()), abkl = E.q / (Math.PI * f), ph = rnd() * 2 * Math.PI;
                // der gedaempfte Sinus als Rekursion (zwei Pole): je Probe zwei Multiplikationen statt sin und exp
                var r = Math.exp(-1 / (abkl * sr)), w = (2 * Math.PI * f) / sr, c2 = 2 * r * Math.cos(w), y1 = amp * Math.sin(ph - w) / r, y2 = (amp * Math.sin(ph - 2 * w)) / (r * r);
                for (var q = 0; q < n - ie; q++) { var yq = c2 * y1 - r * r * y2; kraft[ie + q] += yq; y2 = y1; y1 = yq; }
            });
        }
        // abgestrahlt wie ein Kolben vom Halbmesser des Hufs: unter ka = 1 die Ableitung der Kraft, darueber flach (ein Tiefpass
        // erster Ordnung bei c/(2πa) auf dF/dt) — auf das 500-kg-Pferd ohne Eisen auf Pflaster im Schritt bezogen (`hufBezug`)
        var aus = new Float32Array(n), bz = hufBezug(sr), kr = 1 - Math.exp((-2 * Math.PI * (schallC() / (2 * Math.PI * a))) / sr), y = 0;
        for (i = 0; i < n; i++) {
            y += kr * ((kraft[i] - (i ? kraft[i - 1] : 0)) * sr - y);
            aus[i] = y / bz;
        }
        return aus;
    }
    // der Bezug des Pegels: der Gipfel der Kraft des 500-kg-Pferds ohne Eisen auf Pflaster bei 1,5 m/s mal 2π · c/(2πa) (der
    // Gipfel seiner Abstrahlung ueber dem Knick des Kolbens) — Puffer im Bereich ±1
    function hufBezug() {
        var H = HUF, k = hufReihe((H.horn.E * H.horn.A) / H.horn.h, (2 * H.grund.pflaster.E * H.a500) / (1 - H.nu * H.nu));
        var m = H.beinAnteil * 500, tau = Math.PI * Math.sqrt(m / k), J = m * (H.vAuf[0] + 1.5 * H.vAuf[1]);
        return ((Math.PI * J) / (2 * tau)) * (schallC() / H.a500);
    }
    // das Geschirr je Schritt-Zyklus: "kummet" (Kette und Ringe) | "joch" (Holz auf Holz) — ein leiser Puffer
    function geschirrPuffer(sr, art, saat) {
        var C = HUF.geschirr, rnd = umweltRng(saat || 7), n = Math.round(0.2 * sr), aus = new Float32Array(n), i;
        if (art === "joch") {
            var bp = new Float32Array(3), y1 = 0, y2 = 0, w = (2 * Math.PI * C.joch.hz) / sr, r = 0.995;
            for (i = 0; i < C.joch.sek * sr; i++) {
                var x = (rnd() * 2 - 1) * (rnd() < 0.15 ? 1 : 0.1), y = x + 2 * r * Math.cos(w) * y1 - r * r * y2;
                y2 = y1; y1 = y; aus[i] = y * Math.sin((Math.PI * i) / (C.joch.sek * sr));
            }
        } else
            C.kummet.hz.forEach(function (f, k) {
                // (der gedaempfte Sinus als Rekursion, wie die Moden des Eisens)
                var t0 = Math.round(rnd() * 0.04 * sr), abkl = C.kummet.q / (Math.PI * f), ph = rnd() * 6.283, A = 0.5 / (k + 1);
                var r = Math.exp(-1 / (abkl * sr)), w = (2 * Math.PI * f) / sr, c2 = 2 * r * Math.cos(w), y1 = (A * Math.sin(ph - w)) / r, y2 = (A * Math.sin(ph - 2 * w)) / (r * r);
                for (i = 0; i + t0 < n; i++) {
                    var yk = c2 * y1 - r * r * y2;
                    aus[t0 + i] += yk;
                    y2 = y1;
                    y1 = yk;
                }
            });
        // der Gipfel auf den Pegel der Zeile (dB unter dem Bezug des Hufs)
        var mx = 0, g;
        for (i = 0; i < n; i++) mx = Math.max(mx, Math.abs(aus[i]));
        g = mx > 0 ? Math.pow(10, (art === "joch" ? C.joch : C.kummet).db / 20) / mx : 0;
        for (i = 0; i < n; i++) aus[i] *= g;
        return aus;
    }
    // DIE FUSSFOLGE: die Aufsaetze eines Tiers zwischen den Phasen p0 und p1 (rad, ungefaltet) des Takts — Bein i setzt auf, wo
    // p + folge[i] den Beginn des Stands (π, tetrapoda GANG_FOLGE) kreuzt → [{ bein, p }]
    function hufAufsaetze(p0, p1, folge, aus) {
        var o = aus || [];
        o.length = 0;
        for (var i = 0; i < folge.length; i++) {
            var z = Math.PI - folge[i], k = Math.ceil((p0 - z) / (2 * Math.PI));
            for (var p = z + 2 * Math.PI * k; p < p1; p += 2 * Math.PI) if (p >= p0) o.push({ bein: i, p: p });
        }
        return o;
    }
    // der Grund des Hufs aus dem Stoff unter dem Wagen und der Tiefe des Tritts in der Schnee-Decke (m)
    function hufGrund(stoff, schneeM) {
        return schneeM > HUF.schneeM ? "schnee" : HUF.hart[stoff] ? "pflaster" : "erde";
    }
    // DAS GESPANN DER LAGE (der Wirt reicht es der Stimme, `lage.gespann`): aus dem Gespann des Wagens (vehicle-core `gespannVon`:
    // Zahl, Masse, Huf, Anspannung), dem Gang seiner Tiere (tetrapoda `gangSchritt` an Tempo und Bein-Laenge: Takt omega, Fussfolge)
    // und dem Grund (`hufGrund`); phaseJe = der Versatz des Takts je Tier (stamm VERKEHR_GESPANN.phaseJeTier, wie ihr Bild). aus =
    // ein Objekt zum Wiederverwenden. → aus | null (ohne Tier)
    function fahrtGespann(gs, gang, grund, phaseJe, aus) {
        if (!gs || !(gs.zahl > 0)) return null;
        var o = aus || {};
        o.zahl = gs.zahl;
        o.kg = gs.kg > 0 ? gs.kg : 500;
        o.huf = gs.huf === "eisen" || gs.huf === "klaue" ? gs.huf : "horn";
        o.geschirr = HUF.geschirrVon[gs.anspannung] || null;
        o.grund = HUF.grund[grund] ? grund : "erde";
        o.omega = gang && gang.omega > 0 ? gang.omega : 0;
        o.folge = (gang && gang.folge) || HUF_FOLGE;
        o.phaseJe = phaseJe > 0 ? phaseJe : 0;
        o.v = gang && gang.schritt > 0 ? (o.omega * gang.schritt) / (2 * Math.PI) : 0;
        return o;
    }
    var HUF_FOLGE = [0, Math.PI, 0.5 * Math.PI, 1.5 * Math.PI]; // (tetrapoda GANG_FOLGE.schritt, wo der Gang keine nennt)
    // DER TAKT DER HUFE: die Phase st.p (rad) zur Zeit st.t laeuft mit G.omega bis t1 — jeder Aufsatz jedes Tiers (Tier a um
    // a·phaseJe versetzt, Bein i wie `hufAufsaetze`) mit seiner Zeit, das Geschirr je Tier mit seinem Vorderfuss (Bein 0).
    // → aus = [{ t, tier, bein }] (wiederverwendet); st rueckt bis t1 vor
    var hufTaktTmp = [];
    function hufTakt(st, G, t1, aus) {
        var o = aus || [];
        o.length = 0;
        if (!(t1 > st.t)) return o;
        var w = G && G.omega > 0 ? G.omega : 0, p1 = st.p + w * (t1 - st.t);
        if (w > 0)
            for (var a = 0; a < G.zahl; a++) {
                var phi = a * G.phaseJe, auf = hufAufsaetze(st.p + phi, p1 + phi, G.folge, hufTaktTmp);
                for (var k = 0; k < auf.length; k++) o.push({ t: st.t + (auf[k].p - st.p - phi) / w, tier: a, bein: auf[k].bein });
            }
        st.p = p1 % (2 * Math.PI);
        st.t = t1;
        return o;
    }
    // DIE PUFFER DER HUFE je Kontext (Huf, Grund, Masse auf 50 kg, Tempo auf 0,5 m/s, Spielart; das Geschirr je Art) — gebacken,
    // wenn sie zuerst klingen, je Ruf hoechstens einer (`neu` = darf backen); fehlt die Spielart, klingt eine schon gebackene
    var hufPufferJe = new WeakMap();
    function hufAudio(ctx, G, k, neu) {
        var M = hufPufferJe.get(ctx);
        if (!M) hufPufferJe.set(ctx, (M = new Map()));
        var kg = Math.max(50, Math.round(G.kg / 50) * 50), v = Math.max(0.5, Math.round(G.v * 2) / 2), basis = G.huf + "|" + G.grund + "|" + kg + "|" + v + "|";
        var b = M.get(basis + k);
        if (b) return b;
        if (neu && neu.frei) {
            neu.frei = false;
            var d = k === "geschirr" ? geschirrPuffer(ctx.sampleRate, G.geschirr, 7) : hufPuffer(ctx.sampleRate, G.huf, G.grund, kg, v, 1 + k);
            b = ctx.createBuffer(1, d.length, ctx.sampleRate);
            b.getChannelData(0).set(d);
            M.set(basis + k, b);
            return b;
        }
        if (k === "geschirr") return null;
        for (var j = 0; j < HUF.spielarten; j++) if ((b = M.get(basis + j))) return b;
        return null;
    }

    // DER RICHTER AM ABGRIFF (omen-klang-1, `fahrtRichter`) ist fort (omen-klang-4): er hatte keinen Leser, und seine Proben
    // liefen ohne Fahr-Gesetz. Den Koerper richten diag-klang-zensus (F) am Abgriff der Welt und (Koe) in node.

    root.__klangCore = {
        VERSION: VERSION,
        progressionDeg: progressionDeg,
        stack: stack,
        colorExt: colorExt,
        RHYTHMUS_MUSTER: RHYTHMUS_MUSTER,
        RAUM: RAUM,
        // affekt.K5 Staffel 2 (rein additiv) — die Musik am Ohr: Tempo · Schicht · Phrase · Duck
        MUSIK: MUSIK,
        musikSchicht: musikSchicht,
        UMWELT: UMWELT,
        umweltTextur: umweltTextur,
        umweltPaket: umweltPaket,
        umweltSynthese: umweltSynthese,
        umweltMischung: umweltMischung,
        umweltGraph: umweltGraph,
        umweltSpitze: umweltSpitze,
        umweltRaum: umweltRaum,
        umweltRaumNachhall: umweltRaumNachhall,
        schwerpunkt: schwerpunkt,
        tierRufPuffer: tierRufPuffer,
        tierRufPegel: tierRufPegel,
        tierRuf: tierRuf,
        rufPuffer: rufPuffer,
        rufPegel: rufPegel,
        rufSpielen: rufSpielen,
        STIMME: STIMME,
        STIMME_FORM: STIMME_FORM,
        stimmForm: stimmForm,
        DONNER: DONNER,
        donnerPuffer: donnerPuffer,
        blitzAnteil: blitzAnteil,
        roehre: roehre,
        stimmLeib: stimmLeib,
        stimmFormanten: stimmFormanten,
        stimmPuffer: stimmPuffer,
        stimmRede: stimmRede,
        // markt-klang (rein additiv) — die Menge: Rede und Pause (P.59), Stufen der Stimme, Lombard, die Eichung in dB(A)
        MENGE: MENGE,
        mengeRedet: mengeRedet,
        mengeDbA: mengeDbA,
        mengeLaerm: mengeLaerm,
        mengeLombard: mengeLombard,
        mengeAnstrengung: mengeAnstrengung,
        mengeSilben: mengeSilben,
        mengeSek: mengeSek,
        mengeDauer: mengeDauer,
        ohrLaufzeit: ohrLaufzeit,
        // klang-leib (rein additiv) — das Raum-Gesetz: Laufzeit ueber den Weg, Luft nach ISO 9613-1, das Ohr
        SCHALLWEG: SCHALLWEG,
        schallC: schallC,
        luftAlpha: luftAlpha,
        luftLeiter: luftLeiter,
        raumLage: raumLage,
        raumWeg: raumWeg,
        SUBSTANZ: SUBSTANZ,
        substanzKlang: substanzKlang,
        // halten.K2 Staffel 2 (rein additiv) — der Treffer aus dem Stoff-Paar
        TREFFER_PAAR: TREFFER_PAAR,
        trefferPaar: trefferPaar,
        trefferTon: trefferTon,
        // klang.K4 (w26-klang-schritt) — der Schritt aus dem Stoff: Härte, Dämpfung und Körnung der Zeile
        SCHRITT: SCHRITT,
        schrittBand: schrittBand,
        schrittKlang: schrittKlang,
        // Leben-Schau 2 (rein additiv) — die Stimme der Fahrt
        FAHRT: FAHRT,
        fahrtAntrieb: fahrtAntrieb,
        ANTRIEB: ANTRIEB,
        fahrtMischung: fahrtMischung,
        fahrtStimme: fahrtStimme,
        fahrtWelle: fahrtWelle,
        // klang.K4 Staffel 2 (rein additiv) — das Ohr der Fahrt
        FAHRT_OHR: FAHRT_OHR,
        fahrtAmOhr: fahrtAmOhr,
        fahrtImOhr: fahrtImOhr,
        HUF: HUF,
        hufPuffer: hufPuffer,
        geschirrPuffer: geschirrPuffer,
        hufAufsaetze: hufAufsaetze,
        hufGrund: hufGrund,
        fahrtGespann: fahrtGespann,
        hufTakt: hufTakt,
        // omen-klang-1 (rein additiv) — der Motor der Gattung
        fahrtMotor: fahrtMotor,
        fahrtMotorLernen: fahrtMotorLernen,
        // omen-klang-2 (rein additiv) — der Motor als Koerper: die Kurbel je Bauart, der Bau fuer den Prozessor, sein Laden
        KOERPER: KOERPER,
        fahrtMotorBau: fahrtMotorBau,
        fahrtMotorLaden: fahrtMotorLaden,
        STUDIO_VERTRAG: STUDIO_VERTRAG,
        MESHFREI: MESHFREI,
        PRESETS: VERTRAG_PRESETS,
        PARAMS_BY_KIND: { klang: PARAMS },
        // B8 — der Stammbaum (studios.K5): wie das Buch sich und seine Arten nennt (der Wirt leitet den EINEN Baum ab)
        STAMMBAUM: { studio: "Genesis", arten: { klang: "Musik der Welt" } },
        // Die Lab-Quellen (die Shell liest DIESE eine Quelle — Aliasse):
        GENRES: PRESETS,
        SCALES: SCALES,
        SCALE_LABELS: SCALE_LABELS,
        scaleFor: scaleFor,
        LAWS: LAWS,
        INSTRUMENTS: INSTRUMENTS,
        SIM_INSTRUMENTS: SIM_INSTRUMENTS,
        DNA: DNA,
    };
})(typeof self !== "undefined" ? self : globalThis);
