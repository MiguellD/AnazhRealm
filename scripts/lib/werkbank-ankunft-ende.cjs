"use strict";
// DAS ENDE DER ANKUNFT AM ORT (rein; platz9 A2b, `_ankunftZuletzt` aus `_ankunftUrteil` in stamm/studio-bruecke.js): die Lesung vorher ↔
// nachher (`.ankunft`) → { zeile, rot } — nur ein NEUES Ende spricht (eine andere Kennung, Sekunde oder Leute-Zahl als vorher); seine
// Zeile nennt Kennung, Sekunden nach dem Tausch und die Leute im Blick vorher → am Urteil; ROT, wenn weniger Leute stehen als vorher.
// Band: Gray & Reuter 1993 — ein Wechsel ist erst mit seinem Ende-Ereignis sichtbar, 0 % halb; die Welt danach steht wie kalt geladen
function ankunftEnde(vor, nach) {
    const a = nach && nach.ankunft, v = vor && vor.ankunft; // prettier-ignore
    if (!a || !a.id || (v && v.id === a.id && v.s === a.s && String(v.leute) === String(a.leute))) return { zeile: null, rot: null };
    if (a.ueberholt) return { zeile: `Ankunft am Ort (${a.id}) überholt von ${a.ueberholt}, die trägt ihr Soll`, rot: null };
    const [lv, ln] = Array.isArray(a.leute) ? a.leute.map(Number) : [NaN, NaN];
    const zeile = `Ankunft am Ort (${a.id}) endete ${a.s} s nach dem Tausch, Leute im Blick ${Number.isFinite(lv) ? lv : "?"} → ${Number.isFinite(ln) ? ln : "?"}`; // prettier-ignore
    return { zeile, rot: Number.isFinite(lv) && Number.isFinite(ln) && ln < lv ? `die Ankunft am Ort (${a.id}) endete mit weniger Leuten im Blick: ${lv} → ${ln} (Soll nachher ≥ vorher)` : null }; // prettier-ignore
}
module.exports = { ankunftEnde };
