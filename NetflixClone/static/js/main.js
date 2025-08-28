// Main JavaScript for CheapFlix
document.addEventListener('DOMContentLoaded', function() {
    // Initialize header scroll effect
    initHeaderScroll();
    
    // Initialize flash messages
    initFlashMessages();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Initialize user dropdown
    initUserDropdown();
    
    // Initialize search functionality
    initSearch();
});

// Header scroll effect
function initHeaderScroll() {
    const header = document.querySelector('.main-header');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// Flash messages functionality
function initFlashMessages() {
    const closeButtons = document.querySelectorAll('.close-message');
    
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const message = this.parentElement;
            message.style.animation = 'slideOut 0.3s ease forwards';
            
            setTimeout(() => {
                message.remove();
            }, 300);
        });
    });
    
    // Auto-hide flash messages after 5 seconds
    const messages = document.querySelectorAll('.flash-message');
    messages.forEach(message => {
        setTimeout(() => {
            message.style.animation = 'slideOut 0.3s ease forwards';
            
            setTimeout(() => {
                message.remove();
            }, 300);
        }, 5000);
    });
}

// Mobile menu functionality
function initMobileMenu() {
    // Create mobile menu button if it doesn't exist
    if (!document.querySelector('.mobile-menu-button')) {
        const mobileMenuButton = document.createElement('button');
        mobileMenuButton.classList.add('mobile-menu-button');
        mobileMenuButton.innerHTML = '<i class="fas fa-bars"></i>';
        
        const headerActions = document.querySelector('.header-actions');
        if (headerActions) {
            headerActions.insertBefore(mobileMenuButton, headerActions.firstChild);
        }
    }
    
    const mobileMenuButton = document.querySelector('.mobile-menu-button');
    const navigation = document.querySelector('.main-navigation');
    
    if (mobileMenuButton && navigation) {
        mobileMenuButton.addEventListener('click', function() {
            navigation.classList.toggle('mobile-active');
            
            // Close mobile menu when clicking on a link
            const navLinks = navigation.querySelectorAll('.navigation-link');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    navigation.classList.remove('mobile-active');
                });
            });
        });
    }
}

// User dropdown functionality
function initUserDropdown() {
    const userMenuButton = document.querySelector('.user-menu-button');
    const userDropdown = document.querySelector('.user-dropdown');
    
    if (userMenuButton && userDropdown) {
        let dropdownTimeout;
        
        // Show dropdown on hover for desktop
        userMenuButton.addEventListener('mouseenter', function() {
            if (window.innerWidth > 768) {
                clearTimeout(dropdownTimeout);
                userDropdown.style.opacity = '1';
                userDropdown.style.visibility = 'visible';
                userDropdown.style.transform = 'translateY(0)';
            }
        });
        
        userMenuButton.addEventListener('mouseleave', function() {
            if (window.innerWidth > 768) {
                // Add a delay before hiding the dropdown
                dropdownTimeout = setTimeout(() => {
                    userDropdown.style.opacity = '0';
                    userDropdown.style.visibility = 'hidden';
                    userDropdown.style.transform = 'translateY(-10px)';
                }, 500); // 500ms delay
            }
        });
        
        // Show dropdown on click for mobile
        userMenuButton.addEventListener('click', function(e) {
            e.preventDefault();
            
            if (window.innerWidth <= 768) {
                if (userDropdown.style.opacity === '1') {
                    userDropdown.style.opacity = '0';
                    userDropdown.style.visibility = 'hidden';
                    userDropdown.style.transform = 'translateY(-10px)';
                } else {
                    userDropdown.style.opacity = '1';
                    userDropdown.style.visibility = 'visible';
                    userDropdown.style.transform = 'translateY(0)';
                }
            }
        });
        
        // Keep dropdown open when hovering over it
        userDropdown.addEventListener('mouseenter', function() {
            if (window.innerWidth > 768) {
                clearTimeout(dropdownTimeout);
            }
        });
    }
}

// Search functionality
function initSearch() {
    const searchButton = document.querySelector('.search-button');
    const searchContainer = document.querySelector('.search-container');
    
    if (searchButton && searchContainer) {
        searchButton.addEventListener('click', function() {
            const searchForm = document.createElement('div');
            searchForm.classList.add('search-form');
            searchForm.innerHTML = `
                <div class="search-input-container">
                    <input type="text" class="search-input" placeholder="Titles, people, genres">
                    <button class="search-close-button"><i class="fas fa-times"></i></button>
                </div>
            `;
            
            document.body.appendChild(searchForm);
            
            // Focus on search input
            const searchInput = searchForm.querySelector('.search-input');
            searchInput.focus();
            
            // Close search form
            const closeButton = searchForm.querySelector('.search-close-button');
            closeButton.addEventListener('click', function() {
                searchForm.remove();
            });
            
            // Close on escape key
            document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') {
                    searchForm.remove();
                }
            });
            
            // Close on click outside
            searchForm.addEventListener('click', function(e) {
                if (e.target === searchForm) {
                    searchForm.remove();
                }
            });
        });
    }
}

// Utility function to check if element is in viewport
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// Utility function to animate elements on scroll
function animateOnScroll(elements, animationClass) {
    elements.forEach(element => {
        if (isInViewport(element)) {
            element.classList.add(animationClass);
        }
    });
    
    window.addEventListener('scroll', function() {
        elements.forEach(element => {
            if (isInViewport(element) && !element.classList.contains(animationClass)) {
                element.classList.add(animationClass);
            }
        });
    });
}

// Add slideOut animation to CSS
const style = document.createElement('style');
style.textContent = `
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
    
    .search-form {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2000;
    }
    
    .search-input-container {
        position: relative;
        width: 90%;
        max-width: 600px;
    }
    
    .search-input {
        width: 100%;
        padding: 15px 50px 15px 20px;
        background-color: var(--surface-color);
        border: 1px solid var(--border-color);
        border-radius: 8px;
        color: var(--text-primary);
        font-size: 1.2rem;
    }
    
    .search-close-button {
        position: absolute;
        right: 15px;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        color: var(--text-secondary);
        font-size: 1.5rem;
        cursor: pointer;
        padding: 5px;
    }
`;
document.head.appendChild(style);