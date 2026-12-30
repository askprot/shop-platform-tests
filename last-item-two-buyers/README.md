# One item left, two buyers

One item is in stock. Two customers, each in a separate browser session, go through the whole shop: product, cart, address, delivery, payment. Then both press the last button. How many orders does the shop accept?

The story behind the test, in plain words: [One item left, two buyers](https://dev.to/askprot/one-item-left-two-buyers-what-i-saw-when-i-tested-five-shop-platforms-1h0n).

## Results

378 runs on 30 December 2026, on a laptop (Intel Core i7-12800H), one shop at a time. "Hold empty" means that the WooCommerce field *Hold stock (minutes)* is empty. "No clearance" means that the *Clearance sale* option of Shopware is off, so it is allowed to sell more than it has.

| Shop | Stock | Buyers | Delay | Runs | Orders accepted | Stock wrong afterwards | Shop and browser agree |
|---|---|---|---|---|---|---|---|
| mage-os-4.2.0 | 1 | 2 | 0 ms | 10 | 1 in 10 | 0 | 10 of 10 |
| mage-os-4.2.0 | 1 | 2 | 100 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| mage-os-4.2.0 | 1 | 2 | 200 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| mage-os-4.2.0 | 1 | 2 | 1500 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| mage-os-4.2.0 | 100 | 6 | 0 ms | 5 | 6 in 5 | 0 | 5 of 5 |
| prestashop-1.7.8.11 | 1 | 2 | 0 ms | 10 | 2 in 10 | 2 | 10 of 10 |
| prestashop-1.7.8.11 | 1 | 2 | 100 ms | 5 | 2 in 5 | 0 | 5 of 5 |
| prestashop-1.7.8.11 | 1 | 2 | 200 ms | 5 | 2 in 5 | 0 | 5 of 5 |
| prestashop-1.7.8.11 | 1 | 2 | 1500 ms | 5 | 2 in 5 | 0 | 5 of 5 |
| prestashop-1.7.8.11 | 100 | 6 | 0 ms | 15 | 6 in 15 | 9 | 15 of 15 |
| prestashop-8.2.8 | 1 | 2 | 0 ms | 10 | 2 in 10 | 0 | 10 of 10 |
| prestashop-8.2.8 | 1 | 2 | 100 ms | 5 | 1 in 1, 2 in 4 | 0 | 5 of 5 |
| prestashop-8.2.8 | 1 | 2 | 200 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| prestashop-8.2.8 | 1 | 2 | 1500 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| prestashop-8.2.8 | 100 | 6 | 0 ms | 15 | 6 in 15 | 7 | 15 of 15 |
| prestashop-9.2.0 | 1 | 2 | 0 ms | 10 | 2 in 10 | 0 | 10 of 10 |
| prestashop-9.2.0 | 1 | 2 | 100 ms | 5 | 2 in 5 | 0 | 5 of 5 |
| prestashop-9.2.0 | 1 | 2 | 200 ms | 5 | 1 in 1, 2 in 4 | 0 | 5 of 5 |
| prestashop-9.2.0 | 1 | 2 | 1500 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| prestashop-9.2.0 | 100 | 6 | 0 ms | 15 | 6 in 15 | 4 | 15 of 15 |
| shopware-6.7.17.0-no-clearance | 1 | 2 | 1500 ms | 3 | 2 in 3 | 0 | 3 of 3 |
| shopware-6.7.17.0 | 1 | 2 | 0 ms | 10 | 2 in 10 | 0 | 10 of 10 |
| shopware-6.7.17.0 | 1 | 2 | 100 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| shopware-6.7.17.0 | 1 | 2 | 200 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| shopware-6.7.17.0 | 1 | 2 | 1500 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| shopware-6.7.17.0 | 100 | 6 | 0 ms | 5 | 6 in 5 | 0 | 5 of 5 |
| sylius-2.3.1 | 1 | 2 | 0 ms | 10 | 1 in 10 | 0 | 10 of 10 |
| sylius-2.3.1 | 1 | 2 | 100 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| sylius-2.3.1 | 1 | 2 | 200 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| sylius-2.3.1 | 1 | 2 | 1500 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| sylius-2.3.1 | 100 | 6 | 0 ms | 10 | 1 in 10 | 0 | 10 of 10 |
| woocommerce-10.0.7-blocks-hold-empty | 1 | 2 | 0 ms | 10 | 2 in 10 | 0 | 10 of 10 |
| woocommerce-10.0.7-blocks | 1 | 2 | 0 ms | 10 | 1 in 9, 2 in 1 | 0 | 10 of 10 |
| woocommerce-10.0.7-blocks | 1 | 2 | 100 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| woocommerce-10.0.7-blocks | 1 | 2 | 200 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| woocommerce-10.0.7-blocks | 1 | 2 | 1500 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| woocommerce-10.0.7-blocks | 100 | 6 | 0 ms | 5 | 6 in 5 | 0 | 5 of 5 |
| woocommerce-10.0.7-classic-hold-empty | 1 | 2 | 0 ms | 10 | 2 in 10 | 0 | 10 of 10 |
| woocommerce-10.0.7-classic | 1 | 2 | 0 ms | 10 | 1 in 8, 2 in 2 | 0 | 10 of 10 |
| woocommerce-10.0.7-classic | 1 | 2 | 100 ms | 5 | 1 in 3, 2 in 2 | 0 | 5 of 5 |
| woocommerce-10.0.7-classic | 1 | 2 | 200 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| woocommerce-10.0.7-classic | 1 | 2 | 1500 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| woocommerce-10.0.7-classic | 100 | 6 | 0 ms | 5 | 6 in 5 | 0 | 5 of 5 |
| woocommerce-11.4.1-blocks-hold-empty | 1 | 2 | 0 ms | 10 | 2 in 10 | 0 | 10 of 10 |
| woocommerce-11.4.1-blocks | 1 | 2 | 0 ms | 10 | 1 in 10 | 0 | 10 of 10 |
| woocommerce-11.4.1-blocks | 1 | 2 | 100 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| woocommerce-11.4.1-blocks | 1 | 2 | 200 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| woocommerce-11.4.1-blocks | 1 | 2 | 1500 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| woocommerce-11.4.1-blocks | 100 | 6 | 0 ms | 5 | 6 in 5 | 0 | 5 of 5 |
| woocommerce-11.4.1-classic-hold-empty | 1 | 2 | 0 ms | 10 | 2 in 10 | 0 | 10 of 10 |
| woocommerce-11.4.1-classic | 1 | 2 | 0 ms | 10 | 1 in 10 | 0 | 10 of 10 |
| woocommerce-11.4.1-classic | 1 | 2 | 100 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| woocommerce-11.4.1-classic | 1 | 2 | 200 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| woocommerce-11.4.1-classic | 1 | 2 | 1500 ms | 5 | 1 in 5 | 0 | 5 of 5 |
| woocommerce-11.4.1-classic | 100 | 6 | 0 ms | 5 | 6 in 5 | 0 | 5 of 5 |

In Sylius, the customers refused in the test with 100 items pressed the button again, one by one. All of them got the order, in 10 of 10 runs, and the stock ended at 94.

## Run it

You need Docker, Node 20 or newer, and Google Chrome. The images, WooCommerce, Sylius and Magento are downloaded from their public sources. The shop listens only on `localhost:18090`, but the containers can reach the internet.

```
npm install
PS_TAG=9.2.0-6.0-classic-8.4-apache shops/up.sh prestashop
node race.js prestashop --rounds 10
node race.js prestashop --rounds 5 --delay 200
node race.js prestashop --rounds 5 --stock 100 --buyers 6
shops/down.sh prestashop
```

`./run-all.sh prestashop woocommerce shopware sylius magento` runs everything, one shop at a time. It takes about two hours and up to 10 GB of disk. `node summary.js` counts the results.

To use another Chrome or Chromium, set `CHROME=/path/to/it`. `down.sh` removes only the containers and data of this test.

## How it works

- `race.js` prepares the stock, lets every buyer shop up to the last step and then clicks for all of them, `--delay` milliseconds apart. The delay is a plan: `clicks` holds the time just before each click.
- **An accepted order** is one that the shop saved as placed. It is not a paid order: the tests use cash on delivery, bank transfer or check / money order.
- After every round the script reads the orders and the stock from the shop and compares them with what the customers saw. `agrees: true` means that the shop saved as many orders as customers saw confirmed. The stock is compared separately (`stockAfter` and `stockExpected`).
- `results/*.jsonl` has one line per round: when each buyer clicked, what they saw, the order numbers, the payment method, the stock left, and the settings of the shop.

## The shops

| Shop | Image | Stock is set by |
|---|---|---|
| PrestaShop 9.2.0, 8.2.8, 1.7.8.11 | `prestashop/prestashop`, PHP 8.4, 8.1 and 7.1, Apache; MariaDB 10.6 | `StockAvailable` of PrestaShop |
| WooCommerce 11.4.1, 10.0.7 | `wordpress:7.2.0-php8.4-apache`, WooCommerce from wordpress.org; MariaDB 10.6 | `WC_Product` |
| Shopware 6.7.17.0 | `dockware/shopware`, production mode, Apache and MySQL 8 in one container | Admin API |
| Sylius 2.3.1 | `sylius/sylius-standard` on `php:8.4-apache`, production mode; MariaDB 10.6 | the database |
| Mage-OS 4.2.0 (Magento) | `mage-os/project-community-edition` on `php:8.4-apache`, production mode; MariaDB 10.6, OpenSearch 2.19 | REST API, a new product every round |

The shop container has 2 processor cores (Shopware 3, together with its database), the database 1. Debug mode is off. WooCommerce keeps its orders as posts here, as after an installation from the command line. No extra cache and no Redis. The databases keep their default settings, except two options for Magento in its `compose.yaml`.

## What it does not prove

- **How often this happens in a real shop.** The clicks are forced to come together.
- **How online payment behaves.** Some payment modules save the order before the payment, some after it.
- **What a faster, slower or busier server does.** It changes the time window.
- **Why it happens.** The results show how many orders were accepted. They do not trace the database.

## Licence

MIT
