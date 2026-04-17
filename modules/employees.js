/* ═══════════════════════════════════════
   EMPLOYEE MANAGEMENT MODULE
   ═══════════════════════════════════════ */

function renderEmployees(container) {
  const { employees } = AppState.data;

  container.innerHTML = `
    <div class="section-header">
      <div><h2>Employee Management</h2><p>Manage your team members, roles, and access</p></div>
      <div class="actions">
        <button class="btn btn-primary" onclick="showAddEmployeeModal()">
          <i class="fa-solid fa-user-plus"></i> Add Employee
        </button>
        <button class="btn btn-outline" onclick="exportCSV(AppState.data.employees,'employees.csv')">
          <i class="fa-solid fa-download"></i> Export
        </button>
      </div>
    </div>

    <!-- Stats -->
    <div class="kpi-grid mb-24" style="grid-template-columns:repeat(4,1fr)">
      <div class="kpi-card">
        <div class="kpi-icon blue"><i class="fa-solid fa-users"></i></div>
        <div><div class="kpi-value">${employees.length}</div><div class="kpi-label">Total Employees</div></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon green"><i class="fa-solid fa-circle-check"></i></div>
        <div><div class="kpi-value">${employees.filter(e=>e.status==='active').length}</div><div class="kpi-label">Active</div></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon orange"><i class="fa-solid fa-shield-halved"></i></div>
        <div><div class="kpi-value">${employees.filter(e=>['Super Admin','Admin'].includes(e.role)).length}</div><div class="kpi-label">Admins</div></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon purple"><i class="fa-solid fa-user-tie"></i></div>
        <div><div class="kpi-value">${[...new Set(employees.map(e=>e.dept))].length}</div><div class="kpi-label">Departments</div></div>
      </div>
    </div>

    <!-- Employee Cards Grid -->
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;margin-bottom:24px">
      ${employees.map(emp => {
        const initials = emp.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase();
        const roleColors = {
          'Super Admin': '#7c3aed', 'Admin': '#3b82f6', 'Manager': '#10b981',
          'Executive': '#f59e0b', 'Viewer': '#6b7280'
        };
        const roleColor = roleColors[emp.role] || '#6b7280';
        return `
          <div class="card" style="transition:transform 0.2s,box-shadow 0.2s" onmouseover="this.style.transform='translateY(-3px)';this.style.boxShadow='var(--shadow-md)'" onmouseout="this.style.transform='';this.style.boxShadow=''">
            <div class="card-body" style="display:flex;gap:16px;align-items:flex-start">
              <div style="width:52px;height:52px;border-radius:14px;background:${roleColor}22;color:${roleColor};font-weight:700;font-size:18px;display:flex;align-items:center;justify-content:center;flex-shrink:0">${initials}</div>
              <div style="flex:1;min-width:0">
                <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${emp.name}</div>
                <div style="font-size:12px;margin:2px 0">
                  <span style="background:${roleColor}22;color:${roleColor};padding:2px 8px;border-radius:10px;font-weight:600;font-size:11px">${emp.role}</span>
                </div>
                <div style="font-size:12px;color:var(--text-muted);margin-top:6px">${emp.dept}</div>
                <div style="font-size:12px;color:var(--text-muted)">${emp.email}</div>
                <div style="font-size:12px;color:var(--text-muted)">${emp.phone}</div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px">
                  ${statusBadge(emp.status)}
                  <div style="font-size:11px;color:var(--text-muted)">
                    <i class="fa-solid fa-clock" style="margin-right:3px"></i>
                    ${emp.lastLogin ? emp.lastLogin : 'Never logged in'}
                  </div>
                </div>
              </div>
            </div>
            <div class="card-footer" style="display:flex;gap:8px">
              <button class="btn btn-outline btn-sm" style="flex:1" onclick="showEditEmployeeModal('${emp.id}')">
                <i class="fa-solid fa-pen"></i> Edit
              </button>
              <button class="btn ${emp.status==='active'?'btn-danger':'btn-success'} btn-sm" onclick="toggleEmployeeStatus('${emp.id}')">
                <i class="fa-solid fa-${emp.status==='active'?'ban':'circle-check'}"></i>
                ${emp.status==='active'?'Deactivate':'Activate'}
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <!-- Employee Table -->
    <div class="card">
      <div class="card-header"><div class="card-title">All Employees</div></div>
      <div class="table-toolbar">
        <div class="table-search"><i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" id="emp-search" placeholder="Search employees..." oninput="filterTable('emp-search','emp-table')">
        </div>
      </div>
      ${buildTable(
        ['ID','Name','Role','Department','Email','Phone','Last Login','Status','Actions'],
        employees.map(emp => [
          `<span class="font-mono" style="font-size:11px">${emp.id}</span>`,
          `<span style="font-weight:600">${emp.name}</span>`,
          emp.role,
          emp.dept,
          emp.email,
          emp.phone,
          emp.lastLogin || '—',
          statusBadge(emp.status),
          `<div class="action-row">
            <button class="btn btn-outline btn-sm" onclick="showEditEmployeeModal('${emp.id}')"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-danger btn-sm" onclick="deleteEmployee('${emp.id}')"><i class="fa-solid fa-trash"></i></button>
          </div>`
        ])
      ).replace('<table', '<table id="emp-table"')}
    </div>
  `;
}

function showAddEmployeeModal(editId = null) {
  const e = editId ? AppState.data.employees.find(emp => emp.id === editId) : {};
  const isEdit = !!editId;
  showModal(isEdit ? 'Edit Employee' : 'Add New Employee',
    `<div class="form-row">
      <div class="form-group"><label class="form-label">Full Name *</label>
        <input type="text" class="form-control" id="ne-name" value="${e?.name || ''}" required></div>
      <div class="form-group"><label class="form-label">Role *</label>
        <select class="form-control" id="ne-role">
          ${['Super Admin','Admin','Manager','Executive','Viewer'].map(r => `<option value="${r}" ${e?.role===r?'selected':''}>${r}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Department *</label>
        <select class="form-control" id="ne-dept">
          ${['Management','Accounts','Finance','Sales','Operations','HR','IT'].map(d => `<option value="${d}" ${e?.dept===d?'selected':''}>${d}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label class="form-label">Status</label>
        <select class="form-control" id="ne-status">
          <option value="active" ${e?.status==='active'?'selected':''}>Active</option>
          <option value="inactive" ${e?.status==='inactive'?'selected':''}>Inactive</option>
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Email *</label>
        <input type="email" class="form-control" id="ne-email" value="${e?.email || ''}" required></div>
      <div class="form-group"><label class="form-label">Phone *</label>
        <input type="tel" class="form-control" id="ne-phone" value="${e?.phone || ''}" required></div>
    </div>`,
    `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="${isEdit ? `saveEditEmployee('${editId}')` : 'saveNewEmployee()'}">
       ${isEdit ? 'Update' : 'Add Employee'}
     </button>`,
    'modal-sm'
  );
}

function showEditEmployeeModal(id) { showAddEmployeeModal(id); }

function getEmployeeFormData() {
  return {
    name: document.getElementById('ne-name')?.value?.trim(),
    role: document.getElementById('ne-role')?.value,
    dept: document.getElementById('ne-dept')?.value,
    status: document.getElementById('ne-status')?.value,
    email: document.getElementById('ne-email')?.value?.trim(),
    phone: document.getElementById('ne-phone')?.value?.trim(),
  };
}

function saveNewEmployee() {
  const data = getEmployeeFormData();
  if (!data.name || !data.email || !data.phone) { showToast('Fill required fields', 'error'); return; }
  const lastNum = AppState.data.employees.length;
  data.id = `EMP-${String(lastNum + 1).padStart(3, '0')}`;
  data.lastLogin = null;
  saveData('employees', data);
  closeModal();
  showToast('Employee added!', 'success');
  navigate('employee-management');
}

function saveEditEmployee(id) {
  const data = getEmployeeFormData();
  if (!data.name) { showToast('Name is required', 'error'); return; }
  updateData('employees', id, data);
  closeModal();
  showToast('Employee updated!', 'success');
  navigate('employee-management');
}

function toggleEmployeeStatus(id) {
  const emp = AppState.data.employees.find(e => e.id === id);
  if (!emp) return;
  const newStatus = emp.status === 'active' ? 'inactive' : 'active';
  updateData('employees', id, { status: newStatus });
  showToast(`Employee ${newStatus === 'active' ? 'activated' : 'deactivated'}`, newStatus === 'active' ? 'success' : 'warning');
  navigate('employee-management');
}

function deleteEmployee(id) {
  confirmAction('Are you sure you want to delete this employee?', () => {
    deleteData('employees', id);
    showToast('Employee deleted', 'success');
    navigate('employee-management');
  });
}
