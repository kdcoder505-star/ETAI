/**
 * Auth Logic
 * Depends on common.js for user management helpers
 */

// DOM Elements
const formLogin = document.getElementById('form-login');
const formRegister = document.getElementById('form-register');
const showRegisterLink = document.getElementById('show-register');
const showLoginLink = document.getElementById('show-login');
const loginFormContainer = document.getElementById('login-form');
const registerFormContainer = document.getElementById('register-form');
const authAlert = document.getElementById('auth-alert');

// Toggle between Login and Register
if (showRegisterLink && showLoginLink) {
    showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        loginFormContainer.classList.add('d-none');
        registerFormContainer.classList.remove('d-none');
    });

    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        registerFormContainer.classList.add('d-none');
        loginFormContainer.classList.remove('d-none');
    });
}

// Register User
if (formRegister) {
    formRegister.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('reg-email').value.trim();
        const password = document.getElementById('reg-password').value;
        const name = document.getElementById('reg-name').value.trim();

        if (!email || !password || !name) {
            showAlert('Please fill in all fields.', 'danger');
            return;
        }

        const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        if (users.find(u => u.email === email)) {
            showAlert('User already exists!', 'danger');
            return;
        }

        const newUser = {
            uid: 'user_' + Date.now(),
            name: name,
            email: email,
            password: password,
            currency: 'INR', // Default to Rupee
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));

        // Auto-login
        updateCurrentUser(newUser); // From common.js

        showAlert('Account created! Redirecting...', 'success');
        setTimeout(() => window.location.href = 'dashboard.html', 1500);
    });
}

// Login User
if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            updateCurrentUser(user); // From common.js
            showAlert('Login successful! Redirecting...', 'success');
            setTimeout(() => window.location.href = 'dashboard.html', 1000);
        } else {
            showAlert('Invalid email or password.', 'danger');
        }
    });
}

function showAlert(message, type) {
    if (authAlert) {
        authAlert.textContent = message;
        authAlert.className = `alert alert-${type} mt-3`;
        authAlert.classList.remove('d-none');
        setTimeout(() => authAlert.classList.add('d-none'), 3000);
    }
}
