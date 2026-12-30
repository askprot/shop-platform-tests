// node race.js <shop> [--stock 1] [--buyers 2] [--delay 0] [--rounds 10] [--retry]
// Every buyer is a separate browser session that walks through the shop up to the last button.
// Then all of them press it, <delay> ms apart. Afterwards the shop's own data says what was sold.
const { chromium } = require('playwright-core'), fs = require('fs'), path = require('path');
const args = process.argv.slice(3), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : Number(args[i + 1]); };
const shop = require('./shops/' + process.argv[2]), stock = opt('stock', 1), buyers = opt('buyers', 2), delay = opt('delay', 0), rounds = opt('rounds', 10), retry = args.includes('--retry');
const out = path.join(__dirname, 'results', `${process.env.LABEL || process.argv[2]}.jsonl`), shots = path.join(__dirname, 'screenshots'); fs.mkdirSync(shots, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)), clean = s => s.replace(/\s+/g, ' ').trim().slice(0, 200);
const warnings = async p => clean((await p.locator(shop.warnings).allInnerTexts()).join(' '));

async function press(p) {
  const before = await warnings(p); await p.evaluate(() => { window.pageBeforeTheClick = true; });
  const clicked = p.clickedAt = Date.now(); await p.locator(shop.button).first().click({ noWaitAfter: true });
  return async () => { // what the customer sees; no clear answer within 60 seconds is an error of the test
    while (Date.now() < clicked + 60000) {
      await sleep(50);
      try {
        const s = await p.evaluate(() => ({ old: !!window.pageBeforeTheClick, ready: document.readyState === 'complete' }));
        if (shop.confirmed.test(p.url()) && !s.old && s.ready) return { result: 'confirmed', ms: Date.now() - clicked, says: clean(await p.locator('h1,h2,h3').first().innerText().catch(() => '')) };
        const w = await warnings(p);
        if (w && (!s.old || w !== before)) return { result: 'refused', ms: Date.now() - clicked, says: w };
        if (!s.old && s.ready && shop.sentBack && shop.sentBack.test(p.url())) { await sleep(1000); return { result: 'refused', ms: Date.now() - clicked, says: await warnings(p) || '(no message)' }; }
      } catch (e) { if (!/context was destroyed|navigat/i.test(e.message)) throw e; }
    }
    return { result: 'TEST ERROR', says: 'no clear answer at ' + p.url() };
  };
}

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }); let bad = 0;
  try {
    for (let round = 1; round <= rounds; round++) {
      const start = await shop.prepare(stock), people = [];
      for (let i = 0; i < buyers; i++) {
        const p = await (await browser.newContext({ viewport: { width: 1280, height: 1000 }, locale: 'en-GB' })).newPage(); p.setDefaultTimeout(30000);
        try { await shop.walk(p, `buyer${Date.now()}${i}@example.com`, start); } catch (e) { await p.screenshot({ path: `${shots}/stuck.png`, fullPage: true }); throw new Error(`TEST ERROR while shopping at ${p.url()}: ${e.message.split('\n').slice(0, 3).join(' ')}`); }
        people.push(p);
      }
      const t = Date.now(), clicks = [];
      const said = await Promise.all((await Promise.all(people.map(async (p, i) => { await sleep(i * delay); const answer = await press(p); clicks[i] = p.clickedAt - t; return answer; }))).map(f => f()));
      const end = await shop.result(start), confirmed = said.filter(x => x.result === 'confirmed').length;
      const row = { at: new Date().toISOString(), shop: process.env.LABEL || process.argv[2], ...start.about, stock, buyers, delay, round, clicks, said, orders: end.orders, stockAfter: end.stock, stockExpected: stock - end.orders.reduce((n, o) => n + o.quantity, 0) };
      row.agrees = confirmed === end.orders.length && said.every(x => x.result !== 'TEST ERROR'); if (!row.agrees) bad++;
      if (round === 1) await Promise.all(people.map((p, i) => i < 2 && p.screenshot({ path: `${shots}/${row.shop}-${stock}-${delay}-${i + 1}.png` })));
      if (retry) { row.secondClick = []; for (const [i, p] of people.entries()) if (said[i].result === 'refused') row.secondClick.push(await (await press(p))()); const e = await shop.result(start); row.ordersAfterSecondClick = e.orders.length; row.stockAfterSecondClick = e.stock; }
      fs.appendFileSync(out, JSON.stringify(row) + '\n');
      console.log(`${row.shop} round ${round}: stock ${stock}, ${buyers} buyers, +${delay} ms | orders ${end.orders.length} | stock after ${end.stock}${end.stock === row.stockExpected ? '' : ` (expected ${row.stockExpected})`} | ${said.map(x => x.result + (x.result === 'confirmed' ? '' : `: ${x.says.slice(0, 70)}`)).join(' ; ')}${retry ? ` | after a second click: ${row.ordersAfterSecondClick} orders, stock ${row.stockAfterSecondClick}` : ''}${row.agrees ? '' : '  ** browser and shop disagree **'}`);
      for (const p of people) await p.context().close();
    }
  } finally { await browser.close(); }
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
