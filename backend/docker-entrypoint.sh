#!/bin/sh
# =============================================================================
# CollabTool — Docker Entrypoint Script
# =============================================================================
# Runs as ROOT so it can fix ownership on mounted volumes, then drops to
# www-data before exec-ing php-fpm. This is the correct su-exec pattern.
#
# WHY run as root first: When a Docker volume is mounted (e.g. in dev or for
# storage/logs), the files inside it may be owned by the host user (e.g. UID
# 1000). PHP-FPM runs as www-data and needs write access. We fix ownership
# here at runtime so it works regardless of host UID.
# =============================================================================
set -e

echo "[entrypoint] Creating required runtime directories..."
mkdir -p \
    storage/framework/sessions \
    storage/framework/views \
    storage/framework/cache/data \
    storage/logs \
    bootstrap/cache

echo "[entrypoint] Fixing ownership on storage, cache, and vendor..."
# WHY chown storage + vendor: Volume mounts override build-time ownership.
# storage/cache must be writable for Laravel. vendor/ must be writable so
# `composer install` (run as www-data in dev) can add dev packages like
# fakerphp, laravel/pail etc. that were excluded by --no-dev in the image build.
chown -R www-data:www-data storage bootstrap/cache
chmod -R 755 storage bootstrap/cache
# Fix vendor only if it exists (named volume in dev, image-baked in prod)
if [ -d "vendor" ]; then
    chown -R www-data:www-data vendor
fi

# Run Laravel bootstrap optimisations if APP_ENV is production.
# WHY conditional: In dev, we want fresh config on each request. In prod,
# cached config/routes give a significant performance boost.
if [ "${APP_ENV}" = "production" ]; then
    echo "[entrypoint] Production mode: caching config, routes, and views..."
    su-exec www-data php artisan config:cache
    su-exec www-data php artisan route:cache
    su-exec www-data php artisan view:cache
fi

echo "[entrypoint] Dropping privileges to www-data and starting PHP-FPM..."
# WHY su-exec instead of gosu or sudo: su-exec is a minimal Alpine-native tool
# that replaces the shell with the target user's process (no wrapper PID).
# This means signals (SIGTERM, SIGINT) are delivered directly to php-fpm,
# enabling graceful shutdown — critical for zero-downtime deployments.
exec su-exec www-data "$@"
