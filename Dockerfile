FROM php:7-apache
RUN apt-get update && apt-get install -y --no-install-recommends libpng-dev \
    && docker-php-ext-install mysqli gd && docker-php-ext-enable mysqli gd \
    && rm -rf /var/lib/apt/lists/*
