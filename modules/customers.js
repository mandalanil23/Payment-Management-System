/* ═══════════════════════════════════════
   CUSTOMERS MODULE
   ═══════════════════════════════════════ */

function renderCustomers(container) {
  const { customers } = AppState.data;

  container.innerHTML = `
    <div class="section-header">
      <div><h2>Customers</h2><p>Manage your customer database</p></div>
      <div class="actions">
        <button class="btn btn-primary" onclick="showAddCustomerModal()">
          <i class="fa-solid fa-user-plus"></i> Add Customer
        </button>
        <button class="btn btn-outline" onclick="exportCSV(AppState.data.customers,'customers.csv')">
          <i class="fa-solid fa-download"></i> Export
        </button>
      </div>
    </div>

    <!-- Customer Stats -->
    <div class="kpi-grid mb-24" style="grid-template-columns:repeat(4,1fr)">
      <div class="kpi-card">
        <div class="kpi-icon blue"><i class="fa-solid fa-users"></i></div>
        <div><div class="kpi-value">${customers.length}</div><div class="kpi-label">Total Customers</div></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon green"><i class="fa-solid fa-circle-check"></i></div>
        <div><div class="kpi-value">${customers.filter(c=>c.status==='active').length}</div><div class="kpi-label">Active</div></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon orange"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div><div class="kpi-value">${customers.filter(c=>c.status==='at-risk').length}</div><div class="kpi-label">At Risk</div></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon red"><i class="fa-solid fa-ban"></i></div>
        <div><div class="kpi-value">${customers.filter(c=>c.status==='overdue').length}</div><div class="kpi-label">Overdue</div></div>
      </div>
    </div>

    <div class="card">
      <div class="table-toolbar">
        <div class="table-search"><i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" id="cust-search" placeholder="Search by name, company, email..." oninput="filterTable('cust-search','customers-table')">
        </div>
        <button class="filter-btn active" onclick="filterCustomers('all',this)">All</button>
        <button class="filter-btn" onclick="filterCustomers('active',this)">Active</button>
        <button class="filter-btn" onclick="filterCustomers('at-risk',this)">At Risk</button>
        <button class="filter-btn" onclick="filterCustomers('overdue',this)">Overdue</button>
      </div>

      <div class="table-wrap">
        <table id="customers-table">
          <thead><tr>
            <th>Customer</th><th>Company</th><th>Contact</th>
            <th>GSTIN</th><th>Credit Limit</th><th>Payment Terms</th>
            <th>Health</th><th>Actions</th>
          </tr></thead>
          <tbody>
            ${customers.map(c => {
              const custInvoices = AppState.data.invoices.filter(i => i.customerId === c.id);
              const totalRevenue = AppState.data.payments.filter(p => p.customerId === c.id).reduce((s,p) => s + Number(p.amount), 0);
              return `<tr data-status="${c.status}">
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <div style="width:36px;height:36px;border-radius:50%;background:var(--accent-light);color:var(--accent);font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;flex-shrink:0">
                      ${c.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
                    </div>
                    <div>
                      <div style="font-weight:600">${c.name}</div>
                      <div style="font-size:11px;color:var(--text-muted)">${totalRevenue > 0 ? '₹' + totalRevenue.toLocaleString('en-IN') + ' collected' : 'No payments yet'}</div>
                    </div>
                  </div>
                </td>
                <td>${c.company}</td>
                <td>
                  <div style="font-size:12.5px">${c.phone}</div>
                  <div style="font-size:11px;color:var(--text-muted)">${c.email}</div>
                </td>
                <td><span class="font-mono" style="font-size:11px">${c.gstin || '—'}</span></td>
                <td>${formatCurrency(c.creditLimit || 0)}</td>
                <td><span class="badge badge-info">Net ${c.paymentTerms || 30}</span></td>
                <td>${statusBadge(c.status)}</td>
                <td>
                  <div class="action-row">
                    <button class="btn btn-outline btn-sm" onclick="viewCustomerDetail('${c.id}')" title="View Detail">
                      <i class="fa-solid fa-eye"></i>
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="showEditCustomerModal('${c.id}')" title="Edit">
                      <i class="fa-solid fa-pen"></i>
                    </button>
                  </div>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function filterCustomers(status, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.querySelectorAll('#customers-table tbody tr[data-status]').forEach(row => {
    row.style.display = (status === 'all' || row.dataset.status === status) ? '' : 'none';
  });
}

function viewCustomerDetail(id) {
  const c = getCustomer(id);
  const invoices = AppState.data.invoices.filter(i => i.customerId === id);
  const payments = AppState.data.payments.filter(p => p.customerId === id);
  const followUps = AppState.data.followUps.filter(f => f.customerId === id);
  const totalBilled = invoices.reduce((s,i) => s + Number(i.total), 0);
  const totalPaid = payments.reduce((s,p) => s + Number(p.amount), 0);
  const outstanding = totalBilled - totalPaid;

  showModal(`Customer Profile — ${c.name}`,
    `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
      <div style="background:var(--bg-secondary);border-radius:10px;padding:14px">
        <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;margin-bottom:4px">Total Billed</div>
        <div style="font-size:20px;font-weight:700">${formatCurrency(totalBilled)}</div>
      </div>
      <div style="background:var(--success-light);border-radius:10px;padding:14px">
        <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;margin-bottom:4px">Total Collected</div>
        <div style="font-size:20px;font-weight:700;color:var(--success)">${formatCurrency(totalPaid)}</div>
      </div>
      <div style="background:var(--danger-light);border-radius:10px;padding:14px">
        <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;margin-bottom:4px">Outstanding</div>
        <div style="font-size:20px;font-weight:700;color:var(--danger)">${formatCurrency(outstanding)}</div>
      </div>
      <div style="background:var(--info-light);border-radius:10px;padding:14px">
        <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;margin-bottom:4px">Total Invoices</div>
        <div style="font-size:20px;font-weight:700">${invoices.length}</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px;margin-bottom:18px">
      <div><span style="color:var(--text-muted)">Phone:</span> ${c.phone}</div>
      <div><span style="color:var(--text-muted)">Email:</span> ${c.email}</div>
      <div><span style="color:var(--text-muted)">GSTIN:</span> <span class="font-mono">${c.gstin || 'N/A'}</span></div>
      <div><span style="color:var(--text-muted)">Terms:</span> Net ${c.paymentTerms} days</div>
      <div style="grid-column:span 2"><span style="color:var(--text-muted)">Address:</span> ${c.address || 'N/A'}</div>
    </div>
    <h4 style="font-size:13px;font-weight:700;margin-bottom:10px;color:var(--text-secondary)">Recent Invoices</h4>
    <div class="table-wrap" style="max-height:200px;overflow-y:auto">
      <table>
        <thead><tr><th>Invoice</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
        <tbody>
          ${invoices.slice(-5).reverse().map(i => `<tr>
            <td class="font-mono" style="font-size:11px">${i.id}</td>
            <td>${formatDate(i.date)}</td>
            <td style="font-weight:600">${formatCurrency(i.total)}</td>
            <td>${statusBadge(i.status)}</td>
          </tr>`).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--text-muted)">No invoices</td></tr>'}
        </tbody>
      </table>
    </div>`,
    `<button class="btn btn-primary" onclick="closeModal()">Close</button>`,
    'modal-lg'
  );
}

function showAddCustomerModal(editId = null) {
  const c = editId ? getCustomer(editId) : {};
  const isEdit = !!editId;
  showModal(isEdit ? 'Edit Customer' : 'Add New Customer',
    `<div class="form-row">
      <div class="form-group"><label class="form-label">Full Name *</label>
        <input type="text" class="form-control" id="nc-name" value="${c.name || ''}" placeholder="Customer Name" required></div>
      <div class="form-group"><label class="form-label">Company *</label>
        <input type="text" class="form-control" id="nc-company" value="${c.company || ''}" placeholder="Company Name" required></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Phone *</label>
        <input type="tel" class="form-control" id="nc-phone" value="${c.phone || ''}" placeholder="9XXXXXXXXX" required></div>
      <div class="form-group"><label class="form-label">Email</label>
        <input type="email" class="form-control" id="nc-email" value="${c.email || ''}" placeholder="email@company.com"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">GSTIN</label>
        <input type="text" class="form-control font-mono" id="nc-gstin" value="${c.gstin || ''}" placeholder="27AABCX1234Y1Z1" maxlength="15"></div>
      <div class="form-group"><label class="form-label">Credit Limit (₹)</label>
        <input type="number" class="form-control" id="nc-credit" value="${c.creditLimit || ''}" placeholder="500000"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Payment Terms (days)</label>
        <select class="form-control" id="nc-terms">
          ${[7,15,30,45,60,90].map(d => `<option value="${d}" ${c.paymentTerms==d?'selected':''}>${d} days</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label class="form-label">Status</label>
        <select class="form-control" id="nc-status">
          <option value="active" ${c.status==='active'?'selected':''}>Active</option>
          <option value="at-risk" ${c.status==='at-risk'?'selected':''}>At Risk</option>
          <option value="overdue" ${c.status==='overdue'?'selected':''}>Overdue</option>
          <option value="inactive" ${c.status==='inactive'?'selected':''}>Inactive</option>
        </select>
      </div>
    </div>
    <div class="form-group"><label class="form-label">Address</label>
      <textarea class="form-control" id="nc-address" rows="2">${c.address || ''}</textarea>
    </div>`,
    `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="${isEdit ? `saveEditCustomer('${editId}')` : 'saveNewCustomer()'}">
       ${isEdit ? 'Update Customer' : 'Add Customer'}
     </button>`,
    'modal-sm'
  );
}

function showEditCustomerModal(id) { showAddCustomerModal(id); }

function getCustomerFormData() {
  return {
    name: document.getElementById('nc-name')?.value?.trim(),
    company: document.getElementById('nc-company')?.value?.trim(),
    phone: document.getElementById('nc-phone')?.value?.trim(),
    email: document.getElementById('nc-email')?.value?.trim(),
    gstin: document.getElementById('nc-gstin')?.value?.trim(),
    creditLimit: parseInt(document.getElementById('nc-credit')?.value) || 0,
    paymentTerms: parseInt(document.getElementById('nc-terms')?.value) || 30,
    status: document.getElementById('nc-status')?.value || 'active',
    address: document.getElementById('nc-address')?.value?.trim(),
  };
}

function saveNewCustomer() {
  const data = getCustomerFormData();
  if (!data.name || !data.company || !data.phone) { showToast('Fill required fields', 'error'); return; }
  const lastId = AppState.data.customers.length;
  data.id = `C${String(lastId + 1).padStart(3, '0')}`;
  saveData('customers', data);
  closeModal();
  showToast('Customer added successfully!', 'success');
  navigate('customers');
}

function saveEditCustomer(id) {
  const data = getCustomerFormData();
  if (!data.name || !data.company) { showToast('Fill required fields', 'error'); return; }
  updateData('customers', id, data);
  closeModal();
  showToast('Customer updated!', 'success');
  navigate('customers');
}
