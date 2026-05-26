import sqlite3
conn = sqlite3.connect('ai_study_assistant.db')
cur = conn.cursor()
cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = cur.fetchall()
print("Tables:", tables)
for (table,) in tables:
    cur.execute(f"SELECT * FROM {table}")
    rows = cur.fetchall()
    print(f"\n{table} rows ({len(rows)}):", rows)
conn.close()
