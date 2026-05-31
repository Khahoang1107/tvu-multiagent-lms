#!/usr/bin/env python3
"""
Check PostgreSQL database status and content
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

try:
    import psycopg2
    from psycopg2 import sql
    
    print("=" * 70)
    print("🔍 CHECKING POSTGRESQL DATABASE")
    print("=" * 70)
    
    # Connection parameters
    DB_PARAMS = {
        "host": "localhost",
        "database": "mas_lms",
        "user": "postgres",
        "password": "password",
        "port": 5432,
    }
    
    print(f"\n📡 Attempting to connect to: {DB_PARAMS['user']}@{DB_PARAMS['host']}:{DB_PARAMS['port']}/{DB_PARAMS['database']}")
    
    try:
        conn = psycopg2.connect(**DB_PARAMS)
        print("✅ Connected to PostgreSQL!")
        
        cur = conn.cursor()
        
        # Get all tables
        cur.execute("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema='public'
        """)
        tables = [row[0] for row in cur.fetchall()]
        
        print(f"\n📊 Tables in database '{DB_PARAMS['database']}':")
        if tables:
            for table in tables:
                print(f"   • {table}")
        else:
            print("   ❌ No tables found (database is empty)")
        
        # Show table row counts
        if tables:
            print(f"\n📈 Row counts per table:")
            for table in tables:
                cur.execute(sql.SQL("SELECT COUNT(*) FROM {}").format(
                    sql.Identifier(table)
                ))
                count = cur.fetchone()[0]
                print(f"   • {table}: {count} rows")
        
        # Sample data from first table
        if tables:
            print(f"\n📝 Sample data from '{tables[0]}':")
            cur.execute(sql.SQL("SELECT * FROM {} LIMIT 3").format(
                sql.Identifier(tables[0])
            ))
            rows = cur.fetchall()
            if rows:
                print(f"   (showing {len(rows)} rows)")
                for row in rows:
                    print(f"   {row}")
        
        cur.close()
        conn.close()
        
    except psycopg2.OperationalError as e:
        print(f"❌ Could not connect: {e}")
        print("\n💡 Possible reasons:")
        print("   • PostgreSQL server is not running")
        print("   • Wrong credentials (user/password)")
        print("   • Database 'mas_lms' doesn't exist")
        print("   • Port 5432 is blocked")
    
except ImportError:
    print("❌ psycopg2 not installed")
    print("   Install with: pip install psycopg2-binary")

print("\n" + "=" * 70)
