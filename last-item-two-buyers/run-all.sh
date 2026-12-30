#!/bin/bash
# The whole series, one shop at a time: ./run-all.sh [prestashop] [woocommerce] [shopware] [sylius] [magento]
cd "$(dirname "$0")"; failed=0; trap 'failed=1' ERR # a shop that did not start, or a run with an error, ends in "INCOMPLETE"
set -E
series() { # <shop> <label>
  export LABEL=$2
  node race.js $1 --rounds 10; node race.js $1 --rounds 5 --delay 100; node race.js $1 --rounds 5 --delay 200; node race.js $1 --rounds 5 --delay 1500
}
many() { LABEL=$2 node race.js $1 --rounds ${3:-10} --stock 100 --buyers 6; }
if [[ " $* " == *" prestashop "* ]]; then
  for t in 9.2.0-6.0-classic-8.4-apache 8.2.8-8.1-apache 1.7.8.11-7.1-apache; do
    export PS_TAG=$t; shops/up.sh prestashop && { series prestashop prestashop-${t%%-*}; many prestashop prestashop-${t%%-*} 15; }; shops/down.sh prestashop
  done
fi
if [[ " $* " == *" woocommerce "* ]]; then
  for v in ${WC_VERSIONS:-11.4.1 10.0.7}; do
    export WC_VERSION=$v; wc() { docker exec -i lastitem-cli-1 php -d memory_limit=512M /usr/local/bin/wp eval-file - "$@" < shops/woocommerce/state.php; }
    shops/up.sh woocommerce && {
      for c in blocks classic; do wc checkout $c; wc hold 60; series woocommerce woocommerce-$v-$c; many woocommerce woocommerce-$v-$c 5
        wc hold; LABEL=woocommerce-$v-$c-hold-empty node race.js woocommerce --rounds 10; done; }
    shops/down.sh woocommerce
  done
fi
if [[ " $* " == *" shopware "* ]]; then
  shops/up.sh shopware && { series shopware shopware-6.7.17.0; many shopware shopware-6.7.17.0 5; LABEL=shopware-6.7.17.0-no-clearance CLEARANCE=0 node race.js shopware --rounds 3 --delay 1500; }; shops/down.sh shopware
fi
if [[ " $* " == *" sylius "* ]]; then
  shops/up.sh sylius && { series sylius sylius-2.3.1; LABEL=sylius-2.3.1 node race.js sylius --rounds 10 --stock 100 --buyers 6 --retry; }; shops/down.sh sylius
fi
if [[ " $* " == *" magento "* ]]; then
  shops/up.sh magento && { series magento mage-os-4.2.0; many magento mage-os-4.2.0 5; }; shops/down.sh magento
fi
[ $failed = 0 ] && echo FINISHED || { echo 'INCOMPLETE: see the messages above'; exit 1; }
