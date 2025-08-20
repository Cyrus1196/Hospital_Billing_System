// Admin Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminDashboard();
});

function initializeAdminDashboard() {
    setupNavigation();
    setupHamburgerMenu();
    loadDashboardData();
    initializeCharts();
    setupQuickActions();
    setupLogout();
}

// Navigation functionality
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link[data-section]');
    const contentSections = document.querySelectorAll('.content-section');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all nav links
            navLinks.forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Hide all content sections
            contentSections.forEach(section => section.classList.add('d-none'));
            
            // Show selected section
            const targetSection = this.getAttribute('data-section');
            const section = document.getElementById(`${targetSection}-section`);
            if (section) {
                section.classList.remove('d-none');
            }
            
            // Load section-specific data
            loadSectionData(targetSection);
        });
    });
}

// Hamburger menu functionality
function setupHamburgerMenu() {
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const sidebar = document.getElementById('sidebar');
    
    if (hamburgerBtn && sidebar) {
        hamburgerBtn.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
        });
    }
}

// Load dashboard data
function loadDashboardData() {
    // Simulate loading real-time data
    updateMetrics();
    updateRecentActivity();
    
    // Update data every 30 seconds
    setInterval(updateMetrics, 30000);
}

// Update key metrics
function updateMetrics() {
    // Simulate API calls to get real data
    const metrics = {
        totalUsers: Math.floor(Math.random() * 50) + 240,
        activePatients: Math.floor(Math.random() * 100) + 1800,
        monthlyRevenue: Math.floor(Math.random() * 50000) + 250000,
        pendingIssues: Math.floor(Math.random() * 10) + 20
    };
    
    // Update UI
    updateElement('total-users', metrics.totalUsers);
    updateElement('active-patients', metrics.activePatients.toLocaleString());
    updateElement('monthly-revenue', `$${metrics.monthlyRevenue.toLocaleString()}`);
    updateElement('pending-issues', metrics.pendingIssues);
}

// Update recent activity
function updateRecentActivity() {
    const activities = [
        {
            icon: 'fas fa-user-plus',
            color: 'success',
            title: 'New user registered',
            description: 'Dr. Sarah Johnson',
            time: '2 minutes ago'
        },
        {
            icon: 'fas fa-file-invoice',
            color: 'primary',
            title: 'Invoice generated',
            description: 'Patient ID: 12847',
            time: '15 minutes ago'
        },
        {
            icon: 'fas fa-exclamation-triangle',
            color: 'warning',
            title: 'Low inventory alert',
            description: 'Surgical masks',
            time: '1 hour ago'
        },
        {
            icon: 'fas fa-cog',
            color: 'info',
            title: 'System backup completed',
            description: 'Automated backup',
            time: '2 hours ago'
        }
    ];
    
    // Activities are already in HTML, but this function can be used to update them dynamically
}

// Initialize charts
function initializeCharts() {
    const ctx = document.getElementById('revenueChart');
    if (ctx) {
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Revenue ($)',
                    data: [220000, 235000, 245000, 260000, 275000, 280000, 290000, 285000, 295000, 310000, 320000, 284592],
                    borderColor: '#0d6efd',
                    backgroundColor: 'rgba(13, 110, 253, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                },
                elements: {
                    point: {
                        radius: 6,
                        hoverRadius: 8
                    }
                }
            }
        });
    }
}

// Setup quick actions
function setupQuickActions() {
    const quickActionBtns = document.querySelectorAll('.card-body .btn');
    
    quickActionBtns.forEach(btn => {
        if (btn.textContent.includes('Add New User')) {
            btn.addEventListener('click', () => showModal('Add New User', 'User creation form would appear here.'));
        } else if (btn.textContent.includes('Register Patient')) {
            btn.addEventListener('click', () => showModal('Register Patient', 'Patient registration form would appear here.'));
        } else if (btn.textContent.includes('Generate Report')) {
            btn.addEventListener('click', () => showModal('Generate Report', 'Report generation options would appear here.'));
        } else if (btn.textContent.includes('System Settings')) {
            btn.addEventListener('click', () => showModal('System Settings', 'System configuration options would appear here.'));
        }
    });
}

// Load section-specific data
function loadSectionData(section) {
    switch(section) {
        case 'analytics':
            loadAnalyticsData();
            break;
        case 'users':
            loadUsersData();
            break;
        case 'patients':
            loadPatientsData();
            break;
        case 'billing':
            loadBillingData();
            break;
        case 'inventory':
            loadInventoryData();
            break;
        case 'settings':
            loadSettingsData();
            break;
        case 'reports':
            loadReportsData();
            break;
        case 'audit':
            loadAuditData();
            break;
    }
}

// Section-specific data loading functions
function loadAnalyticsData() {
    console.log('Loading analytics data...');
    // Implement analytics data loading
}

function loadUsersData() {
    console.log('Loading users data...');
    // Implement users data loading
}

function loadPatientsData() {
    console.log('Loading patients data...');
    // Implement patients data loading
}

function loadBillingData() {
    console.log('Loading billing data...');
    // Implement billing data loading
}

function loadInventoryData() {
    console.log('Loading inventory data...');
    // Implement inventory data loading
}

function loadSettingsData() {
    console.log('Loading settings data...');
    // Implement settings data loading
}

function loadReportsData() {
    console.log('Loading reports data...');
    // Implement reports data loading
}

function loadAuditData() {
    console.log('Loading audit data...');
    // Implement audit data loading
}

// Setup logout functionality
function setupLogout() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to logout?')) {
                // Clear session data
                sessionStorage.clear();
                localStorage.removeItem('userToken');
                
                // Redirect to login page
                window.location.href = '../index.html';
            }
        });
    }
}

// Utility functions
function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

function showModal(title, content) {
    // Create modal dynamically
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">${title}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <p>${content}</p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-primary">Save Changes</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
    
    // Remove modal from DOM when hidden
    modal.addEventListener('hidden.bs.modal', function() {
        document.body.removeChild(modal);
    });
}

// Real-time notifications
function setupNotifications() {
    // Simulate real-time notifications
    setInterval(() => {
        const notifications = [
            'New patient admission',
            'Payment received',
            'Inventory alert',
            'System update available'
        ];
        
        const randomNotification = notifications[Math.floor(Math.random() * notifications.length)];
        showNotification(randomNotification);
    }, 60000); // Show notification every minute
}

function showNotification(message) {
    // Create toast notification
    const toast = document.createElement('div');
    toast.className = 'toast position-fixed top-0 end-0 m-3';
    toast.innerHTML = `
        <div class="toast-header">
            <i class="fas fa-bell text-primary me-2"></i>
            <strong class="me-auto">Admin Alert</strong>
            <small class="text-muted">now</small>
            <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body">
            ${message}
        </div>
    `;
    
    document.body.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    // Remove toast from DOM when hidden
    toast.addEventListener('hidden.bs.toast', function() {
        document.body.removeChild(toast);
    });
}

// Initialize notifications
setTimeout(setupNotifications, 5000);
