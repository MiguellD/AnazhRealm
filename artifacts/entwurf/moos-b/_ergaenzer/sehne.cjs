// Sehnenfehler der Blatt-Vorlage je Reihenzahl (Probe zum Gesetz blattSehne im Kern): max. Abstand der wahren Blattkante von der
// Kante des Gitters, in Blattlängen — node artifacts/entwurf/moos-b/_ergaenzer/sehne.cjs
function fehler(schlankheit, reihen) {
    const e = 0.3 + 0.08 * schlankheit, hohl = 0.22 + 0.02 * (14 - schlankheit), W = 0.5 / schlankheit;
    const breite = (u) => W * (0.55 + 0.45 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)), 0.5)) * Math.pow(1 - u, e) * 1.25;
    const kante = (u) => { const b = u >= 1 ? 0 : breite(u); return [b, 0.12 * u * u - hohl * b]; };
    const knoten = []; for (let r = 0; r < reihen; r++) knoten.push(r / reihen); knoten.push(1);
    let max = 0;
    for (let i = 0; i <= 400; i++) {
        const u = i / 400; let k = 0; while (k < knoten.length - 2 && u > knoten[k + 1]) k++;
        const a = knoten[k], b = knoten[k + 1], f = (u - a) / (b - a), A = kante(a), B = kante(b), T = kante(u);
        const x = A[0] + (B[0] - A[0]) * f, z = A[1] + (B[1] - A[1]) * f;
        max = Math.max(max, Math.hypot(T[0] - x, T[1] - z));
    }
    return max;
}
for (const s of [2, 3.5, 5, 8, 12]) console.log(`schlankheit ${s}: ` + [1, 2, 3, 4, 7].map((r) => `${r} R ${fehler(s, r).toFixed(4)} (bis ${(1 / fehler(s, r)).toFixed(0)} px)`).join(" · "));
