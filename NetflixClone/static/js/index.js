// JavaScript for the index page
document.addEventListener('DOMContentLoaded', function() {
    // Initialize FAQ accordion
    initFAQAccordion();
    
    // Initialize hero parallax effect
    initHeroParallax();
    
    // Initialize feature cards animation
    initFeatureCards();
    
    // Initialize subscription tier cards animation
    initSubscriptionTiers();
    
    // Initialize email form
    initEmailForm();
});

// FAQ accordion functionality
function initFAQAccordion() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', function() {
            const faqItem = this.parentElement;
            const isActive = faqItem.classList.contains('active');
            
            // Close all FAQ items
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // Open clicked item if it wasn't active
            if (!isActive) {
                faqItem.classList.add('active');
            }
        });
    });
}

// Hero parallax effect
function initHeroParallax() {
    const heroBackground = document.querySelector('.hero-background');
    const heroImage = document.querySelector('.hero-image');
    
    if (heroBackground && heroImage) {
        window.addEventListener('scroll', function() {
            const scrollPosition = window.scrollY;
            const heroHeight = document.querySelector('.hero-section').offsetHeight;
            
            if (scrollPosition < heroHeight) {
                const parallaxSpeed = 0.5;
                heroImage.style.transform = `translateY(${scrollPosition * parallaxSpeed}px)`;
            }
        });
    }
}

// Feature cards animation
function initFeatureCards() {
    const featureCards = document.querySelectorAll('.feature-card');
    
    // Add animation class to cards when they come into view
    window.addEventListener('scroll', function() {
        featureCards.forEach(card => {
            const cardTop = card.getBoundingClientRect().top;
            const cardBottom = card.getBoundingClientRect().bottom;
            
            if (cardTop < window.innerHeight && cardBottom > 0) {
                card.classList.add('animate-in');
            }
        });
    });
    
    // Trigger animation on page load if cards are in view
    window.dispatchEvent(new Event('scroll'));
}

// Subscription tier cards animation
function initSubscriptionTiers() {
    const tierCards = document.querySelectorAll('.tier-card');
    
    // Add animation class to cards when they come into view
    window.addEventListener('scroll', function() {
        tierCards.forEach(card => {
            const cardTop = card.getBoundingClientRect().top;
            const cardBottom = card.getBoundingClientRect().bottom;
            
            if (cardTop < window.innerHeight && cardBottom > 0) {
                card.classList.add('animate-in');
            }
        });
    });
    
    // Trigger animation on page load if cards are in view
    window.dispatchEvent(new Event('scroll'));
}

// Email form functionality
function initEmailForm() {
    const emailForm = document.querySelector('.email-form');
    
    if (emailForm) {
        emailForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const emailInput = this.querySelector('.email-input');
            const email = emailInput.value.trim();
            
            if (email) {
                // Validate email format
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                
                if (emailRegex.test(email)) {
                    // Show success message
                    showNotification('Thank you! We\'ll send you updates soon.', 'success');
                    
                    // Clear form
                    emailInput.value = '';
                } else {
                    // Show error message
                    showNotification('Please enter a valid email address.', 'error');
                }
            } else {
                // Show error message
                showNotification('Please enter your email address.', 'error');
            }
        });
    }
}

// Show notification function
function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.classList.add('notification', `notification-${type}`);
    notification.innerHTML = `
        <span class="notification-message">${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    // Add notification styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 100px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 4px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                z-index: 1001;
                max-width: 350px;
                animation: slideIn 0.3s ease;
            }
            
            .notification-success {
                background-color: rgba(70, 211, 105, 0.2);
                border: 1px solid var(--success-color);
                color: var(--success-color);
            }
            
            .notification-error {
                background-color: rgba(232, 124, 3, 0.2);
                border: 1px solid var(--error-color);
                color: var(--error-color);
            }
            
            .notification-close {
                background: none;
                border: none;
                color: inherit;
                font-size: 1.5rem;
                cursor: pointer;
                margin-left: 15px;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Add notification to page
    document.body.appendChild(notification);
    
    // Close notification when close button is clicked
    const closeButton = notification.querySelector('.notification-close');
    closeButton.addEventListener('click', function() {
        notification.style.animation = 'slideOut 0.3s ease forwards';
        
        setTimeout(() => {
            notification.remove();
        }, 300);
    });
    
    // Auto-remove notification after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease forwards';
        
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}

// Add animation styles for feature cards and subscription tiers
const indexStyles = document.createElement('style');
indexStyles.textContent = `
    .feature-card, .tier-card {
        opacity: 0;
        transform: translateY(30px);
        transition: opacity 0.6s ease, transform 0.6s ease;
    }
    
    .feature-card.animate-in, .tier-card.animate-in {
        opacity: 1;
        transform: translateY(0);
    }
    
    .feature-card:nth-child(1).animate-in {
        transition-delay: 0.1s;
    }
    
    .feature-card:nth-child(2).animate-in {
        transition-delay: 0.2s;
    }
    
    .feature-card:nth-child(3).animate-in {
        transition-delay: 0.3s;
    }
    
    .feature-card:nth-child(4).animate-in {
        transition-delay: 0.4s;
    }
    
    .tier-card:nth-child(1).animate-in {
        transition-delay: 0.1s;
    }
    
    .tier-card:nth-child(2).animate-in {
        transition-delay: 0.2s;
    }
    
    .tier-card:nth-child(3).animate-in {
        transition-delay: 0.3s;
    }
`;
document.head.appendChild(indexStyles);