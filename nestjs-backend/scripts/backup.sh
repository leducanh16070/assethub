#!/usr/bin/env bash

# ==============================================================================
# 🏦 Asset Hub Production Automated Backup & Encryption Pipeline Script
# ==============================================================================
# This scripts implements daily hot dumps of pg database, packages media uploads,
# performs cryptographic symmetric compression with GPG, streams backups to NFS/S3,
# and enforces a rolling 30-day snapshot preservation strategy.
#
# Recommended Cron Schedule: Run daily at 01:00 AM:
# 0 1 * * * /app/scripts/backup.sh >> /var/log/assethub/backup.log 2>&1
# ==============================================================================

set -o errexit
set -o pipefail
set -o nounset

# --- 1. CONFIGURATION PARAMETERS ---
BACKUP_DATE=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="/var/backups/assethub"
LOG_FILE="/var/log/assethub/backup.log"
TEMP_STAGE="/tmp/assethub_backup_stage_${BACKUP_DATE}"

# PostgreSQL Database Credentials (read from container environments by default)
DB_HOST=${DB_HOST:-"localhost"}
DB_PORT=${DB_PORT:-"5432"}
DB_USER=${DB_USERNAME:-"assethub_admin"}
DB_PASS=${DB_PASSWORD:-"SuperSecurePassword2026!"}
DB_NAME=${DB_DATABASE:-"assethub_prod"}

# App Directory Configurations
UPLOADS_DIR="/app/uploads"

# Symmetric Encryption Passphrase for GPG (Keep this credential heavily secured)
GPG_PASSPHRASE=${GPG_PASSPHRASE:-"CorporateAssetHubSecretKeyPass99!247"}

# Retention Guidelines
RETENTION_DAYS=30

# Destination Integrations (Toggle features by configuring credentials)
NFS_MOUNT_BACKUP_PATH="/mnt/nfs_backup/assethub"
AWS_S3_BUCKET="s3://assethub-production-backups-bucket/vault"
ENABLE_S3_UPLOAD=false  # Set to true if aws-cli is installed and configured

# Ensure necessary directory paths are established
mkdir -p "${BACKUP_DIR}"
mkdir -p "$(dirname "${LOG_FILE}")"
mkdir -p "${TEMP_STAGE}"

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] [$1] $2"
}

# --- 2. PRE-FLIGHT DIAGNOSTICS ---
log "INFO" "Initializing Asset Hub Production Backup Process for ${BACKUP_DATE}..."

# Verify executable requirements before executing tasks
for cmd in pg_dump gpg tar gzip; do
    if ! command -v "$cmd" &> /dev/null; then
        log "ERROR" "Mandatory utility tool '$cmd' is not installed in the environment. Exiting."
        exit 1
    fi
done

# --- 3. DATABASE HOT DUMP (POSTGRESQL) ---
log "INFO" "Executing hot transactional database dump for database: ${DB_NAME}..."
DB_DUMP_FILE="${TEMP_STAGE}/db_${DB_NAME}_${BACKUP_DATE}.sql"

# Export password for non-interactive pg_dump operations
export PGPASSWORD="${DB_PASS}"

if pg_dump -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d "${DB_NAME}" -F p -f "${DB_DUMP_FILE}"; then
    log "INFO" "Database query file successfully exported."
else
    log "ERROR" "Failed to complete PostgreSQL database dump. Aborting transaction."
    exit 1
fi

unset PGPASSWORD

# --- 4. MEDIA UPLOADS FILE SYSTEM PACKAGING ---
log "INFO" "Packaging corporate media uploading directories from: ${UPLOADS_DIR}..."
UPLOADS_TARGZ="${TEMP_STAGE}/uploads_archive_${BACKUP_DATE}.tar.gz"

if [ -d "${UPLOADS_DIR}" ] && [ "$(ls -A "${UPLOADS_DIR}")" ]; then
    if tar -czf "${UPLOADS_TARGZ}" -C "${UPLOADS_DIR}" .; then
        log "INFO" "Media directory packed and compressed."
    else
        log "ERROR" "Failed to archive media upload files. Aborting."
        exit 1
    fi
else
    log "WARN" "Uploads folder is empty or not located. Initializing an empty placeholder archive instead."
    tar -czf "${UPLOADS_TARGZ}" -T /dev/null
fi

# --- 5. CRYPTOGRAPHIC GPG SYMMETRIC ENCRYPTION ---
log "INFO" "Applying AES-GCM 256 symmetric protection via GPG keys..."
DB_ENC_FILE="${BACKUP_DIR}/db_${DB_NAME}_${BACKUP_DATE}.sql.gpg"
UPLOADS_ENC_FILE="${BACKUP_DIR}/uploads_${BACKUP_DATE}.tar.gz.gpg"

# Encrypt PostgreSQL Dump
if echo "${GPG_PASSPHRASE}" | gpg --batch --yes --passphrase-fd 0 --symmetric --cipher-algo AES256 -o "${DB_ENC_FILE}" "${DB_DUMP_FILE}"; then
    log "INFO" "Database dump successfully written as: ${DB_ENC_FILE}"
else
    log "ERROR" "Database dump encryption failure. Aborting."
    exit 1
fi

# Encrypt Uploads Directory
if echo "${GPG_PASSPHRASE}" | gpg --batch --yes --passphrase-fd 0 --symmetric --cipher-algo AES256 -o "${UPLOADS_ENC_FILE}" "${UPLOADS_TARGZ}"; then
    log "INFO" "Media files package successfully written as: ${UPLOADS_ENC_FILE}"
else
    log "ERROR" "Media file package encryption failure. Aborting."
    exit 1
fi

# --- 6. OFFLINE STORAGE & S3 DISPATCH TRANSFERS ---
# Option A: Local NFS storage replication
if [ -d "${NFS_MOUNT_BACKUP_PATH}" ]; then
    log "INFO" "NFS share located. Copying secure encrypted archives to: ${NFS_MOUNT_BACKUP_PATH}..."
    cp "${DB_ENC_FILE}" "${NFS_MOUNT_BACKUP_PATH}/"
    cp "${UPLOADS_ENC_FILE}" "${NFS_MOUNT_BACKUP_PATH}/"
    log "INFO" "NFS sync transfers finalized."
fi

# Option B: Send to AWS S3 Cloud Vault
if [ "${ENABLE_S3_UPLOAD}" = true ]; then
    if command -v aws &> /dev/null; then
        log "INFO" "S3 Integration Active. Dispatched copy of DB backup to ${AWS_S3_BUCKET}..."
        aws s3 cp "${DB_ENC_FILE}" "${AWS_S3_BUCKET}/"
        aws s3 cp "${UPLOADS_ENC_FILE}" "${AWS_S3_BUCKET}/"
        log "INFO" "S3 Object injection completed."
    else
        log "WARN" "aws-cli command is not available. Skipping cloud upload dispatch."
    fi
fi

# --- 7. CLEANUP TEMPORARY FILES ---
log "INFO" "Sweeping temporary execution spaces..."
rm -rf "${TEMP_STAGE}"

# --- 8. ROTATION PURGE PROTOCOLS (PURGING SHAPSHOTS OLDER THAN RETENTION PERIOD) ---
log "INFO" "Applying rolling database rotation. Deleting local assets older than ${RETENTION_DAYS} days..."

# Clean up local storage
find "${BACKUP_DIR}" -type f -name "*.gpg" -mtime +"${RETENTION_DAYS}" -exec rm -f {} \; -syslog || true

# Clean up NFS storage
if [ -d "${NFS_MOUNT_BACKUP_PATH}" ]; then
    find "${NFS_MOUNT_BACKUP_PATH}" -type f -name "*.gpg" -mtime +"${RETENTION_DAYS}" -exec rm -f {} \; || true
fi

log "INFO" "🚀 Backup sequence successfully completed. Standby active until next scheduled execution."
exit 0
