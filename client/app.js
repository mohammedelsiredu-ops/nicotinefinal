/*
 * ========================================
 * NICOTINE Clinic - Client Application
 * Interactive Medical Management System
 * ========================================
 */

// Global State
const APP_STATE = {
    user: null,
    token: null,
    socket: null,
    currentView: 'dashboard',
    theme: localStorage.getItem('theme') || 'light',
    notifications: [],
    stats: {}
};

// API Base URL
const API_URL = window.location.origin;

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    // Hide loading screen
    setTimeout(() => {
        document.getElementById('loading-screen').style.display = 'none';
    }, 2000);
    
    // Check for existing session
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
        APP_STATE.token = savedToken;
        APP_STATE.user = JSON.parse(savedUser);
        
        // Verify token is still valid
        try {
            await fetchStats();
            showMainApp();
        } catch (error) {
            console.error('Session expired:', error);
            logout();
        }
    }
    
    // Setup login form
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    
    // Apply saved theme
    document.documentElement.setAttribute('data-theme', APP_STATE.theme);
}

// ========================================
// Authentication
// ========================================

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('remember-me').checked;
    
    if (!username || !password) {
        showToast('الرجاء إدخال اسم المستخدم وكلمة المرور', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/api/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            APP_STATE.token = data.token;
            APP_STATE.user = data.user;
            
            // Save to localStorage if remember me
            if (rememberMe) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
            }
            
            showToast(`مرحباً ${data.user.name}!`, 'success');
            
            // Hide login, show app
            setTimeout(() => {
                showMainApp();
            }, 500);
        } else {
            showToast(data.error || 'خطأ في تسجيل الدخول', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('خطأ في الاتصال بالخادم', 'error');
    }
}

function quickLogin(username, password) {
    document.getElementById('username').value = username;
    document.getElementById('password').value = password;
    document.getElementById('login-form').dispatchEvent(new Event('submit'));
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    APP_STATE.user = null;
    APP_STATE.token = null;
    
    if (APP_STATE.socket) {
        APP_STATE.socket.disconnect();
        APP_STATE.socket = null;
    }
    
    document.getElementById('main-app').style.display = 'none';
    document.getElementById('login-screen').style.display = 'flex';
    
    showToast('تم تسجيل الخروج بنجاح', 'info');
}

function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.querySelector('.toggle-password i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.classList.remove('fa-eye');
        toggleBtn.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        toggleBtn.classList.remove('fa-eye-slash');
        toggleBtn.classList.add('fa-eye');
    }
}

// ========================================
// Main App Display
// ========================================

function showMainApp() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('main-app').style.display = 'block';
    
    // Setup user display
    document.getElementById('user-display-name').textContent = APP_STATE.user.name;
    document.getElementById('dropdown-user-name').textContent = APP_STATE.user.name;
    document.getElementById('dropdown-user-role').textContent = getRoleDisplay(APP_STATE.user.role);
    
    // Generate menu based on role
    generateMenu();
    
    // Initialize Socket.io
    initializeSocket();
    
    // Load dashboard
    loadDashboard();
    
    // Fetch statistics
    fetchStats();
}

function getRoleDisplay(role) {
    const roleMap = {
        'admin': 'مدير النظام',
        'doctor': 'طبيب',
        'reception': 'استقبال',
        'lab': 'مختبر',
        'pharmacy': 'صيدلية',
        'nurse': 'تمريض',
        'ultrasound': 'موجات صوتية'
    };
    return roleMap[role] || role;
}

// ========================================
// Menu Generation
// ========================================

function generateMenu() {
    const menuContainer = document.getElementById('main-menu');
    const role = APP_STATE.user.role;
    
    const menuItems = [
        { 
            id: 'dashboard', 
            icon: 'fas fa-home', 
            label: 'لوحة التحكم', 
            roles: ['admin', 'doctor', 'reception', 'lab', 'pharmacy', 'nurse', 'ultrasound'] 
        },
        { 
            id: 'patients', 
            icon: 'fas fa-users', 
            label: 'المرضى', 
            roles: ['admin', 'doctor', 'reception'] 
        },
        { 
            id: 'appointments', 
            icon: 'fas fa-calendar-alt', 
            label: 'المواعيد', 
            roles: ['admin', 'doctor', 'reception'] 
        },
        { 
            id: 'lab-tests', 
            icon: 'fas fa-flask', 
            label: 'المختبر', 
            roles: ['admin', 'doctor', 'lab'] 
        },
        { 
            id: 'prescriptions', 
            icon: 'fas fa-prescription', 
            label: 'الوصفات الطبية', 
            roles: ['admin', 'doctor', 'pharmacy'] 
        },
        { 
            id: 'inventory', 
            icon: 'fas fa-boxes', 
            label: 'المخزون', 
            roles: ['admin', 'pharmacy'] 
        },
        { 
            id: 'nursing-orders', 
            icon: 'fas fa-syringe', 
            label: 'أوامر التمريض', 
            roles: ['admin', 'doctor', 'nurse'] 
        },
        { 
            id: 'ultrasound-orders', 
            icon: 'fas fa-x-ray', 
            label: 'الموجات الصوتية', 
            roles: ['admin', 'doctor', 'ultrasound'] 
        },
        { 
            id: 'payments', 
            icon: 'fas fa-money-bill-wave', 
            label: 'المدفوعات', 
            roles: ['admin', 'reception'] 
        },
        { 
            id: 'users', 
            icon: 'fas fa-user-shield', 
            label: 'إدارة المستخدمين', 
            roles: ['admin'] 
        },
        { 
            id: 'activity-log', 
            icon: 'fas fa-history', 
            label: 'سجل النشاطات', 
            roles: ['admin'] 
        }
    ];
    
    menuContainer.innerHTML = menuItems
        .filter(item => item.roles.includes(role))
        .map(item => `
            <li>
                <a href="#" onclick="navigateTo('${item.id}'); return false;" data-view="${item.id}">
                    <i class="${item.icon}"></i>
                    <span>${item.label}</span>
                </a>
            </li>
        `).join('');
}

function navigateTo(view) {
    APP_STATE.currentView = view;
    
    // Update active menu item
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[data-view="${view}"]`)?.classList.add('active');
    
    // Load view
    switch (view) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'patients':
            loadPatients();
            break;
        case 'appointments':
            loadAppointments();
            break;
        case 'lab-tests':
            loadLabTests();
            break;
        case 'prescriptions':
            loadPrescriptions();
            break;
        case 'inventory':
            loadInventory();
            break;
        case 'nursing-orders':
            loadNursingOrders();
            break;
        case 'ultrasound-orders':
            loadUltrasoundOrders();
            break;
        case 'payments':
            loadPayments();
            break;
        case 'users':
            loadUsers();
            break;
        case 'activity-log':
            loadActivityLog();
            break;
        default:
            loadDashboard();
    }
}

// ========================================
// Dashboard
// ========================================

function loadDashboard() {
    const content = document.getElementById('main-content');
    content.innerHTML = `
        <div class="dashboard fade-in">
            <div class="page-header">
                <h1><i class="fas fa-home"></i> لوحة التحكم</h1>
                <p>مرحباً ${APP_STATE.user.name}، هذا ملخص لنشاط اليوم</p>
            </div>
            
            <div class="stats-grid">
                <div class="stat-card-large">
                    <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                        <i class="fas fa-users"></i>
                    </div>
                    <div class="stat-content">
                        <span class="stat-value" id="dash-patients">0</span>
                        <span class="stat-label">إجمالي المرضى</span>
                    </div>
                </div>
                
                <div class="stat-card-large">
                    <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
                        <i class="fas fa-flask"></i>
                    </div>
                    <div class="stat-content">
                        <span class="stat-value" id="dash-pending-tests">0</span>
                        <span class="stat-label">فحوصات معلقة</span>
                    </div>
                </div>
                
                <div class="stat-card-large">
                    <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
                        <i class="fas fa-prescription"></i>
                    </div>
                    <div class="stat-content">
                        <span class="stat-value" id="dash-prescriptions">0</span>
                        <span class="stat-label">وصفات نشطة</span>
                    </div>
                </div>
                
                <div class="stat-card-large">
                    <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
                        <i class="fas fa-dollar-sign"></i>
                    </div>
                    <div class="stat-content">
                        <span class="stat-value" id="dash-revenue">0</span>
                        <span class="stat-label">الإيرادات (جنيه)</span>
                    </div>
                </div>
            </div>
            
            <div class="dashboard-content">
                <div class="dashboard-section">
                    <h2><i class="fas fa-chart-line"></i> النشاط الأخير</h2>
                    <div id="recent-activity" class="activity-feed">
                        <div class="loading-spinner">
                            <i class="fas fa-spinner fa-spin"></i>
                            <p>جاري التحميل...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add styles if not exists
    addDashboardStyles();
    
    // Update stats
    updateDashboardStats();
}

function addDashboardStyles() {
    if (!document.getElementById('dashboard-styles')) {
        const style = document.createElement('style');
        style.id = 'dashboard-styles';
        style.textContent = `
            .page-header {
                margin-bottom: 2rem;
            }
            
            .page-header h1 {
                font-size: 2rem;
                color: var(--text-primary);
                margin-bottom: 0.5rem;
                display: flex;
                align-items: center;
                gap: 1rem;
            }
            
            .page-header p {
                color: var(--text-secondary);
            }
            
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                gap: 1.5rem;
                margin-bottom: 2rem;
            }
            
            .stat-card-large {
                background: var(--bg-secondary);
                border-radius: var(--radius-lg);
                padding: 1.5rem;
                box-shadow: var(--shadow-md);
                display: flex;
                align-items: center;
                gap: 1.5rem;
                transition: all var(--transition-base);
            }
            
            .stat-card-large:hover {
                transform: translateY(-4px);
                box-shadow: var(--shadow-lg);
            }
            
            .stat-icon {
                width: 60px;
                height: 60px;
                border-radius: var(--radius-md);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.5rem;
                color: white;
            }
            
            .stat-content {
                display: flex;
                flex-direction: column;
            }
            
            .stat-value {
                font-size: 2rem;
                font-weight: 700;
                color: var(--text-primary);
            }
            
            .stat-label {
                color: var(--text-secondary);
                font-size: 0.9rem;
            }
            
            .dashboard-content {
                display: grid;
                gap: 2rem;
            }
            
            .dashboard-section {
                background: var(--bg-secondary);
                border-radius: var(--radius-lg);
                padding: 1.5rem;
                box-shadow: var(--shadow-md);
            }
            
            .dashboard-section h2 {
                font-size: 1.25rem;
                color: var(--text-primary);
                margin-bottom: 1.5rem;
                display: flex;
                align-items: center;
                gap: 0.75rem;
            }
            
            .loading-spinner {
                text-align: center;
                padding: 3rem;
                color: var(--text-tertiary);
            }
            
            .loading-spinner i {
                font-size: 2rem;
                margin-bottom: 1rem;
            }
        `;
        document.head.appendChild(style);
    }
}

async function updateDashboardStats() {
    try {
        const stats = await fetchStats();
        document.getElementById('dash-patients').textContent = stats.totalPatients || 0;
        document.getElementById('dash-pending-tests').textContent = stats.pendingTests || 0;
        document.getElementById('dash-prescriptions').textContent = stats.activePrescriptions || 0;
        document.getElementById('dash-revenue').textContent = (stats.totalPayments || 0).toLocaleString();
    } catch (error) {
        console.error('Error updating dashboard:', error);
    }
}

// ========================================
// Patients Management
// ========================================

async function loadPatients() {
    const content = document.getElementById('main-content');
    content.innerHTML = `
        <div class="patients-view fade-in">
            <div class="page-header">
                <h1><i class="fas fa-users"></i> إدارة المرضى</h1>
                <button class="btn-primary" onclick="showAddPatientModal()">
                    <i class="fas fa-plus"></i>
                    إضافة مريض جديد
                </button>
            </div>
            
            <div class="data-table-container">
                <div class="table-header">
                    <input type="text" class="search-input" placeholder="بحث عن مريض..." onkeyup="searchPatients(this.value)">
                </div>
                <div id="patients-table">
                    <div class="loading-spinner">
                        <i class="fas fa-spinner fa-spin"></i>
                        <p>جاري تحميل بيانات المرضى...</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    addCommonStyles();
    await fetchPatients();
}

async function fetchPatients() {
    try {
        const response = await fetchAPI('/api/patients');
        displayPatientsTable(response);
    } catch (error) {
        showToast('خطأ في تحميل بيانات المرضى', 'error');
    }
}

function displayPatientsTable(patients) {
    const container = document.getElementById('patients-table');
    
    if (!patients || patients.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-user-slash"></i>
                <p>لا يوجد مرضى مسجلين</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>الرقم</th>
                    <th>الاسم</th>
                    <th>الهاتف</th>
                    <th>العمر</th>
                    <th>الجنس</th>
                    <th>فصيلة الدم</th>
                    <th>الإجراءات</th>
                </tr>
            </thead>
            <tbody>
                ${patients.map(patient => `
                    <tr>
                        <td>${patient.id}</td>
                        <td><strong>${patient.name}</strong></td>
                        <td>${patient.phone}</td>
                        <td>${patient.age}</td>
                        <td>${patient.gender}</td>
                        <td>${patient.blood_type || '-'}</td>
                        <td>
                            <button class="btn-icon" onclick="viewPatient(${patient.id})" title="عرض">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-icon" onclick="editPatient(${patient.id})" title="تعديل">
                                <i class="fas fa-edit"></i>
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Additional view functions would follow similar patterns...
// Due to length constraints, I'll continue with essential functions

// ========================================
// API Helper Functions
// ========================================

async function fetchAPI(endpoint, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${APP_STATE.token}`
        }
    };
    
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    });
    
    if (!response.ok) {
        if (response.status === 401) {
            logout();
            throw new Error('Session expired');
        }
        throw new Error('API request failed');
    }
    
    return response.json();
}

async function fetchStats() {
    const stats = await fetchAPI('/api/statistics');
    APP_STATE.stats = stats;
    
    // Update sidebar stats
    document.getElementById('stat-patients').textContent = stats.totalPatients || 0;
    document.getElementById('stat-tests').textContent = stats.pendingTests || 0;
    document.getElementById('stat-prescriptions').textContent = stats.activePrescriptions || 0;
    
    return stats;
}

// ========================================
// Socket.io Real-time Updates
// ========================================

function initializeSocket() {
    APP_STATE.socket = io();
    
    APP_STATE.socket.on('connect', () => {
        console.log('✅ Connected to server');
        showToast('متصل بالخادم', 'success');
    });
    
    APP_STATE.socket.on('disconnect', () => {
        console.log('❌ Disconnected from server');
        showToast('انقطع الاتصال بالخادم', 'warning');
    });
    
    // Listen to real-time events
    APP_STATE.socket.on('patient_created', () => {
        if (APP_STATE.currentView === 'patients') fetchPatients();
        fetchStats();
    });
    
    APP_STATE.socket.on('lab_test_created', (data) => {
        if (APP_STATE.user.role === 'lab') {
            showToast('طلب فحص جديد!', 'info');
        }
        if (APP_STATE.currentView === 'lab-tests') loadLabTests();
        fetchStats();
    });
    
    APP_STATE.socket.on('prescription_created', (data) => {
        if (APP_STATE.user.role === 'pharmacy') {
            showToast('وصفة طبية جديدة!', 'info');
        }
        if (APP_STATE.currentView === 'prescriptions') loadPrescriptions();
        fetchStats();
    });
    
    APP_STATE.socket.on('activity_logged', (data) => {
        addNotification(data);
    });
}

// ========================================
// UI Helper Functions
// ========================================

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const iconMap = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${iconMap[type]}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutLeft 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('main-content');
    
    sidebar.classList.toggle('collapsed');
    mainContent.classList.toggle('expanded');
}

function toggleUserMenu() {
    document.getElementById('user-dropdown').classList.toggle('show');
}

function toggleTheme() {
    APP_STATE.theme = APP_STATE.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', APP_STATE.theme);
    localStorage.setItem('theme', APP_STATE.theme);
}

function showNotifications() {
    document.getElementById('notification-panel').classList.add('show');
}

function closeNotifications() {
    document.getElementById('notification-panel').classList.remove('show');
}

function addNotification(data) {
    APP_STATE.notifications.unshift(data);
    updateNotificationCount();
}

function updateNotificationCount() {
    const count = APP_STATE.notifications.length;
    const badge = document.getElementById('notification-count');
    badge.textContent = count > 99 ? '99+' : count;
    badge.style.display = count > 0 ? 'flex' : 'none';
}

function addCommonStyles() {
    if (!document.getElementById('common-styles')) {
        const style = document.createElement('style');
        style.id = 'common-styles';
        style.textContent = `
            .btn-primary {
                padding: 0.75rem 1.5rem;
                background: var(--primary-blue);
                color: white;
                border: none;
                border-radius: var(--radius-md);
                font-family: var(--font-primary);
                font-weight: 600;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
                transition: all var(--transition-base);
            }
            
            .btn-primary:hover {
                background: var(--primary-blue-dark);
                transform: translateY(-2px);
                box-shadow: var(--shadow-md);
            }
            
            .data-table-container {
                background: var(--bg-secondary);
                border-radius: var(--radius-lg);
                box-shadow: var(--shadow-md);
                overflow: hidden;
            }
            
            .table-header {
                padding: 1.5rem;
                border-bottom: 1px solid var(--border-color);
            }
            
            .search-input {
                width: 100%;
                max-width: 400px;
                padding: 0.75rem 1rem;
                border: 2px solid var(--border-color);
                border-radius: var(--radius-md);
                font-family: var(--font-primary);
                transition: all var(--transition-base);
            }
            
            .search-input:focus {
                outline: none;
                border-color: var(--primary-blue);
                box-shadow: 0 0 0 4px rgba(0, 102, 204, 0.1);
            }
            
            .data-table {
                width: 100%;
                border-collapse: collapse;
            }
            
            .data-table thead {
                background: var(--bg-tertiary);
            }
            
            .data-table th {
                padding: 1rem 1.5rem;
                text-align: right;
                font-weight: 600;
                color: var(--text-primary);
                border-bottom: 2px solid var(--border-color);
            }
            
            .data-table td {
                padding: 1rem 1.5rem;
                color: var(--text-secondary);
                border-bottom: 1px solid var(--border-color);
            }
            
            .data-table tbody tr:hover {
                background: var(--bg-tertiary);
            }
            
            .btn-icon {
                width: 32px;
                height: 32px;
                border: none;
                background: transparent;
                color: var(--text-tertiary);
                cursor: pointer;
                border-radius: var(--radius-sm);
                transition: all var(--transition-fast);
            }
            
            .btn-icon:hover {
                background: var(--primary-blue);
                color: white;
            }
        `;
        document.head.appendChild(style);
    }
}

// Placeholder functions (implement based on need)
function showAddPatientModal() { showToast('قريباً...', 'info'); }
function viewPatient(id) { showToast('قريباً...', 'info'); }
function editPatient(id) { showToast('قريباً...', 'info'); }
function searchPatients(query) { console.log('Searching:', query); }
function showChangePassword() { showToast('قريباً...', 'info'); }

// Load functions (implement based on need)
function loadAppointments() { loadDashboard(); }
function loadLabTests() { loadDashboard(); }
function loadPrescriptions() { loadDashboard(); }
function loadInventory() { loadDashboard(); }
function loadNursingOrders() { loadDashboard(); }
function loadUltrasoundOrders() { loadDashboard(); }
function loadPayments() { loadDashboard(); }
function loadUsers() { loadDashboard(); }
function loadActivityLog() { loadDashboard(); }

// Close dropdowns on outside click
document.addEventListener('click', (e) => {
    if (!e.target.closest('.user-menu')) {
        document.getElementById('user-dropdown')?.classList.remove('show');
    }
});
