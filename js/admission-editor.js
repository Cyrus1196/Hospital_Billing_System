// Admission Editor Module JavaScript
console.log('admission-editor.js is working');

const baseApiUrl = '../api';
let allAdmissions = [];
let filteredAdmissions = [];

document.addEventListener('DOMContentLoaded', async () => {
    // Check for user authentication
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        console.error('No user data found. Redirecting to login.');
        window.location.href = '../index.html';
        return;
    }

    // Check permissions
    try {
        const response = await axios.post(`${baseApiUrl}/get-permissions.php`, {
            operation: 'getUserPermissions',
            json: JSON.stringify({ user_id: user.user_id })
        });

        const data = response.data;
        if (!data.success || !data.permissions.includes('edit_admissions')) {
            alert('You do not have permission to access this page.');
            window.location.href = '../components/dashboard.html';
            return;
        }
        
        window.userPermissions = data.permissions;
    } catch (error) {
        console.error('Error checking permissions:', error);
        alert('Failed to verify permissions. Please try again.');
        window.location.href = '../components/dashboard.html';
        return;
    }

    // Load Sidebar
    await loadSidebar();

    // Initialize admission management
    await loadAdmissions();
    setupEventListeners();
});

async function loadSidebar() {
    const sidebarPlaceholder = document.getElementById('sidebar-placeholder');
    try {
        const sidebarResponse = await axios.get('../components/sidebar.html');
        sidebarPlaceholder.innerHTML = sidebarResponse.data;

        const sidebarElement = document.getElementById('sidebar');
        const hamburgerBtn = document.getElementById('hamburger-btn');
        const logoutBtn = document.getElementById('logout-btn');
        const user = JSON.parse(localStorage.getItem('user'));

        // Restore sidebar collapsed state
        if (localStorage.getItem('sidebarCollapsed') === 'true') {
            sidebarElement.classList.add('collapsed');
        }

        hamburgerBtn.addEventListener('click', () => {
            sidebarElement.classList.toggle('collapsed');
            localStorage.setItem('sidebarCollapsed', sidebarElement.classList.contains('collapsed'));
        });

        // Log out Logic
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                try {
                    await axios.post(`${baseApiUrl}/logout.php`);
                    localStorage.removeItem('user');
                    window.location.href = '../index.html';
                } catch (error) {
                    console.error('Logout failed: ', error);
                    alert('Logout failed. Please try again.');
                }
            });
        }

        // Set user name in sidebar
        const userNameElement = document.getElementById('user-name');
        if (userNameElement) {
            userNameElement.textContent = user.full_name || user.username;
        }

        // Render navigation modules based on permissions
        if (window.userPermissions) {
            renderModules(window.userPermissions);
        }
    } catch (err) {
        console.error('Failed to load sidebar: ', err);
    }
}

function renderModules(permissions) {
    const moduleMap = {
        'dashboard': { label: 'Dashboard', link: '../components/dashboard.html' },
        'manage_users': { label: 'Manage Users', link: 'user-management.html' },
        'manage_roles': { label: 'Role Settings', link: 'role-settings.html' },
        'view_admissions': { label: 'Admission Records', link: 'admission-records.html' },
        'edit_admissions': { label: 'Admission Editor', link: 'admission-editor.html' },
        'access_billing': { label: 'Billing Overview', link: 'billing-overview.html' },
        'generate_invoice': { label: 'Invoice Generator', link: 'invoice-generator.html' },
        'view_patient_records': { label: 'Patient Records Viewer', link: 'patient-records.html' },
        'approve_insurance': { label: 'Insurance Approval Panel', link: 'insurance-approval.html' },
    };  

    const inventoryMap = {
        'manage_medicine': { label: 'Medicine Module', link: 'inv-medicine.html' },
        'manage_surgeries': { label: 'Surgical Module', link: 'inv-surgery.html' },
        'manage_labtests': { label: 'Laboratory Module', link: 'inv-labtest.html' },
        'manage_treatments': { label: 'Treatment Module', link: 'inv-treatments.html' },
        'manage_rooms': { label: 'Room Management', link: 'inv-rooms.html' },
    };

    const sidebarLinks = document.getElementById('sidebar-links');
    const accordionBody = document.querySelector('#invCollapse .accordion-body');

    // Clear existing links
    if (sidebarLinks) sidebarLinks.innerHTML = '';
    if (accordionBody) accordionBody.innerHTML = '';

    // Add standalone navigation links
    permissions.forEach(permission => {
        if (moduleMap[permission]) {
            const { label, link } = moduleMap[permission];
            const a = document.createElement('a');
            a.href = `../module/${link}`;
            a.classList.add('d-block', 'px-3', 'py-2', 'text-white', 'text-decoration-none');
            a.innerHTML = `<i class="fas fa-chevron-right me-2"></i>${label}`;
            
            // Highlight current page
            if (link === 'admission-editor.html') {
                a.classList.add('bg-primary', 'bg-opacity-25');
            }
            
            if (sidebarLinks) {
                sidebarLinks.appendChild(a);
            }
        }
    });

    // Add inventory modules to accordion
    let inventoryShown = false;
    permissions.forEach(permission => {
        if (inventoryMap[permission]) {
            const { label, link } = inventoryMap[permission];
            const a = document.createElement('a');
            a.href = `../module/${link}`;
            a.classList.add('d-block', 'px-3', 'py-2', 'text-dark', 'text-decoration-none', 'border-bottom', 'border-light');
            a.innerHTML = `<i class="fas fa-box me-2 text-primary"></i>${label}`;
            
            if (accordionBody) {
                accordionBody.appendChild(a);
            }
            inventoryShown = true;
        }
    });

    // Show/hide inventory accordion based on permissions
    const inventoryAccordion = document.querySelector('#invHeading')?.parentElement;
    if (inventoryAccordion) {
        inventoryAccordion.style.display = inventoryShown ? 'block' : 'none';
    }
}

async function loadAdmissions() {
    const admissionListElement = document.getElementById('admission-list');
    
    if (!admissionListElement) {
        console.error('Admission list element not found');
        return;
    }

    admissionListElement.innerHTML = '<tr><td colspan="6" class="text-center"><i class="fas fa-spinner fa-pulse me-2"></i>Loading admissions...</td></tr>';

    try {
        const response = await axios.get(`${baseApiUrl}/get-admissions.php`, {
            params: {
                operation: 'getAdmissions',
                json: JSON.stringify({})
            }
        });

        const data = response.data;

        if (data.success && Array.isArray(data.admissions)) {
            allAdmissions = data.admissions;
            filteredAdmissions = [...allAdmissions];
            renderAdmissionTable();
        } else {
            admissionListElement.innerHTML = '<tr><td colspan="6" class="text-center">Failed to load admissions.</td></tr>';
        }
    } catch (error) {
        console.error('Error loading admissions: ', error);
        admissionListElement.innerHTML = '<tr><td colspan="6" class="text-center">Failed to load admissions.</td></tr>';
    }
}

function applyFilters() {
    const searchTerm = document.getElementById('searchAdmissions')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('filterStatus')?.value || '';
    const dateFromFilter = document.getElementById('filterDateFrom')?.value || '';
    const dateToFilter = document.getElementById('filterDateTo')?.value || '';
    
    filteredAdmissions = allAdmissions.filter(admission => {
        // Search filter
        const matchesSearch = admission.patient_fname.toLowerCase().includes(searchTerm) ||
                            admission.patient_lname.toLowerCase().includes(searchTerm) ||
                            admission.admission_reason.toLowerCase().includes(searchTerm);
        
        // Status filter
        const matchesStatus = !statusFilter || admission.status === statusFilter;
        
        // Date range filter
        let matchesDateRange = true;
        if (dateFromFilter || dateToFilter) {
            const admissionDate = new Date(admission.admission_date);
            
            if (dateFromFilter) {
                const fromDate = new Date(dateFromFilter);
                matchesDateRange = matchesDateRange && admissionDate >= fromDate;
            }
            
            if (dateToFilter) {
                const toDate = new Date(dateToFilter);
                matchesDateRange = matchesDateRange && admissionDate <= toDate;
            }
        }
        
        return matchesSearch && matchesStatus && matchesDateRange;
    });
    
    renderAdmissionTable();
}

function renderAdmissionTable() {
    const admissionListElement = document.getElementById('admission-list');
    
    if (filteredAdmissions.length === 0) {
        admissionListElement.innerHTML = '<tr><td colspan="6" class="text-center">No admissions found.</td></tr>';
        return;
    }

    admissionListElement.innerHTML = '';

    filteredAdmissions.forEach(admission => {
        const fullName = `${admission.patient_lname}, ${admission.patient_fname} ${admission.patient_mname ? admission.patient_mname.charAt(0) + '.' : ''}`;
        const admissionDate = new Date(admission.admission_date).toLocaleDateString();
        const dischargeDate = admission.discharge_date ? new Date(admission.discharge_date).toLocaleDateString() : 'Not discharged';
        
        const statusBadge = getStatusBadge(admission.status);

        const row = `
            <tr>
                <td>${fullName}</td>
                <td>${admissionDate}</td>
                <td>${dischargeDate}</td>
                <td>${admission.admission_reason}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="btn btn-sm btn-primary edit-admission-btn" data-id="${admission.admission_id}">
                        <i class="fas fa-edit me-1"></i>Edit
                    </button>
                    <button class="btn btn-sm btn-info view-admission-btn" data-id="${admission.admission_id}">
                        <i class="fas fa-eye me-1"></i>View
                    </button>
                </td>
            </tr>
        `;
        admissionListElement.innerHTML += row;
    });
}

function getStatusBadge(status) {
    const statusClasses = {
        'Active': 'bg-success',
        'Discharged': 'bg-secondary',
        'Pending': 'bg-warning',
        'Critical': 'bg-danger',
        'Stable': 'bg-info'
    };
    
    const badgeClass = statusClasses[status] || 'bg-secondary';
    return `<span class="badge ${badgeClass}">${status}</span>`;
}

function setupEventListeners() {
    // Search and filter event listeners
    const searchInput = document.getElementById('searchAdmissions');
    const statusFilter = document.getElementById('filterStatus');
    const dateFromFilter = document.getElementById('filterDateFrom');
    const dateToFilter = document.getElementById('filterDateTo');
    const clearFiltersBtn = document.getElementById('clearFilters');
    
    if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }
    if (statusFilter) {
        statusFilter.addEventListener('change', applyFilters);
    }
    if (dateFromFilter) {
        dateFromFilter.addEventListener('change', applyFilters);
    }
    if (dateToFilter) {
        dateToFilter.addEventListener('change', applyFilters);
    }
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            if (searchInput) searchInput.value = '';
            if (statusFilter) statusFilter.value = '';
            if (dateFromFilter) dateFromFilter.value = '';
            if (dateToFilter) dateToFilter.value = '';
            applyFilters();
        });
    }

    // Action button event listeners
    document.addEventListener('click', async (e) => {
        if (e.target.classList.contains('edit-admission-btn') || e.target.closest('.edit-admission-btn')) {
            const btn = e.target.classList.contains('edit-admission-btn') ? e.target : e.target.closest('.edit-admission-btn');
            const admissionId = btn.dataset.id;
            await editAdmission(admissionId);
        }

        if (e.target.classList.contains('view-admission-btn') || e.target.closest('.view-admission-btn')) {
            const btn = e.target.classList.contains('view-admission-btn') ? e.target : e.target.closest('.view-admission-btn');
            const admissionId = btn.dataset.id;
            await viewAdmission(admissionId);
        }
    });
}

async function editAdmission(admissionId) {
    // Implementation for editing admission
    console.log('Edit admission:', admissionId);
    // This would open a modal or navigate to edit form
}

async function viewAdmission(admissionId) {
    // Implementation for viewing admission details
    console.log('View admission:', admissionId);
    // This would show detailed view of admission
}
