FROM php:8.4-apache
COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/
RUN install-php-extensions bcmath ftp gd intl opcache pdo_mysql soap sockets sodium xsl zip @composer && apt-get update && apt-get install -y --no-install-recommends git unzip && rm -rf /var/lib/apt/lists/* && a2enmod rewrite headers
RUN printf 'memory_limit=1G\nopcache.memory_consumption=256\nopcache.max_accelerated_files=60000\nrealpath_cache_size=10M\nmax_execution_time=120\n' > /usr/local/etc/php/conf.d/shop.ini \
 && printf '<VirtualHost *:80>\nDocumentRoot /app/pub\n<Directory /app/pub>\nRequire all granted\nAllowOverride All\nOptions FollowSymLinks\n</Directory>\n</VirtualHost>\n' > /etc/apache2/sites-available/000-default.conf \
 && mkdir /app && chown www-data /app /var/www
USER www-data
WORKDIR /app
RUN php -d memory_limit=3G /usr/local/bin/composer create-project --repository-url=https://repo.mage-os.org/ mage-os/project-community-edition:4.2.0 . --no-interaction --no-progress --no-dev -q && composer clear-cache -q
USER root
