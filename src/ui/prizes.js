// What a win gave, as tiles on the win screen. A box or chest shows its cards once it is opened.
import { TITANS, LAURELS } from '../data/boxes.js';
import { TOWERS } from '../data/towers.js';
import { el } from './panels.js';
const $ = (id) => document.getElementById(id);
// pay: what bankWin returned. The list of prizes, in the order they appear.
export function prizesOf({ first, laurels, health, days, boxes, chest }) {
  return [
    laurels && { id: 'laurels', title: `+${laurels} laurels`, note: first ? `${LAURELS.first} for the first win${health ? `, ${health} for the health of Olympus` : ''}` : days > 1 ? `Pay for ${days} days` : 'Your win for today' },
    boxes && { id: 'box', title: boxes > 1 ? `${boxes} reward boxes` : 'Reward box', note: 'One card' },
    chest && { id: 'chest', title: 'Titan Chest', note: `Three cards from ${TITANS[chest].name}` },
  ].filter(Boolean);
}
export function drawPrizes(pay) {
  const list = pay ? prizesOf(pay) : []; $('won').hidden = !list.length; $('prizes').replaceChildren(...list.map((p, i) => {
    const art = p.id === 'laurels' ? el('i', { className: 'laurel' }) : el('div', { className: `chest${p.id === 'chest' ? ' sky' : ''}` }, el('i')), t = el('li', {}, el('div', { className: 'art' }, art), el('b', { textContent: p.title }), el('span', { textContent: p.note })); t.dataset.prize = p.id; t.style.setProperty('--i', i); return t;
  }));
}
export function opened(id, cards, icons) {
  const t = document.querySelector(`#prizes [data-prize=${id}]`); if (!t) return; t.classList.add('opened');
  t.querySelector('.art').replaceChildren(...cards.map((b) => el('img', { src: icons[b.kind] || '', alt: '', className: b.rarity }))); t.querySelector('span').textContent = cards.map((b) => `${TOWERS[b.kind].name}${b.unlocked ? ' (new)' : ''}`).join(', ');
}
