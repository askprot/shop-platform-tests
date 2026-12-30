// Stock is set in the database. Every round uses the product that was ordered least, with its holds cleared.
const { inside } = require('./docker'), u = 'http://localhost:18090', sql = q => inside(['lastitem-db-1', 'mariadb', '-uroot', '-ptest', 'sylius', '-N', '-e', q]);
module.exports = {
  prepare: async stock => {
    const [variant, slug] = sql("SELECT MIN(v.id), MIN(t.slug) FROM sylius_product_variant v JOIN sylius_product p ON p.id=v.product_id JOIN sylius_product_translation t ON t.translatable_id=p.id AND t.locale='en_US' WHERE p.enabled=1 AND v.enabled=1 AND v.shipping_required=1 GROUP BY p.id HAVING COUNT(DISTINCT v.id)=1 ORDER BY (SELECT COUNT(*) FROM sylius_order_item i WHERE i.variant_id=MIN(v.id)), p.id LIMIT 1").split('\t');
    sql(`UPDATE sylius_product_variant SET tracked=1,on_hand=${stock},on_hold=0,version=version+1 WHERE id=${variant}`);
    return { variant, slug, last: +sql('SELECT COALESCE(MAX(id),0) FROM sylius_order'), about: { version: '2.3.1', product: slug } };
  },
  result: async s => ({ stock: +sql(`SELECT on_hand-on_hold FROM sylius_product_variant WHERE id=${s.variant}`), orders: sql(`SELECT o.id, i.quantity, (SELECT m.code FROM sylius_payment y JOIN sylius_payment_method m ON m.id=y.method_id WHERE y.order_id=o.id LIMIT 1), o.payment_state FROM sylius_order o JOIN sylius_order_item i ON i.order_id=o.id WHERE o.checkout_state='completed' AND i.variant_id=${s.variant} AND o.id>${s.last}`).split('\n').filter(Boolean).map(x => x.split('\t')).map(([id, quantity, payment, status]) => ({ id: +id, payment, status, quantity: +quantity })) }),
  button: 'button[type=submit]:has-text("Place order")', confirmed: /order\/thank-you/, sentBack: /checkout\/complete|\/cart/, warnings: '.alert:visible, .invalid-feedback:visible',
  walk: async (p, mail, s) => {
    await p.route(/adyen|mollie|paypal/, r => r.abort()); // plugins for online payments, not configured here
    await p.goto(`${u}/en_US/products/${s.slug}`, { waitUntil: 'load' }); await p.waitForTimeout(500); await p.locator('#add-to-cart-button').click(); await p.waitForURL(/\/cart\/?$/);
    await p.goto(`${u}/en_US/checkout/address`, { waitUntil: 'load' }); const f = (n, x) => p.locator(`#sylius_shop_checkout_address_billingAddress_${n}`).fill(x);
    await p.locator('#sylius_shop_checkout_address_customer_email').fill(mail); await p.locator('#sylius_shop_checkout_address_billingAddress_countryCode').selectOption('US'); await p.waitForTimeout(900);
    await f('firstName', 'Anna'); await f('lastName', 'Test'); await f('street', '1 Test Street'); await f('city', 'New York'); await f('postcode', '10001'); await p.waitForTimeout(900);
    const next = async to => { await p.locator('form[name^="sylius_shop_checkout"] button[type=submit]:visible, main button[type=submit]:has-text("Next"):visible').last().click(); await p.waitForURL(to); await p.waitForLoadState('load'); };
    await next(/select-shipping/); await next(/select-payment/); await p.locator('label:has-text("Cash on delivery")').first().click(); await next(/checkout\/complete/);
  },
};
