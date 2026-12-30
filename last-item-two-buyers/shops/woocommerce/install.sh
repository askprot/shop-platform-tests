#!/bin/sh
# An ordinary installation: WordPress, then WooCommerce from wordpress.org. WC_VERSION=11.4.1 shops/woocommerce/install.sh
set -eu; cd "$(dirname "$0")"; : "${WC_VERSION:?}"
wp() { docker exec -i lastitem-cli-1 php -d memory_limit=512M /usr/local/bin/wp "$@"; } # WooCommerce 11.4 needs more than the default 128 MB
until wp core version >/dev/null 2>&1; do sleep 1; done
wp core install --url=http://localhost:18090 --title='Test shop' --admin_user=demo --admin_email=demo@example.com --admin_password=local-test-shop-1 --skip-email --quiet
wp rewrite structure '/%postname%/' --quiet
wp plugin install woocommerce --version="$WC_VERSION" --activate --quiet
wp eval-file - setup < state.php
