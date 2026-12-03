#!/bin/sh
set -e

echo "[entrypoint] Menerapkan skema database..."
npx prisma db push --skip-generate
echo "[entrypoint] Memastikan akun admin tersedia..."
npm run db:seed

exec "$@"
