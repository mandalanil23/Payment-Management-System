/* ═══════════════════════════════════════════════════════
   JAINCO PVT LTD — Core App (Router + State + Utilities)
   app.js v1.0
   ═══════════════════════════════════════════════════════ */

'use strict';

// ───────────── GLOBAL STATE ─────────────
const AppState = {
  currentPage: 'dashboard',
  currentUser: null,
  theme: localStorage.getItem('jainco_theme') || 'light',
  sidebarCollapsed: localStorage.getItem('jainco_sidebar') === 'true',
  data: {
    customers: [],
    invoices: [],
    payments: [],
    followUps: [],
    employees: [],
  },
  isApiConnected: false,
};

// ───────────── DATA LAYER ─────────────
async function loadData() {
  const apiUrl = CONFIG.SHEET_API_URL;
  if (apiUrl && apiUrl.length > 10) {
    try {
      const res = await fetch(`${apiUrl}?action=getAll`);
      const json = await res.json();
      if (json.success) {
        AppState.data = json.data;
        AppState.isApiConnected = true;
        showToast('Connected to Google Sheets ✓', 'success');
        return;
      }
    } catch (e) {
      console.warn('API not available, using dummy data');
    }
  }
  // Load dummy data
  AppState.data = {
    customers: [...DUMMY_DATA.customers],
    invoices: [...DUMMY_DATA.invoices],
    payments: [...DUMMY_DATA.payments],
    followUps: [...DUMMY_DATA.followUps],
    employees: [...DUMMY_DATA.employees],
  };
  // Persist to localStorage for offline CRUD
  saveLocal();
}

function saveLocal() {
  try {
    localStorage.setItem('jainco_data', JSON.stringify(AppState.data));
  } catch(e) {}
}

function loadLocal() {
  try {
    const d = localStorage.getItem('jainco_data');
    if (d) { AppState.data = JSON.parse(d); return true; }
  } catch(e) {}
  return false;
}

async function saveData(collection, record) {
  AppState.data[collection].push(record);
  saveLocal();
  if (AppState.isApiConnected) {
    try {
      await fetch(CONFIG.SHEET_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save', collection, record }),
      });
    } catch(e) { console.warn('Save to sheet failed'); }
  }
}

async function updateData(collection, id, updates) {
  const idx = AppState.data[collection].findIndex(r => r.id === id);
  if (idx > -1) {
    AppState.data[collection][idx] = { ...AppState.data[collection][idx], ...updates };
    saveLocal();
  }
}

function deleteData(collection, id) {
  AppState.data[collection] = AppState.data[collection].filter(r => r.id !== id);
  saveLocal();
}

// ───────────── ROUTER ─────────────
const PAGE_REGISTRY = {
  'dashboard':           { title: 'Dashboard',          subtitle: 'Welcome back! Here\'s your business overview.', render: renderDashboard },
  'invoice-entry':       { title: 'Invoice Entry',      subtitle: 'Create and manage invoices.', render: renderInvoiceEntry },
  'payment-received':    { title: 'Payment Received',   subtitle: 'Log and track incoming payments.', render: renderPayments },
  'follow-ups':          { title: 'Follow Ups',         subtitle: 'Manage active payment follow-ups.', render: renderFollowUps },
  'upcoming-followups':  { title: 'Upcoming Follow Ups',subtitle: 'Calendar view of scheduled follow-ups.', render: renderUpcomingFollowUps },
  'followup-history':    { title: 'Follow Up History',  subtitle: 'Complete log of all follow-up activity.', render: renderFollowUpHistory },
  'customers':           { title: 'Customers',          subtitle: 'Manage your customer master list.', render: renderCustomers },
  'payment-cycle':       { title: 'Payment Cycle',      subtitle: 'Aging analysis and cash flow insights.', render: renderPaymentCycle },
  'employee-management': { title: 'Employee Management',subtitle: 'Manage your team members and roles.', render: renderEmployees },
  'permission-manager':  { title: 'Permission Manager', subtitle: 'Configure role-based access control.', render: renderPermissions },
  'email-settings':      { title: 'Email Settings',     subtitle: 'Configure email templates and notifications.', render: renderEmailSettings },
  'my-profile':          { title: 'My Profile',         subtitle: 'Manage your account and preferences.', render: renderProfile },
  'admin-panel':         { title: 'Admin Panel',        subtitle: 'Company settings and system configuration.', render: renderAdminPanel },
};

function navigate(page) {
  if (!PAGE_REGISTRY[page]) return;
  AppState.currentPage = page;

  // Update nav items
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });

  // Update page title
  const meta = PAGE_REGISTRY[page];
  document.getElementById('page-title').textContent = meta.title;
  document.getElementById('page-subtitle').textContent = meta.subtitle;

  // Render content
  const container = document.getElementById('page-content');
  container.innerHTML = '';
  container.className = 'page-enter';
  meta.render(container);

  // Update hash
  location.hash = page;

  // Update followup badge
  updateBadges();
}

function updateBadges() {
  const overdue = AppState.data.followUps.filter(f =>
    (f.status === 'overdue' || f.status === 'pending') && f.status !== 'done'
  ).length;
  const badge = document.getElementById('badge-followups');
  if (badge) {
    badge.textContent = overdue;
    badge.style.display = overdue > 0 ? 'inline-block' : 'none';
  }
}

// ───────────── THEME ─────────────
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  AppState.theme = theme;
  localStorage.setItem('jainco_theme', theme);

  document.querySelectorAll('.theme-option').forEach(el => {
    el.classList.toggle('selected', el.dataset.theme === theme);
  });

  // Refresh charts if on dashboard
  if (AppState.currentPage === 'dashboard') {
    setTimeout(() => navigate('dashboard'), 50);
  }
}

// ───────────── SIDEBAR ─────────────
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const isMobile = window.innerWidth <= 768;
  if (isMobile) {
    sidebar.classList.toggle('mobile-open');
  } else {
    AppState.sidebarCollapsed = !AppState.sidebarCollapsed;
    sidebar.classList.toggle('collapsed', AppState.sidebarCollapsed);
    localStorage.setItem('jainco_sidebar', AppState.sidebarCollapsed);
  }
}

// ───────────── UTILITIES ─────────────

// Format Indian currency
function formatCurrency(amount) {
  return CONFIG.COMPANY.currency + ' ' + Number(amount).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  });
}

// Format date
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Days difference
function daysDiff(dateStr) {
  const today = new Date();
  const d = new Date(dateStr);
  return Math.floor((d - today) / (1000 * 60 * 60 * 24));
}

// Status badge HTML
function statusBadge(status) {
  const map = {
    'paid':     ['badge-success', 'Paid'],
    'pending':  ['badge-warning', 'Pending'],
    'overdue':  ['badge-danger',  'Overdue'],
    'draft':    ['badge-secondary','Draft'],
    'sent':     ['badge-info',    'Sent'],
    'done':     ['badge-success', 'Done'],
    'upcoming': ['badge-info',    'Upcoming'],
    'active':   ['badge-success', 'Active'],
    'inactive': ['badge-secondary','Inactive'],
    'at-risk':  ['badge-warning', 'At Risk'],
    'good':     ['badge-success', 'Good'],
  };
  const [cls, label] = map[status] || ['badge-secondary', status];
  return `<span class="badge ${cls}">${label}</span>`;
}

// Generate ID
function genId(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

// Get customer by id
function getCustomer(id) {
  return AppState.data.customers.find(c => c.id === id) || { name: 'Unknown', company: '' };
}

// Get invoice by id
function getInvoice(id) {
  return AppState.data.invoices.find(i => i.id === id) || { id, total: 0 };
}

// Paid amount for invoice
function paidAmount(invoiceId) {
  return AppState.data.payments
    .filter(p => p.invoiceId === invoiceId)
    .reduce((s, p) => s + Number(p.amount), 0);
}

// Balance for invoice
function balanceAmount(invoiceId) {
  const inv = getInvoice(invoiceId);
  return Number(inv.total || 0) - paidAmount(invoiceId);
}

// ───────────── TOAST ─────────────
function showToast(message, type = 'info', duration = 3500) {
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' };
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ───────────── MODAL ─────────────
function showModal(title, bodyHtml, footerHtml = '', size = '') {
  closeModal();
  const container = document.getElementById('modal-container');
  container.innerHTML = `
    <div class="modal-overlay" id="activeModal">
      <div class="modal ${size}">
        <div class="modal-header">
          <span class="modal-title">${title}</span>
          <button class="modal-close" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    </div>
  `;
  requestAnimationFrame(() => {
    document.getElementById('activeModal').classList.add('open');
  });
}

function closeModal() {
  const modal = document.getElementById('activeModal');
  if (modal) {
    modal.classList.remove('open');
    setTimeout(() => { document.getElementById('modal-container').innerHTML = ''; }, 250);
  }
}

// ───────────── TABLE HELPERS ─────────────
function buildTable(headers, rows, emptyMsg = 'No records found') {
  if (!rows || rows.length === 0) {
    return `<div class="empty-state">
      <div class="empty-icon"><i class="fa-solid fa-inbox"></i></div>
      <h3>No Records Found</h3>
      <p>${emptyMsg}</p>
    </div>`;
  }
  const ths = headers.map(h => `<th>${h}</th>`).join('');
  const trs = rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('');
  return `<div class="table-wrap"><table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
}

// Simple search filter
function filterTable(inputId, tableId) {
  const q = document.getElementById(inputId)?.value?.toLowerCase() || '';
  const rows = document.querySelectorAll(`#${tableId} tbody tr`);
  rows.forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

// Export to CSV
function exportCSV(data, filename) {
  if (!data || data.length === 0) { showToast('No data to export', 'warning'); return; }
  const keys = Object.keys(data[0]);
  const csv = [keys.join(','), ...data.map(row => keys.map(k => `"${row[k] ?? ''}"`).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename || 'export.csv';
  a.click();
  showToast('CSV exported successfully', 'success');
}

// Confirm dialog
function confirmAction(message, onConfirm) {
  showModal(
    'Confirm Action',
    `<div style="text-align:center;padding:20px 0">
      <div style="font-size:48px;color:var(--warning);margin-bottom:16px"><i class="fa-solid fa-triangle-exclamation"></i></div>
      <p style="font-size:15px;color:var(--text-primary)">${message}</p>
    </div>`,
    `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
     <button class="btn btn-danger" onclick="closeModal();(${onConfirm.toString()})()">Confirm</button>`,
    'modal-sm'
  );
}

// ───────────── INIT ─────────────
async function init() {
  // Apply saved theme
  applyTheme(AppState.theme);

  // Apply sidebar state
  if (AppState.sidebarCollapsed) {
    document.getElementById('sidebar').classList.add('collapsed');
  }

  // Set current user
  AppState.currentUser = DUMMY_DATA.employees[0];
  const name = AppState.currentUser.name;
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  document.getElementById('sidebar-avatar').textContent = initials;
  document.getElementById('sidebar-name').textContent = name;
  document.getElementById('sidebar-role').textContent = AppState.currentUser.role;
  document.getElementById('nav-avatar').textContent = initials;
  document.getElementById('nav-username').textContent = name;
  document.getElementById('nav-role').textContent = AppState.currentUser.role;

  // Load data
  await loadData();

  // Bind sidebar nav
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.addEventListener('click', () => {
      navigate(item.dataset.page);
      if (window.innerWidth <= 768) {
        document.getElementById('sidebar').classList.remove('mobile-open');
      }
    });
  });

  // Sidebar toggle
  document.getElementById('sidebarToggle').addEventListener('click', toggleSidebar);

  // Theme switcher
  document.getElementById('themeToggleBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('themeDropdown').classList.toggle('open');
  });
  document.querySelectorAll('.theme-option').forEach(opt => {
    opt.addEventListener('click', () => {
      applyTheme(opt.dataset.theme);
      document.getElementById('themeDropdown').classList.remove('open');
    });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.theme-switcher-wrap')) {
      document.getElementById('themeDropdown').classList.remove('open');
    }
  });

  // Global search
  document.getElementById('globalSearch').addEventListener('input', (e) => {
    const q = e.target.value.trim();
    if (q.length < 2) return;
    // Simple: navigate to customers with search
    if (AppState.currentPage !== 'customers') navigate('customers');
    setTimeout(() => {
      const input = document.getElementById('cust-search');
      if (input) { input.value = q; filterTable('cust-search', 'customers-table'); }
    }, 100);
  });

  // User avatar click → profile
  document.getElementById('navUser').addEventListener('click', () => navigate('my-profile'));

  // Handle hash routing
  const hash = location.hash.replace('#', '');
  const page = PAGE_REGISTRY[hash] ? hash : 'dashboard';
  navigate(page);

  // Update badges
  updateBadges();
}

// Start app
document.addEventListener('DOMContentLoaded', init);
