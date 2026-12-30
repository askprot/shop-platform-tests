#!/bin/sh
# Production mode, no sample data; the product is created by the test. The two-factor login modules are off, so the test can use the admin API.
set -eu; run() { docker exec -u www-data lastitem-shop-1 php -d memory_limit=3G bin/magento "$@" > /tmp/lastitem-magento.log 2>&1 || { tail -25 /tmp/lastitem-magento.log; exit 1; }; }
run setup:install --base-url=http://localhost:18090/ --db-host=db --db-name=magento --db-user=root --db-password=test --admin-firstname=A --admin-lastname=T --admin-email=demo@example.com --admin-user=admin --admin-password=Test12345x --language=en_US --currency=USD --use-rewrites=1 --search-engine=opensearch --opensearch-host=search --opensearch-port=9200
run module:disable Magento_TwoFactorAuth MageOS_PasskeyAuth
run config:set payment/checkmo/active 1; run config:set system/smtp/disable 1
run setup:upgrade; run deploy:mode:set production; run indexer:reindex; run cache:flush
