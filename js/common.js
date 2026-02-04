/**
 * Common Utilities for AI Expense Tracker
 * Handles: Auth State, Currency Formatting, Navigation
 */

// Constants
const USERS_KEY = 'et_users';
const CURRENT_USER_KEY = 'et_current_user';
const DATA_PREFIX = 'et_data_';
const BUDGET_PREFIX = 'et_budget_';

// --- Auth Helpers ---

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
}

function updateCurrentUser(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    // Also update in the main users list
    const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    const index = users.findIndex(u => u.uid === user.uid);
    if (index !== -1) {
        users[index] = user;
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
}

function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = 'index.html';
}

function checkAuthState() {
    const user = getCurrentUser();
    const path = window.location.pathname;
    const isPublic = path.endsWith('index.html') || path.endsWith('/');

    if (!user && !isPublic) {
        window.location.href = 'index.html';
    } else if (user && isPublic) {
        window.location.href = 'dashboard.html';
    }

    // Update User Name in Nav if exists
    const navUser = document.getElementById('user-display-name');
    if (navUser && user) {
        navUser.textContent = user.name;
    }
}

// --- Currency Formatter ---

function getCurrencyCode() {
    const user = getCurrentUser();
    return user && user.currency ? user.currency : 'INR';
}

function formatCurrency(amount) {
    const code = getCurrencyCode();
    // Default Locale Mapping
    const locales = {
        'INR': 'en-IN',
        'USD': 'en-US',
        'EUR': 'de-DE',
        'GBP': 'en-GB'
    };

    return new Intl.NumberFormat(locales[code] || 'en-US', {
        style: 'currency',
        currency: code
    }).format(amount);
}

// --- Data Helpers ---
function getDataKey(uid) {
    return DATA_PREFIX + uid;
}

function getBudgetKey(uid) {
    return BUDGET_PREFIX + uid;
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    checkAuthState();

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Highlight Active Nav
    const path = window.location.pathname;
    document.querySelectorAll('.nav-link').forEach(link => {
        if (path.includes(link.getAttribute('href'))) {
            link.classList.add('active');
        }
    });
});
