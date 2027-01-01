// The build bar and the card for whatever is selected.
import { TOWERS, KINDS, LEVEL_DMG, MAX_LEVEL } from '../data/towers.js';
import { WALL, OLYMPUS, MEND_SECS } from '../data/economy.js';
import { SYNERGIES } from '../data/synergies.js';
import { buildCost, upgradeCost, repairCost, sellValue, rebuildCost, maxHp } from '../sim/economy.js';
import { damageOf, rangeOf, synergiesOf } from '../sim/combat.js';
import { drawHud, text } from './hud.js';
const $ = (id) => document.getElementById(id), TIER = { wall: '#c9bda6', common: '#7f9a6a', rare: '#3f7fc4', epic: '#8a4fc0', legendary: '#e0a020' };
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const num = (n) => String(Math.round(n * 10) / 10), nameOf = (k) => (k === 'wall' ? WALL.name : TOWERS[k].name);

export const toolsOf = (g) => ['wall', ...KINDS.filter((k) => g.unlocked.has(k))];
export function makeBar(g, icons, choose) { $('bar').replaceChildren(...toolsOf(g).map((k, i) => { const b = el('button', { onclick: () => choose(k), title: `${i < 9 ? `${i + 1}: ` : ''}${k === 'wall' ? 'Blocks the way. Enemies walk around it.' : TOWERS[k].text}` }, el('img', { src: icons[k], alt: '', width: 40, height: 40 }), el('span', { textContent: nameOf(k) }), el('small', { id: `cost-${k}` })); b.dataset.kind = k; b.style.setProperty('--c', TIER[k === 'wall' ? k : TOWERS[k].rarity]); return b; })); }
export function drawBar(g, tool) {
  for (const b of $('bar').children) { const k = b.dataset.kind; b.setAttribute('aria-pressed', String(k === tool)); b.classList.toggle('off', g.coins < buildCost(k) || (k === 'wall' && (!g.resting || g.walls >= WALL.limit))); text(`cost-${k}`, k === 'wall' ? `${WALL.cost} · ${g.walls}/${WALL.limit}` : `${buildCost(k)} coins`); }
}

let sign = '';
export function drawPanel(g, sel, act, move, close) {
  const p = $('panel'), s = sel === 'olympus' ? null : sel && g.structs.get(`${sel.r},${sel.c}`); if (!sel || (sel !== 'olympus' && !s)) { if (!p.hidden) { p.hidden = true; sign = ''; } return; }
  const o = g.olympus, rows = [], body = [], btns = []; let title, line;
  const button = (label, price, cmd) => { const can = g.can(cmd); btns.push({ label, price, cmd, ok: can.ok, why: can.ok ? '' : can.reason }); };
  if (!s) {
    title = `Olympus, level ${o.level}`; line = o.level < 3 ? `If it falls, the level is lost. It cannot be repaired during a level.` : 'The temple shoots enemies that come close.'; rows.push(['Health', `${Math.ceil(o.hp)} / ${o.max}`]);
    if (o.level < OLYMPUS.hp.length) { rows.push(['Next level', `${OLYMPUS.hp[o.level]} health${o.level === 2 ? ', and it shoots' : ''}`]); button('Upgrade', `${OLYMPUS.upgrade[o.level - 1]} coins`, { type: 'upgradeBase' }); }
  } else {
    const at = { r: s.r, c: s.c }, T = TOWERS[s.kind], up = upgradeCost(s); title = `${nameOf(s.kind)}, level ${s.level}`; line = s.rubble ? 'Destroyed. Enemies can walk over the rubble.' : s.building > 0 ? `Ready in ${Math.ceil(s.building)}s` : s.held ? 'A crab holds it, so it cannot shoot. Kill the crab to free it.' : T ? T.text : 'Enemies walk around it. Siege rams and some Titans break through, and harpies and Keres fly over.';
    if (s.rubble) button('Rebuild', `${rebuildCost(s)} coins`, { type: 'rebuild', ...at });
    else {
      rows.push(['Health', `${Math.ceil(s.hp)} / ${s.max}`]); if (T) { if (T.dmg) rows.push(['Damage', num(damageOf(s))]); rows.push(['Range', num(rangeOf(g, s))]); if (s.level >= 3) body.push(el('p', { textContent: T.special })); if (s.level === MAX_LEVEL && T.top) body.push(el('p', { textContent: T.top })); }
      if (up) { rows.push(['Next level', T ? `${T.dmg ? `${num(T.dmg * LEVEL_DMG[s.level])} damage, ` : ''}${maxHp(s.kind, s.level + 1)} health` : `${maxHp('wall', s.level + 1)} health`]); if (T && s.level === 2) body.push(el('p', { textContent: `Level 3: ${T.special}` })); if (T && s.level === 3) body.push(el('p', { textContent: `Level 4: ${T.top ? `${T.top} ` : ''}Reaches half a square further.` })); if (up.fragments) body.push(el('p', { className: 'small', textContent: `You have ${g.fragments[s.kind] ?? 0} fragments` })); button('Upgrade', `${up.coins} coins${up.fragments ? ` + ${up.fragments} fragments` : ''}`, { type: 'upgrade', ...at }); }
      if (s.hp < s.max) button('Repair', `${repairCost(s)} coins${g.resting ? '' : `, takes ${Math.ceil((s.mend || s.max - s.hp) / s.max * MEND_SECS)}s`}`, { type: 'repair', ...at }); if (g.resting) { btns.push({ label: 'Move', price: 'free', move: true, ok: true, why: '' }); button('Sell', `get ${sellValue(s)}`, { type: 'sell', ...at }); }
      if (T) for (const y of synergiesOf(g, s)) body.push(el('p', { className: `syn${y.on ? ' on' : ''}`, textContent: `${SYNERGIES[y.id].name}${y.on ? ' (active)' : ` (needs ${nameOf(SYNERGIES[y.id].gods.find((k) => k !== s.kind))} nearby)`}: ${SYNERGIES[y.id].text}` }));
    }
  }
  const now = JSON.stringify([title, line, rows, btns, body.map((b) => b.textContent)]); if (now === sign) return; sign = now;
  const focus = p.contains(document.activeElement) ? document.activeElement.dataset.label : null; p.hidden = false; const dl = el('dl'); for (const [a, b] of rows) dl.append(el('dt', { textContent: a }), el('dd', { textContent: b }));
  const x = el('button', { className: 'x', textContent: '✕', onclick: close }); x.setAttribute('aria-label', 'Close'); x.dataset.label = 'close'; p.replaceChildren(el('h2', { textContent: title }), x, el('p', { textContent: line }), dl, ...body);
  for (const b of btns) { const e = el('button', { disabled: !b.ok, onclick: () => (b.move ? move() : act(b.cmd)) }, el('span', { textContent: b.label }), el('span', { textContent: b.price })); e.dataset.label = b.label; if (b.label === 'Upgrade' && b.ok) e.classList.add('go'); p.append(e); if (b.why) p.append(el('p', { className: 'why', textContent: b.why })); }
  if (focus) [...p.querySelectorAll('button')].find((b) => b.dataset.label === focus && !b.disabled)?.focus();
}
export { drawHud, el };
