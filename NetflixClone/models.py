import sqlite3
from datetime import datetime, timedelta
from database import get_db_connection

class User:
    """User model for handling user-related operations"""
    
    def __init__(self, id=None, username=None, email=None, password=None, 
                 first_name=None, last_name=None, address=None, city=None, 
                 country=None, postcode=None):
        self.id = id
        self.username = username
        self.email = email
        self.password = password
        self.first_name = first_name
        self.last_name = last_name
        self.address = address
        self.city = city
        self.country = country
        self.postcode = postcode
    
    @staticmethod
    def get_by_id(user_id):
        """Get user by ID"""
        conn = get_db_connection()
        user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
        conn.close()
        
        if user:
            return User(
                id=user['id'],
                username=user['username'],
                email=user['email'],
                password=user['password'],
                first_name=user['first_name'],
                last_name=user['last_name'],
                address=user['address'],
                city=user['city'],
                country=user['country'],
                postcode=user['postcode']
            )
        return None
    
    @staticmethod
    def get_by_username(username):
        """Get user by username"""
        conn = get_db_connection()
        user = conn.execute('SELECT * FROM users WHERE username = ?', (username,)).fetchone()
        conn.close()
        
        if user:
            return User(
                id=user['id'],
                username=user['username'],
                email=user['email'],
                password=user['password'],
                first_name=user['first_name'],
                last_name=user['last_name'],
                address=user['address'],
                city=user['city'],
                country=user['country'],
                postcode=user['postcode']
            )
        return None
    
    @staticmethod
    def create(username, email, password, first_name, last_name, address, city, country, postcode):
        """Create a new user"""
        conn = get_db_connection()
        try:
            conn.execute('''
                INSERT INTO users (username, email, password, first_name, last_name, address, city, country, postcode)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (username, email, password, first_name, last_name, address, city, country, postcode))
            conn.commit()
            user_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
            conn.close()
            return User.get_by_id(user_id)
        except sqlite3.IntegrityError:
            conn.close()
            return None
    
    def save(self):
        """Save user to database"""
        conn = get_db_connection()
        conn.execute('''
            UPDATE users SET
            username = ?, email = ?, password = ?, first_name = ?, last_name = ?,
            address = ?, city = ?, country = ?, postcode = ?
            WHERE id = ?
        ''', (self.username, self.email, self.password, self.first_name, 
              self.last_name, self.address, self.city, self.country, 
              self.postcode, self.id))
        conn.commit()
        conn.close()
    
    def delete(self):
        """Delete user from database"""
        conn = get_db_connection()
        conn.execute('DELETE FROM users WHERE id = ?', (self.id,))
        conn.commit()
        conn.close()


class Subscription:
    """Subscription model for handling subscription-related operations"""
    
    def __init__(self, id=None, user_id=None, tier_id=None, start_date=None, end_date=None, is_active=True):
        self.id = id
        self.user_id = user_id
        self.tier_id = tier_id
        self.start_date = start_date
        self.end_date = end_date
        self.is_active = is_active
    
    @staticmethod
    def get_by_id(subscription_id):
        """Get subscription by ID"""
        conn = get_db_connection()
        subscription = conn.execute('SELECT * FROM user_subscriptions WHERE id = ?', (subscription_id,)).fetchone()
        conn.close()
        
        if subscription:
            return Subscription(
                id=subscription['id'],
                user_id=subscription['user_id'],
                tier_id=subscription['tier_id'],
                start_date=subscription['start_date'],
                end_date=subscription['end_date'],
                is_active=bool(subscription['is_active'])
            )
        return None
    
    @staticmethod
    def get_user_active_subscription(user_id):
        """Get user's active subscription"""
        conn = get_db_connection()
        subscription = conn.execute('''
            SELECT s.*, t.name as tier_name, t.price, t.max_devices, t.can_download
            FROM user_subscriptions s
            JOIN subscription_tiers t ON s.tier_id = t.id
            WHERE s.user_id = ? AND s.is_active = 1
        ''', (user_id,)).fetchone()
        conn.close()
        
        if subscription:
            return Subscription(
                id=subscription['id'],
                user_id=subscription['user_id'],
                tier_id=subscription['tier_id'],
                start_date=subscription['start_date'],
                end_date=subscription['end_date'],
                is_active=bool(subscription['is_active'])
            )
        return None
    
    @staticmethod
    def create(user_id, tier_id, start_date=None, end_date=None):
        """Create a new subscription"""
        if not start_date:
            start_date = datetime.now().strftime('%Y-%m-%d')
        
        if not end_date:
            end_date = (datetime.now() + timedelta(days=30)).strftime('%Y-%m-%d')
        
        conn = get_db_connection()
        try:
            # Deactivate any existing subscriptions for this user
            conn.execute('UPDATE user_subscriptions SET is_active = 0 WHERE user_id = ?', (user_id,))
            
            # Create new subscription
            conn.execute('''
                INSERT INTO user_subscriptions (user_id, tier_id, start_date, end_date, is_active)
                VALUES (?, ?, ?, ?, 1)
            ''', (user_id, tier_id, start_date, end_date))
            conn.commit()
            subscription_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
            conn.close()
            return Subscription.get_by_id(subscription_id)
        except Exception as e:
            conn.close()
            return None
    
    def cancel(self):
        """Cancel subscription"""
        conn = get_db_connection()
        conn.execute('UPDATE user_subscriptions SET is_active = 0 WHERE id = ?', (self.id,))
        conn.commit()
        conn.close()
        self.is_active = False
        return True
    
    def extend(self, days=30):
        """Extend subscription by specified days"""
        current_end_date = datetime.strptime(self.end_date, '%Y-%m-%d')
        new_end_date = (current_end_date + timedelta(days=days)).strftime('%Y-%m-%d')
        
        conn = get_db_connection()
        conn.execute('UPDATE user_subscriptions SET end_date = ? WHERE id = ?', (new_end_date, self.id))
        conn.commit()
        conn.close()
        self.end_date = new_end_date
        return True


class Payment:
    """Payment model for handling payment-related operations"""
    
    def __init__(self, id=None, user_id=None, amount=None, payment_method=None, 
                 payment_date=None, status='pending'):
        self.id = id
        self.user_id = user_id
        self.amount = amount
        self.payment_method = payment_method
        self.payment_date = payment_date
        self.status = status
    
    @staticmethod
    def get_by_id(payment_id):
        """Get payment by ID"""
        conn = get_db_connection()
        payment = conn.execute('SELECT * FROM payments WHERE id = ?', (payment_id,)).fetchone()
        conn.close()
        
        if payment:
            return Payment(
                id=payment['id'],
                user_id=payment['user_id'],
                amount=payment['amount'],
                payment_method=payment['payment_method'],
                payment_date=payment['payment_date'],
                status=payment['status']
            )
        return None
    
    @staticmethod
    def get_user_payments(user_id):
        """Get all payments for a user"""
        conn = get_db_connection()
        payments = conn.execute('SELECT * FROM payments WHERE user_id = ? ORDER BY payment_date DESC', (user_id,)).fetchall()
        conn.close()
        
        return [Payment(
            id=p['id'],
            user_id=p['user_id'],
            amount=p['amount'],
            payment_method=p['payment_method'],
            payment_date=p['payment_date'],
            status=p['status']
        ) for p in payments]
    
    @staticmethod
    def create(user_id, amount, payment_method, status='success'):
        """Create a new payment"""
        payment_date = datetime.now().strftime('%Y-%m-%d')
        
        conn = get_db_connection()
        try:
            conn.execute('''
                INSERT INTO payments (user_id, amount, payment_method, payment_date, status)
                VALUES (?, ?, ?, ?, ?)
            ''', (user_id, amount, payment_method, payment_date, status))
            conn.commit()
            payment_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
            conn.close()
            return Payment.get_by_id(payment_id)
        except Exception as e:
            conn.close()
            return None
    
    def update_status(self, status):
        """Update payment status"""
        conn = get_db_connection()
        conn.execute('UPDATE payments SET status = ? WHERE id = ?', (status, self.id))
        conn.commit()
        conn.close()
        self.status = status
        return True


class Device:
    """Device model for handling device-related operations"""
    
    def __init__(self, id=None, user_id=None, device_id=None, name=None, last_active=None):
        self.id = id
        self.user_id = user_id
        self.device_id = device_id
        self.name = name
        self.last_active = last_active
    
    @staticmethod
    def get_by_id(device_id):
        """Get device by ID"""
        conn = get_db_connection()
        device = conn.execute('SELECT * FROM devices WHERE id = ?', (device_id,)).fetchone()
        conn.close()
        
        if device:
            return Device(
                id=device['id'],
                user_id=device['user_id'],
                device_id=device['device_id'],
                name=device['name'],
                last_active=device['last_active']
            )
        return None
    
    @staticmethod
    def get_user_devices(user_id):
        """Get all devices for a user"""
        conn = get_db_connection()
        devices = conn.execute('SELECT * FROM devices WHERE user_id = ? ORDER BY last_active DESC', (user_id,)).fetchall()
        conn.close()
        
        return [Device(
            id=d['id'],
            user_id=d['user_id'],
            device_id=d['device_id'],
            name=d['name'],
            last_active=d['last_active']
        ) for d in devices]
    
    @staticmethod
    def create(user_id, device_id, name):
        """Create a new device"""
        last_active = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        conn = get_db_connection()
        try:
            conn.execute('''
                INSERT INTO devices (user_id, device_id, name, last_active)
                VALUES (?, ?, ?, ?)
            ''', (user_id, device_id, name, last_active))
            conn.commit()
            device_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
            conn.close()
            return Device.get_by_id(device_id)
        except Exception as e:
            conn.close()
            return None
    
    def update_last_active(self):
        """Update last active timestamp"""
        last_active = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        conn = get_db_connection()
        conn.execute('UPDATE devices SET last_active = ? WHERE id = ?', (last_active, self.id))
        conn.commit()
        conn.close()
        self.last_active = last_active
        return True
    
    def delete(self):
        """Delete device"""
        conn = get_db_connection()
        conn.execute('DELETE FROM devices WHERE id = ?', (self.id,))
        conn.commit()
        conn.close()
        return True


class Movie:
    """Movie model for handling movie-related operations"""
    
    def __init__(self, id=None, title=None, description=None, genre=None, release_date=None, added_date=None):
        self.id = id
        self.title = title
        self.description = description
        self.genre = genre
        self.release_date = release_date
        self.added_date = added_date
    
    @staticmethod
    def get_by_id(movie_id):
        """Get movie by ID"""
        conn = get_db_connection()
        movie = conn.execute('SELECT * FROM movies WHERE id = ?', (movie_id,)).fetchone()
        conn.close()
        
        if movie:
            return Movie(
                id=movie['id'],
                title=movie['title'],
                description=movie['description'],
                genre=movie['genre'],
                release_date=movie['release_date'],
                added_date=movie['added_date']
            )
        return None
    
    @staticmethod
    def get_all(limit=None, offset=0):
        """Get all movies with optional pagination"""
        conn = get_db_connection()
        
        if limit:
            movies = conn.execute('SELECT * FROM movies ORDER BY release_date DESC LIMIT ? OFFSET ?', (limit, offset)).fetchall()
        else:
            movies = conn.execute('SELECT * FROM movies ORDER BY release_date DESC').fetchall()
        
        conn.close()
        
        return [Movie(
            id=m['id'],
            title=m['title'],
            description=m['description'],
            genre=m['genre'],
            release_date=m['release_date'],
            added_date=m['added_date']
        ) for m in movies]
    
    @staticmethod
    def create(title, description=None, genre=None, release_date=None):
        """Create a new movie"""
        added_date = datetime.now().strftime('%Y-%m-%d')
        
        if not release_date:
            release_date = added_date
        
        conn = get_db_connection()
        try:
            conn.execute('''
                INSERT INTO movies (title, description, genre, release_date, added_date)
                VALUES (?, ?, ?, ?, ?)
            ''', (title, description, genre, release_date, added_date))
            conn.commit()
            movie_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
            conn.close()
            return Movie.get_by_id(movie_id)
        except Exception as e:
            conn.close()
            return None
    
    def update(self, title=None, description=None, genre=None, release_date=None):
        """Update movie details"""
        conn = get_db_connection()
        
        if title:
            conn.execute('UPDATE movies SET title = ? WHERE id = ?', (title, self.id))
            self.title = title
        
        if description:
            conn.execute('UPDATE movies SET description = ? WHERE id = ?', (description, self.id))
            self.description = description
        
        if genre:
            conn.execute('UPDATE movies SET genre = ? WHERE id = ?', (genre, self.id))
            self.genre = genre
        
        if release_date:
            conn.execute('UPDATE movies SET release_date = ? WHERE id = ?', (release_date, self.id))
            self.release_date = release_date
        
        conn.commit()
        conn.close()
        return True
    
    def delete(self):
        """Delete movie"""
        conn = get_db_connection()
        conn.execute('DELETE FROM movies WHERE id = ?', (self.id,))
        conn.commit()
        conn.close()
        return True