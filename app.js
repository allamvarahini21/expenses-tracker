// Authentication and Expense Tracker Application
class ExpenseTrackerApp {
    constructor() {
        this.currentUser = null;
        this.expenses = [];
        this.budgets = {};
        this.categories = [];
        this.paymentMethods = [];
        this.currentEditId = null;
        this.charts = {};
        
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        this.loadInitialData();
        this.checkAuthStatus();
        this.setupAuthEventListeners();
        this.setupAppEventListeners();
    }

    loadInitialData() {
        // Load sample data with Indian context
        this.categories = [
            { name: "Food & Dining", icon: "🍽️", color: "#FF6B6B" },
            { name: "Transportation", icon: "🚗", color: "#4ECDC4" },
            { name: "Housing & Utilities", icon: "🏠", color: "#45B7D1" },
            { name: "Entertainment", icon: "🎬", color: "#96CEB4" },
            { name: "Healthcare", icon: "⚕️", color: "#FFEAA7" },
            { name: "Shopping", icon: "🛍️", color: "#DDA0DD" },
            { name: "Personal Care", icon: "💄", color: "#F8C471" },
            { name: "Education", icon: "📚", color: "#85C1E9" },
            { name: "Travel", icon: "✈️", color: "#82E0AA" },
            { name: "Other", icon: "📝", color: "#D2B4DE" }
        ];

        this.paymentMethods = [
            "Cash", "Credit Card", "Debit Card", "UPI", "Net Banking", "Mobile Wallet"
        ];

        // Default budgets in INR
        this.budgets = {
            "Food & Dining": 15000,
            "Transportation": 8000,
            "Housing & Utilities": 40000,
            "Entertainment": 12000,
            "Healthcare": 8000,
            "Shopping": 20000,
            "Personal Care": 6000,
            "Education": 5000,
            "Travel": 15000,
            "Other": 10000
        };

        // Initialize demo users if not exists
        if (!localStorage.getItem('expenseTracker_users')) {
            const demoUsers = [
                {
                    id: 1,
                    name: "Demo User",
                    email: "demo@example.com",
                    password: "Demo@123"
                },
                {
                    id: 2,
                    name: "Priya Sharma",
                    email: "priya@example.com",
                    password: "Priya@123"
                }
            ];
            localStorage.setItem('expenseTracker_users', JSON.stringify(demoUsers));
        }
    }

    checkAuthStatus() {
        const currentUser = localStorage.getItem('expenseTracker_currentUser');
        if (currentUser) {
            this.currentUser = JSON.parse(currentUser);
            this.showDashboard();
        } else {
            this.showLoginPage();
        }
    }

    setupAuthEventListeners() {
        // Show signup page
        const showSignupBtn = document.getElementById('show-signup');
        if (showSignupBtn) {
            showSignupBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showSignupPage();
            });
        }

        // Show login page
        const showLoginBtn = document.getElementById('show-login');
        if (showLoginBtn) {
            showLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showLoginPage();
            });
        }

        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Signup form
        const signupForm = document.getElementById('signup-form');
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => this.handleSignup(e));
        }

        // Password strength checker
        const signupPassword = document.getElementById('signup-password');
        if (signupPassword) {
            signupPassword.addEventListener('input', () => this.checkPasswordStrength());
        }

        // Confirm password checker
        const confirmPassword = document.getElementById('confirm-password');
        if (confirmPassword) {
            confirmPassword.addEventListener('input', () => this.checkPasswordMatch());
        }

        // Email validation
        const signupEmail = document.getElementById('signup-email');
        if (signupEmail) {
            signupEmail.addEventListener('input', () => this.validateEmail());
        }

        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }

        // Forgot password
        const forgotPassword = document.getElementById('forgot-password');
        if (forgotPassword) {
            forgotPassword.addEventListener('click', (e) => {
                e.preventDefault();
                this.showNotification('info', 'Feature Coming Soon', 'Password reset functionality will be available soon.');
            });
        }
    }

    setupAppEventListeners() {
        // FAB and modal controls
        const addExpenseFab = document.getElementById('add-expense-fab');
        if (addExpenseFab) {
            addExpenseFab.addEventListener('click', (e) => {
                e.preventDefault();
                this.openAddModal();
            });
        }

        const closeAddModal = document.getElementById('close-add-modal');
        if (closeAddModal) {
            closeAddModal.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeAddModal();
            });
        }

        const closeEditModal = document.getElementById('close-edit-modal');
        if (closeEditModal) {
            closeEditModal.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeEditModal();
            });
        }

        const cancelAdd = document.getElementById('cancel-add');
        if (cancelAdd) {
            cancelAdd.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeAddModal();
            });
        }

        const cancelEdit = document.getElementById('cancel-edit');
        if (cancelEdit) {
            cancelEdit.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeEditModal();
            });
        }

        // Form submissions
        const expenseForm = document.getElementById('expense-form');
        if (expenseForm) {
            expenseForm.addEventListener('submit', (e) => this.handleAddExpense(e));
        }

        const editExpenseForm = document.getElementById('edit-expense-form');
        if (editExpenseForm) {
            editExpenseForm.addEventListener('submit', (e) => this.handleEditExpense(e));
        }

        // Modal overlay clicks
        const addModalOverlay = document.querySelector('#add-expense-modal .modal-overlay');
        if (addModalOverlay) {
            addModalOverlay.addEventListener('click', () => this.closeAddModal());
        }

        const editModalOverlay = document.querySelector('#edit-expense-modal .modal-overlay');
        if (editModalOverlay) {
            editModalOverlay.addEventListener('click', () => this.closeEditModal());
        }

        // Navigation and other controls
        this.setupNavigation();
        this.setupTransactionControls();
        this.setupBudgetControls();
    }

    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const page = btn.dataset.page;
                this.showPage(page);
                
                // Update active nav button
                navButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }

    setupTransactionControls() {
        const viewAllTransactions = document.getElementById('view-all-transactions');
        if (viewAllTransactions) {
            viewAllTransactions.addEventListener('click', (e) => {
                e.preventDefault();
                this.showPage('transactions');
            });
        }

        const transactionSearch = document.getElementById('transaction-search');
        if (transactionSearch) {
            transactionSearch.addEventListener('input', () => this.filterTransactions());
        }

        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.filterTransactions());
        }

        const dateFilter = document.getElementById('date-filter');
        if (dateFilter) {
            dateFilter.addEventListener('change', () => this.filterTransactions());
        }
    }

    setupBudgetControls() {
        const manageBudgetBtn = document.getElementById('manage-budget-btn');
        if (manageBudgetBtn) {
            manageBudgetBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showPage('budget');
            });
        }

        const resetBudgets = document.getElementById('reset-budgets');
        if (resetBudgets) {
            resetBudgets.addEventListener('click', (e) => {
                e.preventDefault();
                this.resetBudgets();
            });
        }
    }

    // Authentication Methods
    showLoginPage() {
        document.getElementById('login-page').classList.add('active');
        document.getElementById('signup-page').classList.remove('active');
        document.getElementById('dashboard-page').classList.remove('active');
        this.clearAuthErrors();
    }

    showSignupPage() {
        document.getElementById('login-page').classList.remove('active');
        document.getElementById('signup-page').classList.add('active');
        document.getElementById('dashboard-page').classList.remove('active');
        this.clearAuthErrors();
    }

    showDashboard() {
        document.getElementById('login-page').classList.remove('active');
        document.getElementById('signup-page').classList.remove('active');
        document.getElementById('dashboard-page').classList.add('active');
        
        if (this.currentUser) {
            this.loadUserData();
            this.setupDashboard();
            this.renderDashboard();
        }
    }

    clearAuthErrors() {
        const loginError = document.getElementById('login-error');
        const signupError = document.getElementById('signup-error');
        const signupSuccess = document.getElementById('signup-success');
        
        if (loginError) loginError.classList.add('hidden');
        if (signupError) signupError.classList.add('hidden');
        if (signupSuccess) signupSuccess.classList.add('hidden');
    }

    validateEmail() {
        const emailInput = document.getElementById('signup-email');
        const feedback = document.getElementById('email-feedback');
        const email = emailInput.value;
        
        if (!email) {
            feedback.textContent = '';
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(email)) {
            // Check if email already exists
            const users = JSON.parse(localStorage.getItem('expenseTracker_users') || '[]');
            const exists = users.find(user => user.email === email);
            
            if (exists) {
                feedback.textContent = 'Email already exists';
                feedback.className = 'input-feedback error';
            } else {
                feedback.textContent = 'Email is available';
                feedback.className = 'input-feedback success';
            }
        } else {
            feedback.textContent = 'Please enter a valid email';
            feedback.className = 'input-feedback error';
        }
    }

    checkPasswordStrength() {
        const passwordInput = document.getElementById('signup-password');
        const strengthBar = document.querySelector('.strength-fill');
        const strengthText = document.querySelector('.strength-text span');
        const password = passwordInput.value;

        let strength = 0;
        let strengthLabel = '';

        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;

        // Remove all strength classes
        strengthBar.className = 'strength-fill';

        if (strength === 0) {
            strengthLabel = 'Very Weak';
        } else if (strength <= 2) {
            strengthLabel = 'Weak';
            strengthBar.classList.add('weak');
        } else if (strength === 3) {
            strengthLabel = 'Fair';
            strengthBar.classList.add('fair');
        } else if (strength === 4) {
            strengthLabel = 'Good';
            strengthBar.classList.add('good');
        } else {
            strengthLabel = 'Strong';
            strengthBar.classList.add('strong');
        }

        strengthText.textContent = strengthLabel;
    }

    checkPasswordMatch() {
        const passwordInput = document.getElementById('signup-password');
        const confirmInput = document.getElementById('confirm-password');
        const feedback = document.getElementById('password-match');
        
        if (!confirmInput.value) {
            feedback.textContent = '';
            return;
        }

        if (passwordInput.value === confirmInput.value) {
            feedback.textContent = 'Passwords match';
            feedback.className = 'input-feedback success';
        } else {
            feedback.textContent = 'Passwords do not match';
            feedback.className = 'input-feedback error';
        }
    }

    handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const rememberMe = document.getElementById('remember-me').checked;
        const loginBtn = document.getElementById('login-btn');
        const errorDiv = document.getElementById('login-error');

        // Show loading
        loginBtn.disabled = true;
        loginBtn.querySelector('.btn-loading').classList.remove('hidden');

        // Simulate API call delay
        setTimeout(() => {
            const users = JSON.parse(localStorage.getItem('expenseTracker_users') || '[]');
            const user = users.find(u => u.email === email && u.password === password);

            loginBtn.disabled = false;
            loginBtn.querySelector('.btn-loading').classList.add('hidden');

            if (user) {
                this.currentUser = user;
                localStorage.setItem('expenseTracker_currentUser', JSON.stringify(user));
                
                if (rememberMe) {
                    localStorage.setItem('expenseTracker_rememberMe', 'true');
                }

                this.showNotification('success', 'Login Successful', `Welcome back, ${user.name}!`);
                this.showDashboard();
            } else {
                errorDiv.textContent = 'Invalid email or password. Try demo@example.com with Demo@123';
                errorDiv.classList.remove('hidden');
            }
        }, 1000);
    }

    handleSignup(e) {
        e.preventDefault();
        
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        const termsAccepted = document.getElementById('terms-checkbox').checked;
        
        const signupBtn = document.getElementById('signup-btn');
        const errorDiv = document.getElementById('signup-error');
        const successDiv = document.getElementById('signup-success');

        // Validation
        if (password !== confirmPassword) {
            errorDiv.textContent = 'Passwords do not match';
            errorDiv.classList.remove('hidden');
            return;
        }

        if (!termsAccepted) {
            errorDiv.textContent = 'Please accept the terms and conditions';
            errorDiv.classList.remove('hidden');
            return;
        }

        // Check password strength
        if (password.length < 8) {
            errorDiv.textContent = 'Password must be at least 8 characters long';
            errorDiv.classList.remove('hidden');
            return;
        }

        // Show loading
        signupBtn.disabled = true;
        signupBtn.querySelector('.btn-loading').classList.remove('hidden');

        setTimeout(() => {
            const users = JSON.parse(localStorage.getItem('expenseTracker_users') || '[]');
            
            // Check if email already exists
            if (users.find(u => u.email === email)) {
                signupBtn.disabled = false;
                signupBtn.querySelector('.btn-loading').classList.add('hidden');
                errorDiv.textContent = 'Email already exists';
                errorDiv.classList.remove('hidden');
                return;
            }

            // Create new user
            const newUser = {
                id: Date.now(),
                name,
                email,
                password
            };

            users.push(newUser);
            localStorage.setItem('expenseTracker_users', JSON.stringify(users));

            signupBtn.disabled = false;
            signupBtn.querySelector('.btn-loading').classList.add('hidden');
            
            successDiv.textContent = 'Account created successfully! Redirecting to login...';
            successDiv.classList.remove('hidden');

            // Redirect to login after 2 seconds
            setTimeout(() => {
                this.showLoginPage();
                document.getElementById('login-email').value = email;
                this.showNotification('success', 'Registration Complete', 'Please log in with your new account');
            }, 2000);

        }, 1000);
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('expenseTracker_currentUser');
        localStorage.removeItem('expenseTracker_rememberMe');
        this.showLoginPage();
        this.showNotification('info', 'Logged Out', 'You have been successfully logged out');
    }

    // Dashboard Methods
    loadUserData() {
        if (!this.currentUser) return;

        const userDataKey = `expenseTracker_expenses_${this.currentUser.id}`;
        const userBudgetKey = `expenseTracker_budgets_${this.currentUser.id}`;

        const storedExpenses = localStorage.getItem(userDataKey);
        const storedBudgets = localStorage.getItem(userBudgetKey);

        if (storedExpenses) {
            this.expenses = JSON.parse(storedExpenses);
        } else {
            // Load sample expenses for demo user
            if (this.currentUser.id === 1) {
                this.expenses = [
                    {
                        id: 1,
                        amount: 450,
                        category: "Food & Dining",
                        description: "Dinner at restaurant",
                        date: "2025-08-15",
                        paymentMethod: "Credit Card"
                    },
                    {
                        id: 2,
                        amount: 50,
                        category: "Transportation",
                        description: "Auto rickshaw fare",
                        date: "2025-08-14",
                        paymentMethod: "Cash"
                    },
                    {
                        id: 3,
                        amount: 2500,
                        category: "Shopping",
                        description: "Monthly groceries",
                        date: "2025-08-13",
                        paymentMethod: "UPI"
                    },
                    {
                        id: 4,
                        amount: 800,
                        category: "Entertainment",
                        description: "Movie tickets for family",
                        date: "2025-08-12",
                        paymentMethod: "Debit Card"
                    },
                    {
                        id: 5,
                        amount: 1200,
                        category: "Healthcare",
                        description: "Doctor consultation",
                        date: "2025-08-11",
                        paymentMethod: "Net Banking"
                    }
                ];
            } else {
                this.expenses = [];
            }
            this.saveUserData();
        }

        if (storedBudgets) {
            this.budgets = JSON.parse(storedBudgets);
        } else {
            this.saveUserData();
        }
    }

    saveUserData() {
        if (!this.currentUser) return;

        const userDataKey = `expenseTracker_expenses_${this.currentUser.id}`;
        const userBudgetKey = `expenseTracker_budgets_${this.currentUser.id}`;

        localStorage.setItem(userDataKey, JSON.stringify(this.expenses));
        localStorage.setItem(userBudgetKey, JSON.stringify(this.budgets));
    }

    setupDashboard() {
        // Update user name
        const userNameElement = document.getElementById('user-name');
        if (userNameElement && this.currentUser) {
            userNameElement.textContent = this.currentUser.name;
        }

        // Update current date
        this.updateCurrentDate();
        this.populateFormOptions();
    }

    updateCurrentDate() {
        const currentDateElement = document.getElementById('current-date');
        if (currentDateElement) {
            const now = new Date();
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            };
            currentDateElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }

    populateFormOptions() {
        // Populate category options
        const categorySelects = [
            document.getElementById('expense-category'),
            document.getElementById('edit-expense-category'),
            document.getElementById('category-filter')
        ];

        categorySelects.forEach(select => {
            if (!select) return;
            
            if (select.id === 'category-filter') {
                select.innerHTML = '<option value="">All Categories</option>';
            } else {
                select.innerHTML = '<option value="">Select Category</option>';
            }

            this.categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.name;
                option.textContent = `${category.icon} ${category.name}`;
                select.appendChild(option);
            });
        });

        // Populate payment method options
        const paymentSelects = [
            document.getElementById('expense-payment'),
            document.getElementById('edit-expense-payment')
        ];

        paymentSelects.forEach(select => {
            if (!select) return;
            
            select.innerHTML = '<option value="">Select Payment Method</option>';
            this.paymentMethods.forEach(method => {
                const option = document.createElement('option');
                option.value = method;
                option.textContent = method;
                select.appendChild(option);
            });
        });

        // Set default date to today
        const today = new Date().toISOString().split('T')[0];
        const expenseDateInput = document.getElementById('expense-date');
        if (expenseDateInput) {
            expenseDateInput.value = today;
        }
    }

    showPage(pageId) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // Show selected page
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
        }

        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        const targetNavBtn = document.querySelector(`[data-page="${pageId}"]`);
        if (targetNavBtn) {
            targetNavBtn.classList.add('active');
        }

        // Render page content
        switch(pageId) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'transactions':
                this.renderTransactions();
                break;
            case 'analytics':
                this.renderAnalytics();
                break;
            case 'budget':
                this.renderBudgetPage();
                break;
        }
    }

    renderDashboard() {
        this.updateSummaryCards();
        this.renderBudgetProgress();
        this.renderRecentTransactions();
    }

    updateSummaryCards() {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        const monthlyExpenses = this.expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
        });

        const totalSpent = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        const totalBudget = Object.values(this.budgets).reduce((sum, budget) => sum + budget, 0);
        const budgetRemaining = totalBudget - totalSpent;

        // Get top category
        const categoryTotals = {};
        monthlyExpenses.forEach(expense => {
            categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
        });

        const topCategory = Object.keys(categoryTotals).reduce((a, b) => 
            categoryTotals[a] > categoryTotals[b] ? a : b, 'None'
        );

        const totalSpentElement = document.getElementById('total-spent');
        if (totalSpentElement) {
            totalSpentElement.textContent = `₹${totalSpent.toFixed(2)}`;
        }

        const budgetRemainingElement = document.getElementById('budget-remaining');
        if (budgetRemainingElement) {
            budgetRemainingElement.textContent = `₹${budgetRemaining.toFixed(2)}`;
        }

        const topCategoryElement = document.getElementById('top-category');
        if (topCategoryElement) {
            topCategoryElement.textContent = topCategory;
        }

        const monthlyTransactionsElement = document.getElementById('monthly-transactions');
        if (monthlyTransactionsElement) {
            monthlyTransactionsElement.textContent = `${monthlyExpenses.length} transactions`;
        }
    }

    renderBudgetProgress() {
        const container = document.getElementById('budget-progress');
        if (!container) return;

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const monthlyExpenses = this.expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
        });

        const categorySpending = {};
        monthlyExpenses.forEach(expense => {
            categorySpending[expense.category] = (categorySpending[expense.category] || 0) + expense.amount;
        });

        container.innerHTML = '';

        this.categories.forEach(category => {
            const spent = categorySpending[category.name] || 0;
            const budget = this.budgets[category.name] || 0;
            const percentage = budget > 0 ? (spent / budget) * 100 : 0;

            let fillClass = '';
            if (percentage >= 100) fillClass = 'danger';
            else if (percentage >= 75) fillClass = 'warning';

            const budgetItem = document.createElement('div');
            budgetItem.className = 'budget-item';
            budgetItem.innerHTML = `
                <div class="budget-icon">${category.icon}</div>
                <div class="budget-details">
                    <div class="budget-name">${category.name}</div>
                    <div class="budget-bar">
                        <div class="budget-fill ${fillClass}" style="width: ${Math.min(percentage, 100)}%"></div>
                    </div>
                    <div class="budget-text">₹${spent.toFixed(2)} of ₹${budget.toFixed(2)} (${percentage.toFixed(1)}%)</div>
                </div>
            `;
            container.appendChild(budgetItem);

            // Show warning notification if over budget
            if (percentage >= 100) {
                this.showNotification('warning', 'Budget Alert', `You've exceeded your ${category.name} budget!`);
            }
        });
    }

    renderRecentTransactions() {
        const container = document.getElementById('recent-transactions');
        if (!container) return;

        const recentExpenses = this.expenses
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);

        if (recentExpenses.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📝</div><p>No transactions yet. Add your first expense!</p></div>';
            return;
        }

        container.innerHTML = '';
        recentExpenses.forEach(expense => {
            const category = this.categories.find(c => c.name === expense.category);
            const transactionItem = document.createElement('div');
            transactionItem.className = 'transaction-item';
            transactionItem.innerHTML = `
                <div class="transaction-icon">${category ? category.icon : '📝'}</div>
                <div class="transaction-details">
                    <div class="transaction-description">${expense.description}</div>
                    <div class="transaction-meta">${expense.category} • ${this.formatDate(expense.date)}</div>
                </div>
                <div class="transaction-amount">₹${expense.amount.toFixed(2)}</div>
            `;
            container.appendChild(transactionItem);
        });
    }

    renderTransactions() {
        this.filterTransactions();
    }

    filterTransactions() {
        const searchInput = document.getElementById('transaction-search');
        const categoryFilter = document.getElementById('category-filter');
        const dateFilter = document.getElementById('date-filter');

        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        const categoryFilterValue = categoryFilter ? categoryFilter.value : '';
        const dateFilterValue = dateFilter ? dateFilter.value : '';

        let filteredExpenses = this.expenses.filter(expense => {
            const matchesSearch = expense.description.toLowerCase().includes(searchTerm) ||
                                expense.category.toLowerCase().includes(searchTerm);
            const matchesCategory = !categoryFilterValue || expense.category === categoryFilterValue;
            const matchesDate = this.matchesDateFilter(expense.date, dateFilterValue);

            return matchesSearch && matchesCategory && matchesDate;
        });

        filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));

        const container = document.getElementById('transactions-list');
        if (!container) return;
        
        if (filteredExpenses.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🔍</div><p>No transactions found matching your criteria.</p></div>';
            return;
        }

        container.innerHTML = '';
        filteredExpenses.forEach(expense => {
            const category = this.categories.find(c => c.name === expense.category);
            const transactionItem = document.createElement('div');
            transactionItem.className = 'transaction-item-full';
            transactionItem.innerHTML = `
                <div class="transaction-icon">${category ? category.icon : '📝'}</div>
                <div class="transaction-details">
                    <div class="transaction-description">${expense.description}</div>
                    <div class="transaction-meta">${expense.category} • ${this.formatDate(expense.date)} • ${expense.paymentMethod}</div>
                </div>
                <div class="transaction-amount">₹${expense.amount.toFixed(2)}</div>
                <div class="transaction-actions">
                    <button class="btn-icon btn-edit" onclick="app.editExpense(${expense.id})" title="Edit">✏️</button>
                    <button class="btn-icon btn-delete" onclick="app.deleteExpense(${expense.id})" title="Delete">🗑️</button>
                </div>
            `;
            container.appendChild(transactionItem);
        });
    }

    matchesDateFilter(expenseDate, filter) {
        if (!filter) return true;

        const expense = new Date(expenseDate);
        const now = new Date();

        switch(filter) {
            case 'today':
                return expense.toDateString() === now.toDateString();
            case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return expense >= weekAgo;
            case 'month':
                return expense.getMonth() === now.getMonth() && 
                       expense.getFullYear() === now.getFullYear();
            default:
                return true;
        }
    }

    renderAnalytics() {
        // Destroy existing charts
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};

        setTimeout(() => {
            this.renderCategoryChart();
            this.renderTrendChart();
            this.renderDailyChart();
        }, 100);
    }

    renderCategoryChart() {
        const canvas = document.getElementById('category-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        const categoryTotals = {};
        this.expenses.forEach(expense => {
            categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
        });

        const data = Object.entries(categoryTotals);
        if (data.length === 0) return;

        this.charts.category = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: data.map(([category]) => category),
                datasets: [{
                    data: data.map(([, amount]) => amount),
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C', '#964325', '#944454', '#13343B']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    renderTrendChart() {
        const canvas = document.getElementById('trend-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Get last 6 months of data
        const monthlyData = {};
        const now = new Date();
        
        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            monthlyData[key] = 0;
        }

        this.expenses.forEach(expense => {
            const date = new Date(expense.date);
            const key = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            if (monthlyData.hasOwnProperty(key)) {
                monthlyData[key] += expense.amount;
            }
        });

        this.charts.trend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: Object.keys(monthlyData),
                datasets: [{
                    label: 'Monthly Spending',
                    data: Object.values(monthlyData),
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toFixed(0);
                            }
                        }
                    }
                }
            }
        });
    }

    renderDailyChart() {
        const canvas = document.getElementById('daily-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Get last 7 days
        const dailyData = {};
        const now = new Date();
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
            const key = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            dailyData[key] = 0;
        }

        this.expenses.forEach(expense => {
            const date = new Date(expense.date);
            const key = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            if (dailyData.hasOwnProperty(key)) {
                dailyData[key] += expense.amount;
            }
        });

        this.charts.daily = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(dailyData),
                datasets: [{
                    label: 'Daily Spending',
                    data: Object.values(dailyData),
                    backgroundColor: '#1FB8CD'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toFixed(0);
                            }
                        }
                    }
                }
            }
        });
    }

    renderBudgetPage() {
        const container = document.getElementById('budget-form');
        if (!container) return;

        container.innerHTML = '';

        this.categories.forEach(category => {
            const budgetItem = document.createElement('div');
            budgetItem.className = 'budget-form-item';
            budgetItem.innerHTML = `
                <div class="budget-category">
                    <span class="budget-category-icon">${category.icon}</span>
                    <span>${category.name}</span>
                </div>
                <input type="number" class="form-control budget-input" 
                       data-category="${category.name}" 
                       value="${this.budgets[category.name] || 0}" 
                       min="0" step="0.01">
                <span>per month</span>
            `;
            container.appendChild(budgetItem);
        });

        // Add event listeners for budget inputs
        container.querySelectorAll('.budget-input').forEach(input => {
            input.addEventListener('input', () => {
                const category = input.dataset.category;
                this.budgets[category] = parseFloat(input.value) || 0;
                this.updateTotalBudget();
                this.saveUserData();
            });
        });

        this.updateTotalBudget();
    }

    updateTotalBudget() {
        const totalBudgetElement = document.getElementById('total-budget');
        if (totalBudgetElement) {
            const total = Object.values(this.budgets).reduce((sum, budget) => sum + budget, 0);
            totalBudgetElement.textContent = `₹${total.toFixed(2)}`;
        }
    }

    resetBudgets() {
        this.budgets = {
            "Food & Dining": 15000,
            "Transportation": 8000,
            "Housing & Utilities": 40000,
            "Entertainment": 12000,
            "Healthcare": 8000,
            "Shopping": 20000,
            "Personal Care": 6000,
            "Education": 5000,
            "Travel": 15000,
            "Other": 10000
        };
        this.saveUserData();
        this.renderBudgetPage();
        this.showNotification('success', 'Reset Complete', 'Budgets have been reset to default values.');
    }

    // Expense Management
    openAddModal() {
        const modal = document.getElementById('add-expense-modal');
        if (modal) {
            modal.classList.remove('hidden');
            const form = document.getElementById('expense-form');
            if (form) {
                form.reset();
                const dateInput = document.getElementById('expense-date');
                if (dateInput) {
                    dateInput.value = new Date().toISOString().split('T')[0];
                }
            }
        }
    }

    closeAddModal() {
        const modal = document.getElementById('add-expense-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    closeEditModal() {
        const modal = document.getElementById('edit-expense-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
        this.currentEditId = null;
    }

    handleAddExpense(e) {
        e.preventDefault();
        
        const expense = {
            id: Date.now(),
            amount: parseFloat(document.getElementById('expense-amount').value),
            category: document.getElementById('expense-category').value,
            description: document.getElementById('expense-description').value,
            date: document.getElementById('expense-date').value,
            paymentMethod: document.getElementById('expense-payment').value
        };

        this.expenses.push(expense);
        this.saveUserData();
        this.closeAddModal();
        this.showNotification('success', 'Expense Added', `Successfully added ${expense.description} for ₹${expense.amount.toFixed(2)}`);
        
        // Refresh current page
        const activePage = document.querySelector('.page.active');
        if (activePage) {
            this.showPage(activePage.id);
        }
    }

    editExpense(id) {
        const expense = this.expenses.find(e => e.id === id);
        if (!expense) return;

        this.currentEditId = id;
        
        document.getElementById('edit-expense-amount').value = expense.amount;
        document.getElementById('edit-expense-category').value = expense.category;
        document.getElementById('edit-expense-description').value = expense.description;
        document.getElementById('edit-expense-date').value = expense.date;
        document.getElementById('edit-expense-payment').value = expense.paymentMethod;
        
        const modal = document.getElementById('edit-expense-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    handleEditExpense(e) {
        e.preventDefault();
        
        if (!this.currentEditId) return;

        const expenseIndex = this.expenses.findIndex(e => e.id === this.currentEditId);
        if (expenseIndex === -1) return;

        this.expenses[expenseIndex] = {
            ...this.expenses[expenseIndex],
            amount: parseFloat(document.getElementById('edit-expense-amount').value),
            category: document.getElementById('edit-expense-category').value,
            description: document.getElementById('edit-expense-description').value,
            date: document.getElementById('edit-expense-date').value,
            paymentMethod: document.getElementById('edit-expense-payment').value
        };

        this.saveUserData();
        this.closeEditModal();
        this.showNotification('success', 'Expense Updated', 'Expense has been successfully updated.');
        
        // Refresh current page
        const activePage = document.querySelector('.page.active');
        if (activePage) {
            this.showPage(activePage.id);
        }
    }

    deleteExpense(id) {
        if (!confirm('Are you sure you want to delete this expense?')) return;

        this.expenses = this.expenses.filter(e => e.id !== id);
        this.saveUserData();
        this.showNotification('success', 'Expense Deleted', 'Expense has been successfully deleted.');
        
        // Refresh current page
        const activePage = document.querySelector('.page.active');
        if (activePage) {
            this.showPage(activePage.id);
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
        });
    }

    showNotification(type, title, message) {
        const container = document.getElementById('notifications');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icons = {
            success: '✅',
            warning: '⚠️',
            error: '❌',
            info: 'ℹ️'
        };

        notification.innerHTML = `
            <div class="notification-icon">${icons[type] || icons.info}</div>
            <div class="notification-content">
                <div class="notification-title">${title}</div>
                <p class="notification-text">${message}</p>
            </div>
        `;

        container.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in-out forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }
}

// Initialize the application
const app = new ExpenseTrackerApp();