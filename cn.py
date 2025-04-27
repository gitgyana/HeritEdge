import sqlite3
import ast
from datetime import datetime

# Connect to the database
data = sqlite3.connect("user__plase_database.sqlite")
cursor = data.cursor()

# Create or alter the table
cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_daad (
        UID TEXT PRIMARY KEY,
        date_and_time TEXT,
        search TEXT,
        visit TEXT,
        category_of_visit_plase TEXT,
        intrest TEXT
    )
""")
# If the column doesn't exist (already created before), add it
try:
    cursor.execute("ALTER TABLE user_daad ADD COLUMN intrest TEXT")
except sqlite3.OperationalError:
    # Column already exists
    pass

# Insert a new user
def al(user_id, dt_dictionare=None):
    """Insert a new user with default or given datetime dictionary"""
    if dt_dictionare is None:
        date_time = datetime.now()
        date_format = date_time.strftime("%Y.%m.%d")
        time_format = date_time.strftime("%H.%M.%S")
        dt_dictionare = {date_format: [time_format]}

    d = f"{dt_dictionare}"
    empty_dict = "{}"
    cursor.execute(
        "INSERT OR IGNORE INTO user_daad (UID, date_and_time, search, visit, category_of_visit_plase, intrest) VALUES (?, ?, ?, ?, ?, ?)",
        (user_id, d, empty_dict, empty_dict, empty_dict, "")
    )

# Initial insert (optional)
al("abhisekh")

#print all records
print("Initial records:")
cursorr = data.cursor()
cursorr.execute("SELECT * FROM user_daad")
for i in cursorr:
    print(i)
cursorr.close()

# Update or insert user data
def upd(user_id1: str, loc_of_user: str, visit_plase: str, flgs_to_serch, flgty_to_type):
    """Update an existing user's data or insert new if not exists"""
    cursor.execute("SELECT * FROM user_daad WHERE UID = ?", (user_id1,))
    result = cursor.fetchone()

    date_time1 = datetime.now()
    date_format1 = date_time1.strftime("%Y.%m.%d")
    time_format1 = date_time1.strftime("%H.%M.%S")
    datetimestr1 = date_format1 + "_" + time_format1

    if not result:
        # Insert new user
        al(user_id1, {date_format1: [time_format1]})
        return

    # Extract data
    uuid, u_dat, u_serch, u_vist, u_catagori, u_like = result
    uud = ast.literal_eval(u_dat)
    uus = ast.literal_eval(u_serch)
    uuv = ast.literal_eval(u_vist)
    uuc = ast.literal_eval(u_catagori)

    # Update date_and_time
    if date_format1 in uud:
        uud[date_format1].append(time_format1)
    else:
        uud[date_format1] = [time_format1]

    # Update search
    if datetimestr1 in uus:
        uus[datetimestr1].append(loc_of_user)
    else:
        uus[datetimestr1] = [loc_of_user]

    # Update visit and category
    if loc_of_user not in uuv:
        uuv[loc_of_user] = []
    if loc_of_user not in uuc:
        uuc[loc_of_user] = []

    if flgs_to_serch >= 0:
        date_time2 = datetime.now()
        date_format2 = date_time2.strftime("%Y.%m.%d")
        time_format2 = date_time2.strftime("%H.%M.%S")
        datetimestr2 = date_format2 + "_" + time_format2

        if loc_of_user in uuv:
            uuv[loc_of_user].append(datetimestr2)
            if flgty_to_type == 1:
                if loc_of_user in uuc:
                    uuc[loc_of_user].append(visit_plase)

    # Update the new column if needed (example: set as "updated")
    newcol = "updated"

    # Update the database
    cursor.execute("""
        UPDATE user_daad
        SET date_and_time = ?, search = ?, visit = ?, category_of_visit_plase = ?, intrest = ?
        WHERE UID = ?
    """, (f"{uud}", f"{uus}", f"{uuv}", f"{uuc}", visit_plase, user_id1))

# Input loop for testing
for i in range(2):
    print(f"\nInput {i+1}:")
    aa = input("uid: ")
    bb = input("location: ")
    cc = input("visit_plase: ")
    upd(aa, bb, cc, i, 1)

# Fetch and print all records
print("\nUpdated records:")
dk = data.cursor()
for i in dk.execute("SELECT * FROM user_daad"):
    print(i)
dk.close()

# Close the database

data.close()
