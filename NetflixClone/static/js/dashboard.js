// JavaScript for the dashboard page
document.addEventListener('DOMContentLoaded', function() {
    // Initialize device management
    initDeviceManagement();
    
    // Initialize movie recommendations
    initMovieRecommendations();
    
    // Initialize modals
    initModals();
    
    // Initialize animations
    initAnimations();
});

// Device management
function initDeviceManagement() {
    const addDeviceButton = document.getElementById('add-device-button');
    const addDeviceModal = document.getElementById('add-device-modal');
    const addDeviceForm = document.getElementById('add-device-form');
    const removeDeviceButtons = document.querySelectorAll('.remove-device');
    
    // Open add device modal
    if (addDeviceButton) {
        addDeviceButton.addEventListener('click', function() {
            if (addDeviceModal) {
                addDeviceModal.classList.add('active');
            }
        });
    }
    
    // Handle add device form submission
    if (addDeviceForm) {
        addDeviceForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const deviceName = document.getElementById('device-name').value;
            const deviceType = document.getElementById('device-type').value;
            
            if (deviceName && deviceType) {
                // In a real application, this would send the data to the server
                console.log('Adding device:', { name: deviceName, type: deviceType });
                
                // Show success message
                showNotification('Device added successfully!', 'success');
                
                // Close modal
                if (addDeviceModal) {
                    addDeviceModal.classList.remove('active');
                }
                
                // Reset form
                addDeviceForm.reset();
                
                // In a real app, you would refresh the device list or add the new device to the DOM
            } else {
                showNotification('Please fill in all fields', 'error');
            }
        });
    }
    
    // Handle remove device buttons
    removeDeviceButtons.forEach(button => {
        button.addEventListener('click', function() {
            const deviceId = this.getAttribute('data-device-id');
            
            if (confirm('Are you sure you want to remove this device?')) {
                // In a real application, this would send a request to the server
                console.log('Removing device:', deviceId);
                
                // Show success message
                showNotification('Device removed successfully!', 'success');
                
                // In a real app, you would remove the device from the DOM
                const deviceItem = this.closest('.device-item');
                if (deviceItem) {
                    deviceItem.style.animation = 'fadeOut 0.3s ease forwards';
                    
                    setTimeout(() => {
                        deviceItem.remove();
                    }, 300);
                }
            }
        });
    });
}

// Movie recommendations
function initMovieRecommendations() {
    const playButtons = document.querySelectorAll('.recommendations-card .play-button');
    
    playButtons.forEach(button => {
        button.addEventListener('click', function() {
            const movieCard = this.closest('.movie-card');
            const movieTitle = movieCard.querySelector('.movie-title').textContent;
            
            // In a real application, this would start playing the movie
            showNotification(`Playing "${movieTitle}"`, 'info');
        });
    });
}

// Initialize modals
function initModals() {
    const modals = document.querySelectorAll('.modal');
    const closeButtons = document.querySelectorAll('.modal-close');
    
    // Close modal when clicking the close button
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.classList.remove('active');
            }
        });
    });
    
    // Close modal when clicking outside the modal content
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            modals.forEach(modal => {
                modal.classList.remove('active');
            });
        }
    });
}

// Initialize animations
function initAnimations() {
    const dashboardCards = document.querySelectorAll('.dashboard-card');
    
    // Add animation class to cards when they come into view
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, { threshold: 0.1 });
    
    dashboardCards.forEach(card => {
        observer.observe(card);
    });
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

// Add animation styles
const dashboardStyles = document.createElement('style');
dashboardStyles.textContent = `
    .dashboard-card {
        opacity: 0;
        transform: translateY(30px);
        transition: opacity 0.6s ease, transform 0.6s ease;
    }
    
    .dashboard-card.animate-in {
        opacity: 1;
        transform: translateY(0);
    }
    
    .dashboard-card:nth-child(1).animate-in {
        transition-delay: 0.1s;
    }
    
    .dashboard-card:nth-child(2).animate-in {
        transition-delay: 0.2s;
    }
    
    .dashboard-card:nth-child(3).animate-in {
        transition-delay: 0.3s;
    }
    
    .dashboard-card:nth-child(4).animate-in {
        transition-delay: 0.4s;
    }
    
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: scale(1);
        }
        to {
            opacity: 0;
            transform: scale(0.9);
        }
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
    
    @media (max-width: 768px) {
        .notification {
            right: 10px;
            left: 10px;
            max-width: none;
        }
    }
`;
document.head.appendChild(dashboardStyles);