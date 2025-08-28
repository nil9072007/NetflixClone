import sqlite3
import os
from flask import current_app, g

# Database file path
DATABASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'database', 'cheapflix.db')

def get_db_connection():
    """Get a connection to the SQLite database"""
    # Create database directory if it doesn't exist
    os.makedirs(os.path.dirname(DATABASE), exist_ok=True)
    
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row  # Allow accessing columns by name
    return conn

def init_db():
    """Initialize the database with tables and sample data"""
    conn = get_db_connection()
    
    # Create tables
    conn.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        address TEXT NOT NULL,
        city TEXT NOT NULL,
        country TEXT NOT NULL,
        postcode TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    
    conn.execute('''
    CREATE TABLE IF NOT EXISTS subscription_tiers (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        max_devices INTEGER NOT NULL,
        can_download BOOLEAN NOT NULL,
        device_switch_wait_days INTEGER DEFAULT 0
    )
    ''')
    
    conn.execute('''
    CREATE TABLE IF NOT EXISTS user_subscriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        tier_id INTEGER NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        is_active BOOLEAN DEFAULT 1,
        FOREIGN KEY (user_id) REFERENCES users (id),
        FOREIGN KEY (tier_id) REFERENCES subscription_tiers (id)
    )
    ''')
    
    conn.execute('''
    CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        payment_method TEXT NOT NULL,
        payment_date TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    ''')
    
    conn.execute('''
    CREATE TABLE IF NOT EXISTS devices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        device_id TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        last_active TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    ''')
    
    conn.execute('''
    CREATE TABLE IF NOT EXISTS movies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        genre TEXT,
        release_date TEXT,
        added_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    
    conn.execute('''
    CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        message TEXT NOT NULL,
        type TEXT DEFAULT 'email',
        sent_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    ''')
    
    # Check if subscription tiers exist
    tiers_count = conn.execute('SELECT COUNT(*) FROM subscription_tiers').fetchone()[0]
    
    if tiers_count == 0:
        # Insert subscription tiers
        conn.execute('''
        INSERT INTO subscription_tiers (id, name, price, max_devices, can_download, device_switch_wait_days)
        VALUES 
        (1, 'Basic', 4.99, 1, 0, 7),
        (2, 'Standard', 7.99, 1, 1, 7),
        (3, 'Premium', 9.99, 3, 1, 0)
        ''')
    
    # Check if admin user exists
    admin_count = conn.execute('SELECT COUNT(*) FROM users WHERE username = "admin"').fetchone()[0]
    
    if admin_count == 0:
        # Insert admin user (password: admin@)
        from werkzeug.security import generate_password_hash
        admin_password = generate_password_hash('admin@')
        
        conn.execute('''
        INSERT INTO users (username, email, password, first_name, last_name, address, city, country, postcode)
        VALUES ('admin', 'admin@login.com', ?, 'System', 'Administrator', '123 Admin St', 'Admin City', 'Admin Country', '12345')
        ''', (admin_password,))
    
    # Check if sample movies exist
    movies_count = conn.execute('SELECT COUNT(*) FROM movies').fetchone()[0]
    
    if movies_count == 0:
        # Insert sample movies
        conn.execute('''
        INSERT INTO movies (title, description, genre, release_date)
        VALUES 
        ('Action Adventure', 'A thrilling action-packed adventure with stunning visuals and non-stop excitement.', 'Action', '2023-01-15'),
        ('Comedy Special', 'Hilarious stand-up comedy that will have you laughing from start to finish.', 'Comedy', '2023-02-20'),
        ('Drama Series', 'An emotional drama series with compelling characters and intricate storylines.', 'Drama', '2023-03-10'),
        ('Sci-Fi Thriller', 'Mind-bending science fiction thriller that explores the boundaries of reality.', 'Sci-Fi', '2023-04-05'),
        ('Romantic Comedy', 'A heartwarming romantic comedy about finding love in unexpected places.', 'Romance', '2023-05-12'),
        ('Documentary', 'Eye-opening documentary that explores important global issues.', 'Documentary', '2023-06-18'),
        ('Horror Movie', 'Spine-chilling horror that will keep you on the edge of your seat.', 'Horror', '2023-07-22'),
        ('Animated Feature', 'Beautifully animated feature film perfect for the whole family.', 'Animation', '2023-08-30')
        ''')
    
    conn.commit()
    conn.close()

def close_db_connection():
    """Close the database connection at the end of each request"""
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()

def query_db(query, args=(), one=False):
    """Query the database and return results"""
    conn = get_db_connection()
    cur = conn.execute(query, args)
    result = cur.fetchall()
    cur.close()
    conn.close()
    
    return (result[0] if result else None) if one else result

def execute_db(query, args=()):
    """Execute a database command (INSERT, UPDATE, DELETE)"""
    conn = get_db_connection()
    cur = conn.execute(query, args)
    conn.commit()
    last_row_id = cur.lastrowid
    cur.close()
    conn.close()
    
    return last_row_id