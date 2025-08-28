// JavaScript for the movie detail page
document.addEventListener('DOMContentLoaded', function() {
    // Initialize movie tabs
    initMovieTabs();
    
    // Initialize movie actions
    initMovieActions();
    
    // Initialize play buttons
    initPlayButtons();
});

// Initialize movie tabs
function initMovieTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remove active class from all tabs and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Show corresponding content
            const content = document.getElementById(`${tabId}-tab`);
            if (content) {
                content.classList.add('active');
            }
        });
    });
}

// Initialize movie actions
function initMovieActions() {
    const playButton = document.querySelector('.play-button');
    const trailerButton = document.querySelector('.trailer-button');
    const addListButton = document.querySelector('.add-list-button');
    
    if (playButton) {
        playButton.addEventListener('click', function() {
            const movieTitle = document.querySelector('.movie-title').textContent;
            
            // In a real application, this would start playing the movie
            showNotification(`Playing "${movieTitle}"`, 'info');
        });
    }
    
    if (trailerButton) {
        trailerButton.addEventListener('click', function() {
            const movieTitle = document.querySelector('.movie-title').textContent;
            
            // In a real application, this would play the trailer
            showNotification(`Playing trailer for "${movieTitle}"`, 'info');
        });
    }
    
    if (addListButton) {
        addListButton.addEventListener('click', function() {
            const movieTitle = document.querySelector('.movie-title').textContent;
            
            // Toggle the button state
            const isActive = this.classList.contains('active');
            
            if (isActive) {
                this.classList.remove('active');
                this.innerHTML = '<i class="fas fa-plus"></i> My List';
                showNotification(`Removed "${movieTitle}" from My List`, 'info');
            } else {
                this.classList.add('active');
                this.innerHTML = '<i class="fas fa-check"></i> My List';
                showNotification(`Added "${movieTitle}" to My List`, 'success');
            }
        });
    }
}

// Initialize play buttons
function initPlayButtons() {
    const playButtons = document.querySelectorAll('.play-button');
    
    playButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Check if this is the main play button or an episode/movie card play button
            if (this.closest('.movie-info')) {
                // Main play button
                const movieTitle = document.querySelector('.movie-title').textContent;
                showNotification(`Playing "${movieTitle}"`, 'info');
            } else {
                // Episode or similar movie play button
                const titleElement = this.closest('.episode-info, .movie-overlay').querySelector('h4');
                if (titleElement) {
                    const title = titleElement.textContent;
                    showNotification(`Playing "${title}"`, 'info');
                }
            }
        });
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

// Add notification styles
const movieStyles = document.createElement('style');
movieStyles.textContent = `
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
document.head.appendChild(movieStyles);