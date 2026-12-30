<?php // wp eval-file - setup | checkout <blocks|classic> | hold <minutes, or nothing> | set <stock> | get <product> <last order id>
$do = $args[0]; $all = array_merge(array_keys(wc_get_order_statuses()), ['wc-checkout-draft']);
if ($do === 'setup') {
    foreach (['woocommerce_coming_soon' => 'no', 'woocommerce_default_country' => 'FR', 'woocommerce_currency' => 'EUR', 'woocommerce_enable_guest_checkout' => 'yes', 'woocommerce_cod_settings' => ['enabled' => 'yes', 'title' => 'Cash on delivery', 'enable_for_methods' => [], 'enable_for_virtual' => 'yes']] as $k => $v) update_option($k, $v);
    WC_Install::create_pages(); $zone = new WC_Shipping_Zone(0); $zone->add_shipping_method('free_shipping');
    $p = new WC_Product_Simple(); $p->set_name('Mug'); $p->set_regular_price('10'); $p->set_status('publish'); $p->save(); update_option('test_product', $p->get_id());
    update_option('test_blocks_page', wc_get_page_id('checkout'));
    update_option('test_classic_page', wp_insert_post(['post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Classic checkout', 'post_name' => 'classic-checkout', 'post_content' => '<!-- wp:shortcode -->[woocommerce_checkout]<!-- /wp:shortcode -->']));
    echo 'installed ', WC()->version, "\n";
} elseif ($do === 'checkout') { update_option('woocommerce_checkout_page_id', get_option('test_' . $args[1] . '_page')); flush_rewrite_rules(); echo 'checkout ', $args[1], ' ', wc_get_checkout_url(), "\n";
} elseif ($do === 'hold') { update_option('woocommerce_hold_stock_minutes', $args[1] ?? ''); echo 'hold stock ', var_export(get_option('woocommerce_hold_stock_minutes'), true), "\n";
} elseif ($do === 'set') {
    $p = wc_get_product(get_option('test_product')); $p->set_manage_stock(true); $p->set_backorders('no'); $p->set_stock_quantity((int) $args[1]); $p->save();
    $last = wc_get_orders(['type' => 'shop_order', 'limit' => 1, 'orderby' => 'ID', 'order' => 'DESC', 'return' => 'ids', 'status' => $all]);
    echo '@@', json_encode(['product' => $p->get_id(), 'url' => get_permalink($p->get_id()), 'checkout' => wc_get_checkout_url(), 'last' => $last[0] ?? 0, 'about' => ['version' => WC()->version, 'wordpress' => get_bloginfo('version'), 'php' => PHP_VERSION, 'debug' => WP_DEBUG, 'holdStock' => get_option('woocommerce_hold_stock_minutes'), 'schema' => get_option('woocommerce_schema_version'), 'orderTables' => get_option('woocommerce_custom_orders_table_enabled'), 'checkout' => has_block('woocommerce/checkout', wc_get_page_id('checkout')) ? 'blocks' : 'classic']]);
} else {
    $orders = []; $refused = [];
    foreach (wc_get_orders(['type' => 'shop_order', 'limit' => -1, 'status' => $all]) as $o) if ($o->get_id() > (int) $args[2]) foreach ($o->get_items() as $l) if ($l->get_product_id() === (int) $args[1]) {
        $x = ['id' => $o->get_id(), 'payment' => $o->get_payment_method(), 'status' => $o->get_status(), 'quantity' => $l->get_quantity()];
        in_array($x['status'], ['processing', 'on-hold', 'completed'], true) ? $orders[] = $x : $refused[] = $x;
    }
    echo '@@', json_encode(['orders' => $orders, 'notCounted' => $refused, 'stock' => (int) wc_get_product((int) $args[1])->get_stock_quantity()]);
}
