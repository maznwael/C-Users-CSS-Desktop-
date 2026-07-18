// Application State
const appState = {
    company: {
        name: 'اسم المؤسسة',
        taxEnabled: false,
        taxPercentage: 2.5
    },
    sales: [],
    expenses: [],
    clientDebts: [],
    contacts: [],
    currentEditId: null,
    currentEditType: null
};

// Load data from localStorage
function loadData() {
    const savedData = localStorage.getItem('appData');
    if (savedData) {
        Object.assign(appState, JSON.parse(savedData));
    }
    updateCompanyName();
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('appData', JSON.stringify(appState));
}

// Initialize Application
function initApp() {
    loadData();
    setupEventListeners();
    updateDashboard();
}

// Setup all event listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    // Sales
    document.getElementById('btnAddSale').addEventListener('click', () => openModal('saleModal'));
    document.getElementById('saleForm').addEventListener('submit', handleAddSale);

    // Expenses
    document.getElementById('btnAddExpense').addEventListener('click', () => openModal('expenseModal'));
    document.getElementById('expenseForm').addEventListener('submit', handleAddExpense);

    // Client Debts
    document.getElementById('btnAddClientDebt').addEventListener('click', () => openModal('clientDebtModal'));
    document.getElementById('clientDebtForm').addEventListener('submit', handleAddClientDebt);

    // Contacts
    document.getElementById('btnAddContact').addEventListener('click', () => openModal('contactModal'));
    document.getElementById('contactForm').addEventListener('submit', handleAddContact);

    // Settings
    document.getElementById('btnSaveCompanyName').addEventListener('click', handleSaveCompanyName);
    document.getElementById('taxToggle').addEventListener('change', handleTaxToggle);
    document.getElementById('btnSaveTaxPercentage').addEventListener('click', handleSaveTaxPercentage);
    document.getElementById('btnClearAllData').addEventListener('click', handleClearData);
    document.getElementById('btnExportData').addEventListener('click', handleExportData);
    document.getElementById('btnImportData').addEventListener('click', handleImportData);

    // Reports
    document.getElementById('btnGenerateReport').addEventListener('click', generateReport);
    document.getElementById('btnExportPDF').addEventListener('click', exportToPDF);

    // Filters and Search
    document.getElementById('searchSales').addEventListener('input', filterSalesTable);
    document.getElementById('searchExpenses').addEventListener('input', filterExpensesTable);
    document.getElementById('searchClientDebts').addEventListener('input', filterClientDebtsTable);
    document.getElementById('searchContacts').addEventListener('input', filterContacts);

    // Modal close buttons
    document.querySelectorAll('.modal-close, .modal-close-btn').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    // Close modal on background click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeAllModals();
            }
        });
    });

    // Initialize tax settings
    document.getElementById('taxToggle').checked = appState.company.taxEnabled;
    document.getElementById('taxPercentage').value = appState.company.taxPercentage;
    updateTaxSettingsVisibility();
}

// Navigation Handler
function handleNavigation(e) {
    e.preventDefault();
    const page = e.currentTarget.dataset.page;
    const pageId = `${page}Page`;

    // Hide all pages
    document.querySelectorAll('.page-content').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    const selectedPage = document.getElementById(pageId);
    if (selectedPage) {
        selectedPage.classList.add('active');
        document.getElementById('pageTitle').textContent = e.currentTarget.querySelector('span').textContent;
    }

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    e.currentTarget.classList.add('active');

    // Refresh page content
    if (page === 'sales') {
        displaySales();
    } else if (page === 'expenses') {
        displayExpenses();
    } else if (page === 'client-debts') {
        displayClientDebts();
    } else if (page === 'overdue-debts') {
        displayOverdueDebts();
    } else if (page === 'directory') {
        displayContacts();
    } else if (page === 'dashboard') {
        updateDashboard();
    }
}

// Modal Management
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

// Sales Management
function handleAddSale(e) {
    e.preventDefault();
    const sale = {
        id: Date.now(),
        customerName: document.getElementById('saleCustomerName').value,
        service: document.getElementById('saleService').value,
        amount: parseFloat(document.getElementById('saleAmount').value),
        date: document.getElementById('saleDate').value,
        status: document.getElementById('saleStatus').value
    };

    appState.sales.push(sale);
    saveData();
    updateDashboard();
    displaySales();
    closeAllModals();
    document.getElementById('saleForm').reset();
}

function displaySales() {
    const tbody = document.getElementById('salesTableBody');
    tbody.innerHTML = '';

    appState.sales.forEach((sale, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${sale.customerName}</td>
            <td>${sale.service}</td>
            <td>${sale.amount} ر.س</td>
            <td>${new Date(sale.date).toLocaleDateString('ar-SA')}</td>
            <td><span class="status-badge status-${sale.status === 'مدفوعة' ? 'paid' : 'pending'}">${sale.status}</span></td>
            <td>
                <button class="btn btn-edit btn-small" onclick="editSale(${sale.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-delete btn-small" onclick="deleteSale(${sale.id})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteSale(id) {
    if (confirm('هل أنت متأكد من حذف هذه العملية؟')) {
        appState.sales = appState.sales.filter(sale => sale.id !== id);
        saveData();
        updateDashboard();
        displaySales();
    }
}

function editSale(id) {
    const sale = appState.sales.find(s => s.id === id);
    if (sale) {
        document.getElementById('saleCustomerName').value = sale.customerName;
        document.getElementById('saleService').value = sale.service;
        document.getElementById('saleAmount').value = sale.amount;
        document.getElementById('saleDate').value = sale.date;
        document.getElementById('saleStatus').value = sale.status;
        appState.currentEditId = id;
        appState.currentEditType = 'sale';
        openModal('saleModal');
    }
}

function filterSalesTable() {
    const searchTerm = document.getElementById('searchSales').value.toLowerCase();
    const rows = document.querySelectorAll('#salesTableBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// Expenses Management
function handleAddExpense(e) {
    e.preventDefault();
    const expense = {
        id: Date.now(),
        bill: document.getElementById('expenseBill').value,
        category: document.getElementById('expenseCategory').value,
        amount: parseFloat(document.getElementById('expenseAmount').value),
        date: document.getElementById('expenseDate').value,
        notes: document.getElementById('expenseNotes').value
    };

    appState.expenses.push(expense);
    saveData();
    updateDashboard();
    displayExpenses();
    closeAllModals();
    document.getElementById('expenseForm').reset();
}

function displayExpenses() {
    const tbody = document.getElementById('expensesTableBody');
    tbody.innerHTML = '';

    appState.expenses.forEach((expense, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${expense.bill}</td>
            <td>${expense.category}</td>
            <td>${expense.amount} ر.س</td>
            <td>${new Date(expense.date).toLocaleDateString('ar-SA')}</td>
            <td>${expense.notes || '-'}</td>
            <td>
                <button class="btn btn-edit btn-small" onclick="editExpense(${expense.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-delete btn-small" onclick="deleteExpense(${expense.id})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteExpense(id) {
    if (confirm('هل أنت متأكد من حذف هذا المصروف؟')) {
        appState.expenses = appState.expenses.filter(exp => exp.id !== id);
        saveData();
        updateDashboard();
        displayExpenses();
    }
}

function editExpense(id) {
    const expense = appState.expenses.find(e => e.id === id);
    if (expense) {
        document.getElementById('expenseBill').value = expense.bill;
        document.getElementById('expenseCategory').value = expense.category;
        document.getElementById('expenseAmount').value = expense.amount;
        document.getElementById('expenseDate').value = expense.date;
        document.getElementById('expenseNotes').value = expense.notes;
        appState.currentEditId = id;
        appState.currentEditType = 'expense';
        openModal('expenseModal');
    }
}

function filterExpensesTable() {
    const searchTerm = document.getElementById('searchExpenses').value.toLowerCase();
    const rows = document.querySelectorAll('#expensesTableBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// Client Debts Management
function handleAddClientDebt(e) {
    e.preventDefault();
    const debt = {
        id: Date.now(),
        clientName: document.getElementById('debtClientName').value,
        originalAmount: parseFloat(document.getElementById('debtOriginalAmount').value),
        paidAmount: parseFloat(document.getElementById('debtPaidAmount').value) || 0,
        dueDate: document.getElementById('debtDueDate').value,
        notes: document.getElementById('debtNotes').value
    };

    appState.clientDebts.push(debt);
    saveData();
    updateDashboard();
    displayClientDebts();
    closeAllModals();
    document.getElementById('clientDebtForm').reset();
}

function displayClientDebts() {
    const tbody = document.getElementById('clientDebtsTableBody');
    tbody.innerHTML = '';

    appState.clientDebts.forEach((debt, index) => {
        const remainingAmount = debt.originalAmount - debt.paidAmount;
        let status = remainingAmount === 0 ? 'مسددة' : (debt.paidAmount > 0 ? 'جزئية' : 'مستحقة');
        const statusClass = status === 'مسددة' ? 'paid' : (status === 'جزئية' ? 'pending' : 'overdue');

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${debt.clientName}</td>
            <td>${debt.originalAmount} ر.س</td>
            <td>${remainingAmount} ر.س</td>
            <td><span class="status-badge status-${statusClass}">${status}</span></td>
            <td>${new Date(debt.dueDate).toLocaleDateString('ar-SA')}</td>
            <td>
                <button class="btn btn-edit btn-small" onclick="editClientDebt(${debt.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-delete btn-small" onclick="deleteClientDebt(${debt.id})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteClientDebt(id) {
    if (confirm('هل أنت متأكد من حذف هذه الديانة؟')) {
        appState.clientDebts = appState.clientDebts.filter(debt => debt.id !== id);
        saveData();
        updateDashboard();
        displayClientDebts();
    }
}

function editClientDebt(id) {
    const debt = appState.clientDebts.find(d => d.id === id);
    if (debt) {
        document.getElementById('debtClientName').value = debt.clientName;
        document.getElementById('debtOriginalAmount').value = debt.originalAmount;
        document.getElementById('debtPaidAmount').value = debt.paidAmount;
        document.getElementById('debtDueDate').value = debt.dueDate;
        document.getElementById('debtNotes').value = debt.notes;
        appState.currentEditId = id;
        appState.currentEditType = 'debt';
        openModal('clientDebtModal');
    }
}

function filterClientDebtsTable() {
    const searchTerm = document.getElementById('searchClientDebts').value.toLowerCase();
    const statusFilter = document.getElementById('filterDebtStatus').value;
    const rows = document.querySelectorAll('#clientDebtsTableBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const statusCell = row.querySelector('.status-badge');
        const status = statusCell ? statusCell.textContent : '';

        const matchesSearch = text.includes(searchTerm);
        const matchesStatus = !statusFilter || status === statusFilter;

        row.style.display = (matchesSearch && matchesStatus) ? '' : 'none';
    });
}

// Overdue Debts Display
function displayOverdueDebts() {
    const tbody = document.getElementById('overdueDebtsTableBody');
    tbody.innerHTML = '';

    const today = new Date();
    const overdueDebts = appState.clientDebts.filter(debt => {
        const dueDate = new Date(debt.dueDate);
        return dueDate < today && debt.originalAmount > debt.paidAmount;
    });

    overdueDebts.forEach((debt, index) => {
        const daysOverdue = Math.floor((today - new Date(debt.dueDate)) / (1000 * 60 * 60 * 24));
        const remainingAmount = debt.originalAmount - debt.paidAmount;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${debt.clientName}</td>
            <td>${remainingAmount} ر.س</td>
            <td>${new Date(debt.dueDate).toLocaleDateString('ar-SA')}</td>
            <td><span class="status-badge status-overdue">${daysOverdue} يوم</span></td>
            <td>-</td>
            <td>
                <button class="btn btn-primary btn-small" onclick="editClientDebt(${debt.id})"><i class="fas fa-phone"></i></button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Contacts Management
function handleAddContact(e) {
    e.preventDefault();
    const contact = {
        id: Date.now(),
        name: document.getElementById('contactName').value,
        type: document.getElementById('contactType').value,
        phone: document.getElementById('contactPhone').value,
        email: document.getElementById('contactEmail').value,
        address: document.getElementById('contactAddress').value,
        notes: document.getElementById('contactNotes').value
    };

    appState.contacts.push(contact);
    saveData();
    displayContacts();
    closeAllModals();
    document.getElementById('contactForm').reset();
}

function displayContacts() {
    const grid = document.getElementById('contactsGrid');
    grid.innerHTML = '';

    appState.contacts.forEach(contact => {
        const typeClass = contact.type === 'عميل' ? 'client' : 'supplier';
        const card = document.createElement('div');
        card.className = 'contact-card';
        card.innerHTML = `
            <span class="contact-type ${typeClass}">${contact.type}</span>
            <h3>${contact.name}</h3>
            <p><i class="fas fa-phone"></i> ${contact.phone || 'غير محدد'}</p>
            <p><i class="fas fa-envelope"></i> ${contact.email || 'غير محدد'}</p>
            <p><i class="fas fa-map-marker-alt"></i> ${contact.address || 'غير محدد'}</p>
            <p><strong>الملاحظات:</strong> ${contact.notes || '-'}</p>
            <div style="margin-top: 15px;">
                <button class="btn btn-edit btn-small" onclick="editContact(${contact.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-delete btn-small" onclick="deleteContact(${contact.id})"><i class="fas fa-trash"></i></button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function deleteContact(id) {
    if (confirm('هل أنت متأكد من حذف هذه الجهة؟')) {
        appState.contacts = appState.contacts.filter(contact => contact.id !== id);
        saveData();
        displayContacts();
    }
}

function editContact(id) {
    const contact = appState.contacts.find(c => c.id === id);
    if (contact) {
        document.getElementById('contactName').value = contact.name;
        document.getElementById('contactType').value = contact.type;
        document.getElementById('contactPhone').value = contact.phone;
        document.getElementById('contactEmail').value = contact.email;
        document.getElementById('contactAddress').value = contact.address;
        document.getElementById('contactNotes').value = contact.notes;
        appState.currentEditId = id;
        appState.currentEditType = 'contact';
        openModal('contactModal');
    }
}

function filterContacts() {
    const searchTerm = document.getElementById('searchContacts').value.toLowerCase();
    const typeFilter = document.getElementById('filterContactType').value;
    const cards = document.querySelectorAll('.contact-card');

    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        const typeSpan = card.querySelector('.contact-type');
        const type = typeSpan ? typeSpan.textContent : '';

        const matchesSearch = text.includes(searchTerm);
        const matchesType = !typeFilter || type === typeFilter;

        card.style.display = (matchesSearch && matchesType) ? '' : 'none';
    });
}

// Dashboard Update
function updateDashboard() {
    const totalSales = appState.sales.reduce((sum, sale) => sum + sale.amount, 0);
    const totalExpenses = appState.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalClientDebts = appState.clientDebts.reduce((sum, debt) => sum + (debt.originalAmount - debt.paidAmount), 0);
    const totalOverdueDebts = appState.clientDebts
        .filter(debt => new Date(debt.dueDate) < new Date() && debt.originalAmount > debt.paidAmount)
        .reduce((sum, debt) => sum + (debt.originalAmount - debt.paidAmount), 0);

    let netBalance = totalSales - totalExpenses;
    if (appState.company.taxEnabled) {
        netBalance -= (totalSales * appState.company.taxPercentage / 100);
    }

    document.getElementById('totalSales').textContent = `${totalSales} ر.س`;
    document.getElementById('totalExpenses').textContent = `${totalExpenses} ر.س`;
    document.getElementById('totalClientDebts').textContent = `${totalClientDebts} ر.س`;
    document.getElementById('totalOverdueDebts').textContent = `${totalOverdueDebts} ر.س`;
    document.getElementById('netBalance').textContent = `${netBalance} ر.س`;
}

// Settings Management
function handleSaveCompanyName() {
    const newName = document.getElementById('companyNameInput').value.trim();
    if (newName) {
        appState.company.name = newName;
        saveData();
        updateCompanyName();
        alert('تم حفظ اسم المؤسسة بنجاح!');
    }
}

function updateCompanyName() {
    document.getElementById('companyName').textContent = appState.company.name;
    document.getElementById('companyNameInput').value = appState.company.name;
}

function handleTaxToggle(e) {
    appState.company.taxEnabled = e.target.checked;
    saveData();
    updateTaxSettingsVisibility();
    updateDashboard();
    const statusText = e.target.nextElementSibling.nextElementSibling;
    statusText.textContent = e.target.checked ? 'مفعلة' : 'معطلة';
}

function updateTaxSettingsVisibility() {
    const section = document.getElementById('taxSettingsSection');
    if (appState.company.taxEnabled) {
        section.style.display = 'block';
    } else {
        section.style.display = 'none';
    }
}

function handleSaveTaxPercentage() {
    const percentage = parseFloat(document.getElementById('taxPercentage').value);
    if (!isNaN(percentage) && percentage >= 0 && percentage <= 100) {
        appState.company.taxPercentage = percentage;
        saveData();
        updateDashboard();
        alert('تم حفظ نسبة الزكاة والضريبة بنجاح!');
    } else {
        alert('الرجاء إدخال نسبة صحيحة (0-100)');
    }
}

function handleClearData() {
    if (confirm('هل أنت متأكد من رغبتك في حذف جميع البيانات؟ هذا الإجراء غير قابل للتراجع!')) {
        appState.sales = [];
        appState.expenses = [];
        appState.clientDebts = [];
        appState.contacts = [];
        saveData();
        updateDashboard();
        alert('تم حذف جميع البيانات بنجاح!');
    }
}

function handleExportData() {
    const dataStr = JSON.stringify(appState, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `data-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

function handleImportData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const importedData = JSON.parse(event.target.result);
                Object.assign(appState, importedData);
                saveData();
                updateDashboard();
                alert('تم استيراد البيانات بنجاح!');
            } catch (error) {
                alert('خطأ في استيراد البيانات. تأكد من صيغة الملف.');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

// Reports
function generateReport() {
    const month = document.getElementById('reportMonth').value;
    if (!month) {
        alert('الرجاء تحديد الشهر');
        return;
    }

    const [year, monthNum] = month.split('-');
    const monthDate = new Date(year, monthNum - 1);

    const monthSales = appState.sales.filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate.getFullYear() === parseInt(year) && saleDate.getMonth() === parseInt(monthNum) - 1;
    }).reduce((sum, sale) => sum + sale.amount, 0);

    const monthExpenses = appState.expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate.getFullYear() === parseInt(year) && expenseDate.getMonth() === parseInt(monthNum) - 1;
    }).reduce((sum, expense) => sum + expense.amount, 0);

    let netProfit = monthSales - monthExpenses;
    if (appState.company.taxEnabled) {
        netProfit -= (monthSales * appState.company.taxPercentage / 100);
    }

    const pendingDebts = appState.clientDebts.reduce((sum, debt) => sum + (debt.originalAmount - debt.paidAmount), 0);

    document.getElementById('reportTotalSales').textContent = `${monthSales} ر.س`;
    document.getElementById('reportTotalExpenses').textContent = `${monthExpenses} ر.س`;
    document.getElementById('reportNetProfit').textContent = `${netProfit} ر.س`;
    document.getElementById('reportPendingDebts').textContent = `${pendingDebts} ر.س`;
}

function exportToPDF() {
    alert('تم تفعيل خاصية التصدير إلى PDF. قريباً سيتم إضافة مكتبة متخصصة.');
}

// Initialize on document ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}