// كيلو اوريجنال - نظام إدارة الحسابات الشامل مع فلتر المدفوعات
class KiloOriginalApp {
    constructor() {
        this.accounts = [];
        this.nextId = 1;
        this.currentEditId = null;
        this.filters = {
            date: '',
            month: 'all',
            payment: 'all'
        };
        
        // الأسعار الثابتة
        this.pricing = {
            normal: 590,
            sport: 890
        };
        
        // أنواع الدفع
        this.paymentTypes = {
            unpaid: { label: 'لم يدفع بعد', class: 'unpaid' },
            cash: { label: 'دفع نقدي كامل', class: 'cash' },
            electronic: { label: 'دفع إلكتروني كامل', class: 'electronic' },
            partial: { label: 'دفع جزئي', class: 'partial' }
        };
        
        // مفاتيح التخزين
        this.storageKeys = {
            accounts: 'kilo_accounts_data_v3',
            nextId: 'kilo_next_id_v3'
        };
    }

    // تهيئة التطبيق
    init() {
        console.log('تهيئة التطبيق...');
        this.loadDataFromStorage();
        this.displayCurrentDate();
        this.setupEventListeners();
        this.renderAccountsTable();
        this.updateStatistics();
        console.log('تم تهيئة التطبيق بنجاح');
    }
    
    // تخزين البيانات
    saveDataToStorage() {
        try {
            localStorage.setItem(this.storageKeys.accounts, JSON.stringify(this.accounts));
            localStorage.setItem(this.storageKeys.nextId, this.nextId.toString());
            console.log('تم حفظ البيانات');
        } catch (error) {
            console.error('خطأ في حفظ البيانات:', error);
        }
    }
    
    loadDataFromStorage() {
        try {
            const savedAccounts = localStorage.getItem(this.storageKeys.accounts);
            const savedNextId = localStorage.getItem(this.storageKeys.nextId);
            
            if (savedAccounts) {
                this.accounts = JSON.parse(savedAccounts);
                this.accounts.forEach(account => {
                    if (typeof account.date === 'string') {
                        account.date = new Date(account.date);
                    }
                });
            }
            
            if (savedNextId) {
                this.nextId = parseInt(savedNextId, 10);
            }
            
            console.log('تم تحميل البيانات:', this.accounts.length, 'حساب');
        } catch (error) {
            console.error('خطأ في تحميل البيانات:', error);
            this.accounts = [];
            this.nextId = 1;
        }
    }
    
    // عرض التاريخ
    displayCurrentDate() {
        const currentDateEl = document.getElementById('currentDate');
        if (currentDateEl) {
            const now = new Date();
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric'
            };
            currentDateEl.textContent = now.toLocaleDateString('ar-EG', options);
        }
    }
    
    updateSelectedDateInfo() {
        const selectedDateInfo = document.getElementById('selectedDateInfo');
        if (selectedDateInfo) {
            if (this.filters.date) {
                const date = new Date(this.filters.date);
                const options = { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                };
                selectedDateInfo.textContent = `الإحصائيات لـ: ${date.toLocaleDateString('ar-EG', options)}`;
                selectedDateInfo.style.display = 'inline-block';
            } else {
                selectedDateInfo.textContent = '';
                selectedDateInfo.style.display = 'none';
            }
        }
    }
    
    // إعداد مستمعي الأحداث
    setupEventListeners() {
        console.log('إعداد مستمعي الأحداث...');
        
        // نموذج إضافة حساب
        const form = document.getElementById('accountForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmit(e);
            });
        }

        // حسابات الكيلو التلقائية
        const normalPrice = document.getElementById('normalPrice');
        const sportPrice = document.getElementById('sportPrice');
        
        if (normalPrice) {
            normalPrice.addEventListener('input', () => this.calculateKilos());
            normalPrice.addEventListener('change', () => this.calculateKilos());
        }
        
        if (sportPrice) {
            sportPrice.addEventListener('input', () => this.calculateKilos());
            sportPrice.addEventListener('change', () => this.calculateKilos());
        }
        
        // نوع الدفع
        const paymentType = document.getElementById('paymentType');
        if (paymentType) {
            paymentType.addEventListener('change', () => {
                this.handlePaymentTypeChange();
                this.calculateRemaining();
            });
        }
        
        // المبلغ المدفوع للدفع الجزئي
        const paidAmount = document.getElementById('paidAmount');
        if (paidAmount) {
            paidAmount.addEventListener('input', () => this.calculateRemaining());
            paidAmount.addEventListener('change', () => this.calculateRemaining());
        }
        
        // فلاتر البحث
        this.setupFilterListeners();
        
        // أزرار إدارة البيانات
        this.setupDataManagementListeners();
        
        // نافذة التعديل
        this.setupEditModalListeners();
        
        console.log('تم إعداد مستمعي الأحداث');
    }
    
    setupFilterListeners() {
        // فلتر التاريخ
        const filterDate = document.getElementById('filterDate');
        const todayBtn = document.getElementById('todayBtn');
        
        if (filterDate) {
            filterDate.addEventListener('change', () => {
                this.filters.date = filterDate.value;
                this.applyFilters();
            });
        }
        
        if (todayBtn) {
            todayBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const today = new Date().toISOString().split('T')[0];
                if (filterDate) filterDate.value = today;
                this.filters.date = today;
                this.applyFilters();
            });
        }
        
        // فلتر الشهر
        const filterMonth = document.getElementById('filterMonth');
        const allMonthsBtn = document.getElementById('allMonthsBtn');
        
        if (filterMonth) {
            filterMonth.addEventListener('change', () => {
                this.filters.month = filterMonth.value;
                this.applyFilters();
            });
        }
        
        if (allMonthsBtn) {
            allMonthsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (filterMonth) filterMonth.value = 'all';
                this.filters.month = 'all';
                this.applyFilters();
            });
        }
        
        // فلتر المدفوعات - الجديد
        const filterPayment = document.getElementById('filterPayment');
        const allPaymentsBtn = document.getElementById('allPaymentsBtn');
        
        if (filterPayment) {
            filterPayment.addEventListener('change', () => {
                this.filters.payment = filterPayment.value;
                this.applyFilters();
            });
        }
        
        if (allPaymentsBtn) {
            allPaymentsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (filterPayment) filterPayment.value = 'all';
                this.filters.payment = 'all';
                this.applyFilters();
            });
        }
    }
    
    setupDataManagementListeners() {
        const exportBtn = document.getElementById('exportDataBtn');
        const importBtn = document.getElementById('importDataBtn');
        const importFile = document.getElementById('importFileInput');
        const clearAllBtn = document.getElementById('clearAllBtn');
        
        if (exportBtn) {
            exportBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.exportData();
            });
        }
        
        if (importBtn) {
            importBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (importFile) importFile.click();
            });
        }
        
        if (importFile) {
            importFile.addEventListener('change', (e) => {
                if (e.target.files[0]) {
                    this.importData(e.target.files[0]);
                }
            });
        }
        
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.clearAllData();
            });
        }
    }
    
    setupEditModalListeners() {
        const editModal = document.getElementById('editModal');
        const closeModal = document.getElementById('closeModal');
        const modalBackdrop = document.getElementById('modalBackdrop');
        const cancelEdit = document.getElementById('cancelEdit');
        const editForm = document.getElementById('editForm');
        
        // إغلاق النافذة
        if (closeModal) {
            closeModal.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeEditModal();
            });
        }
        
        if (modalBackdrop) {
            modalBackdrop.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeEditModal();
            });
        }
        
        if (cancelEdit) {
            cancelEdit.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeEditModal();
            });
        }
        
        // حفظ التعديلات
        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleEditFormSubmit(e);
            });
        }
        
        // حسابات التعديل التلقائية
        const editNormalPrice = document.getElementById('editNormalPrice');
        const editSportPrice = document.getElementById('editSportPrice');
        const editPaymentType = document.getElementById('editPaymentType');
        const editPaidAmount = document.getElementById('editPaidAmount');
        
        if (editNormalPrice) {
            editNormalPrice.addEventListener('input', () => this.calculateEditKilos());
        }
        
        if (editSportPrice) {
            editSportPrice.addEventListener('input', () => this.calculateEditKilos());
        }
        
        if (editPaymentType) {
            editPaymentType.addEventListener('change', () => {
                this.handleEditPaymentTypeChange();
                this.calculateEditRemaining();
            });
        }
        
        if (editPaidAmount) {
            editPaidAmount.addEventListener('input', () => this.calculateEditRemaining());
        }
    }
    
    // حساب الكيلو التلقائي
    calculateKilos() {
        const normalPriceEl = document.getElementById('normalPrice');
        const sportPriceEl = document.getElementById('sportPrice');
        
        if (!normalPriceEl || !sportPriceEl) return;
        
        const normalPrice = parseFloat(normalPriceEl.value) || 0;
        const sportPrice = parseFloat(sportPriceEl.value) || 0;
        
        // حساب الكيلو العادي
        const normalKilos = normalPrice > 0 ? normalPrice / this.pricing.normal : 0;
        const normalKiloDisplay = document.getElementById('normalKiloDisplay');
        if (normalKiloDisplay) {
            normalKiloDisplay.textContent = `${normalKilos.toFixed(2)} كيلو`;
        }
        
        // حساب الكيلو السبورت
        const sportKilos = sportPrice > 0 ? sportPrice / this.pricing.sport : 0;
        const sportKiloDisplay = document.getElementById('sportKiloDisplay');
        if (sportKiloDisplay) {
            sportKiloDisplay.textContent = `${sportKilos.toFixed(2)} كيلو`;
        }
        
        // حساب الإجماليات
        const totalPrice = normalPrice + sportPrice;
        const totalKilos = normalKilos + sportKilos;
        
        const totalPriceDisplay = document.getElementById('totalPriceDisplay');
        const totalKiloDisplay = document.getElementById('totalKiloDisplay');
        
        if (totalPriceDisplay) {
            totalPriceDisplay.textContent = `${this.formatCurrency(totalPrice)}`;
        }
        
        if (totalKiloDisplay) {
            totalKiloDisplay.textContent = `${totalKilos.toFixed(2)} كيلو`;
        }
        
        // إعادة حساب المتبقي إذا كان دفع جزئي
        this.calculateRemaining();
    }
    
    calculateEditKilos() {
        const normalPriceEl = document.getElementById('editNormalPrice');
        const sportPriceEl = document.getElementById('editSportPrice');
        
        if (!normalPriceEl || !sportPriceEl) return;
        
        const normalPrice = parseFloat(normalPriceEl.value) || 0;
        const sportPrice = parseFloat(sportPriceEl.value) || 0;
        
        // حساب الكيلو العادي
        const normalKilos = normalPrice > 0 ? normalPrice / this.pricing.normal : 0;
        const editNormalKiloDisplay = document.getElementById('editNormalKiloDisplay');
        if (editNormalKiloDisplay) {
            editNormalKiloDisplay.textContent = `${normalKilos.toFixed(2)} كيلو`;
        }
        
        // حساب الكيلو السبورت
        const sportKilos = sportPrice > 0 ? sportPrice / this.pricing.sport : 0;
        const editSportKiloDisplay = document.getElementById('editSportKiloDisplay');
        if (editSportKiloDisplay) {
            editSportKiloDisplay.textContent = `${sportKilos.toFixed(2)} كيلو`;
        }
        
        // حساب الإجماليات
        const totalPrice = normalPrice + sportPrice;
        const totalKilos = normalKilos + sportKilos;
        
        const editTotalPriceDisplay = document.getElementById('editTotalPriceDisplay');
        const editTotalKiloDisplay = document.getElementById('editTotalKiloDisplay');
        
        if (editTotalPriceDisplay) {
            editTotalPriceDisplay.textContent = `${this.formatCurrency(totalPrice)}`;
        }
        
        if (editTotalKiloDisplay) {
            editTotalKiloDisplay.textContent = `${totalKilos.toFixed(2)} كيلو`;
        }
        
        // إعادة حساب المتبقي إذا كان دفع جزئي
        this.calculateEditRemaining();
    }
    
    // إدارة أنواع الدفع
    handlePaymentTypeChange() {
        const paymentType = document.getElementById('paymentType');
        const partialField = document.getElementById('partialPaymentField');
        const paidAmount = document.getElementById('paidAmount');
        
        if (!paymentType || !partialField) return;
        
        if (paymentType.value === 'partial') {
            partialField.style.display = 'block';
            if (paidAmount) paidAmount.required = true;
        } else {
            partialField.style.display = 'none';
            if (paidAmount) {
                paidAmount.required = false;
                paidAmount.value = '';
            }
        }
    }
    
    handleEditPaymentTypeChange() {
        const paymentType = document.getElementById('editPaymentType');
        const partialField = document.getElementById('editPartialPaymentField');
        const paidAmount = document.getElementById('editPaidAmount');
        
        if (!paymentType || !partialField) return;
        
        if (paymentType.value === 'partial') {
            partialField.style.display = 'block';
            if (paidAmount) paidAmount.required = true;
        } else {
            partialField.style.display = 'none';
            if (paidAmount) {
                paidAmount.required = false;
                paidAmount.value = '';
            }
        }
    }
    
    calculateRemaining() {
        const normalPriceEl = document.getElementById('normalPrice');
        const sportPriceEl = document.getElementById('sportPrice');
        const paidAmountEl = document.getElementById('paidAmount');
        const paymentTypeEl = document.getElementById('paymentType');
        const remainingEl = document.getElementById('remainingAmount');
        
        if (!normalPriceEl || !sportPriceEl || !paidAmountEl || !paymentTypeEl || !remainingEl) return;
        
        const normalPrice = parseFloat(normalPriceEl.value) || 0;
        const sportPrice = parseFloat(sportPriceEl.value) || 0;
        const totalPrice = normalPrice + sportPrice;
        const paidAmount = parseFloat(paidAmountEl.value) || 0;
        const paymentType = paymentTypeEl.value;
        
        if (paymentType === 'partial' && totalPrice > 0) {
            const remaining = Math.max(0, totalPrice - paidAmount);
            remainingEl.textContent = `المتبقي: ${this.formatCurrency(remaining)}`;
            
            if (paidAmount > totalPrice) {
                remainingEl.style.color = 'var(--color-error)';
                remainingEl.textContent = 'المبلغ المدفوع أكبر من الإجمالي!';
            } else {
                remainingEl.style.color = 'var(--color-warning)';
            }
        } else {
            remainingEl.textContent = 'المتبقي: 0 جنيه';
        }
    }
    
    calculateEditRemaining() {
        const normalPriceEl = document.getElementById('editNormalPrice');
        const sportPriceEl = document.getElementById('editSportPrice');
        const paidAmountEl = document.getElementById('editPaidAmount');
        const paymentTypeEl = document.getElementById('editPaymentType');
        const remainingEl = document.getElementById('editRemainingAmount');
        
        if (!normalPriceEl || !sportPriceEl || !paidAmountEl || !paymentTypeEl || !remainingEl) return;
        
        const normalPrice = parseFloat(normalPriceEl.value) || 0;
        const sportPrice = parseFloat(sportPriceEl.value) || 0;
        const totalPrice = normalPrice + sportPrice;
        const paidAmount = parseFloat(paidAmountEl.value) || 0;
        const paymentType = paymentTypeEl.value;
        
        if (paymentType === 'partial' && totalPrice > 0) {
            const remaining = Math.max(0, totalPrice - paidAmount);
            remainingEl.textContent = `المتبقي: ${this.formatCurrency(remaining)}`;
            
            if (paidAmount > totalPrice) {
                remainingEl.style.color = 'var(--color-error)';
                remainingEl.textContent = 'المبلغ المدفوع أكبر من الإجمالي!';
            } else {
                remainingEl.style.color = 'var(--color-warning)';
            }
        } else {
            remainingEl.textContent = 'المتبقي: 0 جنيه';
        }
    }
    
    // إرسال النموذج
    handleFormSubmit(e) {
        const customerNameEl = document.getElementById('customerName');
        const normalPriceEl = document.getElementById('normalPrice');
        const sportPriceEl = document.getElementById('sportPrice');
        const paymentTypeEl = document.getElementById('paymentType');
        const paidAmountEl = document.getElementById('paidAmount');
        
        if (!customerNameEl || !normalPriceEl || !sportPriceEl || !paymentTypeEl) return;
        
        const customerName = customerNameEl.value.trim();
        const normalPrice = parseFloat(normalPriceEl.value) || 0;
        const sportPrice = parseFloat(sportPriceEl.value) || 0;
        const paymentType = paymentTypeEl.value;
        const paidAmount = parseFloat(paidAmountEl.value) || 0;
        
        // التحقق من صحة البيانات
        if (!customerName) {
            alert('يرجى إدخال اسم العميل');
            return;
        }
        
        if (normalPrice === 0 && sportPrice === 0) {
            alert('يرجى إدخال سعر واحد على الأقل');
            return;
        }
        
        if (!paymentType) {
            alert('يرجى اختيار نوع الدفع');
            return;
        }
        
        const totalPrice = normalPrice + sportPrice;
        
        if (paymentType === 'partial') {
            if (paidAmount <= 0) {
                alert('يرجى إدخال المبلغ المدفوع');
                return;
            }
            if (paidAmount > totalPrice) {
                alert('المبلغ المدفوع لا يمكن أن يكون أكبر من الإجمالي');
                return;
            }
        }
        
        // إنشاء الحساب
        const account = {
            id: this.nextId++,
            customerName,
            normalPrice,
            normalKilos: normalPrice / this.pricing.normal,
            sportPrice,
            sportKilos: sportPrice / this.pricing.sport,
            totalPrice,
            totalKilos: (normalPrice / this.pricing.normal) + (sportPrice / this.pricing.sport),
            paymentType,
            paidAmount: this.getPaidAmount(paymentType, paidAmount, totalPrice),
            remainingAmount: this.getRemainingAmount(paymentType, paidAmount, totalPrice),
            date: new Date()
        };
        
        this.accounts.push(account);
        this.saveDataToStorage();
        this.renderAccountsTable();
        this.updateStatistics();
        this.resetForm();
        
        alert(`تم إضافة حساب "${customerName}" بنجاح`);
    }
    
    getPaidAmount(paymentType, paidAmount, totalPrice) {
        switch (paymentType) {
            case 'unpaid': return 0;
            case 'cash':
            case 'electronic': return totalPrice;
            case 'partial': return paidAmount;
            default: return 0;
        }
    }
    
    getRemainingAmount(paymentType, paidAmount, totalPrice) {
        switch (paymentType) {
            case 'unpaid': return totalPrice;
            case 'cash':
            case 'electronic': return 0;
            case 'partial': return totalPrice - paidAmount;
            default: return 0;
        }
    }
    
    resetForm() {
        const form = document.getElementById('accountForm');
        if (form) form.reset();
        
        const elements = [
            'normalKiloDisplay', 'sportKiloDisplay', 
            'totalPriceDisplay', 'totalKiloDisplay'
        ];
        
        elements.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                if (id.includes('Kilo')) {
                    el.textContent = '0.0 كيلو';
                } else {
                    el.textContent = '0 جنيه';
                }
            }
        });
        
        const partialField = document.getElementById('partialPaymentField');
        if (partialField) partialField.style.display = 'none';
        
        const remainingEl = document.getElementById('remainingAmount');
        if (remainingEl) remainingEl.textContent = 'المتبقي: 0 جنيه';
    }
    
    // الفلترة
    applyFilters() {
        this.updateSelectedDateInfo();
        this.renderAccountsTable();
        this.updateStatistics();
    }
    
    getFilteredAccounts() {
        return this.accounts.filter(account => {
            const accountDate = new Date(account.date);
            const accountDateStr = accountDate.toISOString().split('T')[0];
            const accountMonth = accountDate.getFullYear() + '-' + (accountDate.getMonth() + 1).toString().padStart(2, '0');
            
            // فلتر التاريخ
            if (this.filters.date && accountDateStr !== this.filters.date) {
                return false;
            }
            
            // فلتر الشهر
            if (this.filters.month !== 'all' && accountMonth !== this.filters.month) {
                return false;
            }
            
            // فلتر المدفوعات - الجديد
            if (this.filters.payment !== 'all' && account.paymentType !== this.filters.payment) {
                return false;
            }
            
            return true;
        });
    }
    
    // عرض الجدول
    renderAccountsTable() {
        const tbody = document.getElementById('accountsTableBody');
        if (!tbody) return;
        
        const filteredAccounts = this.getFilteredAccounts();
        
        if (filteredAccounts.length === 0) {
            tbody.innerHTML = '<tr class="empty-state"><td colspan="11">لا توجد حسابات</td></tr>';
            return;
        }
        
        tbody.innerHTML = filteredAccounts.map((account, index) => {
            const paymentInfo = this.paymentTypes[account.paymentType];
            const date = new Date(account.date);
            
            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>${this.escapeHtml(account.customerName)}</td>
                    <td>${account.normalKilos.toFixed(2)} كيلو</td>
                    <td class="price-text">${this.formatCurrency(account.normalPrice)}</td>
                    <td>${account.sportKilos.toFixed(2)} كيلو</td>
                    <td class="price-text">${this.formatCurrency(account.sportPrice)}</td>
                    <td><strong>${account.totalKilos.toFixed(2)} كيلو</strong></td>
                    <td class="price-text"><strong>${this.formatCurrency(account.totalPrice)}</strong></td>
                    <td>
                        <span class="status-badge status-badge--${paymentInfo.class}">
                            ${paymentInfo.label}
                        </span>
                        ${account.paymentType === 'partial' ? 
                            `<br><small>مدفوع: ${this.formatCurrency(account.paidAmount)}<br>متبقي: ${this.formatCurrency(account.remainingAmount)}</small>` : ''
                        }
                    </td>
                    <td>${date.toLocaleDateString('ar-EG')}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-small btn-edit" onclick="app.openEditModal(${account.id})">تعديل</button>
                            <button class="btn-small btn-delete" onclick="app.deleteAccount(${account.id})">حذف</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }
    
    // الإحصائيات
    updateStatistics() {
        const filteredAccounts = this.getFilteredAccounts();
        const todayAccounts = this.getTodayAccounts();
        
        // الإحصائيات اليومية (أزرق)
        this.updateDailyStats(todayAccounts);
        
        // الإحصائيات الشاملة (تيل)
        this.updateOverallStats(filteredAccounts);
    }
    
    getTodayAccounts() {
        const today = new Date().toISOString().split('T')[0];
        const selectedDate = this.filters.date || today;
        
        return this.accounts.filter(account => {
            const accountDate = new Date(account.date).toISOString().split('T')[0];
            const matchesDate = accountDate === selectedDate;
            const matchesPayment = this.filters.payment === 'all' || account.paymentType === this.filters.payment;
            return matchesDate && matchesPayment;
        });
    }
    
    updateDailyStats(accounts) {
        const totalSales = accounts.reduce((sum, acc) => sum + acc.totalPrice, 0);
        const totalKilos = accounts.reduce((sum, acc) => sum + acc.totalKilos, 0);
        const totalPaid = accounts.reduce((sum, acc) => sum + acc.paidAmount, 0);
        const accountsCount = accounts.length;
        
        const elements = {
            dailyTotalSales: document.getElementById('dailyTotalSales'),
            dailyTotalKilos: document.getElementById('dailyTotalKilos'),
            dailyTotalPaid: document.getElementById('dailyTotalPaid'),
            dailyAccountsCount: document.getElementById('dailyAccountsCount')
        };
        
        if (elements.dailyTotalSales) elements.dailyTotalSales.textContent = this.formatNumber(totalSales);
        if (elements.dailyTotalKilos) elements.dailyTotalKilos.textContent = this.formatNumber(totalKilos);
        if (elements.dailyTotalPaid) elements.dailyTotalPaid.textContent = this.formatNumber(totalPaid);
        if (elements.dailyAccountsCount) elements.dailyAccountsCount.textContent = accountsCount.toString();
    }
    
    updateOverallStats(accounts) {
        const totalSales = accounts.reduce((sum, acc) => sum + acc.totalPrice, 0);
        const totalKilos = accounts.reduce((sum, acc) => sum + acc.totalKilos, 0);
        const totalPaid = accounts.reduce((sum, acc) => sum + acc.paidAmount, 0);
        const totalRemaining = accounts.reduce((sum, acc) => sum + acc.remainingAmount, 0);
        
        const elements = {
            overallTotalSales: document.getElementById('overallTotalSales'),
            overallTotalKilos: document.getElementById('overallTotalKilos'),
            overallTotalPaid: document.getElementById('overallTotalPaid'),
            overallTotalRemaining: document.getElementById('overallTotalRemaining')
        };
        
        if (elements.overallTotalSales) elements.overallTotalSales.textContent = this.formatNumber(totalSales);
        if (elements.overallTotalKilos) elements.overallTotalKilos.textContent = this.formatNumber(totalKilos);
        if (elements.overallTotalPaid) elements.overallTotalPaid.textContent = this.formatNumber(totalPaid);
        if (elements.overallTotalRemaining) elements.overallTotalRemaining.textContent = this.formatNumber(totalRemaining);
    }
    
    // نافذة التعديل
    openEditModal(accountId) {
        const account = this.accounts.find(acc => acc.id === accountId);
        if (!account) return;
        
        this.currentEditId = accountId;
        
        // ملء البيانات
        const elements = {
            editCustomerName: document.getElementById('editCustomerName'),
            editNormalPrice: document.getElementById('editNormalPrice'),
            editSportPrice: document.getElementById('editSportPrice'),
            editPaymentType: document.getElementById('editPaymentType'),
            editPaidAmount: document.getElementById('editPaidAmount')
        };
        
        if (elements.editCustomerName) elements.editCustomerName.value = account.customerName;
        if (elements.editNormalPrice) elements.editNormalPrice.value = account.normalPrice || '';
        if (elements.editSportPrice) elements.editSportPrice.value = account.sportPrice || '';
        if (elements.editPaymentType) elements.editPaymentType.value = account.paymentType;
        
        if (account.paymentType === 'partial' && elements.editPaidAmount) {
            elements.editPaidAmount.value = account.paidAmount || '';
        }
        
        this.handleEditPaymentTypeChange();
        this.calculateEditKilos();
        this.calculateEditRemaining();
        
        const modal = document.getElementById('editModal');
        if (modal) modal.classList.remove('hidden');
    }
    
    closeEditModal() {
        const modal = document.getElementById('editModal');
        if (modal) modal.classList.add('hidden');
        
        this.currentEditId = null;
        
        const form = document.getElementById('editForm');
        if (form) form.reset();
    }
    
    handleEditFormSubmit(e) {
        if (!this.currentEditId) return;
        
        const elements = {
            editCustomerName: document.getElementById('editCustomerName'),
            editNormalPrice: document.getElementById('editNormalPrice'),
            editSportPrice: document.getElementById('editSportPrice'),
            editPaymentType: document.getElementById('editPaymentType'),
            editPaidAmount: document.getElementById('editPaidAmount')
        };
        
        const customerName = elements.editCustomerName ? elements.editCustomerName.value.trim() : '';
        const normalPrice = elements.editNormalPrice ? parseFloat(elements.editNormalPrice.value) || 0 : 0;
        const sportPrice = elements.editSportPrice ? parseFloat(elements.editSportPrice.value) || 0 : 0;
        const paymentType = elements.editPaymentType ? elements.editPaymentType.value : '';
        const paidAmount = elements.editPaidAmount ? parseFloat(elements.editPaidAmount.value) || 0 : 0;
        
        if (!customerName) {
            alert('يرجى إدخال اسم العميل');
            return;
        }
        
        if (normalPrice === 0 && sportPrice === 0) {
            alert('يرجى إدخال سعر واحد على الأقل');
            return;
        }
        
        const totalPrice = normalPrice + sportPrice;
        
        if (paymentType === 'partial' && (paidAmount <= 0 || paidAmount > totalPrice)) {
            alert('يرجى إدخال مبلغ مدفوع صحيح');
            return;
        }
        
        // تحديث الحساب
        const accountIndex = this.accounts.findIndex(acc => acc.id === this.currentEditId);
        if (accountIndex !== -1) {
            this.accounts[accountIndex] = {
                ...this.accounts[accountIndex],
                customerName,
                normalPrice,
                normalKilos: normalPrice / this.pricing.normal,
                sportPrice,
                sportKilos: sportPrice / this.pricing.sport,
                totalPrice,
                totalKilos: (normalPrice / this.pricing.normal) + (sportPrice / this.pricing.sport),
                paymentType,
                paidAmount: this.getPaidAmount(paymentType, paidAmount, totalPrice),
                remainingAmount: this.getRemainingAmount(paymentType, paidAmount, totalPrice)
            };
            
            this.saveDataToStorage();
            this.renderAccountsTable();
            this.updateStatistics();
            this.closeEditModal();
            
            alert('تم تحديث الحساب بنجاح');
        }
    }
    
    // حذف حساب
    deleteAccount(accountId) {
        const account = this.accounts.find(acc => acc.id === accountId);
        if (!account) return;
        
        if (confirm(`هل تريد حذف حساب "${account.customerName}"؟`)) {
            this.accounts = this.accounts.filter(acc => acc.id !== accountId);
            this.saveDataToStorage();
            this.renderAccountsTable();
            this.updateStatistics();
            alert('تم حذف الحساب');
        }
    }
    
    // إدارة البيانات
    exportData() {
        try {
            const data = {
                accounts: this.accounts,
                nextId: this.nextId,
                exportDate: new Date().toISOString()
            };
            
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `kilo-original-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            
            alert('تم تصدير البيانات بنجاح');
        } catch (error) {
            alert('حدث خطأ في تصدير البيانات');
        }
    }
    
    importData(file) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.accounts && Array.isArray(data.accounts)) {
                    if (confirm(`استيراد ${data.accounts.length} حساب؟`)) {
                        this.accounts = data.accounts.map(acc => ({
                            ...acc,
                            date: new Date(acc.date)
                        }));
                        this.nextId = data.nextId || this.accounts.length + 1;
                        
                        this.saveDataToStorage();
                        this.renderAccountsTable();
                        this.updateStatistics();
                        
                        alert('تم استيراد البيانات بنجاح');
                    }
                } else {
                    alert('ملف غير صحيح');
                }
            } catch (error) {
                alert('خطأ في قراءة الملف');
            }
        };
        
        reader.readAsText(file);
    }
    
    clearAllData() {
        if (confirm('هل تريد حذف جميع البيانات؟')) {
            if (confirm('تأكيد نهائي؟')) {
                this.accounts = [];
                this.nextId = 1;
                this.saveDataToStorage();
                this.renderAccountsTable();
                this.updateStatistics();
                alert('تم حذف جميع البيانات');
            }
        }
    }
    
    // مساعدات التنسيق
    formatCurrency(amount) {
        return Math.round(amount * 100) / 100 + ' جنيه';
    }
    
    formatNumber(number) {
        return Math.round(number * 100) / 100;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// تهيئة التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing app...');
    window.app = new KiloOriginalApp();
    window.app.init();
});