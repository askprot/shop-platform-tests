const { inside } = require('./docker'), state = (...a) => inside(['lastitem-cli-1', 'php', '-d', 'memory_limit=512M', '/usr/local/bin/wp', 'eval-file', '-', ...a], __dirname + '/woocommerce/state.php');
module.exports = {
  prepare: async stock => state('set', stock), result: async s => state('get', s.product, s.last),
  button: '.wc-block-components-checkout-place-order-button:visible, #place_order:visible', confirmed: /order-received/,
  warnings: '.wc-block-components-notice-banner.is-error:visible, .woocommerce-error:visible',
  walk: async (p, mail, s) => {
    await p.goto(s.url, { waitUntil: 'load' }); await p.locator('button.single_add_to_cart_button:visible, .add_to_cart_button:visible').first().click(); await p.waitForLoadState('load'); await p.waitForTimeout(700);
    await p.goto(s.checkout, { waitUntil: 'load' }); const a = { first_name: 'Anna', last_name: 'Test', address_1: '1 rue du Test', postcode: '75001', city: 'Paris' };
    if (s.about.checkout === 'blocks') {
      await p.locator('#email').fill(mail); await p.locator('#shipping-first_name').waitFor(); await p.waitForTimeout(800);
      for (const [n, v] of Object.entries(a)) await p.locator(`#shipping-${n}`).fill(v);
      await p.waitForTimeout(2500); await p.locator('input[name="radio-control-wc-payment-method-options"][value="cod"]').check({ force: true });
      await p.locator('.wc-block-components-checkout-place-order-button:not([disabled]):not([aria-disabled="true"])').waitFor();
    } else {
      for (const [n, v] of Object.entries({ ...a, phone: '0100000000', email: mail })) { const x = p.locator(`#billing_${n}`); if (await x.count()) await x.fill(v); }
      await p.locator('#billing_email').blur(); await p.waitForTimeout(2500); await p.locator('#payment_method_cod').check({ force: true }); await p.locator('#place_order').waitFor();
    }
  },
};
