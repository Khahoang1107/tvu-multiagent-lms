#!/usr/bin/env python3
"""Inspect lms.db and insert new course."""
import sqlite3

db = sqlite3.connect(r'd:\Multi-Agent\services\lms-api\database\lms.db')
db.row_factory = sqlite3.Row

# List tables
tables = db.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
print('Tables:', [t[0] for t in tables])

for t in tables:
    name = t[0]
    count = db.execute(f'SELECT COUNT(*) FROM "{name}"').fetchone()[0]
    cols = [c[1] for c in db.execute(f'PRAGMA table_info("{name}")').fetchall()]
    print(f'  {name}: {count} rows | cols: {cols}')

# Find courses table
for t in tables:
    name = t[0]
    if 'course' in name.lower():
        print(f'\n=== {name} sample rows ===')
        rows = db.execute(f'SELECT * FROM "{name}" LIMIT 5').fetchall()
        for r in rows:
            print(dict(r))
