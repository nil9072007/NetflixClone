// JavaScript for the admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Initialize revenue chart
    initRevenueChart();
    
    // Initialize user management
    initUserManagement();
    
    // Initialize content management
    initContentManagement();
    
    // Initialize modals
    initModals();
    
    // Initialize chart period selector
    initChartPeriodSelector();
});

// Initialize revenue chart
function initRevenueChart() {
    const ctx = document.getElementById('revenue-chart');
    
    if (ctx) {
        // Sample data for the chart
        const labels = [];
        const data = [];
        
        // Generate sample data for the last 30 days
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
            
            // Random revenue between £50 and £200
            data.push(Math.floor(Math.random() * 150) + 50);
        }
        
        // Create the chart
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Daily Revenue (£)',
                    data: data,
                    backgroundColor: 'rgba(229, 9, 20, 0.2)',
                    borderColor: 'rgba(229, 9, 20, 1)',
                    borderWidth: 2,
                    tension: 0.4,
                    pointBackgroundColor: 'rgba(229, 9, 20, 1)',
                    pointRadius: 3,
                    pointHoverRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(20, 20, 20, 0.9)',
                        titleColor: '#FFFFFF',
                        bodyColor: '#B3B3B3',
                        borderColor: '#404040',
                        borderWidth: 1,
                        padding: 10,
                        displayColors: false,
                        callbacks: {
                            label: function(context) {
                                return `Revenue: £${context.parsed.y}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: '#B3B3B3'
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: '#B3B3B3',
                            callback: function(value) {
                                return '£' + value;
                            }
                        }
                    }
                }
            }
        });
    }
}

// Initialize user management
function initUserManagement() {
    const addUserButton = document.getElementById('add-user-button');
    const addUserModal = document.getElementById('add-user-modal');
    const addUserForm = document.getElementById('add-user-form');
    const editButtons = document.querySelectorAll('.users-card .edit');
    const deleteButtons = document.querySelectorAll('.users-card .delete');
    
    // Open add user modal
    if (addUserButton) {
        addUserButton.addEventListener('click', function() {
            if (addUserModal) {
                addUserModal.classList.add('active');
            }
        });
    }
    
    // Handle add user form submission
    if (addUserForm) {
        addUserForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const firstName = document.getElementById('new-user-first-name').value;
            const lastName = document.getElementById('new-user-last-name').value;
            const email = document.getElementById('new-user-email').value;
            const username = document.getElementById('new-user-username').value;
            const password = document.getElementById('new-user-password').value;
            
            if (firstName && lastName && email && username && password) {
                // In a real application, this would send the data to the server
                console.log('Adding user:', { firstName, lastName, email, username });
                
                // Show success message
                showNotification('User added successfully!', 'success');
                
                // Close modal
                if (addUserModal) {
                    addUserModal.classList.remove('active');
                }
                
                // Reset form
                addUserForm.reset();
                
                // In a real app, you would refresh the user list or add the new user to the DOM
            } else {
                showNotification('Please fill in all fields', 'error');
            }
        });
    }
    
    // Handle edit buttons
    editButtons.forEach(button => {
        button.addEventListener('click', function() {
            const row = this.closest('.table-row');
            const userName = row.querySelector('.table-cell:first-child').textContent;
            
            // In a real application, this would open an edit modal
            showNotification(`Editing user: ${userName}`, 'info');
        });
    });
    
    // Handle delete buttons
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const row = this.closest('.table-row');
            const userName = row.querySelector('.table-cell:first-child').textContent;
            
            if (confirm(`Are you sure you want to delete the user "${userName}"?`)) {
                // In a real application, this would send a request to the server
                console.log('Deleting user:', userName);
                
                // Show success message
                showNotification('User deleted successfully!', 'success');
                
                // Remove the row from the DOM
                row.style.animation = 'fadeOut 0.3s ease forwards';
                
                setTimeout(() => {
                    row.remove();
                }, 300);
            }
        });
    });
}

// Initialize content management
function initContentManagement() {
    const addMovieButton = document.getElementById('add-movie-button');
    const addMovieModal = document.getElementById('add-movie-modal');
    const addMovieForm = document.getElementById('add-movie-form');
    const contentTabs = document.querySelectorAll('.content-tab');
    const contentLists = document.querySelectorAll('.content-list');
    const editButtons = document.querySelectorAll('.content-card .edit');
    const deleteButtons = document.querySelectorAll('.content-card .delete');
    
    // Open add movie modal
    if (addMovieButton) {
        addMovieButton.addEventListener('click', function() {
            if (addMovieModal) {
                addMovieModal.classList.add('active');
            }
        });
    }
    
    // Handle content tabs
    contentTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const content = this.getAttribute('data-content');
            
            // Remove active class from all tabs and lists
            contentTabs.forEach(t => t.classList.remove('active'));
            contentLists.forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Show corresponding content list
            const list = document.getElementById(`${content}-content`);
            if (list) {
                list.classList.add('active');
            }
        });
    });
    
    // Handle add movie form submission
    if (addMovieForm) {
        addMovieForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const title = document.getElementById('movie-title').value;
            const description = document.getElementById('movie-description').value;
            const genre = document.getElementById('movie-genre').value;
            const releaseDate = document.getElementById('movie-release-date').value;
            
            if (title && genre && releaseDate) {
                // In a real application, this would send the data to the server
                console.log('Adding movie:', { title, description, genre, releaseDate });
                
                // Show success message
                showNotification('Movie added successfully!', 'success');
                
                // Close modal
                if (addMovieModal) {
                    addMovieModal.classList.remove('active');
                }
                
                // Reset form
                addMovieForm.reset();
                
                // In a real app, you would refresh the movie list or add the new movie to the DOM
            } else {
                showNotification('Please fill in all required fields', 'error');
            }
        });
    }
    
    // Handle edit buttons
    editButtons.forEach(button => {
        button.addEventListener('click', function() {
            const movieItem = this.closest('.movie-item');
            const movieTitle = movieItem.querySelector('.movie-title').textContent;
            
            // In a real application, this would open an edit modal
            showNotification(`Editing movie: ${movieTitle}`, 'info');
        });
    });
    
    // Handle delete buttons
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const movieItem = this.closest('.movie-item');
            const movieTitle = movieItem.querySelector('.movie-title').textContent;
            
            if (confirm(`Are you sure you want to delete the movie "${movieTitle}"?`)) {
                // In a real application, this would send a request to the server
                console.log('Deleting movie:', movieTitle);
                
                // Show success message
                showNotification('Movie deleted successfully!', 'success');
                
                // Remove the movie from the DOM
                movieItem.style.animation = 'fadeOut 0.3s ease forwards';
                
                setTimeout(() => {
                    movieItem.remove();
                }, 300);
            }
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

// Initialize chart period selector
function initChartPeriodSelector() {
    const periodSelector = document.querySelector('.chart-period');
    
    if (periodSelector) {
        periodSelector.addEventListener('change', function() {
            const period = this.value;
            
            // In a real application, this would fetch new data based on the selected period
            showNotification(`Showing data for the last ${period} days`, 'info');
            
            // For demo purposes, we'll just reload the page
            // In a real app, you would update the chart with new data
            setTimeout(() => {
                window.location.reload();
            }, 1000);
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

// Add animation styles
const adminStyles = document.createElement('style');
adminStyles.textContent = `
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
document.head.appendChild(adminStyles);