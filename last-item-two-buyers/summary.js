// node summary.js : counts the raw results (results/*.jsonl) into a Markdown table.
const fs = require('fs'), dir = __dirname + '/results/', groups = new Map();
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.jsonl')).sort()) for (const line of fs.readFileSync(dir + f, 'utf8').split('\n').filter(Boolean)) {
  const r = JSON.parse(line), key = [r.shop, r.stock, r.buyers, r.delay].join('|'); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(r);
}
console.log('| Shop | Stock | Buyers | Delay | Runs | Orders accepted | Stock wrong afterwards | Shop and browser agree |\n|---|---|---|---|---|---|---|---|');
for (const [key, rows] of groups) {
  const [shop, stock, buyers, delay] = key.split('|'), n = {}; for (const r of rows) n[r.orders.length] = (n[r.orders.length] || 0) + 1;
  console.log(`| ${shop} | ${stock} | ${buyers} | ${delay} ms | ${rows.length} | ${Object.entries(n).map(([k, v]) => `${k} in ${v}`).join(', ')} | ${rows.filter(r => r.stockAfter !== r.stockExpected).length} | ${rows.filter(r => r.agrees).length} of ${rows.length} |`);
}
