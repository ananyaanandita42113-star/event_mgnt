# Database Backup & Restore Instructions

## Backup Information

- **Backup Created**: September 16, 2025 at 10:29:31
- **Backup File**: `eventhub_backup_20250916_102931.sql`
- **File Size**: 6.8K
- **Database**: EventHub PostgreSQL database

## How to Restore from Backup

### Option 1: Restore to Current Database (Replace all data)
```bash
psql "$DATABASE_URL" < db/eventhub_backup_20250916_102931.sql
```

### Option 2: Restore to New Database
```bash
# Create a new database first
createdb -h $PGHOST -p $PGPORT -U $PGUSER new_eventhub_db

# Restore to the new database
psql "postgresql://$PGUSER:$PGPASSWORD@$PGHOST:$PGPORT/new_eventhub_db" < db/eventhub_backup_20250916_102931.sql
```

### Option 3: Restore Specific Tables Only
```bash
# Extract specific table data from backup
grep -A 1000 "COPY users" db/eventhub_backup_20250916_102931.sql | grep -B 1000 "\\\\." > users_backup.sql
psql "$DATABASE_URL" < users_backup.sql
```

## Backup Contents

This backup includes:
- **Tables**: users, categories, services, events, bookings
- **Data**: All current records including the admin user
- **Schema**: Complete table structure with indexes and constraints
- **Functions**: Database functions and triggers (if any)

## Creating New Backups

To create a new backup:
```bash
pg_dump "$DATABASE_URL" > db/eventhub_backup_$(date +%Y%m%d_%H%M%S).sql
```

## Important Notes

- Always test restore procedures on a separate database first
- Make sure to stop the application before restoring to avoid conflicts
- This backup includes the admin user (admin@eventhub.com)
- The backup is compatible with PostgreSQL 16.9+

---
Generated on: $(date)