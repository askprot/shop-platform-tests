#!/bin/sh
# The standard installation with the default demo data.
set -eu; run() { docker exec -u www-data lastitem-shop-1 php -d memory_limit=2G bin/console "$@"; }
run sylius:install -n -s default > /tmp/lastitem-sylius.log 2>&1 || { tail -20 /tmp/lastitem-sylius.log; exit 1; }
run assets:install -q; run cache:clear -q
