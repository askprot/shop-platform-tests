<?php // set <stock> | get <product> <last order id>. Uses PrestaShop's own classes; works on PHP 7.1 and newer.
$_SERVER['HTTP_HOST'] = 'localhost:18090'; $_SERVER['REQUEST_URI'] = '/'; $_SERVER['REMOTE_ADDR'] = '127.0.0.1';
require '/var/www/html/config/config.inc.php'; Shop::setContext(Shop::CONTEXT_SHOP, 1); $db = Db::getInstance();
$stock = function ($p) use ($db) { return (int) $db->getValue('SELECT quantity FROM ' . _DB_PREFIX_ . 'stock_available WHERE id_product=' . (int) $p . ' AND id_product_attribute=0 AND id_shop=1', false); };
if ($argv[1] === 'set') {
    Configuration::updateValue('PS_MAIL_METHOD', 3); // no e-mails
    $p = (int) $db->getValue('SELECT p.id_product FROM ' . _DB_PREFIX_ . 'product p LEFT JOIN ' . _DB_PREFIX_ . 'product_attribute a USING(id_product) WHERE p.active=1 AND a.id_product IS NULL AND p.cache_is_pack=0 AND p.is_virtual=0 AND p.minimal_quantity<=1 AND p.customizable=0 ORDER BY 1', false);
    StockAvailable::setProductOutOfStock($p, 0); StockAvailable::setQuantity($p, 0, (int) $argv[2]);
    if ($stock($p) !== (int) $argv[2]) { fwrite(STDERR, "stock not set\n"); exit(1); }
    echo "\n@@", json_encode(['product' => $p, 'last' => (int) $db->getValue('SELECT MAX(id_order) FROM ' . _DB_PREFIX_ . 'orders', false), 'about' => ['version' => _PS_VERSION_, 'php' => PHP_VERSION, 'debug' => _PS_MODE_DEV_, 'stockManagement' => Configuration::get('PS_STOCK_MANAGEMENT'), 'sellWithoutStock' => Configuration::get('PS_ORDER_OUT_OF_STOCK')]]);
} else {
    $o = $db->executeS('SELECT o.id_order id, o.payment, o.current_state status, d.product_quantity quantity FROM ' . _DB_PREFIX_ . 'orders o JOIN ' . _DB_PREFIX_ . 'order_detail d USING(id_order) WHERE d.product_id=' . (int) $argv[2] . ' AND o.id_order>' . (int) $argv[3], true, false);
    foreach ($o as &$x) { $x['quantity'] = (int) $x['quantity']; }
    echo "\n@@", json_encode(['orders' => $o, 'stock' => $stock($argv[2])]);
}
