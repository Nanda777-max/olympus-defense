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

export function drawHud(g, held = false) { // held: the guide has stopped the clock between waves
  const n = g.level.waves.length, o = g.olympus, resting = g.resting;
  text('coins', String(Math.floor(g.coins))); text('waveText', `Wave ${g.wave + 1} of ${n}`);
  text('waveInfo', g.phase === 'prep' || (held && g.resting) ? 'Take your time' : g.phase === 'break' ? `Starts in ${Math.ceil(g.breakT)}s` : `${g.left} ${g.left === 1 ? 'enemy' : 'enemies'} left`);
  text('baseText', `${Math.ceil(o.hp)}/${o.max}`); width('baseFill', o.hp / o.max); $('baseFill').classList.toggle('low', o.hp < o.max * 0.3);
  const start = $('start'); start.disabled = !resting; const label = resting ? `Start wave ${g.wave + 1}` : 'Wave running', bonus = g.phase === 'break' && g.breakT >= 1 ? `+${Math.floor(g.breakT)} coins` : '';
  if (last.get('start') !== label + bonus) { last.set('start', label + bonus); start.textContent = label; if (bonus) { const s = document.createElement('small'); s.textContent = bonus; start.append(s); } }
  const b = g.boss; $('boss').hidden = !b; if (b) { const D = ENEMIES[b.type], safe = protectedBy(g, D); text('bossName', D.name); width('bossFill', b.hp / b.max); $('bossFill').classList.toggle('safe', safe); $('bossTwo').style.left = `${D.phase2 * 100}%`; $('bossThree').style.left = `${D.phase3 * 100}%`; text('bossText', b.warnT > 0 ? D.says.aims : safe ? D.says.guarded : D.says.bar[b.phase - 1]); }
}
export function news(e, g) {
  if (e.type === 'waveStart') banner(e.last ? 'The final wave' : `Wave ${e.wave + 1}`, e.weather ? `${EVENTS[e.weather].name}: ${EVENTS[e.weather].text}` : e.last ? 'A Titan is coming' : '', e.weather ? 4 : 2.2);
  else if (e.type === 'waveClear' && !g.over) { const next = g.forecast; banner('Wave cleared', `+${e.bonus} coins${next ? `. ${EVENTS[next].name} coming next: ${EVENTS[next].text}` : ''}`, next ? 5 : 2.5); }
  else if (e.type === 'bossArrives') { const D = ENEMIES[g.level.boss]; banner(D.name, D.says.arrives, 3.5); }
  else if (e.type === 'bossPhase') banner(ENEMIES[g.level.boss].says.phases[e.phase - 2], '', 2.6);
  else if (e.type === 'synergy') banner(SYNERGIES[e.id].name, SYNERGIES[e.id].text, 3.5);
  else if (e.type === 'stolen') { if (!g.robbed) { g.robbed = true; toast('A harpy is stealing coins. Shoot her down to get them back.'); } }
  else if (e.type === 'cleared') toast(`The south gate opens where your ${e.kind === 'wall' ? WALL.name : TOWERS[e.kind].name} stood. You got ${e.coins} coins back.`);
  else if (e.type === 'towerDown') toast('A tower was destroyed. Tap the rubble to rebuild it.');
}
