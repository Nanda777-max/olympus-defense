// node test/balance-report.mjs [coins] [wall limit]: how each scripted player does over 5 seeds
import { PLANS, play } from './plans.mjs';
import { WALL } from '../src/data/economy.js';
const coins = Number(process.argv[2] || 300), boxes = Number(process.env.BOXES || 0); WALL.limit = Number(process.argv[3] || WALL.limit);
for (const [name, plan] of Object.entries(PLANS)) {
  try { const rs = [1, 2, 3, 4, 5].map((seed) => play(plan, { seed, coins, boxes })), avg = (k) => Math.round(rs.reduce((a, r) => a + r[k], 0) / rs.length);
    console.log(`${coins}c ${name.padEnd(10)} wins ${rs.filter((r) => r.phase === 'won').length}/5  olympus ${String(avg('olympus')).padStart(4)}  coins left ${String(avg('coins')).padStart(3)}  wave ${avg('wave')}  boss hp left ${avg('boss')}  bought ${avg('bought')}/${plan.length}  ${avg('secs')}s`); }
  catch (e) { console.log(`${coins}c ${name} ${e.message}`); }
}
