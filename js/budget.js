document.addEventListener('DOMContentLoaded', () => {
    const user = getCurrentUser();
    if (!user) return;

    const budgetForm = document.getElementById('budget-form');
    const budgetListEl = document.getElementById('budget-list');
    const totalLimitEl = document.getElementById('total-budget-limit');

    // Load Budgets
    loadBudgets();

    // Add Budget
    budgetForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const period = document.getElementById('budget-period').value;
        const category = document.getElementById('budget-category').value;
        const limit = parseFloat(document.getElementById('budget-limit').value);

        if (isNaN(limit) || limit <= 0) {
            alert('Please enter a valid amount.');
            return;
        }

        const newBudget = {
            id: 'bdg_' + Date.now(),
            period: period,
            category: document.getElementById('budget-category').value,
            limit: limit
        };

        saveBudget(newBudget);

        // Close Modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('addBudgetModal'));
        modal.hide();
        budgetForm.reset();

        loadBudgets();
    });

    function saveBudget(budget) {
        const key = getBudgetKey(user.uid);
        const budgets = JSON.parse(localStorage.getItem(key)) || [];

        // Remove existing budget for same Category + Period to avoid duplicates
        const filtered = budgets.filter(b => !(b.period === budget.period && b.category === budget.category));

        filtered.push(budget);
        localStorage.setItem(key, JSON.stringify(filtered));
    }

    function loadBudgets() {
        const budgetKey = getBudgetKey(user.uid);
        const transactionKey = getDataKey(user.uid);

        const budgets = JSON.parse(localStorage.getItem(budgetKey)) || [];
        const transactions = JSON.parse(localStorage.getItem(transactionKey)) || [];

        // Sorting: Monthly first, then others
        budgets.sort((a, b) => a.period.localeCompare(b.period));

        budgetListEl.innerHTML = '';
        let totalMonthlyLimit = 0;

        if (budgets.length === 0) {
            budgetListEl.innerHTML = `
                <div class="text-center py-5 text-muted bg-white rounded shadow-sm">
                    <i class="fa-solid fa-clipboard-list fa-3x mb-3 text-light"></i>
                    <p>No budgets set yet. Click "Set New Budget" to start.</p>
                </div>
            `;
            totalLimitEl.textContent = formatCurrency(0);
            return;
        }

        budgets.forEach(b => {
            // Calculate Spent based on Period
            let spent = 0;
            const now = new Date();

            // Filter transactions based on period and category
            const relevantTxns = transactions.filter(t => {
                if (t.type !== 'expense') return false;
                if (b.category !== 'All' && t.category !== b.category) return false;

                const tDate = new Date(t.date);

                // Date Logic
                if (b.period === 'Weekly') {
                    // Check if in current week
                    const oneJan = new Date(now.getFullYear(), 0, 1);
                    const numberOfDays = Math.floor((now - oneJan) / (24 * 60 * 60 * 1000));
                    const currentWeek = Math.ceil((now.getDay() + 1 + numberOfDays) / 7);

                    const tNumberOfDays = Math.floor((tDate - oneJan) / (24 * 60 * 60 * 1000));
                    const tWeek = Math.ceil((tDate.getDay() + 1 + tNumberOfDays) / 7);

                    return tDate.getFullYear() === now.getFullYear() && tWeek === currentWeek;
                } else if (b.period === 'Monthly') {
                    return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
                } else if (b.period === 'Yearly') {
                    return tDate.getFullYear() === now.getFullYear();
                }
                return false;
            });

            spent = relevantTxns.reduce((sum, t) => sum + parseFloat(t.amount), 0);

            if (b.period === 'Monthly' && b.category === 'All') {
                totalMonthlyLimit = b.limit;
            }

            // Render Item
            const percentage = Math.min((spent / b.limit) * 100, 100);
            let colorClass = 'bg-success';
            if (percentage > 50) colorClass = 'bg-warning';
            if (percentage > 90) colorClass = 'bg-danger';

            const html = `
                <div class="budget-item position-relative">
                    <div class="d-flex justify-content-between align-items-center mb-2">   
                        <div>
                            <span class="badge bg-light text-primary border me-2">${b.period}</span>
                            <span class="fw-bold">${b.category === 'All' ? 'Total Expenses' : b.category}</span>
                        </div>
                        <button class="btn btn-sm text-danger" onclick="deleteBudget('${b.id}')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                    <div class="d-flex justify-content-between small text-muted mb-1">
                        <span>Spent: ${formatCurrency(spent)}</span>
                        <span>Limit: ${formatCurrency(b.limit)}</span>
                    </div>
                    <div class="progress">
                        <div class="progress-bar ${colorClass}" role="progressbar" style="width: ${percentage}%"></div>
                    </div>
                    ${spent > b.limit ? '<div class="text-danger small mt-1"><i class="fa-solid fa-circle-exclamation me-1"></i>Over Budget!</div>' : ''}
                </div>
             `;
            budgetListEl.insertAdjacentHTML('beforeend', html);
        });

        totalLimitEl.textContent = formatCurrency(totalMonthlyLimit);
    }

    window.deleteBudget = function (id) {
        if (!confirm('Remove this budget?')) return;
        const key = getBudgetKey(user.uid);
        let budgets = JSON.parse(localStorage.getItem(key)) || [];
        budgets = budgets.filter(b => b.id !== id);
        localStorage.setItem(key, JSON.stringify(budgets));
        loadBudgets();
    }
});
