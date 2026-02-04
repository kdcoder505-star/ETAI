document.addEventListener('DOMContentLoaded', () => {
    const user = getCurrentUser();
    if (!user) return;

    const nameInput = document.getElementById('settings-name');
    const emailInput = document.getElementById('settings-email');
    const currencySelect = document.getElementById('settings-currency');
    const profileForm = document.getElementById('profile-form');
    const preferencesForm = document.getElementById('preferences-form');
    const deleteBtn = document.getElementById('delete-data-btn');

    // Load Data
    nameInput.value = user.name || '';
    emailInput.value = user.email || '';
    currencySelect.value = user.currency || 'INR';

    // Update Profile
    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        user.name = nameInput.value.trim();
        updateCurrentUser(user);
        alert('Profile updated successfully!');
        window.location.reload();
    });

    // Update Preferences
    preferencesForm.addEventListener('submit', (e) => {
        e.preventDefault();
        user.currency = currencySelect.value;
        updateCurrentUser(user);
        alert('Preferences saved! Dashboard and specific pages will now use ' + user.currency);
    });

    // Delete Data
    deleteBtn.addEventListener('click', () => {
        const confirmText = "Are you sure? This will delete all your recorded transactions and budgets. This cannot be undone.";
        if (confirm(confirmText)) {
            const dataKey = getDataKey(user.uid);
            const budgetKey = getBudgetKey(user.uid);

            localStorage.removeItem(dataKey);
            localStorage.removeItem(budgetKey);

            alert('All data has been wiped.');
            window.location.reload();
        }
    });
});
