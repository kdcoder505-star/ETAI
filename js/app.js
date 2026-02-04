/**
 * Main Application Logic
 * Depends on common.js
 */

// Global Elements
const transactionForm = document.getElementById('transaction-form');
const transactionList = document.getElementById('transaction-list');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const balanceEl = document.getElementById('balance');
const savingsRateEl = document.getElementById('savings-rate');
const clearAllBtn = document.getElementById('clear-all-btn');

document.addEventListener('DOMContentLoaded', () => {
    // Only run on dashboard
    if (!window.location.pathname.includes('dashboard.html')) return;

    const user = getCurrentUser();
    if (user) {
        initializeDashboard(user);
    }
});

function initializeDashboard(user) {
    loadData(user.uid);

    // Add Transaction Listener
    if (transactionForm) {
        // Remove existing listeners to avoid duplicates if re-init (though re-init unlikely)
        const newForm = transactionForm.cloneNode(true);
        transactionForm.parentNode.replaceChild(newForm, transactionForm);

        // Re-select
        const activeForm = document.getElementById('transaction-form');

        activeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const type = document.getElementById('type').value;
            const description = document.getElementById('description').value;
            const amountInput = document.getElementById('amount');
            const amount = parseFloat(amountInput.value);
            const category = document.getElementById('category').value;
            const dateInput = document.getElementById('date');
            const date = dateInput.valueAsDate || new Date();

            if (isNaN(amount) || amount <= 0) {
                alert("Please enter a valid amount");
                return;
            }

            addTransaction(user.uid, {
                id: 'txn_' + Date.now(),
                type,
                description,
                amount,
                category,
                date: date.toISOString()
            });

            // Reset form
            activeForm.reset();
            if (dateInput) dateInput.valueAsDate = new Date();

            // AI Prompt
            if (type === 'expense' && amount > 100) {
                // Check if AI is available
                if (typeof askAI === 'function') {
                    askAI(`I just spent ${formatCurrency(amount)} on ${category}. Is this too much?`);
                }
            }
        });
    }

    // Clear All Listener
    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', () => {
            if (confirm("Are you sure? This will delete ALL history.")) {
                localStorage.setItem(getDataKey(user.uid), JSON.stringify([]));
                loadData(user.uid);
            }
        });
    }

    // Set default date
    const dateInput = document.getElementById('date');
    if (dateInput) dateInput.valueAsDate = new Date();
}

function loadData(uid) {
    const key = getDataKey(uid);
    const transactions = JSON.parse(localStorage.getItem(key)) || [];

    // Calculate Totals
    let income = 0;
    let expense = 0;
    let categoriesData = {};

    if (transactionList) {
        transactionList.innerHTML = '';
        if (transactions.length === 0) {
            transactionList.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No transactions found.</td></tr>';
        }
    }

    // Sort by date desc
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    transactions.forEach(t => {
        // Totals
        const val = parseFloat(t.amount);
        if (t.type === 'income') {
            income += val;
        } else {
            expense += val;
            categoriesData[t.category] = (categoriesData[t.category] || 0) + val;
        }

        // Render Row
        if (transactionList) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="ps-4 text-muted small">${new Date(t.date).toLocaleDateString()}</td>
                <td class="fw-medium">${t.description}</td>
                <td><span class="badge bg-light text-dark border">${t.category}</span></td>
                <td class="${t.type === 'income' ? 'text-success' : 'text-danger'} fw-bold">
                    ${t.type === 'income' ? '+' : '-'}${formatCurrency(val)}
                </td>
                <td class="text-end pe-4">
                    <button class="btn btn-sm btn-link text-danger delete-btn" onclick="deleteTransaction('${uid}', '${t.id}')">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            `;
            transactionList.appendChild(row);
        }
    });

    // Update UI Totals
    const balance = income - expense;
    if (totalIncomeEl) totalIncomeEl.textContent = formatCurrency(income);
    if (totalExpenseEl) totalExpenseEl.textContent = formatCurrency(expense);
    if (balanceEl) balanceEl.textContent = formatCurrency(balance);

    if (savingsRateEl) {
        const rate = income > 0 ? ((balance / income) * 100).toFixed(1) : 0;
        savingsRateEl.textContent = `${rate}%`;
    }

    // Update Chart
    if (typeof updateExpenseChart === 'function') {
        updateExpenseChart(categoriesData);
    }
}

function addTransaction(uid, transaction) {
    const key = getDataKey(uid);
    const transactions = JSON.parse(localStorage.getItem(key)) || [];
    transactions.push(transaction);
    localStorage.setItem(key, JSON.stringify(transactions));
    loadData(uid);
}

// Make globally available for onclick
window.deleteTransaction = function (uid, txnId) {
    if (!confirm("Delete this record?")) return;

    const key = getDataKey(uid);
    let transactions = JSON.parse(localStorage.getItem(key)) || [];
    transactions = transactions.filter(t => t.id !== txnId);

    localStorage.setItem(key, JSON.stringify(transactions));
    loadData(uid);
}
