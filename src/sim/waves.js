// What arrives in a wave, when, and through which gate.
export function queueFor(level, wave, rand) {
  const out = [];
  for (const g of level.waves[wave]) { let t = g.at; for (let i = 0; i < g.n; i++) { out.push({ t, type: g.type, gate: g.gate ?? 1 }); t += g.gap * (0.8 + 0.4 * rand()); } }
  return out.sort((a, b) => a.t - b.t);
}
