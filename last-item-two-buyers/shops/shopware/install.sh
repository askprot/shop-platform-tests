#!/bin/sh
# Production mode, and the address the browser uses. The demo data come with the image.
set -eu; run() { docker exec -i lastitem-shop-1 sh -c "$1"; }
until run 'curl -s -o /dev/null -m 20 -w "%{http_code}" http://localhost/' 2>/dev/null | grep -q 200; do sleep 2; done
run "mysql -h127.0.0.1 -uroot -proot shopware -e \"UPDATE sales_channel_domain SET url=REPLACE(url,'http://localhost','http://localhost:18090') WHERE url LIKE 'http://localhost%' AND url NOT LIKE '%18090%'\" 2>/dev/null"
run 'cd /var/www/html && sed -i "s/^APP_ENV=.*/APP_ENV=prod/; s#^APP_URL=.*#APP_URL=http://localhost:18090#" .env && php bin/console cache:clear --env=prod -q'
