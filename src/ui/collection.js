// The collection: every tower, its cards and fragments, the box, its odds and guarantees, and the reveal.
import { TOWERS, KINDS } from '../data/towers.js';
import { PRICES } from '../data/economy.js';
import { ODDS, CARDS, DUPES, PITY, BOX, RARITIES, TITANS, chestName, UNIVERSAL } from '../data/boxes.js';
import { unlocked, need, due, canSwap } from '../sim/boxes.js';
import { LEVELS } from '../data/levels.js';
import { strip, LAND } from './reel.js';
import { el } from './panels.js';
const $ = (id) => document.getElementById(id), cap = (s) => s[0].toUpperCase() + s.slice(1), plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let icons = {}; export const setIcons = (i) => { icons = i; };
const meter = (n, of, cls = '') => { const m = el('div', { className: `meter ${cls}` }, el('i')); m.firstChild.style.width = `${Math.min(100, (n / of) * 100)}%`; return m; };

function card(k, c, busy) {
  const T = TOWERS[k], own = unlocked(c, k), cards = c.cards[k] || 0, frags = c.fragments[k] || 0, next = PRICES.fragments.findIndex((f, i) => i > 0 && f > frags);
  const img = el('img', { src: icons[k] || '', alt: '', width: 96, height: 96 }), body = el('div', {}, el('h3', { textContent: T.name }), el('p', { className: 'title', textContent: `${T.title} · ${cap(T.rarity)}` }));
  body.append(own ? el('p', { className: 'state', textContent: `Unlocked · ${plural(frags, 'fragment')}` }) : el('p', { className: 'state', textContent: `Locked · ${cards} of ${plural(need(k), 'card')}` }), own ? meter(frags, PRICES.fragments[next < 0 ? 2 : next], 'frag') : meter(cards, need(k)));
  const steps = el('ol'); for (const [i, t] of [T.text, `+40% damage, more health.`, `${T.special}${T.dmg ? ' +40% damage.' : ''}`, `${T.top ? `${T.top} ` : ''}More health and reach.${T.dmg ? ' +40% damage.' : ''}`].entries()) { if (i === 1 && !T.dmg) t2(steps, 'More health.', i); else t2(steps, t, i); }
  function t2(list, text, i) { const f = PRICES.fragments[i - 1]; list.append(el('li', {}, text, ...(f ? [el('b', { textContent: ` ${f} fragments`, className: own && frags >= f ? 'have' : '' })] : []))); }
  body.append(steps, el('p', { className: 'small', textContent: `${T.cost} coins · ${T.dmg ? `${T.dmg} damage every ${T.cd}s · ` : ''}range ${T.range} · ${T.hp} health` }));
  if (UNIVERSAL.price[T.rarity] && !own) { const b = el('button', { className: 'swap', textContent: swapLabel(k), disabled: !!busy || !canSwap(c, k).ok }); b.dataset.swap = k; body.append(b); }
  const a = el('article', { className: `god ${T.rarity}${own ? '' : ' locked'}` }, img, body); a.dataset.kind = k; return a;
}

export const swapLabel = (k, sure = false) => (sure ? `Tap again to spend ${UNIVERSAL.price[TOWERS[k].rarity]} on a ${TOWERS[k].name} card` : `Swap ${UNIVERSAL.price[TOWERS[k].rarity]} Universal Fragments for a card`);
// from: { game } inside a level, or null in the menu. Returns what the box buttons may do.
export function offers(c, game) {
  const busy = game && !game.resting ? 'Boxes can only be opened between waves' : '', price = `${BOX.price} coins`;
  const free = { ok: c.boxes > 0 && !busy, why: busy, label: `Open a free box (${c.boxes})` };
  if (game) { const can = game.can({ type: 'buyBox' }); return { free, buy: { ok: can.ok, why: busy || (can.ok ? '' : can.reason), label: `Buy a box: ${price}`, note: !game.paysBoxes ? '' : `This level has ${game.boxStock} of its ${BOX.perLevel} boxes left to sell. You can spend ${game.boxCoins} coins on boxes, as only coins earned in this level count. You have ${Math.floor(game.coins)}.` } }; }
  return { free, buy: { ok: c.coins >= BOX.price, why: c.coins >= BOX.price ? '' : 'Not enough coins in the treasury', label: `Buy a box: ${price}`, note: `Treasury: ${c.coins} coins. Coins left after a win go here, and only buy boxes. A level you have won before adds at most ${BOX.perReplay} each time. These do not count towards the ${BOX.perLevel} a level sells.` } };
}
export const chestLabel = (titan) => `Open ${chestName(titan)}`;
export function drawCollection(c, game, titans = []) {
  const o = offers(c, game), d = due(c), n = KINDS.filter((k) => unlocked(c, k)).length;
  $('count').textContent = `${n} of ${KINDS.length} towers unlocked`; $('colBack').textContent = game ? 'Back to the level' : 'Menu';
  for (const [id, b] of [['openFree', o.free], ['openBuy', o.buy]]) { $(id).textContent = b.label; $(id).disabled = !b.ok; } $('openFree').classList.toggle('go', o.free.ok); $('openBuy').classList.toggle('go', !o.free.ok && o.buy.ok);
  $('boxNote').textContent = o.buy.note; $('boxWhy').textContent = o.buy.why || (o.free.ok ? '' : o.free.why);
  const t = el('table', {}, el('tr', {}, ...['Rarity', 'Chance', 'Cards to unlock', 'Fragments per duplicate'].map((x) => el('th', { textContent: x })))); for (const r of RARITIES) t.append(el('tr', { className: r }, el('td', { textContent: cap(r) }), el('td', { textContent: `${ODDS[r]}%` }), el('td', { textContent: String(CARDS[r]) }), el('td', { textContent: String(DUPES[r]) })));
  const pity = (r, words) => el('div', { className: `pity ${r}` }, el('span', { textContent: d[r] ? `${words} guaranteed after ${plural(d[r], 'more box', 'more boxes')}` : `Next box: ${words} guaranteed` }), meter(PITY[r] - d[r], PITY[r]));
  const lucky = Math.round((ODDS.legendary / (ODDS.epic + ODDS.legendary)) * 100); $('odds').replaceChildren(t, pity('epic', 'Epic or better'), pity('legendary', 'Legendary'), el('p', { className: 'small', textContent: `A guaranteed "Epic or better" card has a ${lucky}% chance of being Legendary.` }), ...(c.starters > 0 ? [el('p', { className: 'small', textContent: `Your next ${plural(c.starters, 'free box is a starter box', 'free boxes are starter boxes')}. A Common card in one is a tower you do not have yet, while there is one.` })] : []));
  const waiting = c.chests[0]; $('openTitan').hidden = !waiting; $('openTitan').disabled = !!o.free.why; if (waiting) $('openTitan').textContent = chestLabel(waiting);
  const next = LEVELS.find((l) => !titans.includes(l.boss)), won = titans.length ? `Opened: ${titans.map((k) => TITANS[k].name).join(', ')}. ` : '';
  $('titanNote').textContent = waiting ? o.free.why || 'Won in battle and waiting for you. Each card also counts towards the guarantees above.' : `${won}${next ? `Beat ${TITANS[next.boss].name} at the end of level ${next.id} to win his chest.` : 'You have beaten them all, and every chest was yours.'}`;
  $('uniCount').textContent = c.universal; $('uniText').textContent = `Every card you open gives ${UNIVERSAL.perCard}. Swap ${UNIVERSAL.price.rare} for a Rare card or ${UNIVERSAL.price.epic} for an Epic card of a locked god you choose below.`;
  $('uniNote').textContent = o.free.why ? 'You can swap between waves.' : 'Legendary gods only come from boxes and chests. A god\'s own fragments are separate and cannot be swapped.';
  $('gods').replaceChildren(...RARITIES.map((r) => el('section', {}, el('h2', { textContent: cap(r) }), el('div', { className: 'grid' }, ...KINDS.filter((k) => TOWERS[k].rarity === r).map((k) => card(k, c, o.free.why))))));
}

// The reveal. The rewards are already saved, so skipping or closing the page loses nothing.
// cards: one for a box, three for a Titan Chest, which opens once and then shows them one by one.
// Nothing before the end of the spin hints at the rarity.
const SPIN = 3400, STEP = 122; // milliseconds, and the width of one square with its gap
let timer = 0, finish = null;
export function reveal(cards, { titan = null, spinning = true, canPlace, done }) {
  const box = $('reveal'), after = document.activeElement, many = cards.length > 1; let i = 0;
  box.className = `screen ${titan ? `titan ${titan}` : ''}`; box.setAttribute('aria-label', titan ? chestName(titan) : spinning ? 'Reward box' : 'Swapped card'); $('chestName').textContent = titan ? chestName(titan) : ''; box.hidden = false; $('prize').hidden = true; $('chest').hidden = false; $('reel').hidden = true; document.querySelector('#chest .lift').hidden = false; $('skip').focus();
  const show = () => {
    const got = cards[i], T = TOWERS[got.kind], last = i === cards.length - 1; clearTimeout(timer); finish = null; box.className = `screen ${got.rarity} open`; $('chest').hidden = true; $('prize').hidden = true; void $('prize').offsetWidth; $('prize').hidden = false; // hidden and shown again, so each card pops
    $('prizeCount').textContent = many ? `Card ${i + 1} of ${cards.length}` : ''; $('prizeImg').src = icons[got.kind] || ''; $('prizeRarity').textContent = `${cap(got.rarity)}${got.forced ? ' · guaranteed' : ''}`; $('prizeName').textContent = T.name; $('prizeTitle').textContent = T.title;
    $('prizeText').textContent = got.unlocked ? `Unlocked! ${T.text}${got.fragments ? ` You also get ${got.fragments} fragments.` : ''}` : got.duplicate ? `You already have ${T.name}, so this card becomes ${got.fragments} fragments.` : `Card ${got.cards} of ${got.need} for ${T.name}. ${plural(got.need - got.cards, 'more card')} to unlock.`; $('prizeUni').textContent = got.universal ? `+${got.universal} Universal Fragments` : got.swapped ? `${got.swapped} Universal Fragments spent` : '';
    $('prizeAll').replaceChildren(...(many ? cards.map((b, n) => el('span', { className: `${n <= i ? b.rarity : 'wait'}${n === i ? ' now' : ''}` }, ...(n <= i ? [el('img', { src: icons[b.kind] || '', alt: '' })] : []))) : []));
    $('place').hidden = many || !(got.unlocked && canPlace); $('place').textContent = `Place ${T.name} now`; $('prizeOk').textContent = last ? 'Continue' : 'Next card'; $('prizeOk').classList.toggle('go', many); ($('place').hidden ? $('prizeOk') : $('place')).focus();
  };
  const spin = () => {
    if (calm.matches) { show(); return; } clearTimeout(timer); finish = show; box.className = 'screen'; $('prize').hidden = true; $('chest').hidden = false; document.querySelector('#chest .lift').hidden = true; $('reel').hidden = false; $('chestName').textContent = many ? `Card ${i + 1} of ${cards.length}` : ''; $('skip').focus();
    const row = $('reel').firstElementChild, at = (n) => `translateX(${-n * STEP - 56}px)`; row.replaceChildren(...strip(cards[i]).map((k) => el('span', { className: TOWERS[k].rarity }, el('img', { src: icons[k] || '', alt: '' }))));
    row.animate([{ transform: at(0) }, { transform: at(LAND + (Math.random() - 0.5) * 0.6) }], { duration: SPIN, easing: 'cubic-bezier(.12, .7, .1, 1)', fill: 'forwards' });
    timer = setTimeout(() => { row.children[LAND].classList.add('land'); timer = setTimeout(show, 700); }, SPIN);
  };
  const close = (place) => { box.hidden = true; box.className = 'screen'; done(place); if (place) return; if (after?.isConnected && !after.disabled && after.offsetParent) after.focus(); else $('colBack').focus(); };
  $('skip').onclick = show; $('prizeOk').onclick = () => { if (++i < cards.length) spin(); else close(false); }; $('place').onclick = () => close(true); if (!spinning) { show(); return; } finish = show; timer = setTimeout(spin, calm.matches ? 50 : titan ? 2600 : 800);
}
export const revealing = () => !$('reveal').hidden;
export const skipReveal = () => { if (finish) finish(); else $('prizeOk').click(); };
