#!/bin/bash
# shops/up.sh prestashop|woocommerce : starts a clean shop and waits until it answers. Needs PS_TAG or WC_VERSION.
set -eu; [ "$(df --output=avail -BG / | tail -1 | tr -dc 0-9)" -ge 3 ] || { echo "less than 3 GB of free disk"; exit 1; }; cd "$(dirname "$0")/$1"; docker compose up -d --quiet-pull >/dev/null 2>&1 || { docker compose logs --tail 20; exit 1; } # waits for the database's own health check
[ ! -f install.sh ] || ./install.sh
for _ in $(seq 150); do
  [ "$(curl -sL -m 20 -o /dev/null -w '%{http_code}' http://localhost:18090/)" = 200 ] && { echo "$1 is ready"; exit 0; }
  [ "$(docker inspect -f '{{.State.Running}}' lastitem-shop-1)" = true ] || break; sleep 2
done; docker logs --tail 30 lastitem-shop-1; exit 1
