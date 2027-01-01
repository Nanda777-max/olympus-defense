// Counters, bars and messages.
import { ENEMIES } from '../data/enemies.js';
import { EVENTS } from '../data/events.js';
import { SYNERGIES } from '../data/synergies.js';
import { TOWERS } from '../data/towers.js';
import { WALL } from '../data/economy.js';
import { protectedBy } from '../sim/combat.js';
const $ = (id) => document.getElementById(id), last = new Map();
export const text = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s; };
const width = (id, share) => { const w = `${Math.round(share * 1000) / 10}%`; if (last.get(id) !== w) { last.set(id, w); $(id).style.width = w; } };
let bannerT, toastT;
export function banner(title, small = '', secs = 3) { const b = $('banner'); b.textContent = title; if (small) { const s = document.createElement('small'); s.textContent = small; b.append(s); } b.classList.add('on'); clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('on'), secs * 1000); }
export function toast(s) { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

const listed = (kinds) => kinds.map((k, i) => (i && k === kinds[0] ? 'other ' : '') + TOWERS[k].name).join(' and your ');
// The line under a boss's health bar
function lineOf(g, b, D, safe) {
  const S = D.says, fill = (s, kinds) => s.replace('{t}', listed(kinds)); if (b.sky) return S.bar[b.sky].replace('{s}', Math.max(1, Math.ceil(b.skyT))).replace('{n}', Math.max(1, Math.ceil(b.light)));
  if (D.gates) { if (b.gone > 0) return S.gone.replace('{g}', g.grid.side([b.r, b.c])).replace('{s}', Math.max(1, Math.ceil(b.gone))); if (g.bolt?.marks) return S.bolt; if (b.phase === 2 && g.prize) return S.free; }
  if (b.marks) return fill(S.wants, b.marks.map((m) => m.kind)); if (b.aim?.kind) return fill(S.aims, [b.aim.kind]); if (b.stillT > 0) return b.choking ? S.choking : S.drugged; if (D.gives && g.belly.length) return fill(S.belly, [g.belly.at(-1).kind]).replace('{n}', Math.max(1, Math.ceil(D.gives[b.phase - 1] - b.fed)));
  return b.warnT > 0 && S.aims ? S.aims : safe ? S.guarded : S.bar[b.phase - 1];
}
// The belly of Cronus, and the button that gives him the stone
function drawBelly(g, b, D, icons) {
  const box = $('belly'), holds = D?.hold?.[b.phase - 1] ?? 0, stone = $('stone'), can = g.can({ type: 'stone' }).ok; box.hidden = !holds; $('boss').classList.toggle('holds', holds > 0);
  if (stone.hidden === can) stone.hidden = !can; if (can) { const s = `Saves your ${listed(b.marks.map((m) => m.kind))}`; if (stone.lastChild.textContent !== s) stone.lastChild.textContent = s; } if (!holds) return;
  const sign = `${holds}${g.belly.map((s) => s.id)}`; if (last.get('belly') !== sign) { last.set('belly', sign); box.setAttribute('aria-label', g.belly.length ? `Swallowed: ${g.belly.map((s) => TOWERS[s.kind].name).join(', ')}` : 'He holds no tower'); box.replaceChildren(...Array.from({ length: Math.max(...D.hold) }, (_, i) => { const s = g.belly[i], e = document.createElement('span'); e.className = s ? (i === g.belly.length - 1 ? 'last' : 'in') : i < holds ? '' : 'ends'; if (s) { const m = document.createElement('img'); m.src = icons[s.kind]; m.alt = ''; e.append(m); } return e; })); }
  box.querySelector('.last')?.style.setProperty('--p', Math.round((b.fed / D.gives[b.phase - 1]) * 100));
}
export function drawHud(g, icons = {}) {
  const n = g.level.waves.length, o = g.olympus, resting = g.resting;
  text('coins', String(Math.floor(g.coins))); text('waveText', `Wave ${g.wave + 1} of ${n}`);
  text('waveInfo', g.phase === 'prep' ? 'Take your time' : g.phase === 'break' ? `Starts in ${Math.ceil(g.breakT)}s` : `${g.left} ${g.left === 1 ? 'enemy' : 'enemies'} left`);
  text('baseText', `${Math.ceil(o.hp)}/${o.max}`); width('baseFill', o.hp / o.max); $('baseFill').classList.toggle('low', o.hp < o.max * 0.3);
  const start = $('start'); start.disabled = !resting; const label = resting ? `Start wave ${g.wave + 1}` : 'Wave running', bonus = g.phase === 'break' && g.breakT >= 1 ? `+${Math.floor(g.breakT)} coins` : '';
  if (last.get('start') !== label + bonus) { last.set('start', label + bonus); start.textContent = label; if (bonus) { const s = document.createElement('small'); s.textContent = bonus; start.append(s); } }
  const b = g.boss ?? g.mini, guard = g.boss && g.mini && ENEMIES[g.mini.type].guards ? g.mini : null; $('boss').hidden = !b; $('guard').hidden = !guard; $('boss').classList.toggle('two', !!guard); if (guard) { text('guardName', `${ENEMIES[guard.type].name}${g.stolen ? ' has the lightning' : ''}`); $('guard').classList.toggle('has', g.stolen); width('guardFill', guard.hp / guard.max); } drawBelly(g, b, b && ENEMIES[b.type], icons); if (b) { const D = ENEMIES[b.type], safe = protectedBy(g, D); text('bossName', D.name); width('bossFill', b.hp / b.max); $('bossFill').classList.toggle('safe', safe); $('bossTwo').style.left = `${D.phase2 * 100}%`; $('bossThree').style.left = `${D.phase3 * 100}%`; $('bossFill').classList.toggle('dawn', b.sky === 'dawn'); text('bossText', lineOf(g, b, D, safe)); }
}
export function news(e, g) {
  if (e.type === 'waveStart') banner(e.last ? 'The final wave' : `Wave ${e.wave + 1}`, e.weather ? `${EVENTS[e.weather].name}: ${EVENTS[e.weather].text}` : e.last ? ENEMIES[g.level.boss].says.coming ?? 'A Titan is coming' : '', e.weather ? 4 : 2.2);
  else if (e.type === 'waveClear' && !g.over) { const next = g.forecast; banner('Wave cleared', `+${e.bonus} coins${next ? `. ${EVENTS[next].name} coming next: ${EVENTS[next].text}` : ''}`, next ? 5 : 2.5); }
  else if (e.type === 'bossArrives') { const D = ENEMIES[e.enemy]; banner(D.name, D.says.arrives, 3.5); }
  else if (e.type === 'bossPhase') { const { phases, more } = ENEMIES[g.level.boss].says; banner(phases[e.phase - 2], more?.[e.phase - 2] ?? '', 2.6 + (more ? 0.6 : 0)); }
  else if (e.type === 'theft') setTimeout(() => { if (g.stolen && g.resting && !$('play').hidden) banner('Typhon stole the lightning', 'It came from the temple. Until you win it back, it strikes your towers', 4.5); }, 2600); // after the claw, which the words would hide
  else if (e.type === 'boltWarning') { if (!g.struck) { g.struck = true; toast('Lightning will strike the marked towers. It jumps up to 2 squares, so keep them 3 apart.'); } }
  else if (e.type === 'gust') { if (!g.gusted) { g.gusted = true; toast('A storm wind blows your towers off aim. They shoot again after 2 seconds.'); } }
  else if (e.type === 'leaves') { const [title, more] = ENEMIES.typhon.says.leaves; banner(title.replace('{g}', e.side), more[e.side], 4.6); }
  else if (e.type === 'lands') banner(...ENEMIES.typhon.says.lands[e.phase - 2], 3.6);
  else if (e.type === 'lightningBack') { if (e.by === 'hermes') toast('Hermes and Pan stole the lightning back. The temple throws it now.'); else banner('The lightning is yours again', 'The temple throws it at them until the level ends', 4); }
  else if (e.type === 'skyWarning') banner(...ENEMIES[g.level.boss].says.next[e.sky], e.secs);
  else if (e.type === 'sky') { const now = ENEMIES[g.level.boss].says.now[e.sky]; if (now) banner(...now, 2.6); else if (e.from === 'dawn' && e.sky === 'sun') banner('He finished his Dawn', `He healed ${e.healed} health`, 2.6); }
  else if (e.type === 'synergy') banner(SYNERGIES[e.id].name, SYNERGIES[e.id].text, 3.5);
  else if (e.type === 'stolen') { if (!g.robbed) { g.robbed = true; toast('A harpy is stealing coins. Shoot her down to get them back.'); } }
  else if (e.type === 'preys') { if (!g.preyed) { g.preyed = true; toast('A Ker is tearing at a wounded tower. Repair it and she leaves.'); } }
  else if (e.type === 'gripped') { if (!g.gripped) { g.gripped = true; toast(`A crab holds your ${TOWERS[e.kind].name}. Kill the crab to free it.`); } }
  else if (e.type === 'opens') banner(...ENEMIES.kampe.frees[e.door].says, 2.6); else if (e.type === 'cyclopes') banner('The Cyclopes are free', 'They repair every wall and tower that still stands', 3.2);
  else if (e.type === 'drug') banner(ENEMIES.cronus.says.phases[0], ENEMIES.cronus.says.more[0], 3.2); else if (e.type === 'choke') banner(...ENEMIES.cronus.says.choke, 2.4);
  else if (e.type === 'swallow') { if (!g.fed) { g.fed = true; toast(`Your ${TOWERS[e.kind].name} is in his belly. Hurt him and it comes back.`); } }
  else if (e.type === 'gaveBack') { if (!g.gave && !e.full && g.boss) { g.gave = true; toast(`Your ${TOWERS[e.kind].name} is back with half its health. Tap it to repair it.`); } }
  else if (e.type === 'cleared') { // several things may stand in the way
    g.lost = (g.lost ?? 0) + 1; g.refund = (g.refund ?? 0) + e.coins; toast(g.lost > 1 ? `This field has changed, and ${g.lost} of your buildings stood in the way. You got ${g.refund} coins back.` : `${e.gate ? 'A gate opens' : 'Rocks lie'} where your ${e.kind === 'wall' ? WALL.name : TOWERS[e.kind].name} stood. You got ${e.coins} coins back.`);
  }
  else if (e.type === 'towerDown') toast('A tower was destroyed. Tap the rubble to rebuild it.');
}
