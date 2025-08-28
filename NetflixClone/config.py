import os
from datetime import timedelta

class Config:
    """Base configuration class for the Flask application"""
    
    # Secret key for session management
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'cheapflix-secret-key-change-in-production'
    
    # Database configuration
    DATABASE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'database', 'cheapflix.db')
    
    # Session configuration
    PERMANENT_SESSION_LIFETIME = timedelta(days=7)  # Session expires after 7 days
    SESSION_TYPE = 'filesystem'
    
    # Upload configuration
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max upload size
    
    # Security settings
    WTF_CSRF_ENABLED = True
    WTF_CSRF_SECRET_KEY = os.environ.get('WTF_CSRF_SECRET_KEY') or 'csrf-protection-key'
    
    # Email configuration (for notifications)
    MAIL_SERVER = os.environ.get('MAIL_SERVER')
    MAIL_PORT = int(os.environ.get('MAIL_PORT') or 587)
    MAIL_USE_TLS = os.environ.get('MAIL_USE_TLS', 'true').lower() in ['true', 'on', '1']
    MAIL_USERNAME = os.environ.get('MAIL_USERNAME')
    MAIL_PASSWORD = os.environ.get('MAIL_PASSWORD')
    MAIL_DEFAULT_SENDER = os.environ.get('MAIL_DEFAULT_SENDER') or 'noreply@cheapflix.com'
    
    # Payment configuration (simulated)
    PAYMENT_API_KEY = os.environ.get('PAYMENT_API_KEY') or 'simulated-payment-key'
    PAYMENT_API_URL = os.environ.get('PAYMENT_API_URL') or 'https://api.payment-simulator.com/v1/charges'
    
    # Currency conversion API
    CURRENCY_API_KEY = os.environ.get('CURRENCY_API_KEY') or 'currency-conversion-key'
    CURRENCY_API_URL = os.environ.get('CURRENCY_API_URL') or 'https://api.exchangerate-api.com/v4/latest/GBP'
    
    # App information
    APP_NAME = 'CheapFlix'
    APP_VERSION = '1.0.0'
    APP_DESCRIPTION = 'Affordable streaming service for everyone'
    
    # Pagination settings
    MOVIES_PER_PAGE = 12
    TRANSACTIONS_PER_PAGE = 20
    
    # Subscription settings
    SUBSCRIPTION_DURATION_DAYS = 30
    CANCELLATION_POLICY_DAYS = 30
    
    # Device settings
    DEVICE_ID_COOKIE_NAME = 'cheapflix_device_id'
    DEVICE_ID_EXPIRY_DAYS = 365
    
    # Notification settings
    NOTIFICATION_SENDER_EMAIL = 'noreply@cheapflix.com'
    NOTIFICATION_REPLY_TO_EMAIL = 'support@cheapflix.com'
    
    # Admin settings
    ADMIN_USERNAME = 'admin'
    ADMIN_EMAIL = 'admin@cheapflix.com'
    
    # Logging configuration
    LOG_TO_STDOUT = os.environ.get('LOG_TO_STDOUT')
    LOG_LEVEL = os.environ.get('LOG_LEVEL') or 'INFO'
    
    # Static files configuration
    STATIC_FOLDER = 'static'
    TEMPLATES_FOLDER = 'templates'
    
    # Error handling
    PROPAGATE_EXCEPTIONS = True
    
    # Security headers
    SECURE_HEADERS = {
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'X-XSS-Protection': '1; mode=block',
        'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:;"
    }

class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    
    # Database configuration for development
    DATABASE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'database', 'cheapflix_dev.db')
    
    # Logging for development
    LOG_LEVEL = 'DEBUG'

class TestingConfig(Config):
    """Testing configuration"""
    TESTING = True
    DEBUG = True
    
    # Use in-memory database for testing
    DATABASE_PATH = ':memory:'
    
    # Disable CSRF for testing
    WTF_CSRF_ENABLED = False

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    
    # Database configuration for production
    DATABASE_PATH = os.environ.get('DATABASE_PATH') or '/var/lib/cheapflix/cheapflix.db'
    
    # Security settings for production
    SESSION_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'
    
    # Logging for production
    LOG_LEVEL = 'WARNING'
    
    # Error reporting
    PROPAGATE_EXCEPTIONS = False

# Configuration dictionary
config = {
    'development': DevelopmentConfig,
    'testing': TestingConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}