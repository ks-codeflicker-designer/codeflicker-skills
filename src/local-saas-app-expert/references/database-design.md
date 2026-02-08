# Database Design Guide

Best practices for database design in local SaaS applications.

## Database Choice Comparison

| Feature | SQLite | PostgreSQL | MySQL |
|---------|--------|------------|-------|
| Setup Complexity | ⭐ Simple (file-based) | ⭐⭐⭐ Complex | ⭐⭐⭐ Complex |
| Concurrency | ❌ Limited | ✅ Excellent | ✅ Excellent |
| Size Limit | ~140 TB | ~32 TB | ~64 TB |
| Best For | Local apps, prototypes | Production, large-scale | Production, web apps |
| ACID | ✅ Yes | ✅ Yes | ✅ Yes |
| JSON Support | ✅ Yes (3.38+) | ✅ Excellent | ✅ Yes (5.7+) |

**Recommendation for Local SaaS:** SQLite for simplicity, PostgreSQL for production.

## Schema Design Principles

### 1. Naming Conventions

```sql
-- Table names: plural, lowercase, snake_case
CREATE TABLE items (...)
CREATE TABLE user_preferences (...)

-- Column names: lowercase, snake_case
id, created_at, user_id, first_name

-- Primary keys: always 'id'
id INTEGER PRIMARY KEY AUTOINCREMENT

-- Foreign keys: <table>_id
user_id, category_id, parent_id

-- Boolean columns: is_*, has_*, can_*
is_active, has_avatar, can_edit

-- Timestamps: *_at
created_at, updated_at, deleted_at
```

### 2. Common Column Patterns

```sql
-- Auto-incrementing ID (SQLite)
id INTEGER PRIMARY KEY AUTOINCREMENT

-- Auto-incrementing ID (PostgreSQL)
id SERIAL PRIMARY KEY

-- Timestamps
created_at DATETIME DEFAULT CURRENT_TIMESTAMP
updated_at DATETIME DEFAULT CURRENT_TIMESTAMP

-- Soft delete
deleted_at DATETIME DEFAULT NULL

-- Status/State
status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'archived'))

-- Boolean flags
is_active INTEGER DEFAULT 1 CHECK(is_active IN (0, 1))  -- SQLite
is_active BOOLEAN DEFAULT TRUE                          -- PostgreSQL
```

## Example Schemas

### Basic Item/CRUD Table

```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'completed', 'archived')),
  priority INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_items_status ON items(status);
CREATE INDEX idx_items_created_at ON items(created_at DESC);
```

### Todo List Schema

```sql
CREATE TABLE todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  is_completed INTEGER DEFAULT 0 CHECK(is_completed IN (0, 1)),
  priority INTEGER DEFAULT 0,
  due_date DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME
);

CREATE INDEX idx_todos_is_completed ON todos(is_completed);
CREATE INDEX idx_todos_due_date ON todos(due_date);
```

### User + Posts (One-to-Many)

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
```

### Tags (Many-to-Many)

```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  color TEXT
);

CREATE TABLE item_tags (
  item_id INTEGER NOT NULL,
  tag_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (item_id, tag_id),
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

CREATE INDEX idx_item_tags_item_id ON item_tags(item_id);
CREATE INDEX idx_item_tags_tag_id ON item_tags(tag_id);
```

## Indexing Best Practices

### When to Add Indexes

✅ **Add indexes for:**
- Primary keys (automatic in most databases)
- Foreign keys
- Columns used in WHERE clauses frequently
- Columns used in ORDER BY
- Columns used in JOIN conditions

❌ **Don't index:**
- Small tables (<1000 rows)
- Columns that are rarely queried
- Columns with low cardinality (e.g., boolean with only 2 values)

### Index Examples

```sql
-- Single column index
CREATE INDEX idx_items_status ON items(status);

-- Composite index (order matters!)
CREATE INDEX idx_items_status_created ON items(status, created_at DESC);

-- Unique index
CREATE UNIQUE INDEX idx_users_email ON users(email);

-- Partial index (PostgreSQL/SQLite 3.8+)
CREATE INDEX idx_active_items ON items(created_at) WHERE status = 'active';
```

## Database Migrations

### Migration File Structure

```
backend/migrations/
├── 001_initial_schema.sql
├── 002_add_priority_to_items.sql
├── 003_create_tags_table.sql
└── ...
```

### Migration Example (SQLite with better-sqlite3)

```javascript
// backend/migrations/run-migrations.js
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database('./db/app.db');

// Create migrations table
db.exec(`
  CREATE TABLE IF NOT EXISTS migrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL UNIQUE,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Get applied migrations
const appliedMigrations = db.prepare('SELECT filename FROM migrations').all();
const appliedSet = new Set(appliedMigrations.map(m => m.filename));

// Get migration files
const migrationFiles = fs.readdirSync(__dirname)
  .filter(f => f.endsWith('.sql'))
  .sort();

// Apply pending migrations
for (const filename of migrationFiles) {
  if (appliedSet.has(filename)) {
    console.log(`✓ ${filename} (already applied)`);
    continue;
  }
  
  console.log(`→ Applying ${filename}...`);
  const sql = fs.readFileSync(path.join(__dirname, filename), 'utf8');
  
  try {
    db.exec(sql);
    db.prepare('INSERT INTO migrations (filename) VALUES (?)').run(filename);
    console.log(`✓ ${filename} applied`);
  } catch (error) {
    console.error(`✗ ${filename} failed:`, error.message);
    process.exit(1);
  }
}

console.log('✅ All migrations applied');
db.close();
```

### Migration File Example

```sql
-- migrations/001_initial_schema.sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_items_created_at ON items(created_at DESC);
```

```sql
-- migrations/002_add_status_to_items.sql
ALTER TABLE items ADD COLUMN status TEXT DEFAULT 'active';
CREATE INDEX idx_items_status ON items(status);
```

## Query Optimization

### Use EXPLAIN to Analyze Queries

```sql
-- SQLite
EXPLAIN QUERY PLAN SELECT * FROM items WHERE status = 'active';

-- PostgreSQL
EXPLAIN ANALYZE SELECT * FROM items WHERE status = 'active';
```

### Efficient Queries

✅ **Good:**
```sql
-- Use indexed columns in WHERE
SELECT * FROM items WHERE status = 'active' ORDER BY created_at DESC LIMIT 20;

-- Use prepared statements
db.prepare('SELECT * FROM items WHERE id = ?').get(id);

-- Select only needed columns
SELECT id, title FROM items WHERE status = 'active';
```

❌ **Bad:**
```sql
-- Full table scan
SELECT * FROM items WHERE LOWER(title) LIKE '%search%';

-- N+1 queries (use JOIN instead)
-- BAD: Multiple queries in loop
const users = db.prepare('SELECT * FROM users').all();
for (const user of users) {
  const posts = db.prepare('SELECT * FROM posts WHERE user_id = ?').all(user.id);
}

-- GOOD: Single JOIN query
const usersWithPosts = db.prepare(`
  SELECT u.*, p.id as post_id, p.title as post_title
  FROM users u
  LEFT JOIN posts p ON u.id = p.user_id
`).all();
```

## Transactions

### SQLite (better-sqlite3)

```javascript
// Single transaction
const insertMany = db.transaction((items) => {
  const insert = db.prepare('INSERT INTO items (title) VALUES (?)');
  for (const item of items) {
    insert.run(item.title);
  }
});

insertMany([{ title: 'Item 1' }, { title: 'Item 2' }]);

// Manual transaction
db.exec('BEGIN TRANSACTION');
try {
  db.prepare('INSERT INTO items (title) VALUES (?)').run('Item 1');
  db.prepare('INSERT INTO items (title) VALUES (?)').run('Item 2');
  db.exec('COMMIT');
} catch (error) {
  db.exec('ROLLBACK');
  throw error;
}
```

### Flask (SQLAlchemy)

```python
from sqlalchemy.exc import SQLAlchemyError

try:
    item1 = Item(title='Item 1')
    item2 = Item(title='Item 2')
    db.session.add(item1)
    db.session.add(item2)
    db.session.commit()
except SQLAlchemyError:
    db.session.rollback()
    raise
```

## Full-Text Search

### SQLite FTS5

```sql
-- Create FTS5 table
CREATE VIRTUAL TABLE items_fts USING fts5(title, description, content='items', content_rowid='id');

-- Populate FTS index
INSERT INTO items_fts(rowid, title, description)
  SELECT id, title, description FROM items;

-- Search
SELECT items.* FROM items
  JOIN items_fts ON items.id = items_fts.rowid
  WHERE items_fts MATCH 'search query'
  ORDER BY rank;
```

### Trigger to Keep FTS in Sync

```sql
-- Insert trigger
CREATE TRIGGER items_fts_insert AFTER INSERT ON items BEGIN
  INSERT INTO items_fts(rowid, title, description)
    VALUES (new.id, new.title, new.description);
END;

-- Update trigger
CREATE TRIGGER items_fts_update AFTER UPDATE ON items BEGIN
  UPDATE items_fts SET title = new.title, description = new.description
    WHERE rowid = new.id;
END;

-- Delete trigger
CREATE TRIGGER items_fts_delete AFTER DELETE ON items BEGIN
  DELETE FROM items_fts WHERE rowid = old.id;
END;
```

## JSON Storage

### SQLite JSON1 Extension

```sql
-- Store JSON data
CREATE TABLE settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  preferences TEXT NOT NULL, -- JSON as TEXT
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert JSON
INSERT INTO settings (user_id, preferences)
  VALUES (1, '{"theme": "dark", "notifications": true}');

-- Query JSON
SELECT json_extract(preferences, '$.theme') as theme
  FROM settings WHERE user_id = 1;

-- Update JSON
UPDATE settings
  SET preferences = json_set(preferences, '$.theme', 'light')
  WHERE user_id = 1;
```

### PostgreSQL JSONB

```sql
-- Create table with JSONB
CREATE TABLE settings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  preferences JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert JSON
INSERT INTO settings (user_id, preferences)
  VALUES (1, '{"theme": "dark", "notifications": true}');

-- Query JSON
SELECT preferences->>'theme' as theme FROM settings WHERE user_id = 1;

-- Index JSON field
CREATE INDEX idx_settings_theme ON settings((preferences->>'theme'));

-- Query with JSON operators
SELECT * FROM settings WHERE preferences @> '{"theme": "dark"}';
```

## Backup and Restore

### SQLite Backup

```javascript
// Backup using better-sqlite3
import Database from 'better-sqlite3';
import fs from 'fs';

const db = new Database('./db/app.db');
const backup = db.backup('./db/backup.db');

backup.step(-1); // -1 = backup entire database
backup.close();
console.log('✅ Backup created');
```

```bash
# Manual backup (command line)
sqlite3 db/app.db ".backup 'db/backup.db'"

# Export to SQL
sqlite3 db/app.db .dump > backup.sql

# Restore from SQL
sqlite3 db/app.db < backup.sql
```

### PostgreSQL Backup

```bash
# Backup
pg_dump -U username -d dbname > backup.sql

# Restore
psql -U username -d dbname < backup.sql
```

## References

- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
- [SQLAlchemy](https://www.sqlalchemy.org/)
- [Database Normalization](https://en.wikipedia.org/wiki/Database_normalization)
