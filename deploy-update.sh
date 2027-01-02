#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

echo "=== CyberTavern DirectAdmin Update ==="
echo "Working directory: $APP_DIR"

if [ ! -f artisan ]; then
  echo "ERROR: artisan not found in $APP_DIR"
  exit 1
fi

mkdir -p bootstrap/cache storage/framework/cache storage/framework/sessions storage/framework/views storage/logs
chmod -R ug+rwx bootstrap/cache storage || true

echo "1/6 Enabling maintenance mode..."
php artisan down --retry=30 || true

trap 'php artisan up || true' ERR

echo "2/6 Running database migrations..."
php artisan migrate --force

echo "3/6 Seeding class lines, 100 project themes, and quests..."
php artisan db:seed --class=DatasetAndClassSeeder --force
php artisan db:seed --class=QuestSeeder --force

echo "4/6 Ensuring storage link..."
php artisan storage:link || true

echo "5/6 Refreshing Laravel caches..."
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo "6/6 Bringing application back online..."
php artisan up

echo "=== Update complete! ==="
