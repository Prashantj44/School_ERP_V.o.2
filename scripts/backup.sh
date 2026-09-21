#!/usr/bin/env bash
set -euo pipefail

# Production Automated Backup Script for ERP Relational MySQL Database
# Supports compressed backups, transaction consistency, and sha256 checksums

BACKUP_DIR="${BACKUP_DIR:-./backups}"
mkdir -p "$BACKUP_DIR"

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
DB_USER="${DB_USER:-erp_prod}"
DB_PASS="${DB_PASS:-ProdERP_2026_SecureKey!}"
DB_NAME="${DB_NAME:-enterprise_erp}"

# If valid DATABASE_URL starting with mysql:// is provided, parse it
if [ -n "${DATABASE_URL:-}" ] && [[ "${DATABASE_URL}" =~ ^mysql:// ]]; then
  URL="${DATABASE_URL#mysql://}"
  if [[ "$URL" == *"@"* ]]; then
    USER_PASS="${URL%%@*}"
    HOST_PORT_DB="${URL#*@}"
    DB_USER="${USER_PASS%%:*}"
    DB_PASS="${USER_PASS#*:}"
  else
    HOST_PORT_DB="$URL"
  fi
  HOST_PORT="${HOST_PORT_DB%%/*}"
  if [[ "$HOST_PORT" == *":"* ]]; then
    DB_HOST="${HOST_PORT%%:*}"
    DB_PORT="${HOST_PORT#*:}"
  else
    DB_HOST="$HOST_PORT"
    DB_PORT="3306"
  fi
  DB_NAME_RAW="${HOST_PORT_DB#*/}"
  DB_NAME="${DB_NAME_RAW%%\?*}"
fi

TIMESTAMP="$(date +"%Y%m%d_%H%M%S")"
BACKUP_FILE="${BACKUP_DIR}/erp_backup_${DB_NAME}_${TIMESTAMP}.sql"

echo "=== [ERP BACKUP] Starting consistent backup of database: ${DB_NAME} at $(date) ==="

mysqldump \
  --host="$DB_HOST" \
  --port="$DB_PORT" \
  --user="$DB_USER" \
  --password="$DB_PASS" \
  --single-transaction \
  --quick \
  --routines \
  --triggers \
  --default-character-set=utf8mb4 \
  "$DB_NAME" > "$BACKUP_FILE"

gzip -9 "$BACKUP_FILE"
BACKUP_ARCHIVE="${BACKUP_FILE}.gz"

# Generate SHA256 integrity hash
sha256sum "$BACKUP_ARCHIVE" > "${BACKUP_ARCHIVE}.sha256"

SIZE="$(du -h "$BACKUP_ARCHIVE" | cut -f1)"
echo "=== [ERP BACKUP SUCCESS] Archive created: ${BACKUP_ARCHIVE} (${SIZE}) ==="
echo "=== Checksum: $(cat "${BACKUP_ARCHIVE}.sha256") ==="
