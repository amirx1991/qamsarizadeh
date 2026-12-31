#!/usr/bin/env bash
set -euo pipefail

NAMESPACE="${1:-qamsari-cv-prod}"
OUT_DIR="${2:-./backups}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"

mkdir -p "$OUT_DIR"

POD="$(kubectl -n "$NAMESPACE" get pods -l app=cv-backend -o jsonpath='{.items[0].metadata.name}')"
if [[ -z "$POD" ]]; then
  echo "ERROR: No cv-backend pod found in namespace $NAMESPACE" >&2
  exit 1
fi

echo "Backing up SQLite database from ${NAMESPACE}/${POD}..."
kubectl -n "$NAMESPACE" exec "$POD" -- python -c "
import sqlite3
with sqlite3.connect('/data/db.sqlite3') as src, sqlite3.connect('/tmp/db-backup.sqlite3') as dst:
    src.backup(dst)
"
kubectl -n "$NAMESPACE" cp "${POD}:/tmp/db-backup.sqlite3" "${OUT_DIR}/cv-db-${TIMESTAMP}.sqlite3"
kubectl -n "$NAMESPACE" exec "$POD" -- rm -f /tmp/db-backup.sqlite3

echo "Backup written to ${OUT_DIR}/cv-db-${TIMESTAMP}.sqlite3"
