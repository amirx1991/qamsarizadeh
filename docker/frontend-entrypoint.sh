#!/bin/sh
set -eu

mkdir -p /shared-static /app/.next/cache

# Publish public files and hashed Next.js assets for nginx to serve directly.
rm -rf /shared-static/* /shared-static/.[!.]* 2>/dev/null || true
cp -a /app/public/. /shared-static/
mkdir -p /shared-static/_next/static
cp -a /app/.next/static/. /shared-static/_next/static/

chown -R nextjs:nodejs /shared-static /app/.next

exec su-exec nextjs node server.js
