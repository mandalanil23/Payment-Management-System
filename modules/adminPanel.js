/* ═══════════════════════════════════════
   ADMIN PANEL MODULE
   ═══════════════════════════════════════ */

function renderAdminPanel(container) {
  const co = CONFIG.COMPANY;
  const inv = CONFIG.INVOICE;

  container.innerHTML = `
    <div class="section-header">
      <div><h2>Admin Panel</h2><p>System configuration and company settings</p></div>
    </div>

    <div class="grid-2">
      <!-- Company Settings -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fa-solid fa-building" style="color:var(--accent);margin-right:8px"></i>Company Settings</div>
        </div>
        <div class="card-body">
          <!-- Logo Upload -->
          <div class="form-group">
            <label class="form-label">Company Logo</label>
            <div style="display:flex;align-items:center;gap:16px;padding:16px;border:2px dashed var(--border);border-radius:10px;cursor:pointer"
              onclick="document.getElementById('logo-upload').click()">
              <div id="logo-preview" style="width:56px;height:56px;border-radius:10px;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;color:#fff;font-style:italic">J</div>
              <div>
                <div style="font-weight:600;font-size:13px">Upload Logo</div>
                <div style="font-size:11.5px;color:var(--text-muted)">PNG, JPG, SVG • Max 2MB</div>
              </div>
              <input type="file" id="logo-upload" accept="image/*" style="display:none" onchange="handleLogoUpload(this)">
            </div>
          </div>

          <div class="form-group"><label class="form-label">Company Name *</label>
            <input type="text" class="form-control" id="co-name" value="${co.name}">
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">GSTIN</label>
              <input type="text" class="form-control font-mono" id="co-gstin" value="${co.gstin}" maxlength="15">
            </div>
            <div class="form-group"><label class="form-label">Phone</label>
              <input type="text" class="form-control" id="co-phone" value="${co.phone}">
            </div>
          </div>
          <div class="form-group"><label class="form-label">Email</label>
            <input type="email" class="form-control" id="co-email" value="${co.email}">
          </div>
          <div class="form-group"><label class="form-label">Website</label>
            <input type="url" class="form-control" id="co-website" value="${co.website || ''}">
          </div>
          <div class="form-group"><label class="form-label">Address</label>
            <textarea class="form-control" id="co-address" rows="3">${co.address}</textarea>
          </div>
          <button class="btn btn-primary" onclick="saveCompanySettings()">
            <i class="fa-solid fa-floppy-disk"></i> Save Company Settings
          </button>
        </div>
      </div>

      <!-- Invoice Settings -->
      <div style="display:flex;flex-direction:column;gap:20px">
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-file-invoice" style="color:var(--accent);margin-right:8px"></i>Invoice Settings</div>
          </div>
          <div class="card-body">
            <div class="form-row">
              <div class="form-group"><label class="form-label">Invoice Prefix</label>
                <input type="text" class="form-control font-mono" id="inv-prefix" value="${inv.prefix}" placeholder="INV">
                <div class="form-hint">e.g. JCO → JCO-1001</div>
              </div>
              <div class="form-group"><label class="form-label">Starting Number</label>
                <input type="number" class="form-control" id="inv-start" value="${inv.startNumber}" min="1">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Default Due Days</label>
                <select class="form-control" id="inv-due-days">
                  ${[7,15,30,45,60,90].map(d => `<option value="${d}" ${inv.defaultDueDays===d?'selected':''}>${d} days</option>`).join('')}
                </select>
              </div>
              <div class="form-group"><label class="form-label">Default Tax Rate (%)</label>
                <select class="form-control" id="inv-tax">
                  ${[0,5,12,18,28].map(t => `<option value="${t}" ${inv.defaultTaxRate===t?'selected':''}>${t}% GST</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="form-group"><label class="form-label">Terms & Conditions</label>
              <textarea class="form-control" id="inv-terms" rows="3">${inv.termsAndConditions}</textarea>
            </div>
            <button class="btn btn-primary" onclick="saveInvoiceSettings()">
              <i class="fa-solid fa-floppy-disk"></i> Save Invoice Settings
            </button>
          </div>
        </div>

        <!-- Bank Details -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-building-columns" style="color:var(--accent);margin-right:8px"></i>Bank Account Details</div>
          </div>
          <div class="card-body">
            <div class="form-group"><label class="form-label">Bank Name</label>
              <input type="text" class="form-control" id="bank-name" value="${(co.bank && co.bank.name) || ''}" placeholder="HDFC Bank">
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Account Number</label>
                <input type="text" class="form-control font-mono" id="bank-acc" value="${(co.bank && co.bank.acc) || ''}" placeholder="XXXXXXXXXXXX">
              </div>
              <div class="form-group"><label class="form-label">IFSC Code</label>
                <input type="text" class="form-control font-mono" id="bank-ifsc" value="${(co.bank && co.bank.ifsc) || ''}" placeholder="HDFC0001234">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Account Type</label>
                <select class="form-control" id="bank-type">
                  <option>Current Account</option>
                  <option>Savings Account</option>
                </select>
              </div>
              <div class="form-group"><label class="form-label">UPI ID</label>
                <input type="text" class="form-control" id="bank-upi" value="${(co.bank && co.bank.upi) || ''}" placeholder="business@upi">
              </div>
            </div>
            <button class="btn btn-primary" onclick="saveBankDetails()">
              <i class="fa-solid fa-floppy-disk"></i> Save Bank Details
            </button>
          </div>
        </div>

        <!-- Currency & Locale -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-globe" style="color:var(--accent);margin-right:8px"></i>Currency & Locale</div>
          </div>
          <div class="card-body">
            <div class="form-row">
              <div class="form-group"><label class="form-label">Currency Symbol</label>
                <select class="form-control" id="curr-symbol">
                  <option value="₹" selected>₹ Indian Rupee (INR)</option>
                  <option value="$">$ US Dollar (USD)</option>
                  <option value="€">€ Euro (EUR)</option>
                  <option value="£">£ British Pound (GBP)</option>
                </select>
              </div>
              <div class="form-group"><label class="form-label">Date Format</label>
                <select class="form-control" id="date-format">
                  <option value="DD MMM YYYY" selected>DD MMM YYYY (15 Apr 2026)</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY (15/04/2026)</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY (04/15/2026)</option>
                </select>
              </div>
            </div>
            <button class="btn btn-primary btn-sm" onclick="showToast('Locale settings saved!','success')">Save</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Data Management -->
    <div class="card" style="margin-top:20px">
      <div class="card-header">
        <div class="card-title"><i class="fa-solid fa-database" style="color:var(--accent);margin-right:8px"></i>Data Management</div>
      </div>
      <div class="card-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:20px">
          <!-- Data Stats -->
          ${[
            { label: 'Customers', count: AppState.data.customers.length, icon: 'fa-users', color: 'blue' },
            { label: 'Invoices', count: AppState.data.invoices.length, icon: 'fa-file-invoice', color: 'green' },
            { label: 'Payments', count: AppState.data.payments.length, icon: 'fa-circle-check', color: 'orange' },
            { label: 'Follow Ups', count: AppState.data.followUps.length, icon: 'fa-phone-volume', color: 'purple' },
            { label: 'Employees', count: AppState.data.employees.length, icon: 'fa-user-tie', color: 'red' },
          ].map(s => `
            <div style="background:var(--bg-secondary);border-radius:10px;padding:14px;display:flex;gap:12px;align-items:center">
              <div class="kpi-icon ${s.color}" style="width:40px;height:40px"><i class="fa-solid ${s.icon}"></i></div>
              <div>
                <div style="font-size:22px;font-weight:700">${s.count}</div>
                <div style="font-size:12px;color:var(--text-muted)">${s.label}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="exportAllData()">
            <i class="fa-solid fa-download"></i> Export All Data (JSON)
          </button>
          <button class="btn btn-outline" onclick="exportAllCSV()">
            <i class="fa-solid fa-file-csv"></i> Export All (CSV)
          </button>
          <button class="btn btn-outline" onclick="importData()">
            <i class="fa-solid fa-upload"></i> Import Data (JSON)
          </button>
          <input type="file" id="import-file" accept=".json" style="display:none" onchange="handleImport(this)">
        </div>
      </div>
    </div>

    <!-- Danger Zone -->
    <div class="card" style="margin-top:20px;border:1px solid var(--danger)">
      <div class="card-header" style="background:var(--danger-light)">
        <div>
          <div class="card-title" style="color:var(--danger)"><i class="fa-solid fa-triangle-exclamation" style="margin-right:8px"></i>Danger Zone</div>
          <div class="card-subtitle" style="color:var(--danger)">Irreversible actions — proceed with extreme caution</div>
        </div>
      </div>
      <div class="card-body">
        <div style="display:flex;flex-direction:column;gap:16px">
          ${[
            { label: 'Clear All Invoices', desc: 'Permanently delete all invoice records from this device', action: "clearCollection('invoices')", warning: 'This will delete all invoice data.' },
            { label: 'Clear All Payments', desc: 'Permanently delete all payment records', action: "clearCollection('payments')", warning: 'This will delete all payment records.' },
            { label: 'Clear All Follow Ups', desc: 'Reset all follow-up entries', action: "clearCollection('followUps')", warning: 'This will clear all follow-up data.' },
            { label: '⚠️ Reset Entire System', desc: 'Clear ALL data and restore dummy data (cannot be undone)', action: 'resetAllData()', warning: 'This will DELETE ALL DATA and restore demo data!' },
          ].map(d => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:14px;border:1px solid var(--border);border-radius:10px;gap:16px;flex-wrap:wrap">
              <div>
                <div style="font-weight:600;font-size:13.5px">${d.label}</div>
                <div style="font-size:12.5px;color:var(--text-muted)">${d.desc}</div>
              </div>
              <button class="btn btn-danger btn-sm" onclick="confirmAction('${d.warning}', () => { ${d.action}; })">
                <i class="fa-solid fa-trash"></i> ${d.label}
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function saveCompanySettings() {
  CONFIG.COMPANY.name = document.getElementById('co-name')?.value || CONFIG.COMPANY.name;
  CONFIG.COMPANY.gstin = document.getElementById('co-gstin')?.value || CONFIG.COMPANY.gstin;
  CONFIG.COMPANY.phone = document.getElementById('co-phone')?.value || CONFIG.COMPANY.phone;
  CONFIG.COMPANY.email = document.getElementById('co-email')?.value || CONFIG.COMPANY.email;
  CONFIG.COMPANY.website = document.getElementById('co-website')?.value || '';
  CONFIG.COMPANY.address = document.getElementById('co-address')?.value || CONFIG.COMPANY.address;
  showToast('Company settings saved!', 'success');
}

function saveInvoiceSettings() {
  CONFIG.INVOICE.prefix = document.getElementById('inv-prefix')?.value || CONFIG.INVOICE.prefix;
  CONFIG.INVOICE.startNumber = parseInt(document.getElementById('inv-start')?.value) || CONFIG.INVOICE.startNumber;
  CONFIG.INVOICE.defaultDueDays = parseInt(document.getElementById('inv-due-days')?.value) || 30;
  CONFIG.INVOICE.defaultTaxRate = parseInt(document.getElementById('inv-tax')?.value) || 18;
  CONFIG.INVOICE.termsAndConditions = document.getElementById('inv-terms')?.value || '';
  showToast('Invoice settings saved!', 'success');
}

function saveBankDetails() {
  CONFIG.COMPANY.bank = {
    name: document.getElementById('bank-name')?.value || '',
    acc: document.getElementById('bank-acc')?.value || '',
    ifsc: document.getElementById('bank-ifsc')?.value || '',
    type: document.getElementById('bank-type')?.value || 'Current Account',
    upi: document.getElementById('bank-upi')?.value || '',
  };
  showToast('Bank details saved!', 'success');
}

function handleLogoUpload(input) {
  const file = input.files?.[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { showToast('Logo must be under 2MB', 'error'); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    CONFIG.COMPANY.logo = e.target.result;
    const preview = document.getElementById('logo-preview');
    if (preview) {
      preview.style.backgroundImage = `url(${e.target.result})`;
      preview.style.backgroundSize = 'contain';
      preview.style.backgroundRepeat = 'no-repeat';
      preview.style.backgroundPosition = 'center';
      preview.textContent = '';
    }
    showToast('Logo uploaded!', 'success');
  };
  reader.readAsDataURL(file);
}

function exportAllData() {
  const allData = {
    exportedAt: new Date().toISOString(),
    company: CONFIG.COMPANY.name,
    version: CONFIG.VERSION,
    data: AppState.data,
  };
  const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `jainco-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  showToast('Data exported as JSON!', 'success');
}

function exportAllCSV() {
  Object.entries(AppState.data).forEach(([key, arr]) => {
    if (arr.length > 0) exportCSV(arr, `${key}.csv`);
  });
  showToast('All data exported as CSV!', 'success');
}

function importData() {
  document.getElementById('import-file')?.click();
}

function handleImport(input) {
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      if (!imported.data) throw new Error('Invalid format');
      AppState.data = { ...AppState.data, ...imported.data };
      saveLocal();
      showToast('Data imported successfully!', 'success');
      navigate('admin-panel');
    } catch(err) {
      showToast('Import failed: Invalid JSON format', 'error');
    }
  };
  reader.readAsText(file);
}

function clearCollection(collection) {
  AppState.data[collection] = [];
  saveLocal();
  showToast(`${collection} data cleared!`, 'warning');
  navigate('admin-panel');
}

function resetAllData() {
  AppState.data = {
    customers: [...DUMMY_DATA.customers],
    invoices: [...DUMMY_DATA.invoices],
    payments: [...DUMMY_DATA.payments],
    followUps: [...DUMMY_DATA.followUps],
    employees: [...DUMMY_DATA.employees],
  };
  saveLocal();
  showToast('System reset to demo data!', 'warning');
  navigate('dashboard');
}
