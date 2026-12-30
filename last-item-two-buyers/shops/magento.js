// A new product for every round, created through Magento's REST API. "Stock" is what can still be sold: the quantity plus the reservations.
const { inside } = require('./docker'), u = 'http://localhost:18090', sql = q => inside(['lastitem-db-1', 'mariadb', '-uroot', '-ptest', 'magento', '-N', '-e', q]);
const api = async (path, body, token) => { const r = await fetch(`${u}/rest/V1${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(`${path} ${r.status} ${(await r.text()).slice(0, 300)}`); return r.json(); };
module.exports = {
  prepare: async stock => {
    const token = await api('/integration/admin/token', { username: 'admin', password: 'Test12345x' }), sku = 'mug-' + Date.now();
    await api('/products', { product: { sku, name: sku, price: 10, status: 1, visibility: 4, type_id: 'simple', attribute_set_id: 4, weight: 1, extension_attributes: { website_ids: [1], stock_item: { qty: stock, is_in_stock: true, manage_stock: true } } } }, token);
    inside(['-u', 'www-data', 'lastitem-shop-1', 'php', 'bin/magento', 'indexer:reindex']);
    return { sku, about: { version: 'Mage-OS 4.2.0' } };
  },
  result: async s => ({ stock: Number(sql(`SELECT (SELECT quantity FROM inventory_source_item WHERE sku='${s.sku}') + COALESCE((SELECT SUM(quantity) FROM inventory_reservation WHERE sku='${s.sku}'),0)`)), orders: sql(`SELECT o.increment_id, i.qty_ordered, p.method, o.status FROM sales_order o JOIN sales_order_item i ON i.order_id=o.entity_id JOIN sales_order_payment p ON p.parent_id=o.entity_id WHERE i.sku='${s.sku}' AND o.state<>'canceled'`).split('\n').filter(Boolean).map(x => x.split('\t')).map(([id, quantity, payment, status]) => ({ id, payment, status, quantity: Number(quantity) })) }),
  button: '.payment-method._active button.checkout:visible', confirmed: /checkout\/onepage\/success/, warnings: '.message-error:visible, .message.error:visible, .modal-popup.confirm._show:visible',
  walk: async (p, mail, s) => {
    await p.goto(`${u}/${s.sku}.html`, { waitUntil: 'load' }); await p.waitForTimeout(1500); await p.locator('#product-addtocart-button').click(); await p.locator('.message-success:visible').first().waitFor();
    await p.goto(`${u}/checkout/`, { waitUntil: 'load' }); const f = async (n, v) => { const x = p.locator(`#shipping-new-address-form [name="${n}"]`); await x.waitFor(); await x.fill(v); };
    await p.locator('#customer-email-fieldset [name="username"]:visible').first().fill(mail);
    await f('firstname', 'Anna'); await f('lastname', 'Test'); await f('street[0]', '1 Test Street'); await f('city', 'New York'); await p.locator('#shipping-new-address-form [name="region_id"]').selectOption({ label: 'New York' }); await f('postcode', '10001'); await f('telephone', '5005006007');
    await p.waitForTimeout(3000); const r = p.locator('#checkout-shipping-method-load input[type=radio]').first(); await r.waitFor(); await r.check({ force: true });
    await p.locator('#shipping-method-buttons-container button').click(); await p.waitForURL(/#payment/); const m = p.locator('#checkmo'); await m.waitFor({ state: 'attached' }); if (await m.isVisible()) await m.check({ force: true });
    await p.locator('.payment-method._active button.checkout:not([disabled])').first().waitFor(); await p.waitForTimeout(1500); await p.locator('.loading-mask:visible').first().waitFor({ state: 'hidden' }).catch(() => {});
  },
};
