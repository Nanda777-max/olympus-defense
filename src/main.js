// Screens and the play loop.
import { Game, DT } from './sim/game.js';
import { LEVEL1 } from './data/level1.js';
import { TOWERS } from './data/towers.js';
import { ODDS, PITY, DUPES } from './data/boxes.js';
import { openBox } from './sim/boxes.js';
import { rng } from './sim/rng.js';
import { rangeOf } from './sim/combat.js';
import { load, store, runFragments } from './save.js';
import { View } from './view/scene.js';
import { listen } from './ui/input.js';
import { news, toast } from './ui/hud.js';
import { TOOLS, makeBar, drawBar, drawPanel, drawHud, el } from './ui/panels.js';

const $ = (id) => document.getElementById(id), disk = (() => { try { return localStorage; } catch { return null; } })(), rand = rng((Date.now() ^ (Math.random() * 2 ** 31)) >>> 0);
const save = load(disk); let view, game = null, mode = 'menu', tool = null, sel = null, pending = '', lag = 0, last = 0, speed = 1, startFrags = {}, withBase = false;
const SCREENS = ['menu', 'paused', 'boxes', 'end'];
function show(id) { mode = id; for (const s of SCREENS) $(s).hidden = s !== id; $('play').hidden = !game || id === 'menu' || id === 'boxes'; if (id === 'menu') drawMenu(); if (id === 'boxes') drawBoxes(); if (id !== 'play') document.querySelector(`#${id} .go`)?.focus(); }

function drawMenu() { $('playBase').hidden = !save.base; $('record').textContent = save.wins ? `Won ${save.wins} ${save.wins === 1 ? 'time' : 'times'}. Best: ${save.best} Olympus health left.` : ''; $('openBoxes').textContent = `Reward boxes (${save.collection.boxes})`; }
function begin(base) {
  withBase = base; startFrags = runFragments(save); game = new Game({ level: LEVEL1, seed: Math.floor(rand() * 1e9) + 1, fragments: startFrags, base: base ? save.base : null });
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') globalThis.olympus = { game, view, save }; // for testing on this computer only
  lag = 0; choose(null); pick(null); view.start(game); layout(); show('play'); document.activeElement?.blur();
}
function finish(won) {
  if (won) {
    const c = save.collection; for (const k of Object.keys(TOWERS)) c.fragments[k] = Math.max(0, (c.fragments[k] || 0) - (startFrags[k] - game.fragments[k]));
    c.boxes += LEVEL1.rewardBoxes; save.base = game.exportBase(); save.wins++; save.best = Math.max(save.best, Math.ceil(game.olympus.hp)); store(disk, save);
  }
  choose(null); pick(null); $('endTitle').textContent = won ? 'Olympus stands' : 'Olympus has fallen';
  $('endText').textContent = won ? `Atlas is beaten, with ${Math.ceil(game.olympus.hp)} of ${game.olympus.max} Olympus health left. You earned a reward box, and your base is saved.` : `You reached wave ${game.wave + 1} of ${LEVEL1.waves.length}. ${game.wave === 3 ? 'Atlas ignores mazes. Put strong towers near the straight line to Olympus.' : 'Towers near Olympus also cover the spot where enemies stop to attack it.'}`;
  setTimeout(() => { if (game?.over) show('end'); }, 1100);
}

// ---------------------------------------------------------------- building and selecting
function hint(s = '') { if ($('hint').textContent !== s) $('hint').textContent = s; }
function choose(k) { tool = k === tool ? null : k; pending = ''; view.clearGhost(); if (tool) { sel = null; hint(tool === 'wall' ? 'Tap a square to build a wall. The dots show where enemies will walk.' : `${TOWERS[tool].name}: ${TOWERS[tool].text} Tap a square.`); } else hint(game?.phase === 'prep' ? 'Choose a building, then tap a square. Tap a building to upgrade it.' : ''); }
function pick(s) { sel = s; const t = s && s !== 'olympus' ? game.structs.get(`${s.r},${s.c}`) : null; view.select(t, t && t.kind !== 'wall' && !t.rubble ? rangeOf(game, t) : 0); }
function look(at) { const cmd = { type: 'build', kind: tool, ...at }, can = game.can(cmd), next = game.grid.free(at.r, at.c) ? game.preview(tool, at.r, at.c) : { route: [], sealed: false }; view.ghost(tool, at.r, at.c, { ok: can.ok, ...next }); return { cmd, can, next }; }
function tap(x, y, touch) {
  if (mode !== 'play' || game.over) return; const at = (tool ? null : view.touch(x, y)) ?? view.pick(x, y); if (!at) { pick(null); return; }
  const s = game.structs.get(`${at.r},${at.c}`);
  if (tool && !(s && !s.rubble) && !game.grid.isOlympus(at.r, at.c)) {
    const { cmd, can, next } = look(at), id = `${tool}${at.r},${at.c}`; if (!can.ok) { pending = ''; toast(can.reason); return; }
    const closes = next.sealed && !game.route().sealed && game.resting;
    if ((touch || closes) && pending !== id) { pending = id; hint(closes ? 'This closes every route. Enemies will break through a wall. Tap again to build it.' : 'Tap again to build here.'); return; }
    pending = ''; game.command(cmd); view.clearGhost(); if (tool !== 'wall') choose(null); else hint(`Wall built. ${game.route().sealed ? 'Every route is closed.' : `Enemies now walk ${game.route().route.length - 1} squares.`}`); return;
  }
  if (tool) choose(null); pick(game.grid.isOlympus(at.r, at.c) ? 'olympus' : s ? at : null);
}
function act(cmd) { const res = game.command(cmd); if (!res.ok) toast(res.reason); if (cmd.type === 'sell') pick(null); else pick(sel); }
function startWave() { if (mode === 'play' && game.command({ type: 'startWave' }).ok) { if (tool === 'wall') choose(null); hint(''); } }
function pause(on) { if (on && mode === 'play' && !game.over) show('paused'); else if (!on && mode === 'paused') { last = performance.now(); lag = 0; show('play'); } }

// ---------------------------------------------------------------- reward boxes
function drawBoxes(got) {
  const c = save.collection; $('boxLeft').textContent = `${c.boxes} ${c.boxes === 1 ? 'box' : 'boxes'} left. Win a level to earn one.`; $('boxOpen').disabled = !c.boxes;
  $('boxGot').replaceChildren(...(got ? [el('b', { textContent: TOWERS[got.kind].name }), `${got.rarity[0].toUpperCase() + got.rarity.slice(1)}. +${got.fragments} fragments${got.forced ? ', guaranteed drop' : ''}. You now have ${c.fragments[got.kind]}.`] : []));
  const t = el('table', {}, el('tr', {}, el('th', { textContent: 'Rarity' }), el('th', { textContent: 'Fragments' }), el('th', { textContent: 'Chance' }))); for (const [k, p] of Object.entries(ODDS)) t.append(el('tr', {}, el('td', { textContent: k[0].toUpperCase() + k.slice(1) }), el('td', { textContent: String(DUPES[k]) }), el('td', { textContent: `${p}%` })));
  $('boxOdds').replaceChildren(t, el('p', { className: 'small', textContent: `Guaranteed: Epic or better within ${PITY.epic - c.sinceEpic} boxes, Legendary within ${PITY.legendary - c.sinceLegendary}. Boxes are only earned by playing.` }));
}

// ---------------------------------------------------------------- loop
function layout() { const h = innerHeight; view.pads = { top: 66, bottom: Math.min(h * 0.32, ($('dock').offsetHeight || 110) + 14) }; view.resize(); }
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; if (!game || document.hidden) return;
  if (mode === 'play') {
    lag += dt * speed; for (let i = 0; lag >= DT && i < 5; i++) { lag -= DT; game.step(); } if (lag > DT) lag = 0;
    for (const e of game.events.splice(0)) { view.event(e); news(e, game); if (e.type === 'won' || e.type === 'lost') finish(e.type === 'won'); if (e.type === 'waveStart') { hint(''); if (tool === 'wall') choose(null); } }
    drawHud(game); drawBar(game, tool); drawPanel(game, sel, act, () => pick(null));
  }
  if (mode === 'play' || mode === 'paused' || mode === 'end') view.draw(game, mode === 'paused' ? 0 : dt);
}

try { view = new View($('field')); } catch (e) { console.error(e); $('fail').hidden = false; }
if (view) {
  makeBar(choose); show('menu');
  listen($('field'), view, { tap, hover: (x, y) => { if (mode !== 'play' || !tool || game.over) return; const at = view.pick(x, y), s = at && game.structs.get(`${at.r},${at.c}`); if (at && !(s && !s.rubble)) look(at); else view.clearGhost(); }, leave: () => { if (tool) view.clearGhost(); } });
  const on = (id, f) => { $(id).onclick = f; };
  on('playNew', () => begin(false)); on('playBase', () => begin(true)); on('openBoxes', () => show('boxes')); on('boxBack', () => show('menu')); on('boxOpen', () => { const got = openBox(save.collection, rand); store(disk, save); drawBoxes(got); });
  on('start', startWave); on('pause', () => pause(true)); on('resume', () => pause(false)); on('quit', () => { game = null; show('menu'); }); on('again', () => begin(withBase)); on('endMenu', () => { game = null; show('menu'); }); on('speed', () => { speed = speed === 1 ? 2 : 1; $('speed').textContent = `${speed}x`; });
  addEventListener('resize', layout); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
  addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === 'p') { pause(mode === 'play'); return; } if (mode === 'paused' && k === 'escape') { pause(false); return; } if (mode !== 'play' || game.over) return;
    if (k === 'escape') { if (tool) choose(null); else pick(null); } else if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); startWave(); } else if (TOOLS[Number(k) - 1]) choose(TOOLS[Number(k) - 1]);
  });
  requestAnimationFrame(frame);
}
