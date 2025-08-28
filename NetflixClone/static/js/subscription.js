// JavaScript for the subscription page
document.addEventListener('DOMContentLoaded', function() {
    // Initialize subscription plan selection
    initPlanSelection();
    
    // Initialize currency conversion
    initCurrencyConversion();
    
    // Initialize feature comparison
    initFeatureComparison();
    
    // Initialize plan cards animation
    initPlanCardsAnimation();
    
    // Initialize FAQ section
    initFAQ();
});

// Subscription plan selection
function initPlanSelection() {
    const planButtons = document.querySelectorAll('.plan-button');
    
    planButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Get plan ID from data attribute or parent element
            const planCard = this.closest('.plan-card');
            const planId = planCard ? planCard.dataset.planId || 1 : 1;
            
            // Store selected plan in session storage
            sessionStorage.setItem('selectedPlan', planId);
            
            // Redirect to payment page
            window.location.href = `/payment?tier_id=${planId}`;
        });
    });
}

// Currency conversion
function initCurrencyConversion() {
    const currencySelector = document.createElement('select');
    currencySelector.classList.add('currency-selector');
    currencySelector.innerHTML = `
        <option value="GBP">GBP (£)</option>
        <option value="USD">USD ($)</option>
        <option value="EUR">EUR (€)</option>
        <option value="CAD">CAD ($)</option>
        <option value="AUD">AUD ($)</option>
    `;
    
    const subscriptionHeader = document.querySelector('.subscription-header');
    if (subscriptionHeader) {
        const currencyContainer = document.createElement('div');
        currencyContainer.classList.add('currency-container');
        currencyContainer.appendChild(currencySelector);
        subscriptionHeader.appendChild(currencyContainer);
        
        // Handle currency change
        currencySelector.addEventListener('change', function() {
            const selectedCurrency = this.value;
            convertPrices(selectedCurrency);
        });
    }
}

// Convert prices to selected currency
function convertPrices(currency) {
    const priceElements = document.querySelectorAll('.plan-price');
    
    // Exchange rates (in a real app, these would be fetched from an API)
    const exchangeRates = {
        'GBP': 1,
        'USD': 1.27,
        'EUR': 1.17,
        'CAD': 1.72,
        'AUD': 1.92
    };
    
    const currencySymbols = {
        'GBP': '£',
        'USD': '$',
        'EUR': '€',
        'CAD': '$',
        'AUD': '$'
    };
    
    priceElements.forEach(element => {
        // Get base price in GBP
        const basePriceText = element.textContent;
        const basePrice = parseFloat(basePriceText.replace(/[^\d.]/g, ''));
        
        // Convert to selected currency
        const convertedPrice = basePrice * exchangeRates[currency];
        const formattedPrice = convertedPrice.toFixed(2);
        
        // Update price display
        element.innerHTML = `${currencySymbols[currency]}${formattedPrice}<span class="plan-period">/month</span>`;
    });
}

// Feature comparison
function initFeatureComparison() {
    const compareButton = document.createElement('button');
    compareButton.classList.add('compare-button');
    compareButton.textContent = 'Compare All Plans';
    
    const subscriptionHeader = document.querySelector('.subscription-header');
    if (subscriptionHeader) {
        subscriptionHeader.appendChild(compareButton);
        
        compareButton.addEventListener('click', function() {
            const comparisonTable = document.querySelector('.comparison-table');
            
            if (comparisonTable) {
                // Toggle comparison table
                comparisonTable.classList.toggle('hidden');
            } else {
                // Create comparison table
                createComparisonTable();
            }
        });
    }
}

// Create feature comparison table
function createComparisonTable() {
    const subscriptionSection = document.querySelector('.subscription-section');
    
    if (subscriptionSection) {
        const tableContainer = document.createElement('div');
        tableContainer.classList.add('comparison-table');
        
        tableContainer.innerHTML = `
            <div class="comparison-header">
                <h3>Plan Comparison</h3>
                <button class="close-comparison">&times;</button>
            </div>
            <div class="comparison-content">
                <table class="comparison-table-content">
                    <thead>
                        <tr>
                            <th>Features</th>
                            <th>Basic</th>
                            <th>Standard</th>
                            <th>Premium</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Price</td>
                            <td>£4.99/month</td>
                            <td>£7.99/month</td>
                            <td>£9.99/month</td>
                        </tr>
                        <tr>
                            <td>Video Quality</td>
                            <td>Full HD</td>
                            <td>Full HD</td>
                            <td>4K + HDR</td>
                        </tr>
                        <tr>
                            <td>Simultaneous Streams</td>
                            <td>1</td>
                            <td>1</td>
                            <td>3</td>
                        </tr>
                        <tr>
                            <td>Download for Offline</td>
                            <td><i class="fas fa-times"></i></td>
                            <td><i class="fas fa-check"></i></td>
                            <td><i class="fas fa-check"></i></td>
                        </tr>
                        <tr>
                            <td>Device Switch Wait</td>
                            <td>7 days</td>
                            <td>7 days</td>
                            <td>None</td>
                        </tr>
                        <tr>
                            <td>Supported Devices</td>
                            <td>Phone, Tablet, Computer, TV</td>
                            <td>Phone, Tablet, Computer, TV</td>
                            <td>Phone, Tablet, Computer, TV</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
        
        subscriptionSection.appendChild(tableContainer);
        
        // Close comparison table
        const closeButton = tableContainer.querySelector('.close-comparison');
        closeButton.addEventListener('click', function() {
            tableContainer.classList.add('hidden');
        });
    }
}

// Plan cards animation
function initPlanCardsAnimation() {
    const planCards = document.querySelectorAll('.plan-card');
    
    // Add animation class to cards when they come into view
    window.addEventListener('scroll', function() {
        planCards.forEach(card => {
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

// FAQ section
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        if (question) {
            question.addEventListener('click', function() {
                const isActive = item.classList.contains('active');
                
                // Close all FAQ items
                faqItems.forEach(faqItem => {
                    faqItem.classList.remove('active');
                });
                
                // Open clicked item if it wasn't active
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        }
    });
}

// Add styles for subscription page
const subscriptionStyles = document.createElement('style');
subscriptionStyles.textContent = `
    .currency-container {
        margin-top: 20px;
        display: flex;
        justify-content: center;
    }
    
    .currency-selector {
        padding: 8px 12px;
        background-color: var(--surface-color);
        border: 1px solid var(--border-color);
        border-radius: 4px;
        color: var(--text-primary);
        font-size: 0.9rem;
        cursor: pointer;
    }
    
    .compare-button {
        margin-top: 20px;
        padding: 10px 20px;
        background-color: transparent;
        border: 1px solid var(--text-primary);
        border-radius: 4px;
        color: var(--text-primary);
        font-size: 0.9rem;
        cursor: pointer;
        transition: background-color 0.3s ease;
    }
    
    .compare-button:hover {
        background-color: rgba(255, 255, 255, 0.1);
    }
    
    .comparison-table {
        margin-top: 40px;
        background-color: var(--surface-color);
        border-radius: 8px;
        padding: 20px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }
    
    .comparison-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
    }
    
    .comparison-header h3 {
        margin: 0;
    }
    
    .close-comparison {
        background: none;
        border: none;
        color: var(--text-secondary);
        font-size: 1.5rem;
        cursor: pointer;
        padding: 5px;
    }
    
    .comparison-table-content {
        width: 100%;
        border-collapse: collapse;
    }
    
    .comparison-table-content th,
    .comparison-table-content td {
        padding: 12px;
        text-align: center;
        border-bottom: 1px solid var(--border-color);
    }
    
    .comparison-table-content th:first-child,
    .comparison-table-content td:first-child {
        text-align: left;
        font-weight: 500;
    }
    
    .comparison-table-content th {
        color: var(--text-secondary);
        font-weight: 600;
    }
    
    .comparison-table-content i {
        color: var(--success-color);
    }
    
    .comparison-table-content i.fa-times {
        color: var(--text-disabled);
    }
    
    .hidden {
        display: none;
    }
    
    .plan-card {
        opacity: 0;
        transform: translateY(30px);
        transition: opacity 0.6s ease, transform 0.6s ease;
    }
    
    .plan-card.animate-in {
        opacity: 1;
        transform: translateY(0);
    }
    
    .plan-card:nth-child(1).animate-in {
        transition-delay: 0.1s;
    }
    
    .plan-card:nth-child(2).animate-in {
        transition-delay: 0.2s;
    }
    
    .plan-card:nth-child(3).animate-in {
        transition-delay: 0.3s;
    }
    
    @media (max-width: 768px) {
        .comparison-table-content {
            font-size: 0.9rem;
        }
        
        .comparison-table-content th,
        .comparison-table-content td {
            padding: 8px;
        }
    }
`;
document.head.appendChild(subscriptionStyles);