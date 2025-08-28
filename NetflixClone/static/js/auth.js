// JavaScript for authentication pages (login and register)
document.addEventListener('DOMContentLoaded', function() {
    // Initialize password strength meter
    initPasswordStrength();
    
    // Initialize form validation
    initFormValidation();
    
    // Initialize social login buttons
    initSocialLogin();
    
    // Initialize password visibility toggle
    initPasswordToggle();
    
    // Initialize form animations
    initFormAnimations();
});

// Password strength meter
function initPasswordStrength() {
    const passwordInputs = document.querySelectorAll('input[type="password"][id="password"]');
    
    passwordInputs.forEach(input => {
        input.addEventListener('input', function() {
            const password = this.value;
            const strengthContainer = this.parentElement.querySelector('.password-strength');
            
            if (strengthContainer) {
                const strengthBar = strengthContainer.querySelector('.strength-bar');
                
                // Calculate password strength
                let strength = 0;
                
                // Length check
                if (password.length >= 8) {
                    strength += 1;
                }
                
                // Complexity checks
                if (password.match(/[a-z]+/)) {
                    strength += 1;
                }
                
                if (password.match(/[A-Z]+/)) {
                    strength += 1;
                }
                
                if (password.match(/[0-9]+/)) {
                    strength += 1;
                }
                
                if (password.match(/[$@#&!]+/)) {
                    strength += 1;
                }
                
                // Update strength bar
                strengthBar.className = 'strength-bar';
                
                if (password.length === 0) {
                    strengthBar.style.width = '0';
                } else if (strength <= 2) {
                    strengthBar.classList.add('weak');
                    strengthBar.style.width = '33%';
                } else if (strength <= 3) {
                    strengthBar.classList.add('medium');
                    strengthBar.style.width = '66%';
                } else {
                    strengthBar.classList.add('strong');
                    strengthBar.style.width = '100%';
                }
            }
        });
    });
}

// Form validation
function initFormValidation() {
    const forms = document.querySelectorAll('.auth-form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            let isValid = true;
            
            // Validate all required fields
            const requiredFields = form.querySelectorAll('[required]');
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    showFieldError(field, 'This field is required');
                } else {
                    clearFieldError(field);
                    
                    // Specific validations
                    if (field.type === 'email') {
                        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                        if (!emailRegex.test(field.value)) {
                            isValid = false;
                            showFieldError(field, 'Please enter a valid email address');
                        }
                    }
                    
                    if (field.id === 'confirm_password') {
                        const passwordField = form.querySelector('#password');
                        if (passwordField && field.value !== passwordField.value) {
                            isValid = false;
                            showFieldError(field, 'Passwords do not match');
                        }
                    }
                    
                    if (field.id === 'password') {
                        const confirmPasswordField = form.querySelector('#confirm_password');
                        if (confirmPasswordField && confirmPasswordField.value && field.value !== confirmPasswordField.value) {
                            isValid = false;
                            showFieldError(confirmPasswordField, 'Passwords do not match');
                        }
                    }
                }
            });
            
            // Check terms acceptance
            const termsCheckbox = form.querySelector('#terms');
            if (termsCheckbox && !termsCheckbox.checked) {
                isValid = false;
                showFieldError(termsCheckbox, 'You must accept the terms and conditions');
            }
            
            if (!isValid) {
                e.preventDefault();
            }
        });
        
        // Clear error on input
        const inputs = form.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('input', function() {
                clearFieldError(this);
            });
        });
    });
}

// Show field error
function showFieldError(field, message) {
    // Clear existing error
    clearFieldError(field);
    
    // Add error class to field
    field.classList.add('field-error');
    
    // Create error message element
    const errorElement = document.createElement('div');
    errorElement.classList.add('field-error-message');
    errorElement.textContent = message;
    
    // Insert error message after field
    field.parentNode.insertBefore(errorElement, field.nextSibling);
}

// Clear field error
function clearFieldError(field) {
    // Remove error class
    field.classList.remove('field-error');
    
    // Remove error message if exists
    const errorMessage = field.parentNode.querySelector('.field-error-message');
    if (errorMessage) {
        errorMessage.remove();
    }
}

// Social login buttons
function initSocialLogin() {
    const facebookButton = document.querySelector('.social-button.facebook');
    const googleButton = document.querySelector('.social-button.google');
    
    if (facebookButton) {
        facebookButton.addEventListener('click', function() {
            // In a real application, this would initiate Facebook OAuth flow
            showNotification('Facebook login would be initiated here', 'info');
        });
    }
    
    if (googleButton) {
        googleButton.addEventListener('click', function() {
            // In a real application, this would initiate Google OAuth flow
            showNotification('Google login would be initiated here', 'info');
        });
    }
}

// Password visibility toggle
function initPasswordToggle() {
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    
    passwordInputs.forEach(input => {
        // Create toggle button
        const toggleButton = document.createElement('button');
        toggleButton.type = 'button';
        toggleButton.classList.add('password-toggle');
        toggleButton.innerHTML = '<i class="fas fa-eye"></i>';
        
        // Add button after input
        input.parentNode.style.position = 'relative';
        input.parentNode.appendChild(toggleButton);
        
        // Toggle visibility on click
        toggleButton.addEventListener('click', function() {
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            
            // Update icon
            this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    });
}

// Form animations
function initFormAnimations() {
    const formContainers = document.querySelectorAll('.auth-form-container');
    
    formContainers.forEach(container => {
        // Add animation class
        container.style.opacity = '0';
        container.style.transform = 'translateY(20px)';
        
        // Animate in after a short delay
        setTimeout(() => {
            container.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            container.style.opacity = '1';
            container.style.transform = 'translateY(0)';
        }, 100);
    });
}

// Show notification function (reused from index.js)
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
            
            .notification-info {
                background-color: rgba(10, 132, 255, 0.2);
                border: 1px solid var(--info-color);
                color: var(--info-color);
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

// Add styles for form validation and password toggle
const authStyles = document.createElement('style');
authStyles.textContent = `
    .field-error {
        border-color: var(--error-color) !important;
    }
    
    .field-error-message {
        color: var(--error-color);
        font-size: 0.85rem;
        margin-top: 5px;
    }
    
    .password-toggle {
        position: absolute;
        right: 15px;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        color: var(--text-secondary);
        cursor: pointer;
        padding: 5px;
    }
    
    .password-toggle:hover {
        color: var(--text-primary);
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(authStyles); 
