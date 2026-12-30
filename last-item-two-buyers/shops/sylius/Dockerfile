FROM php:8.4-apache AS code
COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/
RUN install-php-extensions exif gd intl opcache pdo_mysql sodium zip @composer && apt-get update && apt-get install -y --no-install-recommends git unzip && rm -rf /var/lib/apt/lists/*
RUN printf 'memory_limit=512M\nopcache.memory_consumption=256\nopcache.max_accelerated_files=60000\nrealpath_cache_size=8M\n' > /usr/local/etc/php/conf.d/shop.ini \
 && printf '<VirtualHost *:80>\nDocumentRoot /app/public\n<Directory /app/public>\nRequire all granted\nFallbackResource /index.php\n</Directory>\n</VirtualHost>\n' > /etc/apache2/sites-available/000-default.conf \
 && mkdir /app && chown www-data /app /var/www
USER www-data
WORKDIR /app
RUN composer create-project sylius/sylius-standard:2.3.1 . --no-interaction --no-progress --no-scripts -q && composer clear-cache -q

FROM node:22 AS assets
COPY --from=code /app /app
WORKDIR /app
RUN corepack enable && COREPACK_ENABLE_DOWNLOAD_PROMPT=0 yarn install --non-interactive && npx encore production

FROM code
COPY --from=assets --chown=www-data /app/public/build /app/public/build
USER root
