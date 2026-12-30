// Stock and the "Clearance sale" option (isCloseout) are set through Shopware's Admin API, with the public demo login of the image.
const { inside } = require('./docker'), u = 'http://localhost:18090';
const sql = q => inside(['lastitem-shop-1', 'mysql', '-h127.0.0.1', '-uroot', '-proot', 'shopware', '-N', '-e', q]);
const api = async (method, path, body, token) => { const r = await fetch(u + '/api' + path, { method, headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(`${path} ${r.status} ${(await r.text()).slice(0, 200)}`); return r.status === 204 ? null : r.json(); };
module.exports = {
  prepare: async stock => {
    const id = sql('SELECT LOWER(HEX(p.id)) FROM product p JOIN product_visibility v ON v.product_id=p.id WHERE p.parent_id IS NULL AND p.child_count=0 AND p.active=1 AND p.min_purchase<=1 ORDER BY p.product_number LIMIT 1');
    const token = (await api('POST', '/oauth/token', { grant_type: 'password', client_id: 'administration', scopes: 'write', username: 'admin', password: 'shopware' })).access_token;
    await api('PATCH', `/product/${id}`, { stock, isCloseout: process.env.CLEARANCE !== '0' }, token);
    return { id, last: +sql('SELECT COALESCE(MAX(auto_increment),0) FROM `order`'), about: { version: '6.7.17.0', clearanceSale: process.env.CLEARANCE !== '0' } };
  },
  result: async s => ({ stock: +sql(`SELECT stock FROM product WHERE id=UNHEX('${s.id}')`), orders: sql(`SELECT o.order_number, l.quantity, (SELECT t.name FROM order_transaction x JOIN payment_method_translation t ON t.payment_method_id=x.payment_method_id WHERE x.order_id=o.id LIMIT 1) FROM \`order\` o JOIN order_line_item l ON l.order_id=o.id AND l.order_version_id=o.version_id WHERE o.auto_increment>${s.last} AND l.product_id=UNHEX('${s.id}')`).split('\n').filter(Boolean).map(x => x.split('\t')).map(([id, quantity, payment]) => ({ id, payment, quantity: +quantity })) }),
  button: '#confirmFormSubmit', confirmed: /checkout\/finish/, warnings: '.alert-danger:visible, .alert-warning:visible',
  walk: async (p, mail, s) => {
    await p.goto(`${u}/detail/${s.id}`, { waitUntil: 'load' }); const no = p.locator('.js-cookie-permission-button button, .cookie-permission-button button').first(); if (await no.isVisible().catch(() => false)) await no.click();
    await Promise.all([p.waitForResponse(r => r.url().includes('/checkout/line-item/add')), p.locator('.btn-buy').first().click()]); await p.waitForTimeout(500);
    await p.goto(`${u}/checkout/register`, { waitUntil: 'load' }); const f = (n, v) => p.locator(`[name="${n}"]:visible`).first().fill(v);
    const mr = p.locator('select[name="salutationId"]:visible').first(); if (await mr.count()) await mr.selectOption({ index: 1 });
    await f('billingAddress[firstName]', 'Anna'); await f('billingAddress[lastName]', 'Test'); await f('email', mail); await f('billingAddress[street]', 'Testweg 1'); await f('billingAddress[zipcode]', '10115'); await f('billingAddress[city]', 'Berlin');
    await p.locator('select[name="billingAddress[countryId]"]:visible').first().selectOption({ label: 'Germany' }); const d = p.locator('[name="acceptedDataProtection"]:visible'); if (await d.count()) await d.first().check();
    await p.locator('.register-submit button').first().click(); await p.waitForURL(/checkout\/confirm/); await p.waitForLoadState('load'); await p.locator('#tos').check();
  },
};
