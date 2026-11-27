#!/bin/sh
set -e

echo "[entrypoint] Menerapkan skema database (prisma db push)..."
npx prisma db push --skip-generate

USER_COUNT=$(npx tsx prisma/count-users.ts)

if [ "$USER_COUNT" = "0" ]; then
  echo "[entrypoint] Database kosong, menjalankan seed data demo..."
  npx tsx prisma/seed.ts
else
  echo "[entrypoint] Database sudah berisi data ($USER_COUNT user), lewati seed."
fi

exec "$@"
