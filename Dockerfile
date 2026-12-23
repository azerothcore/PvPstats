FROM php:8.4-apache
# production settings: PHP warnings go to the log, not into the pages
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
RUN apt-get update && apt-get install -y --no-install-recommends libpng-dev \
    && docker-php-ext-install mysqli gd && docker-php-ext-enable mysqli gd \
    && rm -rf /var/lib/apt/lists/*
