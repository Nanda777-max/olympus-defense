// Screens and the play loop.
import { Game, DT } from './sim/game.js';
import { LEVELS } from './data/levels.js';
import { TOWERS } from './data/towers.js';
import { WALL } from './data/economy.js';
import { openBox, buyBox, openChest, swap } from './sim/boxes.js';
import { rng } from './sim/rng.js';
import { rangeOf } from './sim/combat.js';
import { load, store, bankWin, keepBase, keepLayout, entry, startOf, worth, waiting } from './save.js';
import { View } from './view/scene.js';
import { listen, letGo, lineOf, carry } from './ui/input.js';
import { news, toast } from './ui/hud.js';
import { toolsOf, makeBar, drawBar, drawPanel, drawHud, el } from './ui/panels.js';
import { TITANS, BOX, LAURELS } from './data/boxes.js';
import { setIcons, drawCollection, chestLabel, swapLabel, reveal, revealing, skipReveal } from './ui/collection.js';
import { KINDS } from './data/towers.js';
import { lesson, drawCoach } from './ui/guide.js';
import { drawPrizes, opened } from './ui/prizes.js';

const $ = (id) => document.getElementById(id), disk = (() => { try { return localStorage; } catch { return null; } })(), rand = rng((Date.now() ^ (Math.random() * 2 ** 31)) >>> 0);
const save = load(disk); let view, game = null, mode = 'menu', tool = null, sel = null, pending = '', lag = 0, last = 0, speed = 1, level = LEVELS[0], withBase = false, moving = null, row = null, icons = {}; const guide = { on: false, shown: false, read: new Set(), opened: false }; // the guided first game
const SCREENS = ['menu', 'paused', 'collection', 'end'];
function show(id) { mode = id; for (const s of SCREENS) $(s).hidden = s !== id; $('play').hidden = !game || id === 'menu' || id === 'collection'; if (id === 'menu') drawMenu(); if (id === 'collection') { drawCollection(save.collection, game, save.titans); $('collection').scrollTop = 0; } if (id === 'play') { last = performance.now(); lag = 0; } if (id !== 'play') document.querySelector(`#${id} .go:not([hidden])`)?.focus(); }

function levelCard(l, goal) {
  const e = entry(save, l), won = save.cleared.includes(l.id), titan = TITANS[l.boss].name, state = !e.open ? e.why : won ? `${titan} is beaten. Best: ${save.best[l.id] || 0} Olympus health left.` : `First win: ${LAURELS.first} to ${LAURELS.first + LAURELS.health} laurels, a reward box and ${titan}'s Titan Chest.`, row = el('div', { className: 'row' });
  const play = (saved, text) => { const b = el('button', { textContent: text, onclick: () => begin(l, saved), className: l === goal && (saved || !e.saved) ? 'go' : '' }); row.append(b); };
  if (e.saved) play(true, l.id === 1 ? 'Use my saved base' : `Play level ${l.id}`); if (e.empty) play(false, e.saved ? 'Start from an empty field' : `Play level ${l.id}`);
  const card = el('section', { className: `level${e.open ? '' : ' shut'}` }, el('h2', { textContent: `Level ${l.id}: ${l.name}` }), el('p', { className: 'small', textContent: state })); if (won) { const n = waiting(save, l.id); card.append(el('p', { className: `small pay${n ? '' : ' done'}` }, ...(n ? [el('i', { className: 'laurel' }), `Win today: ${LAURELS.daily * n} laurels${n > 1 ? `, ${n} days' pay` : ''}`] : ['Paid today. More tomorrow, or beat a new level.']))); } if (e.open) card.append(row); return card;
}
function drawMenu() {
  const goal = LEVELS.find((l) => entry(save, l).open && !save.cleared.includes(l.id)) ?? LEVELS.findLast((l) => entry(save, l).open); $('levels').replaceChildren(...LEVELS.map((l) => levelCard(l, goal)));
  const ready = save.collection.boxes + save.collection.chests.length; $('openBoxes').textContent = `Towers and boxes${ready ? ` (${ready} to open)` : ''}`;
  $('howTo').hidden = !save.guided; const c = save.collection, n = Math.floor(c.laurels / BOX.price); $('purse').hidden = !save.wins && !c.laurels; $('purse').replaceChildren(el('i', { className: 'laurel' }), el('b', { textContent: count(c.laurels, 'laurel') }), n ? `enough for ${count(n, 'box', 'boxes')}` : `${BOX.price} buy a box`);
}
function begin(l, saved, teach = false) {
  guide.on = l === LEVELS[0] && !saved && (teach || !save.guided); guide.read.clear(); guide.opened = false; level = l; withBase = saved; game = new Game({ level, seed: Math.floor(rand() * 1e9) + 1, ...startOf(save, level, saved) });
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') globalThis.olympus = { game, view, save }; // for testing on this computer only
  makeBar(game, icons, choose); choose(null); pick(null); view.start(game); show('play'); layout(); document.activeElement?.blur();
}
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
function earned({ laurels }) {
  return `${laurels ? '' : `This level has paid for today. It pays ${LAURELS.daily} laurels again tomorrow, and a new level pays at least ${LAURELS.first}. `}You have ${count(save.collection.laurels, 'laurel')} now, and ${BOX.price} buy a box. Coins stay in the level.`;
}
let prizeBox = false; // the reward box of this win is still closed
function offerChest() { // the one thing to do next is the gold button
  const next = save.collection.chests[0], box = !next && prizeBox && save.collection.boxes > 0; $('endTitan').hidden = !next && !box; $('endTitan').textContent = next ? chestLabel(next) : 'Open your reward box'; const first = next || box ? 'endTitan' : $('next').hidden ? 'again' : 'next'; for (const id of ['endTitan', 'next', 'again']) $(id).classList.toggle('go', id === first);
}
let toSave = null; // what the button on the win screen would save: this base, or only its layout
function finish(won) {
  const old = save.base, pay = won ? bankWin(save, game, withBase) : {}, { kept } = pay; if (won) store(disk, save); guide.on = false; prizeBox = won && pay.boxes > 0; drawPrizes(won ? pay : null);
  toSave = !won || kept ? null : withBase ? 'layout' : 'base'; $('swap').hidden = !toSave; $('swap').textContent = toSave === 'layout' ? 'Save this layout' : 'Save this base instead';
  const after = won && LEVELS[LEVELS.indexOf(level) + 1]; $('next').hidden = !after || save.cleared.includes(after.id) || !entry(save, after).open; if (after) $('next').textContent = `Go to level ${after.id}`; offerChest();
  const base = kept ? 'Your base is saved.' : toSave === 'layout' ? 'You have won here before, so nothing you bought this time joins your saved base. You can still save where things stand.' : toSave ? `Your older base is still the saved one. It is worth ${worth(old)} coins, this one ${worth(game.exportBase())}. Saving this one replaces it for good.` : '';
  choose(null); pick(null); $('endTitle').textContent = won ? 'Olympus stands' : 'Olympus has fallen';
  $('endText').textContent = won ? `${TITANS[level.boss].name} is beaten, with ${Math.ceil(game.olympus.hp)} of ${game.olympus.max} Olympus health left.` : `You reached wave ${game.wave + 1} of ${level.waves.length}. ${level.tips[game.wave] ?? 'Towers near Olympus also cover the spot where enemies stop to attack it.'}${withBase ? ' Your saved base is as it was before.' : ''}`;
  $('endMore').textContent = won ? `${earned(pay)} ${base}` : ''; setTimeout(() => { if (game?.over) show('end'); }, 1100);
}

// ---------------------------------------------------------------- building and selecting
function hint(s = '') { if ($('hint').textContent !== s) $('hint').textContent = s; }
function choose(k) { tool = k === tool ? null : k; moving = null; row = null; pending = ''; view.clearGhost(); if (tool) { sel = null; hint(tool === 'wall' ? 'Tap a square to build a wall, or drag to build a row. The dots show where enemies will walk.' : `${TOWERS[tool].name}: ${TOWERS[tool].text} Tap a square.`); } else hint(!game?.resting ? '' : level.notes?.[game.wave] ?? (game.phase === 'prep' && !guide.on ? 'Choose a building, then tap a square, or drag it onto the field. Tap a building to upgrade it.' : '')); }
function pick(s) { sel = s; if (moving) { moving = null; hint(''); } const t = s && s !== 'olympus' ? game.structs.get(`${s.r},${s.c}`) : null; view.select(t, t && t.kind !== 'wall' && !t.rubble ? rangeOf(game, t) : 0); }
function look(at) {
  const from = moving && [moving.r, moving.c], kind = moving ? game.structs.get(`${from}`).kind : tool, cmd = moving ? { type: 'move', r: moving.r, c: moving.c, tr: at.r, tc: at.c } : { type: 'build', kind, ...at };
  const can = game.can(cmd), next = game.grid.free(at.r, at.c) ? game.preview(kind, at.r, at.c, from) : { route: [], sealed: false, closed: 0, routes: [] }; view.ghost(kind, at.r, at.c, { ok: can.ok, ...next }); return { cmd, can, next, kind };
}
function startMove() { const { r, c } = sel, s = game.structs.get(`${r},${c}`); sel = null; tool = null; view.select(s, 0); moving = { r, c }; pending = ''; hint('Tap a square to move it there. Esc cancels.'); }
function aim(x, y) { if (mode !== 'play' || !(tool || moving) || game.over || row?.asks) return; const at = view.pick(x, y), s = at && game.structs.get(`${at.r},${at.c}`); if (at && !(s && !s.rubble)) look(at); else view.clearGhost(); }
const walling = { // a drag with the wall chosen builds a row
  start(x, y) { const from = mode === 'play' && !game.over && tool === 'wall' ? view.pick(x, y) : null; if (!from || game.grid.isOlympus(from.r, from.c)) return false; if (!row?.asks) row = { from, cells: [] }; else row.again = from; return true; },
  move(x, y) {
    if (row?.again) row = { from: row.again, cells: [] }; if (mode !== 'play' || tool !== 'wall' || !row) return; const to = view.pick(x, y); if (!to) return; const line = lineOf(row.from, to), end = line.at(-1), id = `${end.r},${end.c}`; if (row.id === id) return;
    const { cells, reason } = game.fence(line), next = cells.length ? game.plan(cells.map((p) => ({ kind: 'wall', ...p }))) : null; Object.assign(row, { id, cells, reason, next }); pending = ''; if (next) view.row(cells, next); else view.clearGhost();
    hint(!cells.length ? reason : `${walls(cells.length)}, ${cells.length * WALL.cost} coins.${reason ? ` ${reason}.` : ''} Let go to build.`);
  },
  end(x, y) {
    walling.move(x, y); if (mode !== 'play' || tool !== 'wall' || !row) return; if (!row.cells.length) { const why = row.reason; walling.cancel(); toast(why); return; }
    if (row.next.closed > game.route().closed) { row.asks = true; hint(`${closing(row.next)} Tap these walls to confirm.`); return; } walling.build();
  },
  build() { const n = row.cells.filter((p) => game.command({ type: 'build', kind: 'wall', ...p }).ok).length; row = null; view.clearGhost(); hint(`${walls(n)} built. ${walks()}`); },
  cancel() { row = null; if (tool !== 'wall') return; view.clearGhost(); hint(''); },
};
const walls = (n) => `${n} wall${n === 1 ? '' : 's'}`, closing = (next) => `This closes ${next.closed === next.routes.length ? 'every route' : 'the way from one gate'}. Enemies will break through a wall.`;
const carried = { // a building dragged out of the bar
  start(kind) { if (mode === 'play' && !game.over && tool !== kind) choose(kind); }, move: aim,
  drop(x, y) {
    const at = mode === 'play' && tool && document.elementFromPoint(x, y) === $('field') ? view.pick(x, y) : null; if (!at) { if (tool) choose(null); return; }
    const can = game.can({ type: 'build', kind: tool, ...at }); if (can.ok) tap(x, y, false); else { choose(null); toast(can.reason); }
  },
  cancel() { if (tool) choose(null); },
};
function tap(x, y, touch) {
  if (mode !== 'play' || game.over) return; const at = (tool || moving ? null : view.touch(x, y)) ?? view.pick(x, y); if (!at) { pick(null); return; }
  const s = game.structs.get(`${at.r},${at.c}`); if (row?.asks) { if (row.cells.some((p) => p.r === at.r && p.c === at.c)) { walling.build(); return; } walling.cancel(); return; } row = null;
  if (moving || (tool && !(s && !s.rubble) && !game.grid.isOlympus(at.r, at.c))) {
    const { cmd, can, next, kind } = look(at), id = `${kind}${at.r},${at.c}`; if (!can.ok) { pending = ''; toast(can.reason); return; }
    const ruin = !moving && s?.rubble, closes = next.closed > game.route().closed && game.resting;
    if ((touch || closes || ruin) && pending !== id) { pending = id; hint(closes ? `${closing(next)} Tap again to confirm.` : ruin ? `This clears away the ruined ${TOWERS[s.kind].name}. Tap again to confirm.` : moving ? 'Tap again to move it here.' : 'Tap again to build here.'); return; }
    pending = ''; game.command(cmd); view.clearGhost(); if (moving) { pick(at); return; } if (tool !== 'wall') choose(null); else hint(`Wall built. ${walks()}`); return;
  }
  if (tool) choose(null); pick(game.grid.isOlympus(at.r, at.c) ? 'olympus' : s ? at : null);
}
function walks() { const { routes, closed } = game.route(), far = (w) => `${w.route.length - 1} squares${w.sealed ? ', through a wall' : ''}`; return closed === routes.length ? 'Every route is closed.' : routes.length === 1 ? `Enemies now walk ${far(routes[0])}.` : `From the west: ${far(routes[0])}. From the south: ${far(routes[1])}.`; }
function act(cmd) { const res = game.command(cmd); if (!res.ok) toast(res.reason); if (cmd.type === 'sell') pick(null); else pick(sel); }
function startWave() { if (guide.on && mode === 'play' && game.phase === 'prep' && ![...game.structs.values()].some((s) => s.kind !== 'wall')) { toast('Build an Archer Post first, or nobody will defend Olympus.'); return; } if (mode === 'play' && game.command({ type: 'startWave' }).ok) { if (tool === 'wall') choose(null); hint(''); } }
function pause(on) { if (on && mode === 'play' && !game.over) show('paused'); else if (!on && mode === 'paused') { last = performance.now(); lag = 0; show('play'); } }

// ---------------------------------------------------------------- towers and boxes
const inLevel = () => (game && !game.over ? game : null);
function openCollection() { if (mode !== 'play' && mode !== 'menu') return; if (inLevel()) { choose(null); pick(null); } show('collection'); }
function leaveCollection() { show(inLevel() ? 'play' : 'menu'); }
let armed = null; // a swap cannot be undone, so it takes two taps
function askSwap(b) {
  if (b && armed === b) { armed = null; open('swap', b.dataset.swap); return; } if (armed) { armed.textContent = swapLabel(armed.dataset.swap); armed.classList.remove('go'); } armed = b; if (b) { b.textContent = swapLabel(b.dataset.swap, true); b.classList.add('go'); }
}
function open(kind, god) { // the reward is saved before the player sees it, so a reload changes nothing
  const c = save.collection, g = inLevel(); if (revealing() || (g && !g.resting)) return; let got = null, titan = null;
  if (kind === 'titan') { const chest = openChest(c, rand); got = chest?.cards; titan = chest?.titan; } else if (kind === 'swap') got = swap(c, god); else if (kind === 'free') got = openBox(c, rand); else got = buyBox(c, rand);
  if (!got) return; guide.opened = true; store(disk, save); const cards = titan ? got : [got];
  if (g) { for (const b of cards) g.command({ type: 'reward', kind: b.kind, unlock: b.unlocked, fragments: b.fragments }); if (cards.some((b) => b.unlocked)) makeBar(g, icons, choose); }
  drawCollection(c, g, save.titans); reveal(cards, { titan, spinning: kind !== 'swap', canPlace: !!g, done: (place) => { if (place) { show('play'); choose(cards[0].kind); } else if (mode === 'end') { if (!titan) prizeBox = false; opened(titan ? 'chest' : 'box', cards, icons); offerChest(); document.querySelector('#end .go:not([hidden])').focus(); } } });
}

// ---------------------------------------------------------------- loop
function layout() { const h = innerHeight; view.pads = { top: guide.shown && innerWidth <= 640 ? $('coach').offsetTop + 158 : 66, bottom: Math.min(h * 0.32, ($('dock').offsetHeight || 110) + 14) }; view.resize(); }
function coach() { const l = guide.on && !revealing() ? lesson({ g: game, save, mode, tool, sel, read: guide.read, opened: guide.opened }) : null, shown = !!l && mode === 'play'; if (l?.id === 'look' && tool === 'wall') choose(null); /* or a tap on the tower builds another wall */ drawCoach(l, view); if (mode === 'play' && shown !== guide.shown) { guide.shown = shown; layout(); } }
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; if (!game || document.hidden) return; coach();
  if (mode === 'play') {
    if (!(guide.on && game.phase === 'break')) lag += dt * speed; for (let i = 0; lag >= DT && i < 5; i++) { lag -= DT; game.step(); } if (lag > DT) lag = 0;
    for (const e of game.events.splice(0)) { view.event(e); news(e, game); if (e.type === 'won' || e.type === 'lost') finish(e.type === 'won'); if (e.type === 'waveClear' && !tool && !moving && !game.over) hint(level.notes?.[game.wave]); if (e.type === 'waveStart') { if (tool === 'wall' || moving) choose(null); hint(''); } }
    drawHud(game, guide.on); drawBar(game, tool); drawPanel(game, sel, act, startMove, () => pick(null));
  }
  if (mode === 'play' || mode === 'paused' || mode === 'end') view.draw(game, mode === 'paused' ? 0 : dt);
}

try { view = new View($('field')); } catch (e) { console.error(e); $('fail').hidden = false; }
if (view) {
  icons = view.icons(['wall', ...KINDS]); setIcons(icons); show('menu');
  listen($('field'), view, { tap, hover: aim, leave: () => { if ((tool || moving) && !row?.asks) view.clearGhost(); }, draw: walling }); carry($('bar'), window, carried);
  const on = (id, f) => { $(id).onclick = f; };
  on('openBoxes', openCollection); on('towers', openCollection); on('colBack', leaveCollection); on('openFree', () => open('free')); on('openBuy', () => open('buy')); on('openTitan', () => open('titan')); on('collection', (e) => askSwap(e.target.closest('[data-swap]'))); on('endTitan', () => open(save.collection.chests.length ? 'titan' : 'free'));
  on('coachOk', () => { const l = lesson({ g: game, save, mode, tool, sel, read: guide.read, opened: guide.opened }); if (l?.button) guide.read.add(l.id); if (l?.id === 'look') pick(null); }); on('coachSkip', () => { guide.on = false; save.guided = true; store(disk, save); toast('You can play it again with How to play in the menu.'); choose(null); }); on('howTo', () => begin(LEVELS[0], false, true));
  on('start', startWave); on('pause', () => pause(true)); on('resume', () => pause(false)); on('quit', () => { game = null; show('menu'); }); on('swap', () => { if (toSave === 'layout') keepLayout(save, game); else keepBase(save, game); store(disk, save); $('swap').hidden = true; $('endMore').textContent = toSave === 'layout' ? 'This layout is now the saved one.' : 'This base is now the saved one.'; $('again').focus(); }); on('again', () => begin(level, withBase)); on('next', () => begin(LEVELS[LEVELS.indexOf(level) + 1], true)); on('endMenu', () => { game = null; show('menu'); }); on('speed', () => { speed = speed === 1 ? 2 : 1; $('speed').textContent = `${speed}x`; });
  addEventListener('click', (e) => { if (mode === 'play') letGo(e, document); }); addEventListener('resize', layout); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
  addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (revealing()) { if (k === 'escape') skipReveal(); return; } if (mode === 'collection') { if (k === 'escape' || k === 'c') leaveCollection(); return; } if (k === 'p') { pause(mode === 'play'); return; } if (mode === 'paused' && k === 'escape') { pause(false); return; } if (mode !== 'play' || game.over) return;
    if (k === 'escape') { if (tool || moving) choose(null); else pick(null); } else if (k === 'c') openCollection(); else if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); startWave(); } else if (toolsOf(game)[Number(k) - 1]) choose(toolsOf(game)[Number(k) - 1]);
  });
  requestAnimationFrame(frame);
}
