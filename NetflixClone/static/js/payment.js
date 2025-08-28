// JavaScript for the payment page
document.addEventListener('DOMContentLoaded', function() {
    // Initialize payment method tabs
    initPaymentMethodTabs();
    
    // Initialize form validation
    initFormValidation();
    
    // Initialize card number formatting
    initCardNumberFormatting();
    
    // Initialize expiry date formatting
    initExpiryDateFormatting();
    
    // Initialize payment form submission
    initPaymentFormSubmission();
});

// Payment method tabs
function initPaymentMethodTabs() {
    const methodTabs = document.querySelectorAll('.method-tab');
    const methodContents = document.querySelectorAll('.method-content');
    
    methodTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const method = this.getAttribute('data-method');
            
            // Remove active class from all tabs and contents
            methodTabs.forEach(t => t.classList.remove('active'));
            methodContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Show corresponding content
            const content = document.getElementById(`${method}-payment`);
            if (content) {
                content.classList.add('active');
            }
        });
    });
}

// Form validation
function initFormValidation() {
    const form = document.querySelector('.payment-form');
    
    if (form) {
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
                    
                    if (field.id === 'card-number') {
                        const cardNumber = field.value.replace(/\s/g, '');
                        if (!/^\d{13,19}$/.test(cardNumber)) {
                            isValid = false;
                            showFieldError(field, 'Please enter a valid card number');
                        }
                    }
                    
                    if (field.id === 'expiry-date') {
                        const expiryDate = field.value;
                        if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
                            isValid = false;
                            showFieldError(field, 'Please enter a valid expiry date (MM/YY)');
                        } else {
                            // Check if the card is expired
                            const [month, year] = expiryDate.split('/');
                            const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
                            const now = new Date();
                            
                            if (expiry < now) {
                                isValid = false;
                                showFieldError(field, 'Card has expired');
                            }
                        }
                    }
                    
                    if (field.id === 'cvv') {
                        const cvv = field.value;
                        if (!/^\d{3,4}$/.test(cvv)) {
                            isValid = false;
                            showFieldError(field, 'Please enter a valid CVV');
                        }
                    }
                }
            });
            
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
    }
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

// Card number formatting
function initCardNumberFormatting() {
    const cardNumberInput = document.getElementById('card-number');
    
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', function() {
            // Remove all non-digit characters
            let value = this.value.replace(/\D/g, '');
            
            // Add space after every 4 digits
            let formattedValue = value.replace(/(.{4})/g, '$1 ').trim();
            
            // Update the input value
            this.value = formattedValue;
        });
    }
}

// Expiry date formatting
function initExpiryDateFormatting() {
    const expiryDateInput = document.getElementById('expiry-date');
    
    if (expiryDateInput) {
        expiryDateInput.addEventListener('input', function() {
            // Remove all non-digit characters
            let value = this.value.replace(/\D/g, '');
            
            // Add slash after 2 digits
            if (value.length > 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            
            // Update the input value
            this.value = value;
        });
    }
}

// Payment form submission
function initPaymentFormSubmission() {
    const form = document.querySelector('.payment-form');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            // Form validation is handled in initFormValidation
            // If validation passes, the form will be submitted
            
            // Show processing message
            const submitButton = form.querySelector('.payment-submit-button');
            const originalText = submitButton.textContent;
            
            submitButton.disabled = true;
            submitButton.textContent = 'Processing...';
            
            // In a real application, you would handle the payment processing here
            // For demo purposes, we'll simulate a payment delay
            setTimeout(() => {
                // Simulate successful payment
                showNotification('Payment successful! Redirecting to dashboard...', 'success');
                
                // Reset button
                submitButton.disabled = false;
                submitButton.textContent = originalText;
                
                // Redirect to dashboard after a delay
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 2000);
            }, 2000);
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

// Add styles for form validation
const paymentStyles = document.createElement('style');
paymentStyles.textContent = `
    .field-error {
        border-color: var(--error-color) !important;
    }
    
    .field-error-message {
        color: var(--error-color);
        font-size: 0.85rem;
        margin-top: 5px;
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
    
    @media (max-width: 768px) {
        .notification {
            right: 10px;
            left: 10px;
            max-width: none;
        }
    }
`;
document.head.appendChild(paymentStyles);