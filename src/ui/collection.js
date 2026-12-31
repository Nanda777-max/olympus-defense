// The collection: every tower, its cards and fragments, the box, its odds and guarantees, and the reveal.
import { TOWERS, KINDS } from '../data/towers.js';
import { PRICES } from '../data/economy.js';
import { ODDS, CARDS, DUPES, PITY, BOX, RARITIES } from '../data/boxes.js';
import { unlocked, need, due } from '../sim/boxes.js';
import { el } from './panels.js';
const $ = (id) => document.getElementById(id), cap = (s) => s[0].toUpperCase() + s.slice(1), plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let icons = {}; export const setIcons = (i) => { icons = i; };
const meter = (n, of, cls = '') => { const m = el('div', { className: `meter ${cls}` }, el('i')); m.firstChild.style.width = `${Math.min(100, (n / of) * 100)}%`; return m; };

function card(k, c) {
  const T = TOWERS[k], own = unlocked(c, k), cards = c.cards[k] || 0, frags = c.fragments[k] || 0, next = PRICES.fragments.findIndex((f, i) => i > 0 && f > frags);
  const img = el('img', { src: icons[k] || '', alt: '', width: 96, height: 96 }), body = el('div', {}, el('h3', { textContent: T.name }), el('p', { className: 'title', textContent: `${T.title} · ${cap(T.rarity)}` }));
  body.append(own ? el('p', { className: 'state', textContent: `Unlocked · ${plural(frags, 'fragment')}` }) : el('p', { className: 'state', textContent: `Locked · ${cards} of ${plural(need(k), 'card')}` }), own ? meter(frags, PRICES.fragments[next < 0 ? 2 : next], 'frag') : meter(cards, need(k)));
  const steps = el('ol'); for (const [i, t] of [T.text, `+40% damage, more health.`, `${T.special}${T.dmg ? ' +40% damage.' : ''}`, `${T.top ? `${T.top} ` : ''}More health and reach.${T.dmg ? ' +40% damage.' : ''}`].entries()) { if (i === 1 && !T.dmg) t2(steps, 'More health.', i); else t2(steps, t, i); }
  function t2(list, text, i) { const f = PRICES.fragments[i - 1]; list.append(el('li', {}, text, ...(f ? [el('b', { textContent: ` ${f} fragments`, className: own && frags >= f ? 'have' : '' })] : []))); }
  body.append(steps, el('p', { className: 'small', textContent: `${T.cost} coins · ${T.dmg ? `${T.dmg} damage every ${T.cd}s · ` : ''}range ${T.range} · ${T.hp} health` }));
  const a = el('article', { className: `god ${T.rarity}${own ? '' : ' locked'}` }, img, body); a.dataset.kind = k; return a;
}

// from: { game } inside a level, or null in the menu. Returns what the box buttons may do.
export function offers(c, game) {
  const busy = game && !game.resting ? 'Boxes can only be opened between waves' : '', price = `${BOX.price} coins`;
  const free = { ok: c.boxes > 0 && !busy, why: busy, label: `Open a free box (${c.boxes})` };
  if (game) { const can = game.can({ type: 'buyBox' }); return { free, buy: { ok: can.ok, why: busy || (can.ok ? '' : can.reason), label: `Buy a box: ${price}`, note: !game.paysBoxes ? '' : `You can spend ${game.boxCoins} coins on boxes. Only coins earned in this level count. You have ${Math.floor(game.coins)}.` } }; }
  return { free, buy: { ok: c.coins >= BOX.price, why: c.coins >= BOX.price ? '' : 'Not enough coins in the treasury', label: `Buy a box: ${price}`, note: `Treasury: ${c.coins} coins. Coins left after a win go here, and only buy boxes.` } };
}
export function drawCollection(c, game) {
  const o = offers(c, game), d = due(c), n = KINDS.filter((k) => unlocked(c, k)).length;
  $('count').textContent = `${n} of ${KINDS.length} towers unlocked`; $('colBack').textContent = game ? 'Back to the level' : 'Menu';
  for (const [id, b] of [['openFree', o.free], ['openBuy', o.buy]]) { $(id).textContent = b.label; $(id).disabled = !b.ok; } $('openFree').classList.toggle('go', o.free.ok); $('openBuy').classList.toggle('go', !o.free.ok && o.buy.ok);
  $('boxNote').textContent = o.buy.note; $('boxWhy').textContent = o.buy.why || (o.free.ok ? '' : o.free.why);
  const t = el('table', {}, el('tr', {}, ...['Rarity', 'Chance', 'Cards to unlock', 'Fragments per duplicate'].map((x) => el('th', { textContent: x })))); for (const r of RARITIES) t.append(el('tr', { className: r }, el('td', { textContent: cap(r) }), el('td', { textContent: `${ODDS[r]}%` }), el('td', { textContent: String(CARDS[r]) }), el('td', { textContent: String(DUPES[r]) })));
  const pity = (r, words) => el('div', { className: `pity ${r}` }, el('span', { textContent: d[r] ? `${words} guaranteed after ${plural(d[r], 'more box', 'more boxes')}` : `Next box: ${words} guaranteed` }), meter(PITY[r] - d[r], PITY[r]));
  $('odds').replaceChildren(t, pity('epic', 'Epic or better'), pity('legendary', 'Legendary'));
  $('gods').replaceChildren(...RARITIES.map((r) => el('section', {}, el('h2', { textContent: cap(r) }), el('div', { className: 'grid' }, ...KINDS.filter((k) => TOWERS[k].rarity === r).map((k) => card(k, c))))));
}

// The reveal. The reward is already saved, so skipping or closing the page loses nothing.
let timer = 0, finish = null;
export function reveal(got, { canPlace, done }) {
  const T = TOWERS[got.kind], big = got.rarity === 'legendary', box = $('reveal'), after = document.activeElement; box.className = `screen ${got.rarity}`; box.hidden = false; $('prize').hidden = true; $('chest').hidden = false; $('skip').focus();
  const show = () => {
    clearTimeout(timer); finish = null; $('chest').hidden = true; $('prize').hidden = false; box.classList.add('open'); $('prizeImg').src = icons[got.kind] || ''; $('prizeRarity').textContent = `${cap(got.rarity)}${got.forced ? ' · guaranteed' : ''}`; $('prizeName').textContent = T.name; $('prizeTitle').textContent = T.title;
    $('prizeText').textContent = got.unlocked ? `Unlocked! ${T.text}${got.fragments ? ` You also get ${got.fragments} fragments.` : ''}` : got.duplicate ? `You already have ${T.name}, so this card becomes ${got.fragments} fragments.` : `Card ${got.cards} of ${got.need}. ${plural(got.need - got.cards, 'more card')} to unlock.`;
    $('place').hidden = !(got.unlocked && canPlace); $('place').textContent = `Place ${T.name} now`; ($('place').hidden ? $('prizeOk') : $('place')).focus();
  };
  const close = (place) => { box.hidden = true; box.className = 'screen'; done(place); if (!place && after?.isConnected && !after.disabled) after.focus(); else if (!place) $('colBack').focus(); };
  $('skip').onclick = show; $('prizeOk').onclick = () => close(false); $('place').onclick = () => close(true); finish = show; timer = setTimeout(show, calm.matches ? 50 : big ? 2200 : 900);
}
export const revealing = () => !$('reveal').hidden;
export const skipReveal = () => { if (finish) finish(); else $('prizeOk').click(); };
