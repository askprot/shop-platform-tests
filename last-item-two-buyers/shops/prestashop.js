const { inside } = require('./docker'), u = 'http://localhost:18090', state = (...a) => inside(['-u', 'www-data', 'lastitem-shop-1', 'php', '--', ...a], __dirname + '/prestashop/state.php');
const step = async (p, b) => { await Promise.all([p.waitForNavigation({ waitUntil: 'load' }), p.locator(b).first().click()]); };
module.exports = {
  prepare: async stock => state('set', stock), result: async s => state('get', s.product, s.last),
  button: '#payment-confirmation button', confirmed: /order-confirmation/, warnings: '.alert-danger:visible, .alert-warning:visible, .modal.show:visible',
  walk: async (p, mail, s) => {
    await p.goto(`${u}/index.php?controller=product&id_product=${s.product}`, { waitUntil: 'load' });
    await Promise.all([p.waitForResponse(r => /cart/.test(r.url()) && r.request().method() === 'POST'), p.locator('[data-button-action="add-to-cart"]:visible').first().click()]); await p.waitForTimeout(500);
    await p.goto(`${u}/index.php?controller=order`, { waitUntil: 'load' }); const f = (n, v) => p.locator(`[name="${n}"]:visible`).first().fill(v);
    await f('firstname', 'Anna'); await f('lastname', 'Test'); await f('email', mail);
    for (const c of await p.locator('#checkout-personal-information-step form input[type=checkbox][required]').all()) if (await c.isVisible()) await c.check({ force: true });
    await step(p, '#checkout-personal-information-step button[name="continue"]:visible');
    await f('address1', '1 rue du Test'); await f('city', 'Paris'); await f('postcode', '75001');
    await step(p, 'button[name="confirm-addresses"]:visible'); await step(p, 'button[name="confirmDeliveryOption"]:visible');
    await p.locator('input[data-module-name="ps_wirepayment"]').first().check({ force: true });
    for (const c of await p.locator('#conditions-to-approve input[type=checkbox]').all()) await c.check({ force: true });
    await p.locator('#payment-confirmation button:not([disabled])').first().waitFor();
  },
};
