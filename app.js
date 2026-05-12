/**
 * CareSync - Professional Hospital Management System
 * Core Logic & Content Rendering
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- AUTHENTICATION ---
    const user = JSON.parse(localStorage.getItem('hms_user'));
    if (!user || !user.loggedIn) {
        window.location.href = 'login.html';
        return;
    }

    // --- DOM REFERENCES ---
    const mainContent = document.getElementById('mainContent');
    const logoutBtn = document.getElementById('logoutBtn');
    const toastContainer = document.getElementById('toastContainer');
    const modalContainer = document.getElementById('modalContainer');

    // --- DATA MANAGEMENT ---
    const store = {
        get(key) { return JSON.parse(localStorage.getItem(`hms_${key}`)) || []; },
        save(key, data) { localStorage.setItem(`hms_${key}`, JSON.stringify(data)); }
    };

    // --- INITIALIZE SAMPLE DATA ---
    function initData() {
        if (store.get('patients').length === 0) {
            store.save('patients', [
                { id: 1, name: 'Jonathan Reeves', age: 45, blood: 'O+', diagnosis: 'Post-op Recovery', status: 'Inpatient' },
                { id: 2, name: 'Alice Thompson', age: 29, blood: 'A-', diagnosis: 'Annual Checkup', status: 'Outpatient' },
                { id: 3, name: 'Robert Vance', age: 62, blood: 'B+', diagnosis: 'Cardiac Observation', status: 'Inpatient' }
            ]);
        }
        if (store.get('beds').length === 0) {
            const beds = [];
            for (let i = 1; i <= 12; i++) {
                beds.push({ id: i, status: i % 4 === 0 ? 'Occupied' : 'Available' });
            }
            store.save('beds', beds);
        }
    }
    initData();

    // --- TOAST NOTIFICATIONS ---
    window.showToast = (msg, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> <span>${msg}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    };

    // --- ROLE CONFIGURATION ---
    const rolePermissions = {
        'Admin': ['dashboard', 'patients', 'doctors', 'appointments', 'billing', 'wards'],
        'Doctor': ['dashboard', 'patients', 'appointments', 'wards'],
        'Receptionist': ['dashboard', 'patients', 'appointments', 'billing']
    };

    // --- SIDEBAR INITIALIZATION ---
    function initSidebar() {
        const sidebarMenu = document.querySelector('.sidebar-menu');
        const allowedSections = rolePermissions[user.role] || ['dashboard'];
        
        const allLinks = {
            'dashboard': { icon: 'th-large', label: 'Dashboard' },
            'patients': { icon: 'user-injured', label: 'Patients' },
            'doctors': { icon: 'user-md', label: 'Doctors' },
            'appointments': { icon: 'calendar-alt', label: 'Appointments' },
            'billing': { icon: 'file-invoice-dollar', label: 'Billing' },
            'wards': { icon: 'bed', label: 'Ward Control' }
        };

        let menuHtml = '';
        allowedSections.forEach(section => {
            const item = allLinks[section];
            menuHtml += `
                <a href="#${section}" class="nav-item ${section === 'dashboard' ? 'active' : ''}" data-section="${section}">
                    <i class="fas fa-${item.icon}"></i>
                    <span>${item.label}</span>
                </a>
            `;
        });
        sidebarMenu.innerHTML = menuHtml;

        // Re-attach listeners to new links
        document.querySelectorAll('.nav-item[data-section]').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                navigateTo(item.dataset.section);
            });
        });
    }
    initSidebar();

    // --- NAVIGATION ---
    function navigateTo(section) {
        document.querySelectorAll('.nav-item[data-section]').forEach(item => {
            item.classList.toggle('active', item.dataset.section === section);
        });
        renderSection(section);
    }

    function renderSection(section) {
        mainContent.innerHTML = '<div style="display:flex; justify-content:center; padding: 100px;"><i class="fas fa-spinner fa-spin fa-2x" style="color: var(--primary);"></i></div>';
        
        setTimeout(() => {
            switch (section) {
                case 'dashboard': renderDashboard(); break;
                case 'patients': renderPatients(); break;
                case 'doctors': renderDoctors(); break;
                case 'wards': renderWards(); break;
                case 'appointments': renderAppointments(); break;
                case 'billing': renderBilling(); break;
                default: renderDashboard();
            }
        }, 300);
    }

    // --- DOCTORS ---
    function renderDoctors() {
        const doctors = [
            { id: 1, name: 'Dr. Sarah Connor', specialty: 'Cardiology', availability: '9 AM - 5 PM', email: 'sc@caresync.com' },
            { id: 2, name: 'Dr. Gregory House', specialty: 'Diagnostics', availability: '10 AM - 4 PM', email: 'house@caresync.com' },
            { id: 3, name: 'Dr. Meredith Grey', specialty: 'General Surgery', availability: '8 AM - 8 PM', email: 'grey@caresync.com' },
            { id: 4, name: 'Dr. Shaun Murphy', specialty: 'Pediatrics', availability: '9 AM - 6 PM', email: 'murphy@caresync.com' }
        ];

        mainContent.innerHTML = `
            <div class="content-header">
                <h2>Medical Specialists</h2>
                <button class="btn-primary" style="width:auto; padding: 10px 20px;">+ Add Doctor</button>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px;">
                ${doctors.map(d => `
                    <div class="data-card" style="padding: 24px; text-align: center;">
                        <div style="width: 80px; height: 80px; background: var(--primary-light); border-radius: 50%; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center; font-size: 32px; color: var(--primary);">
                            <i class="fas fa-user-md"></i>
                        </div>
                        <h4 style="font-size: 18px; margin-bottom: 4px;">${d.name}</h4>
                        <p style="color: var(--primary); font-size: 14px; font-weight: 600; margin-bottom: 16px;">${d.specialty}</p>
                        
                        <div style="display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--border); padding-top: 16px; text-align: left;">
                            <div style="font-size: 13px; color: var(--text-secondary);">
                                <i class="fas fa-clock" style="margin-right: 8px; width: 14px;"></i> ${d.availability}
                            </div>
                            <div style="font-size: 13px; color: var(--text-secondary);">
                                <i class="fas fa-envelope" style="margin-right: 8px; width: 14px;"></i> ${d.email}
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // --- BILLING ---
    function renderBilling() {
        const invoices = [
            { id: '1002', patient: 'Jonathan Reeves', amount: 1250, date: '2024-05-12', status: 'Paid' },
            { id: '1003', patient: 'Alice Thompson', amount: 450, date: '2024-05-11', status: 'Pending' },
            { id: '1004', patient: 'Robert Vance', amount: 8900, date: '2024-05-10', status: 'Settle' }
        ];

        mainContent.innerHTML = `
            <div class="content-header">
                <h2>Financial Records</h2>
                <button class="btn-primary" style="width:auto; padding: 10px 20px;">Generate New Invoice</button>
            </div>
            <div class="data-card">
                <div class="table-wrapper">
                    <table class="styled-table">
                        <thead>
                            <tr>
                                <th>Invoice ID</th>
                                <th>Patient Name</th>
                                <th>Billing Date</th>
                                <th>Total Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${invoices.map(inv => `
                                <tr>
                                    <td>#INV-${inv.id}</td>
                                    <td><strong>${inv.patient}</strong></td>
                                    <td>${inv.date}</td>
                                    <td><strong>$${inv.amount.toLocaleString()}</strong></td>
                                    <td><span class="badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-warning'}">${inv.status}</span></td>
                                    <td>
                                        <button onclick="window.printInvoice()" style="color:var(--primary); background:none; border:none; cursor:pointer; margin-right: 12px;"><i class="fas fa-print"></i></button>
                                        <button style="color:var(--secondary); background:none; border:none; cursor:pointer;"><i class="fas fa-envelope"></i></button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    // --- APPOINTMENTS ---
    function renderAppointments() {
        const apps = [
            { patient: 'Jonathan Reeves', doctor: 'Dr. Sarah Connor', date: '2024-05-20', time: '10:30 AM', status: 'Scheduled' },
            { patient: 'Alice Thompson', doctor: 'Dr. Shaun Murphy', date: '2024-05-21', time: '02:00 PM', status: 'Scheduled' }
        ];

        mainContent.innerHTML = `
            <div class="content-header">
                <h2>Appointment Schedule</h2>
                <button class="btn-primary" style="width:auto; padding: 10px 20px;">Book New</button>
            </div>
            <div class="data-card">
                <div class="table-wrapper">
                    <table class="styled-table">
                        <thead>
                            <tr>
                                <th>Patient</th>
                                <th>Doctor</th>
                                <th>Date & Time</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${apps.map(a => `
                                <tr>
                                    <td><strong>${a.patient}</strong></td>
                                    <td>${a.doctor}</td>
                                    <td>${a.date} | ${a.time}</td>
                                    <td><span class="badge badge-success">${a.status}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    // --- DASHBOARD ---
    function renderDashboard() {
        const pts = store.get('patients');
        const beds = store.get('beds');
        
        mainContent.innerHTML = `
            <div class="content-header">
                <h2>Dashboard Overview</h2>
                <div class="user-info" style="font-size:14px; color:var(--text-secondary);">
                    Welcome back, <strong>Admin</strong> <span class="badge badge-success">Live</span>
                </div>
            </div>

            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon blue"><i class="fas fa-users"></i></div>
                    <div>
                        <div class="stat-value">${pts.length}</div>
                        <div class="stat-label">Total Patients</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon green"><i class="fas fa-bed"></i></div>
                    <div>
                        <div class="stat-value">${beds.filter(b => b.status === 'Available').length}</div>
                        <div class="stat-label">Available Beds</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon purple"><i class="fas fa-calendar-check"></i></div>
                    <div>
                        <div class="stat-value">8</div>
                        <div class="stat-label">Today's Appointments</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon orange"><i class="fas fa-clock"></i></div>
                    <div>
                        <div class="stat-value">3</div>
                        <div class="stat-label">Critical Alerts</div>
                    </div>
                </div>
            </div>

            <div class="grid-2-1">
                <div class="data-card">
                    <div class="card-header">
                        <span class="card-title">Patient Flux Analytics</span>
                    </div>
                    <div style="padding: 24px;">
                        <canvas id="fluxChart" height="120"></canvas>
                    </div>
                </div>
                <div class="data-card">
                    <div class="card-header">
                        <span class="card-title">System Activity</span>
                    </div>
                    <div style="padding: 20px;">
                        <div style="display:flex; gap:12px; margin-bottom:16px;">
                            <div style="width:8px; height:8px; border-radius:50%; background:var(--primary); margin-top:6px;"></div>
                            <div>
                                <p style="font-size:13px; font-weight:600;">Patient Admission</p>
                                <p style="font-size:12px; color:var(--text-secondary);">Jonathan Reeves assigned to Ward 4</p>
                            </div>
                        </div>
                        <div style="display:flex; gap:12px; margin-bottom:16px;">
                            <div style="width:8px; height:8px; border-radius:50%; background:var(--success); margin-top:6px;"></div>
                            <div>
                                <p style="font-size:13px; font-weight:600;">Billing Completed</p>
                                <p style="font-size:12px; color:var(--text-secondary);">Invoice #4402 settled by Alice T.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        initFluxChart();
    }

    function initFluxChart() {
        const ctx = document.getElementById('fluxChart').getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'],
                datasets: [{
                    label: 'Hospital Occupancy',
                    data: [65, 78, 85, 82, 90, 88, 75],
                    borderColor: '#0EA5E9',
                    backgroundColor: 'rgba(14, 165, 233, 0.05)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: { plugins: { legend: { display: false } }, scales: { y: { display: false } } }
        });
    }

    // --- PATIENTS ---
    function renderPatients() {
        const pts = store.get('patients');
        mainContent.innerHTML = `
            <div class="content-header">
                <h2>Patient Registry</h2>
                <button class="btn-primary" style="width:auto; padding: 10px 20px;" onclick="window.showPatientModal()">+ Register New Patient</button>
            </div>
            <div class="data-card">
                <div class="table-wrapper">
                    <table class="styled-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Age</th>
                                <th>Blood Group</th>
                                <th>Diagnosis</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${pts.map(p => `
                                <tr>
                                    <td><strong>${p.name}</strong></td>
                                    <td>${p.age}</td>
                                    <td><span class="badge" style="background:#F1F5F9; color:var(--text-primary);">${p.blood}</span></td>
                                    <td>${p.diagnosis}</td>
                                    <td><span class="badge ${p.status === 'Inpatient' ? 'badge-warning' : 'badge-success'}">${p.status}</span></td>
                                    <td>
                                        <button onclick="window.deletePatient(${p.id})" style="color:var(--danger); background:none; border:none; cursor:pointer;"><i class="fas fa-trash-alt"></i></button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    window.deletePatient = (id) => {
        if (confirm('Permanently remove this patient record?')) {
            const pts = store.get('patients').filter(p => p.id !== id);
            store.save('patients', pts);
            renderPatients();
            window.showToast('Patient record deleted.', 'error');
        }
    };

    // --- WARDS ---
    function renderWards() {
        const beds = store.get('beds');
        mainContent.innerHTML = `
            <div class="content-header">
                <h2>Ward Control Center</h2>
            </div>
            <div class="data-card">
                <div class="card-header">
                    <span class="card-title">Real-time Bed Occupancy</span>
                </div>
                <div class="beds-container">
                    ${beds.map(b => `
                        <div class="bed-box ${b.status.toLowerCase()}" onclick="window.toggleBed(${b.id})">
                            <i class="fas fa-bed"></i>
                            <span>BED-${b.id}</span>
                            <small style="font-size:9px; opacity:0.8;">${b.status}</small>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    window.toggleBed = (id) => {
        const beds = store.get('beds');
        const bed = beds.find(b => b.id === id);
        bed.status = bed.status === 'Available' ? 'Occupied' : 'Available';
        store.save('beds', beds);
        renderWards();
        window.showToast(`Bed #${id} is now ${bed.status}.`);
    };

    // --- LOGOUT ---
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('hms_user');
        window.location.href = 'login.html';
    });

    // Default load
    navigateTo('dashboard');
});
