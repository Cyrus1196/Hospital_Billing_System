// Role-based Dashboard Router
document.addEventListener('DOMContentLoaded', function() {
    initializeRoleDashboard();
});

// User roles and their corresponding dashboard URLs
const DASHBOARD_ROUTES = {
    'Admin': 'components/admin-dashboard.html',
    'Administrator': 'components/admin-dashboard.html',
    'Doctor': 'components/doctor-dashboard.html',
    'Physician': 'components/doctor-dashboard.html',
    'Nurse': 'components/nurse-dashboard.html',
    'Billing': 'components/billing-dashboard.html',
    'Billing_Staff': 'components/billing-dashboard.html',
    'Receptionist': 'components/receptionist-dashboard.html',
    'Front_Desk': 'components/receptionist-dashboard.html',
    'Default': 'components/dashboard.html'
};

function initializeRoleDashboard() {
    // Check if user is logged in
    const userToken = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
    const userRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole');
    
    if (!userToken) {
        // Redirect to login if not authenticated
        window.location.href = 'index.html';
        return;
    }
    
    // Route to appropriate dashboard based on role
    routeToDashboard(userRole);
}

function routeToDashboard(userRole) {
    if (!userRole) {
        console.warn('No user role found, redirecting to default dashboard');
        userRole = 'default';
    }
    
    const normalizedRole = userRole.toLowerCase().trim();
    const dashboardUrl = DASHBOARD_ROUTES[normalizedRole] || DASHBOARD_ROUTES['default'];
    
    // Only redirect if we're not already on the correct dashboard
    const currentPath = window.location.pathname;
    const targetPath = '/' + dashboardUrl;
    
    if (!currentPath.includes(dashboardUrl.split('/').pop())) {
        console.log(`Routing user with role '${userRole}' to dashboard: ${dashboardUrl}`);
        window.location.href = dashboardUrl;
    }
}

// Function to set user role and redirect (called from login)
function setUserRoleAndRedirect(role, token, userData = {}) {
    // Store authentication data
    localStorage.setItem('userToken', token);
    localStorage.setItem('userRole', role);
    localStorage.setItem('userData', JSON.stringify(userData));
    
    // Store session data as backup
    sessionStorage.setItem('userToken', token);
    sessionStorage.setItem('userRole', role);
    sessionStorage.setItem('userData', JSON.stringify(userData));
    
    // Route to appropriate dashboard
    routeToDashboard(role);
}

// Function to check role permissions for specific features
function hasPermission(requiredRole) {
    const userRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole');
    
    if (!userRole) return false;
    
    const roleHierarchy = {
        'Admin': 5,
        'Administrator': 5,
        'Doctor': 4,
        'Physician': 4,
        'Nurse': 3,
        'Billing': 2,
        'Billing_Staff': 2,
        'Receptionist': 1,
        'Front_Desk': 1
    };
    
    const userLevel = roleHierarchy[userRole.toLowerCase()] || 0;
    const requiredLevel = roleHierarchy[requiredRole.toLowerCase()] || 0;
    
    return userLevel >= requiredLevel;
}

// Function to get user role display name
function getRoleDisplayName(role) {
    const roleNames = {
        'Admin': 'Administrator',
        'Administrator': 'Administrator',
        'Doctor': 'Doctor',
        'Physician': 'Doctor',
        'Nurse': 'Nurse',
        'Billing': 'Billing Staff',
        'Billing_Staff': 'Billing Staff',
        'Receptionist': 'Receptionist',
        'Front_Desk': 'Receptionist'
    };
    
    return roleNames[role.toLowerCase()] || 'User';
}

// Function to get role-specific navigation items
function getRoleNavigation(role) {
    const navigationItems = {
        'Admin': [
            { icon: 'fas fa-tachometer-alt', label: 'Overview', section: 'overview' },
            { icon: 'fas fa-users', label: 'User Management', section: 'users' },
            { icon: 'fas fa-chart-bar', label: 'Analytics', section: 'analytics' },
            { icon: 'fas fa-cog', label: 'Settings', section: 'settings' },
            { icon: 'fas fa-file-alt', label: 'Reports', section: 'reports' }
        ],
        'Doctor': [
            { icon: 'fas fa-tachometer-alt', label: 'Overview', section: 'overview' },
            { icon: 'fas fa-users', label: 'My Patients', section: 'patients' },
            { icon: 'fas fa-calendar-alt', label: 'Appointments', section: 'appointments' },
            { icon: 'fas fa-prescription-bottle-alt', label: 'Prescriptions', section: 'prescriptions' },
            { icon: 'fas fa-flask', label: 'Lab Results', section: 'lab-results' }
        ],
        'Nurse': [
            { icon: 'fas fa-tachometer-alt', label: 'Overview', section: 'overview' },
            { icon: 'fas fa-walking', label: 'Patient Rounds', section: 'patient-rounds' },
            { icon: 'fas fa-pills', label: 'Medications', section: 'medications' },
            { icon: 'fas fa-heartbeat', label: 'Vital Signs', section: 'vital-signs' },
            { icon: 'fas fa-bed', label: 'Room Status', section: 'room-status' }
        ],
        'Billing': [
            { icon: 'fas fa-tachometer-alt', label: 'Overview', section: 'overview' },
            { icon: 'fas fa-file-invoice', label: 'Invoices', section: 'invoices' },
            { icon: 'fas fa-credit-card', label: 'Payments', section: 'payments' },
            { icon: 'fas fa-shield-alt', label: 'Insurance', section: 'insurance' },
            { icon: 'fas fa-chart-pie', label: 'Reports', section: 'financial-reports' }
        ],
        'Receptionist': [
            { icon: 'fas fa-tachometer-alt', label: 'Overview', section: 'overview' },
            { icon: 'fas fa-calendar-alt', label: 'Appointments', section: 'appointments' },
            { icon: 'fas fa-sign-in-alt', label: 'Check-in', section: 'check-in' },
            { icon: 'fas fa-user-plus', label: 'Registration', section: 'patient-registration' },
            { icon: 'fas fa-phone', label: 'Phone Calls', section: 'phone-calls' }
        ]
    };
    
    return navigationItems[role.toLowerCase()] || navigationItems['Receptionist'];
}

// Function to logout and clear session
function logoutUser() {
    // Clear all stored data
    localStorage.removeItem('userToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userData');
    sessionStorage.clear();
    
    // Redirect to login page
    window.location.href = '../index.html';
}

// Export functions for global use
window.setUserRoleAndRedirect = setUserRoleAndRedirect;
window.hasPermission = hasPermission;
window.getRoleDisplayName = getRoleDisplayName;
window.getRoleNavigation = getRoleNavigation;
window.logoutUser = logoutUser;

// Auto-redirect based on role if accessing dashboard directly
if (window.location.pathname.includes('dashboard.html')) {
    const userRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole');
    if (userRole && userRole !== 'default') {
        routeToDashboard(userRole);
    }
}
