#!/usr/bin/env bash
set -euo pipefail

# Production Automated Restore Script for ERP Relational MySQL Database
# Verifies SHA256 integrity, uncompresses, and performs consistent database restoration

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 <path_to_backup.sql.gz>"
  exit 1
fi

BACKUP_ARCHIVE="$1"

if [ ! -f "$BACKUP_ARCHIVE" ]; then
  echo "Error: Backup file '$BACKUP_ARCHIVE' not found."
  exit 1
fi

CHECKSUM_FILE="${BACKUP_ARCHIVE}.sha256"
if [ -f "$CHECKSUM_FILE" ]; then
  echo "--> Verifying SHA256 integrity checksum..."
  sha256sum -c "$CHECKSUM_FILE"
  echo "--> Checksum verification PASSED."
fi

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
DB_USER="${DB_USER:-erp_prod}"
DB_PASS="${DB_PASS:-ProdERP_2026_SecureKey!}"
DB_NAME="${DB_NAME:-enterprise_erp}"

if [ -n "${DATABASE_URL:-}" ]; then
  PROTO="$(echo "$DATABASE_URL" | grep :// | sed -e's,^\(.*://\).*,\1,g')"
  URL="${DATABASE_URL/$PROTO/}"
  USER_PASS="$(echo "$URL" | grep @ | cut -d@ -f1 || true)"
  DB_USER="${USER_PASS%%:*}"
  DB_PASS="${USER_PASS#*:}"
  HOST_PORT_DB="${URL#*@}"
  HOST_PORT="${HOST_PORT_DB%%/*}"
  DB_HOST="${HOST_PORT%%:*}"
  DB_PORT="${HOST_PORT##*:}"
  if [ "$DB_PORT" = "$DB_HOST" ]; then DB_PORT=3306; fi
  DB_NAME="${HOST_PORT_DB#*/}"
  DB_NAME="${DB_NAME%%\?*}"
fi

echo "=== [ERP RESTORE] Restoring database '${DB_NAME}' from ${BACKUP_ARCHIVE} at $(date) ==="

gunzip -c "$BACKUP_ARCHIVE" | mariadb \
  --host="$DB_HOST" \
  --port="$DB_PORT" \
  --user="$DB_USER" \
  --password="$DB_PASS" \
  "$DB_NAME"

TABLE_COUNT=$(mariadb --host="$DB_HOST" --port="$DB_PORT" --user="$DB_USER" --password="$DB_PASS" "$DB_NAME" -e "SELECT count(*) FROM information_schema.tables WHERE table_schema = '${DB_NAME}';" -s -N)

echo "=== [ERP RESTORE SUCCESS] Database restored successfully. Tables present: ${TABLE_COUNT} ==="
