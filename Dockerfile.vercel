
FROM dunglas/frankenphp:1-php8.3

RUN install-php-extensions pdo_mysql

WORKDIR /app

COPY . /app

RUN mkdir -p /app/uploads/productos

COPY Caddyfile /etc/caddy/Caddyfile

ENV PORT=80

CMD ["frankenphp", "run", "--config", "/etc/caddy/Caddyfile"]
