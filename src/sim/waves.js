// What arrives in a wave, when, and through which gate.
export function queueFor(level, wave, rand) {
  const out = [];
  for (const g of level.waves[wave]) { let t = g.at; for (let i = 0; i < g.n; i++) { out.push({ t, type: g.type, gate: g.gate ?? 1 }); t += g.gap * (0.8 + 0.4 * rand()); } }
  return out.sort((a, b) => a.t - b.t);
}
// What to say after losing now. A wave in several parts has a line for each, and once its boss is dead only his helper can still win it.
export function tipOf(game) {
  const tip = game.level.tips[game.wave]; if (!Array.isArray(tip)) return tip;
  return tip[game.boss ? game.boss.phase - 1 : game.queue.some((q) => q.type === game.level.boss) ? 0 : 1];
}
