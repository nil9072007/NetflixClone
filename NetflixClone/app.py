from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from database import init_db, get_db_connection
from models import User, Subscription, Payment, Device, Movie
import sqlite3
from datetime import datetime, timedelta
import os
from config import Config
import os
from werkzeug.utils import secure_filename
from flask import request, redirect, url_for

# Add this at the top of app.py
UPLOAD_FOLDER = 'static/images/movie-posters'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

app = Flask(__name__)
app.config.from_object(Config)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Initialize database
init_db()

# Routes
@app.route('/')
def index():
    """Home page route"""
    return render_template('index.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    """User login route"""
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        
        conn = get_db_connection()
        user = conn.execute('SELECT * FROM users WHERE username = ?', (username,)).fetchone()
        conn.close()
        
        if user and check_password_hash(user['password'], password):
            session['user_id'] = user['id']
            session['username'] = user['username']
            flash('Login successful!', 'success')
            return redirect(url_for('dashboard'))
        else:
            flash('Invalid username or password', 'danger')
    
    return render_template('login.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    """User registration route"""
    if request.method == 'POST':
        username = request.form['username']
        email = request.form['email']
        password = request.form['password']
        confirm_password = request.form['confirm_password']
        first_name = request.form['first_name']
        last_name = request.form['last_name']
        address = request.form['address']
        city = request.form['city']
        country = request.form['country']
        postcode = request.form['postcode']
        
        # Validate passwords match
        if password != confirm_password:
            flash('Passwords do not match', 'danger')
            return render_template('register.html')
        
        # Hash password
        hashed_password = generate_password_hash(password)
        
        try:
            conn = get_db_connection()
            conn.execute('''
                INSERT INTO users (username, email, password, first_name, last_name, address, city, country, postcode)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (username, email, hashed_password, first_name, last_name, address, city, country, postcode))
            conn.commit()
            conn.close()
            
            flash('Registration successful! Please log in.', 'success')
            return redirect(url_for('login'))
        except sqlite3.IntegrityError:
            flash('Username or email already exists', 'danger')
            return render_template('register.html')
    
    return render_template('register.html')

@app.route('/logout')
def logout():
    """User logout route"""
    session.clear()
    flash('You have been logged out', 'info')
    return redirect(url_for('index'))

@app.route('/dashboard')
def dashboard():
    """User dashboard route"""
    if 'user_id' not in session:
        flash('Please log in to access your dashboard', 'warning')
        return redirect(url_for('login'))
    
    user_id = session['user_id']
    conn = get_db_connection()
    
    # Get user info
    user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    
    # Get user's subscription
    subscription = conn.execute('''
        SELECT s.*, t.name as tier_name, t.price, t.max_devices, t.can_download
        FROM user_subscriptions s
        JOIN subscription_tiers t ON s.tier_id = t.id
        WHERE s.user_id = ? AND s.is_active = 1
    ''', (user_id,)).fetchone()
    
    # Get user's devices
    devices = conn.execute('SELECT * FROM devices WHERE user_id = ?', (user_id,)).fetchall()
    
    conn.close()
    
    return render_template('dashboard.html', user=user, subscription=subscription, devices=devices)

@app.route('/subscription')
def subscription():
    """Subscription plans route"""
    if 'user_id' not in session:
        flash('Please log in to view subscription plans', 'warning')
        return redirect(url_for('login'))
    
    conn = get_db_connection()
    tiers = conn.execute('SELECT * FROM subscription_tiers').fetchall()
    conn.close()
    
    return render_template('subscription.html', tiers=tiers)

@app.route('/payment', methods=['GET', 'POST'])
def payment():
    """Payment processing route"""
    if 'user_id' not in session:
        flash('Please log in to make a payment', 'warning')
        return redirect(url_for('login'))
    
    tier_id = request.args.get('tier_id', type=int)
    if not tier_id:
        flash('No subscription tier selected', 'warning')
        return redirect(url_for('subscription'))
    
    conn = get_db_connection()
    tier = conn.execute('SELECT * FROM subscription_tiers WHERE id = ?', (tier_id,)).fetchone()
    
    if not tier:
        flash('Invalid subscription tier', 'danger')
        conn.close()
        return redirect(url_for('subscription'))
    
    if request.method == 'POST':
        payment_method = request.form['payment_method']
        card_number = request.form.get('card_number', '')
        expiry_date = request.form.get('expiry_date', '')
        cvv = request.form.get('cvv', '')
        paypal_email = request.form.get('paypal_email', '')
        
        # Process payment (simplified for demo)
        user_id = session['user_id']
        start_date = datetime.now().strftime('%Y-%m-%d')
        end_date = (datetime.now() + timedelta(days=30)).strftime('%Y-%m-%d')
        
        try:
            # Create subscription
            conn.execute('''
                INSERT INTO user_subscriptions (user_id, tier_id, start_date, end_date, is_active)
                VALUES (?, ?, ?, ?, 1)
            ''', (user_id, tier_id, start_date, end_date))
            
            # Record payment
            conn.execute('''
                INSERT INTO payments (user_id, amount, payment_method, payment_date, status)
                VALUES (?, ?, ?, ?, 'success')
            ''', (user_id, tier['price'], payment_method, start_date))
            
            conn.commit()
            conn.close()
            
            flash('Payment successful! Your subscription is now active.', 'success')
            return redirect(url_for('dashboard'))
        except Exception as e:
            conn.rollback()
            conn.close()
            flash(f'Payment failed: {str(e)}', 'danger')
            return render_template('payment.html', tier=tier)
    
    conn.close()
    return render_template('payment.html', tier=tier)

@app.route('/admin', methods=['GET', 'POST'])
def admin():
    if 'user_id' not in session:
        flash('Please log in to access admin panel', 'warning')
        return redirect(url_for('login'))
    
    # Check if user is admin (simplified for demo)
    if session.get('username') != 'admin':
        flash('You do not have permission to access the admin panel', 'danger')
        return redirect(url_for('dashboard'))
    
    # Handle movie upload
    if request.method == 'POST' and 'movie-poster' in request.files:
        # Get form data
        title = request.form.get('title')
        description = request.form.get('description')
        genre = request.form.get('genre')
        release_date = request.form.get('release_date')
        
        # Check if the post request has the file part
        if 'movie-poster' not in request.files:
            flash('No file part', 'danger')
            return redirect(request.url)
        
        file = request.files['movie-poster']
        
        # If user does not select file, browser submits an empty part without filename
        if file.filename == '':
            flash('No selected file', 'danger')
            return redirect(request.url)
        
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            
            # Create directory if it doesn't exist
            os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
            
            # Save file
            file.save(file_path)
            
            # Save movie to database
            conn = get_db_connection()
            conn.execute('''
                INSERT INTO movies (title, description, genre, release_date)
                VALUES (?, ?, ?, ?)
            ''', (title, description, genre, release_date))
            conn.commit()
            conn.close()
            
            flash('Movie added successfully!', 'success')
            return redirect(url_for('admin'))
        else:
            flash('Allowed file types are png, jpg, jpeg, gif', 'danger')
    
    conn = get_db_connection()
    
    # Get user statistics
    total_users = conn.execute('SELECT COUNT(*) FROM users').fetchone()[0]
    active_subscriptions = conn.execute('SELECT COUNT(*) FROM user_subscriptions WHERE is_active = 1').fetchone()[0]
    
    # Get revenue data
    revenue_data = conn.execute('''
        SELECT DATE(payment_date) as date, SUM(amount) as daily_revenue
        FROM payments
        WHERE status = 'success'
        GROUP BY DATE(payment_date)
        ORDER BY date DESC
        LIMIT 30
    ''').fetchall()
    
    # Get recent transactions
    recent_transactions = conn.execute('''
        SELECT p.*, u.username, t.name as tier_name
        FROM payments p
        JOIN users u ON p.user_id = u.id
        JOIN user_subscriptions s ON p.user_id = s.user_id
        JOIN subscription_tiers t ON s.tier_id = t.id
        ORDER BY p.payment_date DESC
        LIMIT 10
    ''').fetchall()
    
    # Get movies
    movies = conn.execute('SELECT * FROM movies ORDER BY release_date DESC').fetchall()
    
    conn.close()
    
    return render_template('admin.html', 
                          total_users=total_users,
                          active_subscriptions=active_subscriptions,
                          revenue_data=revenue_data,
                          recent_transactions=recent_transactions,
                          movies=movies)

@app.route('/movies')
def movies():
    """Movies listing route"""
    conn = get_db_connection()
    movies = conn.execute('SELECT * FROM movies ORDER BY release_date DESC').fetchall()
    conn.close()
    
    return render_template('movies.html', movies=movies)

@app.route('/movie/<int:movie_id>')
def movie_detail(movie_id):
    """Movie detail route"""
    conn = get_db_connection()
    movie = conn.execute('SELECT * FROM movies WHERE id = ?', (movie_id,)).fetchone()
    conn.close()
    
    if not movie:
        flash('Movie not found', 'danger')
        return redirect(url_for('movies'))
    
    return render_template('movie.html', movie=movie)

@app.route('/movie/<int:movie_id>')
def movie_detail(movie_id):
    """Movie detail route"""
    conn = get_db_connection()
    movie = conn.execute('SELECT * FROM movies WHERE id = ?', (movie_id,)).fetchone()
    conn.close()
    
    if not movie:
        flash('Movie not found', 'danger')
        return redirect(url_for('movies'))
    
    return render_template('movie.html', movie=movie)

if __name__ == '__main__':
    app.run(debug=True)