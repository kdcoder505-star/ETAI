document.addEventListener('DOMContentLoaded', () => {
    const user = getCurrentUser();
    if (!user) return;

    const dataKey = getDataKey(user.uid);
    const transactions = JSON.parse(localStorage.getItem(dataKey)) || [];

    // --- Prepare Data ---

    // 1. Category Data
    const categoryTotals = {};
    let totalExpense = 0;
    let totalIncome = 0;

    transactions.forEach(t => {
        if (t.type === 'expense') {
            categoryTotals[t.category] = (categoryTotals[t.category] || 0) + parseFloat(t.amount);
            totalExpense += parseFloat(t.amount);
        } else {
            totalIncome += parseFloat(t.amount);
        }
    });

    // 2. Trend Data (Last 6 Months)
    const months = [];
    const incomeTrend = [];
    const expenseTrend = [];

    const today = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthYear = d.toLocaleString('default', { month: 'short', year: '2-digit' });
        months.push(monthYear);

        // Filter for this month
        const monthTxns = transactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate.getMonth() === d.getMonth() && tDate.getFullYear() === d.getFullYear();
        });

        const mIncome = monthTxns.filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount), 0);
        const mExpense = monthTxns.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount), 0);

        incomeTrend.push(mIncome);
        expenseTrend.push(mExpense);
    }

    // --- Render Charts ---

    // Pie Chart
    const ctxPie = document.getElementById('categoryChart');
    if (ctxPie && totalExpense > 0) {
        new Chart(ctxPie, {
            type: 'doughnut',
            data: {
                labels: Object.keys(categoryTotals),
                datasets: [{
                    data: Object.values(categoryTotals),
                    backgroundColor: [
                        '#4cc9f0', '#4361ee', '#3f37c9', '#4895ef', '#f72585', '#7209b7', '#ffafcc', '#fee440'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    } else if (ctxPie) {
        ctxPie.parentElement.innerHTML = '<p class="text-center text-muted mt-5">No expense data to display.</p>';
    }

    // Bar Chart
    const ctxBar = document.getElementById('trendsChart');
    if (ctxBar) {
        new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'Income',
                        data: incomeTrend,
                        backgroundColor: '#4cc9f0',
                        borderRadius: 5
                    },
                    {
                        label: 'Expense',
                        data: expenseTrend,
                        backgroundColor: '#f72585',
                        borderRadius: 5
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { borderDash: [5, 5] }
                    },
                    x: {
                        grid: { display: false }
                    }
                }
            }
        });
    }

    // --- Render Table ---
    const statsTable = document.getElementById('stats-table');
    if (statsTable) {
        const sortedCats = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

        if (sortedCats.length === 0) {
            statsTable.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted">No data available.</td></tr>';
        }

        sortedCats.forEach(([cat, amount]) => {
            const percentage = ((amount / totalExpense) * 100).toFixed(1);
            const count = transactions.filter(t => t.type === 'expense' && t.category === cat).length;

            const row = `
                <tr>
                    <td class="ps-4 fw-medium">${cat}</td>
                    <td>${formatCurrency(amount)}</td>
                    <td>
                        <div class="d-flex align-items-center">
                            <span class="me-2">${percentage}%</span>
                            <div class="progress flex-grow-1" style="height: 6px; width: 50px;">
                                <div class="progress-bar bg-primary" style="width: ${percentage}%"></div>
                            </div>
                        </div>
                    </td>
                    <td>${count}</td>
                </tr>
            `;
            statsTable.insertAdjacentHTML('beforeend', row);
        });
    }

});
