// Screens and the play loop.
import { Game, DT } from './sim/game.js';
import { LEVEL1 } from './data/level1.js';
import { TOWERS } from './data/towers.js';
import { openBox, buyBox, collected, draw } from './sim/boxes.js';
import { rng } from './sim/rng.js';
import { rangeOf } from './sim/combat.js';
import { load, store, bankWin, keepBase } from './save.js';
import { View } from './view/scene.js';
import { listen, letGo } from './ui/input.js';
import { news, toast } from './ui/hud.js';
import { toolsOf, makeBar, drawBar, drawPanel, drawHud } from './ui/panels.js';
import { setIcons, drawCollection, reveal, revealing, skipReveal } from './ui/collection.js';
import { KINDS } from './data/towers.js';

const $ = (id) => document.getElementById(id), disk = (() => { try { return localStorage; } catch { return null; } })(), rand = rng((Date.now() ^ (Math.random() * 2 ** 31)) >>> 0);
const save = load(disk); let view, game = null, mode = 'menu', tool = null, sel = null, pending = '', lag = 0, last = 0, speed = 1, withBase = false, moving = null, icons = {};
const SCREENS = ['menu', 'paused', 'collection', 'end'];
function show(id) { mode = id; for (const s of SCREENS) $(s).hidden = s !== id; $('play').hidden = !game || id === 'menu' || id === 'collection'; if (id === 'menu') drawMenu(); if (id === 'collection') { drawCollection(save.collection, game); $('collection').scrollTop = 0; } if (id === 'play') { last = performance.now(); lag = 0; } if (id !== 'play') document.querySelector(`#${id} .go`)?.focus(); }

function drawMenu() { $('playBase').hidden = !save.base; $('record').textContent = save.wins ? `Won ${save.wins} ${save.wins === 1 ? 'time' : 'times'}. Best: ${save.best} Olympus health left.` : ''; $('openBoxes').textContent = `Towers and boxes${save.collection.boxes ? ` (${save.collection.boxes} to open)` : ''}`; }
function begin(base) {
  withBase = base; game = new Game({ level: LEVEL1, seed: Math.floor(rand() * 1e9) + 1, fragments: save.collection.fragments, unlocked: collected(save.collection), base: base ? save.base : null, paysBoxes: !base });
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') globalThis.olympus = { game, view, save }; // for testing on this computer only
  makeBar(game, icons, choose); choose(null); pick(null); view.start(game); show('play'); layout(); document.activeElement?.blur();
}
function finish(won) {
  const kept = won && bankWin(save, game, withBase), coins = game.boxCoins; if (won) store(disk, save); $('swap').hidden = !won || kept;
  choose(null); pick(null); $('endTitle').textContent = won ? 'Olympus stands' : 'Olympus has fallen';
  $('endText').textContent = won ? `Atlas is beaten, with ${Math.ceil(game.olympus.hp)} of ${game.olympus.max} Olympus health left. You earned a reward box${coins ? ` and ${coins} coins for the treasury` : ''}. ${kept ? 'Your base is saved.' : 'Your older base is still the saved one. Saving this one replaces it.'}` : `You reached wave ${game.wave + 1} of ${LEVEL1.waves.length}. ${game.wave === 3 ? 'Atlas ignores mazes. Put strong towers near the straight line to Olympus.' : 'Towers near Olympus also cover the spot where enemies stop to attack it.'}${game.boxSpent ? ' You keep everything from the boxes you opened.' : ''}`;
  setTimeout(() => { if (game?.over) show('end'); }, 1100);
}

// ---------------------------------------------------------------- building and selecting
function hint(s = '') { if ($('hint').textContent !== s) $('hint').textContent = s; }
function choose(k) { tool = k === tool ? null : k; moving = null; pending = ''; view.clearGhost(); if (tool) { sel = null; hint(tool === 'wall' ? 'Tap a square to build a wall. The dots show where enemies will walk.' : `${TOWERS[tool].name}: ${TOWERS[tool].text} Tap a square.`); } else hint(game?.phase === 'prep' ? 'Choose a building, then tap a square. Tap a building to upgrade it.' : ''); }
function pick(s) { sel = s; if (moving) { moving = null; hint(''); } const t = s && s !== 'olympus' ? game.structs.get(`${s.r},${s.c}`) : null; view.select(t, t && t.kind !== 'wall' && !t.rubble ? rangeOf(game, t) : 0); }
function look(at) {
  const from = moving && [moving.r, moving.c], kind = moving ? game.structs.get(`${from}`).kind : tool, cmd = moving ? { type: 'move', r: moving.r, c: moving.c, tr: at.r, tc: at.c } : { type: 'build', kind, ...at };
  const can = game.can(cmd), next = game.grid.free(at.r, at.c) ? game.preview(kind, at.r, at.c, from) : { route: [], sealed: false }; view.ghost(kind, at.r, at.c, { ok: can.ok, ...next }); return { cmd, can, next, kind };
}
function startMove() { const { r, c } = sel, s = game.structs.get(`${r},${c}`); sel = null; tool = null; view.select(s, 0); moving = { r, c }; pending = ''; hint('Tap a square to move it there. Esc cancels.'); }
function tap(x, y, touch) {
  if (mode !== 'play' || game.over) return; const at = (tool || moving ? null : view.touch(x, y)) ?? view.pick(x, y); if (!at) { pick(null); return; }
  const s = game.structs.get(`${at.r},${at.c}`);
  if (moving || (tool && !(s && !s.rubble) && !game.grid.isOlympus(at.r, at.c))) {
    const { cmd, can, next, kind } = look(at), id = `${kind}${at.r},${at.c}`; if (!can.ok) { pending = ''; toast(can.reason); return; }
    const ruin = !moving && s?.rubble, closes = next.sealed && !game.route().sealed && game.resting;
    if ((touch || closes || ruin) && pending !== id) { pending = id; hint(closes ? 'This closes every route. Enemies will break through a wall. Tap again to confirm.' : ruin ? `This clears away the ruined ${TOWERS[s.kind].name}. Tap again to confirm.` : moving ? 'Tap again to move it here.' : 'Tap again to build here.'); return; }
    pending = ''; game.command(cmd); view.clearGhost(); if (moving) { pick(at); return; } if (tool !== 'wall') choose(null); else hint(`Wall built. ${game.route().sealed ? 'Every route is closed.' : `Enemies now walk ${game.route().route.length - 1} squares.`}`); return;
  }
  if (tool) choose(null); pick(game.grid.isOlympus(at.r, at.c) ? 'olympus' : s ? at : null);
}
function act(cmd) { const res = game.command(cmd); if (!res.ok) toast(res.reason); if (cmd.type === 'sell') pick(null); else pick(sel); }
function startWave() { if (mode === 'play' && game.command({ type: 'startWave' }).ok) { if (tool === 'wall') choose(null); hint(''); } }
function pause(on) { if (on && mode === 'play' && !game.over) show('paused'); else if (!on && mode === 'paused') { last = performance.now(); lag = 0; show('play'); } }

// ---------------------------------------------------------------- towers and boxes
const inLevel = () => (game && !game.over ? game : null);
function openCollection() { if (mode !== 'play' && mode !== 'menu') return; if (inLevel()) { choose(null); pick(null); } show('collection'); }
function leaveCollection() { show(inLevel() ? 'play' : 'menu'); }
function open(kind) { // the reward is saved before the player sees it, so a reload changes nothing
  const c = save.collection, g = inLevel(); if (revealing() || (g && !g.resting)) return; let got = null;
  if (kind === 'free') got = openBox(c, rand); else if (g) { if (g.command({ type: 'buyBox' }).ok) got = draw(c, rand); } else got = buyBox(c, rand);
  if (!got) return; store(disk, save);
  if (g) { g.command({ type: 'reward', kind: got.kind, unlock: got.unlocked, fragments: got.fragments }); if (got.unlocked) makeBar(g, icons, choose); }
  drawCollection(c, g); reveal(got, { canPlace: !!g, done: (place) => { if (place) { show('play'); choose(got.kind); } } });
}

// ---------------------------------------------------------------- loop
function layout() { const h = innerHeight; view.pads = { top: 66, bottom: Math.min(h * 0.32, ($('dock').offsetHeight || 110) + 14) }; view.resize(); }
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; if (!game || document.hidden) return;
  if (mode === 'play') {
    lag += dt * speed; for (let i = 0; lag >= DT && i < 5; i++) { lag -= DT; game.step(); } if (lag > DT) lag = 0;
    for (const e of game.events.splice(0)) { view.event(e); news(e, game); if (e.type === 'won' || e.type === 'lost') finish(e.type === 'won'); if (e.type === 'waveStart') { if (tool === 'wall' || moving) choose(null); hint(''); } }
    drawHud(game); drawBar(game, tool); drawPanel(game, sel, act, startMove, () => pick(null));
  }
  if (mode === 'play' || mode === 'paused' || mode === 'end') view.draw(game, mode === 'paused' ? 0 : dt);
}

try { view = new View($('field')); } catch (e) { console.error(e); $('fail').hidden = false; }
if (view) {
  icons = view.icons(['wall', ...KINDS]); setIcons(icons); show('menu');
  listen($('field'), view, { tap, hover: (x, y) => { if (mode !== 'play' || !(tool || moving) || game.over) return; const at = view.pick(x, y), s = at && game.structs.get(`${at.r},${at.c}`); if (at && !(s && !s.rubble)) look(at); else view.clearGhost(); }, leave: () => { if (tool || moving) view.clearGhost(); } });
  const on = (id, f) => { $(id).onclick = f; };
  on('playNew', () => begin(false)); on('playBase', () => begin(true)); on('openBoxes', openCollection); on('towers', openCollection); on('colBack', leaveCollection); on('openFree', () => open('free')); on('openBuy', () => open('buy'));
  on('start', startWave); on('pause', () => pause(true)); on('resume', () => pause(false)); on('quit', () => { game = null; show('menu'); }); on('swap', () => { keepBase(save, game); store(disk, save); $('swap').hidden = true; $('endText').textContent = 'This base is now the saved one.'; $('again').focus(); }); on('again', () => begin(withBase)); on('endMenu', () => { game = null; show('menu'); }); on('speed', () => { speed = speed === 1 ? 2 : 1; $('speed').textContent = `${speed}x`; });
  addEventListener('click', (e) => { if (mode === 'play') letGo(e, document); }); addEventListener('resize', layout); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
  addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (revealing()) { if (k === 'escape') skipReveal(); return; } if (mode === 'collection') { if (k === 'escape' || k === 'c') leaveCollection(); return; } if (k === 'p') { pause(mode === 'play'); return; } if (mode === 'paused' && k === 'escape') { pause(false); return; } if (mode !== 'play' || game.over) return;
    if (k === 'escape') { if (tool || moving) choose(null); else pick(null); } else if (k === 'c') openCollection(); else if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); startWave(); } else if (toolsOf(game)[Number(k) - 1]) choose(toolsOf(game)[Number(k) - 1]);
  });
  requestAnimationFrame(frame);
}
