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
    // Load real data from database
    fetchDashboardStats();
    
    // Update data every 30 seconds
    setInterval(fetchDashboardStats, 30000);
}

// Fetch dashboard statistics from database
async function fetchDashboardStats() {
    try {
        const response = await axios.get('../api/dashboard-stats.php');
        
        if (response.data.success) {
            const data = response.data.data;
            
            // Update key metrics
            updateElement('total-users', data.total_users);
            updateElement('total-patients', parseInt(data.total_patients).toLocaleString());
            updateElement('monthly-revenue', `₱${parseFloat(data.monthly_revenue).toLocaleString('en-US', {minimumFractionDigits: 2})}`);
            updateElement('pending-claims', data.pending_claims);
            
            // Update recent activity
            updateRecentActivity(data.recent_activity);
            
            // Update revenue chart with real data
            updateRevenueChart(data.revenue_trends);
            
            // Update inventory alerts
            updateInventoryAlerts(data.low_stock_alerts);
            
        } else {
            console.error('Failed to fetch dashboard stats:', response.data.message);
            // Fallback to demo data if API fails
            loadDemoData();
        }
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        // Fallback to demo data if API fails
        loadDemoData();
    }
}

// Fallback demo data function
function loadDemoData() {
    const metrics = {
        totalUsers: 248,
        activePatients: 1847,
        monthlyRevenue: 284592,
        pendingIssues: 23
    };
    
    updateElement('total-users', metrics.totalUsers);
    updateElement('total-patients', metrics.activePatients.toLocaleString());
    updateElement('monthly-revenue', `₱${metrics.monthlyRevenue.toLocaleString()}`);
    updateElement('pending-claims', metrics.pendingIssues);
}

// Update recent activity with real data
function updateRecentActivity(activities) {
    const activityFeed = document.querySelector('.activity-feed');
    if (!activityFeed || !activities) return;
    
    activityFeed.innerHTML = '';
    
    activities.forEach(activity => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item d-flex mb-3';
        
        let icon, color;
        switch(activity.type) {
            case 'invoice_generated':
                icon = 'fas fa-file-invoice';
                color = 'primary';
                break;
            case 'payment_received':
                icon = 'fas fa-dollar-sign';
                color = 'success';
                break;
            case 'patient_admission':
                icon = 'fas fa-user-injured';
                color = 'info';
                break;
            default:
                icon = 'fas fa-info-circle';
                color = 'secondary';
        }
        
        const timeAgo = getTimeAgo(activity.activity_date);
        
        activityItem.innerHTML = `
            <div class="activity-icon bg-${color} rounded-circle me-3">
                <i class="${icon} text-white"></i>
            </div>
            <div class="activity-content">
                <p class="mb-1"><strong>${activity.title}</strong></p>
                <small class="text-muted">${activity.description} - ${timeAgo}</small>
            </div>
        `;
        
        activityFeed.appendChild(activityItem);
    });
}

// Initialize charts
let revenueChart = null;

function initializeCharts() {
    const ctx = document.getElementById('revenueChart');
    if (ctx) {
        revenueChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Revenue (₱)',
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
                                return '₱' + value.toLocaleString();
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

// Update revenue chart with real data
function updateRevenueChart(revenueData) {
    if (!revenueChart || !revenueData) return;
    
    // Create arrays for labels and data
    const labels = [];
    const data = [];
    
    // Fill in the last 12 months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    
    for (let i = 0; i < 12; i++) {
        const monthIndex = (currentMonth - 11 + i + 12) % 12;
        labels.push(months[monthIndex]);
        
        // Find matching data for this month
        const monthData = revenueData.find(item => {
            const itemMonth = new Date(item.month + '-01').getMonth();
            return itemMonth === monthIndex;
        });
        
        data.push(monthData ? parseFloat(monthData.revenue) : 0);
    }
    
    revenueChart.data.labels = labels;
    revenueChart.data.datasets[0].data = data;
    revenueChart.update();
}

// Update inventory alerts
function updateInventoryAlerts(alerts) {
    // This will be used to show low stock notifications
    if (alerts && alerts.length > 0) {
        alerts.forEach(alert => {
            if (alert.stock_quantity < 10) {
                showNotification(`Low stock alert: ${alert.med_name} (${alert.stock_quantity} remaining)`);
            }
        });
    }
}

// Utility function to calculate time ago
function getTimeAgo(dateString) {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) {
        return 'just now';
    } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
        const days = Math.floor(diffInSeconds / 86400);
        return `${days} day${days > 1 ? 's' : ''} ago`;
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
        case 'medicine':
            loadMedicineData();
            break;
        case 'rooms':
            loadRoomsData();
            break;
        case 'labtests':
            loadLabTestsData();
            break;
        case 'surgeries':
            loadSurgeriesData();
            break;
        case 'treatments':
            loadTreatmentsData();
            break;
        case 'insurance':
            loadInsuranceData();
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
    // Create analytics dashboard
    const section = document.getElementById('analytics-section');
    if (section) {
        section.innerHTML = `
            <h2><i class="fas fa-chart-bar me-2 text-info"></i>Analytics Dashboard</h2>
            <div class="row mb-4">
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">
                            <h5>User Role Distribution</h5>
                        </div>
                        <div class="card-body">
                            <canvas id="userRoleChart" height="300"></canvas>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">
                            <h5>Room Occupancy</h5>
                        </div>
                        <div class="card-body">
                            <canvas id="roomOccupancyChart" height="300"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        `;
        loadAnalyticsCharts();
    }
}

function loadUsersData() {
    console.log('Loading users data...');
    // Load the user management module
    loadModuleContent('users', '../module/user-management.html');
}

function loadPatientsData() {
    console.log('Loading patients data...');
    // Load the patient records module
    loadModuleContent('patients', '../module/patient-records.html');
}

function loadBillingData() {
    console.log('Loading billing data...');
    // Load the billing overview module
    loadModuleContent('billing', '../module/billing-overview.html');
}

function loadMedicineData() {
    console.log('Loading medicine data...');
    const section = document.getElementById('medicine-section');
    if (section) {
        section.innerHTML = `
            <h2><i class="fas fa-pills me-2 text-info"></i>Medicine Inventory</h2>
            <div class="row">
                <div class="col-md-8 mb-4">
                    <div class="card">
                        <div class="card-header">
                            <h5><i class="fas fa-pills me-2"></i>Medicine Stock</h5>
                        </div>
                        <div class="card-body">
                            <div id="medicine-inventory">Loading...</div>
                        </div>
                    </div>
                </div>
                <div class="col-md-4 mb-4">
                    <div class="card">
                        <div class="card-header">
                            <h5><i class="fas fa-exclamation-triangle me-2"></i>Low Stock Alerts</h5>
                        </div>
                        <div class="card-body">
                            <div id="stock-alerts">Loading...</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        loadMedicineDetails();
    }
}

function loadRoomsData() {
    console.log('Loading rooms data...');
    loadModuleContent('rooms', '../module/rooms.html');
}

function loadLabTestsData() {
    console.log('Loading lab tests data...');
    loadModuleContent('labtests', '../module/labtests.html');
}

function loadSurgeriesData() {
    console.log('Loading surgeries data...');
    // Create surgeries interface
    const section = document.getElementById('surgeries-section');
    if (section) {
        section.innerHTML = `
            <h2><i class="fas fa-user-md me-2 text-danger"></i>Surgeries</h2>
            <p class="text-muted">Surgical procedures from your database will be displayed here.</p>
            <div class="card">
                <div class="card-body">
                    <div id="surgeries-list">Loading surgical procedures...</div>
                </div>
            </div>
        `;
    }
}

function loadTreatmentsData() {
    console.log('Loading treatments data...');
    // Create treatments interface
    const section = document.getElementById('treatments-section');
    if (section) {
        section.innerHTML = `
            <h2><i class="fas fa-stethoscope me-2 text-info"></i>Treatments</h2>
            <p class="text-muted">Treatment types and categories from your database will be displayed here.</p>
            <div class="card">
                <div class="card-body">
                    <div id="treatments-list">Loading treatments...</div>
                </div>
            </div>
        `;
    }
}

function loadInsuranceData() {
    console.log('Loading insurance data...');
    loadModuleContent('insurance', '../module/insurance-approval.html');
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

// Additional helper functions
function loadModuleContent(sectionName, moduleUrl) {
    const section = document.getElementById(`${sectionName}-section`);
    if (section) {
        fetch(moduleUrl)
            .then(response => response.text())
            .then(html => {
                section.innerHTML = html;
                // Initialize any module-specific JavaScript
                if (window[`initialize${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)}`]) {
                    window[`initialize${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)}`]();
                }
            })
            .catch(error => {
                console.error(`Error loading ${sectionName} module:`, error);
                section.innerHTML = `<p class="text-danger">Error loading ${sectionName} module.</p>`;
            });
    }
}

function loadMedicineDetails() {
    // Load medicine inventory from API
    axios.get('../api/dashboard-stats.php')
        .then(response => {
            if (response.data.success) {
                const data = response.data.data;
                
                // Update medicine inventory
                const medicineDiv = document.getElementById('medicine-inventory');
                if (medicineDiv && data.medicine_inventory) {
                    let inventoryHtml = '<div class="table-responsive"><table class="table table-sm">';
                    inventoryHtml += '<thead><tr><th>Medicine</th><th>Stock</th><th>Unit</th><th>Price</th><th>Status</th></tr></thead><tbody>';
                    
                    data.medicine_inventory.forEach(item => {
                        const alertClass = item.stock_quantity < 10 ? 'table-danger' : item.stock_quantity < 20 ? 'table-warning' : '';
                        const status = item.stock_quantity < 10 ? 'Critical' : item.stock_quantity < 20 ? 'Low' : 'Good';
                        const statusClass = item.stock_quantity < 10 ? 'text-danger' : item.stock_quantity < 20 ? 'text-warning' : 'text-success';
                        
                        inventoryHtml += `<tr class="${alertClass}">
                            <td>${item.med_name}</td>
                            <td>${item.stock_quantity}</td>
                            <td>${item.med_unit}</td>
                            <td>₱${parseFloat(item.unit_price).toFixed(2)}</td>
                            <td><span class="${statusClass}">${status}</span></td>
                        </tr>`;
                    });
                    
                    inventoryHtml += '</tbody></table></div>';
                    medicineDiv.innerHTML = inventoryHtml;
                }
                
                // Update stock alerts
                const alertsDiv = document.getElementById('stock-alerts');
                if (alertsDiv && data.low_stock_alerts) {
                    let alertsHtml = '';
                    data.low_stock_alerts.forEach(item => {
                        const alertType = item.stock_quantity < 10 ? 'alert-danger' : 'alert-warning';
                        alertsHtml += `<div class="alert ${alertType} alert-sm mb-2">
                            <i class="fas fa-exclamation-triangle me-2"></i>
                            <strong>${item.med_name}</strong><br>
                            <small>Only ${item.stock_quantity} remaining</small>
                        </div>`;
                    });
                    
                    if (alertsHtml === '') {
                        alertsHtml = '<p class="text-success"><i class="fas fa-check-circle me-2"></i>All medicines are well stocked.</p>';
                    }
                    
                    alertsDiv.innerHTML = alertsHtml;
                }
            }
        })
        .catch(error => {
            console.error('Error loading medicine details:', error);
        });
}

function loadAnalyticsCharts() {
    // Load analytics data and create charts
    axios.get('../api/dashboard-stats.php')
        .then(response => {
            if (response.data.success) {
                const data = response.data.data;
                
                // Create user role chart
                if (data.user_roles) {
                    const userRoleCtx = document.getElementById('userRoleChart');
                    if (userRoleCtx) {
                        new Chart(userRoleCtx, {
                            type: 'doughnut',
                            data: {
                                labels: data.user_roles.map(role => role.role_name),
                                datasets: [{
                                    data: data.user_roles.map(role => role.count),
                                    backgroundColor: [
                                        '#0d6efd', '#198754', '#dc3545', '#ffc107',
                                        '#6f42c1', '#fd7e14', '#20c997', '#6c757d'
                                    ]
                                }]
                            },
                            options: {
                                responsive: true,
                                maintainAspectRatio: false
                            }
                        });
                    }
                }
                
                // Create room occupancy chart
                if (data.room_stats) {
                    const roomCtx = document.getElementById('roomOccupancyChart');
                    if (roomCtx) {
                        new Chart(roomCtx, {
                            type: 'bar',
                            data: {
                                labels: data.room_stats.map(room => room.room_type_name),
                                datasets: [{
                                    label: 'Total Rooms',
                                    data: data.room_stats.map(room => room.total_rooms),
                                    backgroundColor: 'rgba(13, 110, 253, 0.3)',
                                    borderColor: '#0d6efd',
                                    borderWidth: 1
                                }, {
                                    label: 'Occupied',
                                    data: data.room_stats.map(room => room.occupied_rooms),
                                    backgroundColor: 'rgba(220, 53, 69, 0.3)',
                                    borderColor: '#dc3545',
                                    borderWidth: 1
                                }]
                            },
                            options: {
                                responsive: true,
                                maintainAspectRatio: false,
                                scales: {
                                    y: {
                                        beginAtZero: true
                                    }
                                }
                            }
                        });
                    }
                }
            }
        })
        .catch(error => {
            console.error('Error loading analytics charts:', error);
        });
}

// Initialize notifications
setTimeout(setupNotifications, 5000);
