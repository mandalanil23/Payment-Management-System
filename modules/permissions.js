/* ═══════════════════════════════════════
   PERMISSION MANAGER MODULE
   ═══════════════════════════════════════ */

const DEFAULT_PERMISSIONS = {
  'Super Admin': {
    dashboard:     { view: true,  edit: true,  delete: true,  export: true  },
    invoices:      { view: true,  edit: true,  delete: true,  export: true  },
    payments:      { view: true,  edit: true,  delete: true,  export: true  },
    followups:     { view: true,  edit: true,  delete: true,  export: true  },
    customers:     { view: true,  edit: true,  delete: true,  export: true  },
    paymentCycle:  { view: true,  edit: true,  delete: true,  export: true  },
    employees:     { view: true,  edit: true,  delete: true,  export: true  },
    permissions:   { view: true,  edit: true,  delete: true,  export: true  },
    emailSettings: { view: true,  edit: true,  delete: true,  export: true  },
    adminPanel:    { view: true,  edit: true,  delete: true,  export: true  },
  },
  'Admin': {
    dashboard:     { view: true,  edit: true,  delete: false, export: true  },
    invoices:      { view: true,  edit: true,  delete: true,  export: true  },
    payments:      { view: true,  edit: true,  delete: false, export: true  },
    followups:     { view: true,  edit: true,  delete: true,  export: true  },
    customers:     { view: true,  edit: true,  delete: false, export: true  },
    paymentCycle:  { view: true,  edit: false, delete: false, export: true  },
    employees:     { view: true,  edit: true,  delete: false, export: false },
    permissions:   { view: true,  edit: false, delete: false, export: false },
    emailSettings: { view: true,  edit: true,  delete: false, export: false },
    adminPanel:    { view: false, edit: false, delete: false, export: false },
  },
  'Manager': {
    dashboard:     { view: true,  edit: false, delete: false, export: true  },
    invoices:      { view: true,  edit: true,  delete: false, export: true  },
    payments:      { view: true,  edit: true,  delete: false, export: true  },
    followups:     { view: true,  edit: true,  delete: false, export: true  },
    customers:     { view: true,  edit: true,  delete: false, export: true  },
    paymentCycle:  { view: true,  edit: false, delete: false, export: true  },
    employees:     { view: true,  edit: false, delete: false, export: false },
    permissions:   { view: false, edit: false, delete: false, export: false },
    emailSettings: { view: false, edit: false, delete: false, export: false },
    adminPanel:    { view: false, edit: false, delete: false, export: false },
  },
  'Executive': {
    dashboard:     { view: true,  edit: false, delete: false, export: false },
    invoices:      { view: true,  edit: true,  delete: false, export: false },
    payments:      { view: true,  edit: true,  delete: false, export: false },
    followups:     { view: true,  edit: true,  delete: false, export: false },
    customers:     { view: true,  edit: false, delete: false, export: false },
    paymentCycle:  { view: true,  edit: false, delete: false, export: false },
    employees:     { view: false, edit: false, delete: false, export: false },
    permissions:   { view: false, edit: false, delete: false, export: false },
    emailSettings: { view: false, edit: false, delete: false, export: false },
    adminPanel:    { view: false, edit: false, delete: false, export: false },
  },
  'Viewer': {
    dashboard:     { view: true,  edit: false, delete: false, export: false },
    invoices:      { view: true,  edit: false, delete: false, export: false },
    payments:      { view: true,  edit: false, delete: false, export: false },
    followups:     { view: true,  edit: false, delete: false, export: false },
    customers:     { view: true,  edit: false, delete: false, export: false },
    paymentCycle:  { view: true,  edit: false, delete: false, export: false },
    employees:     { view: false, edit: false, delete: false, export: false },
    permissions:   { view: false, edit: false, delete: false, export: false },
    emailSettings: { view: false, edit: false, delete: false, export: false },
    adminPanel:    { view: false, edit: false, delete: false, export: false },
  },
};

// Load saved perms from localStorage or use defaults
function getPermissions() {
  try {
    const saved = localStorage.getItem('jainco_perms');
    return saved ? JSON.parse(saved) : DEFAULT_PERMISSIONS;
  } catch(e) { return DEFAULT_PERMISSIONS; }
}

function savePermissions(perms) {
  localStorage.setItem('jainco_perms', JSON.stringify(perms));
  showToast('Permissions saved!', 'success');
}

function renderPermissions(container) {
  const perms = getPermissions();
  const roles = Object.keys(DEFAULT_PERMISSIONS);
  const modules = [
    { key: 'dashboard',    label: 'Dashboard' },
    { key: 'invoices',     label: 'Invoices' },
    { key: 'payments',     label: 'Payments' },
    { key: 'followups',    label: 'Follow Ups' },
    { key: 'customers',    label: 'Customers' },
    { key: 'paymentCycle', label: 'Payment Cycle' },
    { key: 'employees',    label: 'Employees' },
    { key: 'permissions',  label: 'Permissions' },
    { key: 'emailSettings',label: 'Email Settings' },
    { key: 'adminPanel',   label: 'Admin Panel' },
  ];
  const actions = ['view', 'edit', 'delete', 'export'];

  container.innerHTML = `
    <div class="section-header">
      <div><h2>Permission Manager</h2><p>Configure role-based access control for your team</p></div>
      <div class="actions">
        <button class="btn btn-outline" onclick="resetPermissions()">
          <i class="fa-solid fa-rotate-left"></i> Reset Defaults
        </button>
        <button class="btn btn-primary" onclick="saveAllPermissions()">
          <i class="fa-solid fa-floppy-disk"></i> Save Permissions
        </button>
      </div>
    </div>

    <!-- Role Cards -->
    <div class="kpi-grid mb-24">
      ${roles.map(role => {
        const emp = AppState.data.employees.filter(e => e.role === role).length;
        const colors = { 'Super Admin':'purple','Admin':'blue','Manager':'green','Executive':'orange','Viewer':'red' };
        return `<div class="kpi-card">
          <div class="kpi-icon ${colors[role] || 'blue'}"><i class="fa-solid fa-shield-halved"></i></div>
          <div>
            <div class="kpi-value">${emp}</div>
            <div class="kpi-label">${role}</div>
            <div style="font-size:11px;color:var(--text-muted)">user${emp !== 1 ? 's' : ''} assigned</div>
          </div>
        </div>`;
      }).join('')}
    </div>

    <!-- Permission Matrix -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">Permission Matrix</div>
        <div class="card-subtitle">Toggle each cell to grant/revoke access</div>
      </div>
      <div style="overflow-x:auto">
        <table class="perm-table" style="min-width:900px">
          <thead>
            <tr>
              <th style="text-align:left;min-width:140px">Module</th>
              ${roles.map(role => `<th colspan="4" style="text-align:center;border-left:2px solid var(--border)">${role}</th>`).join('')}
            </tr>
            <tr style="background:var(--bg-tertiary)">
              <th style="text-align:left">Action →</th>
              ${roles.map(() => actions.map(a =>
                `<th style="font-size:10px;padding:6px 4px">${a.charAt(0).toUpperCase() + a.slice(1)}</th>`
              ).join('')).join('')}
            </tr>
          </thead>
          <tbody>
            ${modules.map(mod => `
              <tr>
                <td style="font-weight:600;font-size:13px">${mod.label}</td>
                ${roles.map(role => actions.map(action => {
                  const checked = perms[role]?.[mod.key]?.[action] ?? false;
                  const isSuper = role === 'Super Admin';
                  return `<td style="text-align:center">
                    <label class="toggle-switch" title="${role} — ${mod.label} — ${action}">
                      <input type="checkbox" id="perm-${role.replace(/\s+/g,'-')}-${mod.key}-${action}"
                        ${checked ? 'checked' : ''}
                        ${isSuper ? 'disabled' : ''}
                        onchange="updatePermMatrix('${role}','${mod.key}','${action}',this.checked)">
                      <span class="toggle-slider"></span>
                    </label>
                  </td>`;
                }).join('')).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="card-footer">
        <div style="display:flex;align-items:center;gap:16px;font-size:12px;color:var(--text-muted)">
          <span><i class="fa-solid fa-lock" style="margin-right:4px"></i>Super Admin always has full access (locked)</span>
          <span><i class="fa-solid fa-info-circle" style="margin-right:4px"></i>Changes take effect after Save</span>
        </div>
      </div>
    </div>

    <!-- Role Detail Cards -->
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;margin-top:20px">
      ${roles.map(role => {
        const moduleCount = modules.filter(m => perms[role]?.[m.key]?.view).length;
        const editCount = modules.filter(m => perms[role]?.[m.key]?.edit).length;
        return `
          <div class="card">
            <div class="card-body">
              <div style="font-size:15px;font-weight:700;margin-bottom:8px">${role}</div>
              <div style="font-size:13px;color:var(--text-secondary);margin-bottom:4px">
                <i class="fa-solid fa-eye" style="margin-right:6px;color:var(--accent)"></i>
                Can view ${moduleCount} of ${modules.length} modules
              </div>
              <div style="font-size:13px;color:var(--text-secondary)">
                <i class="fa-solid fa-pen" style="margin-right:6px;color:var(--success)"></i>
                Can edit ${editCount} of ${modules.length} modules
              </div>
              <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:4px">
                ${modules.filter(m => perms[role]?.[m.key]?.view).map(m =>
                  `<span class="badge badge-info" style="font-size:9px;padding:2px 6px">${m.label}</span>`
                ).join('')}
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

let permChanges = {};

function updatePermMatrix(role, module, action, value) {
  if (!permChanges[role]) permChanges[role] = {};
  if (!permChanges[role][module]) permChanges[role][module] = {};
  permChanges[role][module][action] = value;
}

function saveAllPermissions() {
  const current = getPermissions();
  // Merge changes
  Object.keys(permChanges).forEach(role => {
    Object.keys(permChanges[role]).forEach(mod => {
      if (!current[role]) current[role] = {};
      if (!current[role][mod]) current[role][mod] = {};
      Object.assign(current[role][mod], permChanges[role][mod]);
    });
  });
  savePermissions(current);
  permChanges = {};
}

function resetPermissions() {
  confirmAction('Reset all permissions to default values?', () => {
    localStorage.removeItem('jainco_perms');
    permChanges = {};
    showToast('Permissions reset to defaults', 'success');
    navigate('permission-manager');
  });
}
