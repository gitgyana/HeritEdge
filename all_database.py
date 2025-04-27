import sqlite3

b=sqlite3.connect("bbsr_database.sqlite")
b.execute("CREATE TABLE userdata(name text,id integer , password text)")
b.execute("""
    CREATE TABLE IF NOT EXISTS user_daad (
        UID TEXT PRIMARY KEY,
        date_and_time TEXT,
        search TEXT,
        visit TEXT,
        category TEXT,
        new_column TEXT
    )
""")
b.commit()
b.close()