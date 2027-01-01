// The guided first game: what to say next, and where to point. It looks only at the game, so it can never get out of step.
import { TOWERS } from '../data/towers.js';
import { WALL } from '../data/economy.js';
const $ = (id) => document.getElementById(id), at = (r, c) => ({ r, c });
// Good squares for Archer Posts on level 1, best first. Twelve of them beat Atlas in every test.
export const SPOTS = [[5, 15], [7, 15], [5, 13], [7, 13], [5, 14], [7, 14], [4, 15], [8, 15], [4, 13], [8, 13], [5, 11], [7, 11], [5, 12], [7, 12], [4, 14], [8, 14]].map(([r, c]) => at(r, c));
const BEND = [at(6, 10), at(6, 12), at(6, 9)]; // squares on the road for the first wall

// p: { g, save, mode, tool, sel, read, opened }. read holds the lessons closed with their button, opened says if a box was opened.
// at: a button to point to. spot: a square to build on. tap: a building to tap. button: the lesson waits for this button.
export function lesson({ g, save, mode, tool, sel, read, opened }) {
  const boxes = g.phase === 'break' && g.wave === 1, free = save.collection.boxes;
  if (mode === 'collection') return !boxes ? null : free && !opened ? { id: 'open', text: 'Open a free box. It may hold a new god for your defence.', at: '#openFree' } : { id: 'back', text: `${free ? 'You can open the others too. ' : ''}New towers join the bar at the bottom. Go back when you are done.`, at: '#colBack' };
  if (mode !== 'play' || g.over) return null;
  if (g.phase === 'wave') return g.wave === 0 ? { id: 'watch', text: 'Your archers shoot by themselves. Each enemy they beat pays you coins.' } : null;
  const towers = [...g.structs.values()].filter((s) => s.kind !== 'wall' && !s.rubble), cost = TOWERS.archer.cost, fits = (kind, list) => list.find((s) => g.can({ type: 'build', kind, ...s }).ok);
  const place = (id, kind, text, list, then) => { const spot = fits(kind, list); return !spot ? null : tool === kind ? { id, text: then, spot } : { id, text, at: `#bar [data-kind=${kind}]` }; };
  const start = { id: 'start', text: g.phase === 'prep' ? 'Your defence is ready. Press Start wave.' : 'Ready? Press Start wave.', at: '#start' };
  const more = (text) => place('more', 'archer', text, SPOTS, 'Build on the glowing square, or on any free one you like.') ?? start, n = Math.floor(g.coins / cost), posts = `${n} more Archer Post${n === 1 ? '' : 's'}`;
  if (g.phase === 'prep') {
    if (!read.has('goal')) return { id: 'goal', text: 'The Titans are marching on Olympus! Enemies come out of the gate and follow the dots to the temple. Stop them before they tear it down.', button: 'Show me how', gate: true };
    if (towers.length < 1) return place('tower', 'archer', `Start with an Archer Post. It costs ${cost} of your coins. Tap it.`, SPOTS, 'Now tap the glowing square, close to Olympus.') ?? start;
    if (towers.length < 2) { const next = place('second', 'archer', 'Good. Now one on the other side of the road. Tap Archer Post again.', SPOTS, 'Tap the glowing square.'); if (next) return next; }
    if (!g.walls) { const next = place('wall', 'wall', `Walls cost only ${WALL.cost} coins. Enemies walk around them, so your archers can shoot for longer. Tap Wall.`, BEND, 'Tap the glowing square on the road, and watch the dots bend.'); if (next) return next; }
    if (!read.has('look') && towers.length) { const s = sel && sel !== 'olympus' && g.structs.get(`${sel.r},${sel.c}`); return s && s.kind !== 'wall' ? { id: 'look', text: 'The circle shows how far it shoots. In this card you can upgrade, move or sell it.', button: 'Got it' } : { id: 'look', text: 'Tap one of your Archer Posts.', tap: at(towers[0].r, towers[0].c) }; }
    return more(`You have coins for ${posts}. Build near Olympus, where every enemy ends up.`);
  }
  if (boxes && free && !opened) return { id: 'boxes', text: `Wave cleared! You have ${free} free box${free === 1 ? '' : 'es'}, each with a card for a tower. Open one now. The clock waits for you in this first game.`, at: '#towers' };
  if (g.wave === g.level.waves.length - 1 && !read.has('titan')) return { id: 'titan', text: 'Atlas the Titan comes next. He walks straight to Olympus and smashes through walls, so build close to that line.', button: 'Got it' };
  return more(`You have coins for ${posts}, or for a new tower from your boxes. More towers, then the next wave.`);
}

// The card with the words, the arrow, and the glowing square.
let said = '';
export function drawCoach(l, view) {
  const card = $('coach'), arrow = $('arrow'); document.body.classList.toggle('coached', !!l); document.body.classList.toggle('ready', l?.at === '#start'); if (!l) { if (!card.hidden) { card.hidden = arrow.hidden = true; said = ''; view.spot(null); } return; }
  if (said !== l.text) { said = l.text; card.hidden = false; $('coachText').textContent = l.text; $('coachOk').hidden = !l.button; $('coachOk').textContent = l.button ?? ''; }
  view.spot(l.spot ?? null); const field = l.spot ?? l.tap, box = l.at && document.querySelector(l.at)?.getBoundingClientRect(), p = field ? view.screen(field.c, l.tap ? 1.7 : 0.1, field.r) : l.gate ? view.gateAt() : box?.width ? { x: box.left + box.width / 2, y: box.top } : null;
  arrow.hidden = !p; if (!p) return; const under = !!box && box.top < 70; arrow.classList.toggle('under', under); arrow.style.left = `${p.x}px`; arrow.style.top = `${under ? box.bottom : p.y}px`;
}
