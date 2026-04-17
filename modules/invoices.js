/* ═══════════════════════════════════════
   INVOICE ENTRY MODULE
   ═══════════════════════════════════════ */

let invoiceLineItems = [];

function renderInvoiceEntry(container) {
  const { invoices, customers } = AppState.data;

  // Generate next invoice number
  const lastNums = invoices.map(i => parseInt(i.id.split('-').pop()) || 0);
  const nextNum = Math.max(...lastNums, CONFIG.INVOICE.startNumber - 1) + 1;
  const nextInvId = `INV-${CONFIG.INVOICE.prefix}-${nextNum}`;
  const today = new Date().toISOString().split('T')[0];
  const dueDate = new Date(Date.now() + CONFIG.INVOICE.defaultDueDays * 86400000).toISOString().split('T')[0];

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h2>Invoice Entry</h2>
        <p>Create a new invoice for your customer</p>
      </div>
      <div class="actions">
        <button class="btn btn-outline" onclick="navigate('invoice-list')">
          <i class="fa-solid fa-list"></i> View All Invoices
        </button>
      </div>
    </div>

    <div class="grid-65-35">
      <!-- Invoice Form -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fa-solid fa-file-invoice" style="color:var(--accent)"></i> New Invoice</div>
        </div>
        <div class="card-body">
          <form id="invoice-form" onsubmit="return false">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Invoice Number</label>
                <input class="form-control font-mono" id="inv-number" value="${nextInvId}" readonly style="background:var(--bg-secondary)">
              </div>
              <div class="form-group">
                <label class="form-label">Status</label>
                <select class="form-control" id="inv-status">
                  <option value="draft">Draft</option>
                  <option value="sent" selected>Sent</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Customer *</label>
              <select class="form-control" id="inv-customer" required onchange="updateInvoiceCustomer()">
                <option value="">-- Select Customer --</option>
                ${customers.map(c => `<option value="${c.id}">${c.name} — ${c.company}</option>`).join('')}
              </select>
              <div class="form-error">Please select a customer</div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Invoice Date *</label>
                <input type="date" class="form-control" id="inv-date" value="${today}" required>
              </div>
              <div class="form-group">
                <label class="form-label">Due Date *</label>
                <input type="date" class="form-control" id="inv-due" value="${dueDate}" required>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">GST Type</label>
              <select class="form-control" id="inv-gst-type" onchange="renderLineItems()">
                <option value="igst">IGST (Interstate)</option>
                <option value="cgst_sgst" selected>CGST + SGST (Intrastate)</option>
              </select>
            </div>

            <!-- Line Items -->
            <div style="margin-top:8px">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                <label class="form-label" style="margin:0">Line Items</label>
                <button type="button" class="btn btn-primary btn-sm" onclick="addLineItem()">
                  <i class="fa-solid fa-plus"></i> Add Item
                </button>
              </div>
              <div id="line-items-container"></div>
            </div>

            <!-- Totals -->
            <div style="background:var(--bg-secondary);border-radius:10px;padding:16px;margin-top:16px">
              <div style="display:flex;justify-content:space-between;margin-bottom:8px">
                <span style="color:var(--text-secondary)">Subtotal</span>
                <span id="inv-subtotal" class="font-bold">₹ 0</span>
              </div>
              <div style="display:flex;justify-content:space-between;margin-bottom:8px" id="cgst-row">
                <span style="color:var(--text-secondary)">CGST</span>
                <span id="inv-cgst">₹ 0</span>
              </div>
              <div style="display:flex;justify-content:space-between;margin-bottom:8px" id="sgst-row">
                <span style="color:var(--text-secondary)">SGST</span>
                <span id="inv-sgst">₹ 0</span>
              </div>
              <div style="display:flex;justify-content:space-between;margin-bottom:8px;display:none" id="igst-row">
                <span style="color:var(--text-secondary)">IGST</span>
                <span id="inv-igst">₹ 0</span>
              </div>
              <div class="divider" style="margin:10px 0"></div>
              <div style="display:flex;justify-content:space-between">
                <span style="font-weight:700;font-size:15px">Total</span>
                <span id="inv-total" style="font-weight:700;font-size:18px;color:var(--accent)">₹ 0</span>
              </div>
            </div>

            <div class="form-group" style="margin-top:16px">
              <label class="form-label">Notes / Terms</label>
              <textarea class="form-control" id="inv-notes" rows="2" placeholder="${CONFIG.INVOICE.termsAndConditions}"></textarea>
            </div>

            <div style="display:flex;gap:10px;margin-top:4px">
              <button type="button" class="btn btn-outline" onclick="previewInvoice()">
                <i class="fa-solid fa-eye"></i> Preview
              </button>
              <button type="button" class="btn btn-primary" style="flex:1" onclick="saveInvoice()">
                <i class="fa-solid fa-floppy-disk"></i> Save Invoice
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Invoice List -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Recent Invoices</div>
        </div>
        <div id="inv-recent-list" style="max-height:600px;overflow-y:auto">
          ${renderRecentInvoicesList()}
        </div>
      </div>
    </div>
  `;

  // Initialize with one line item
  invoiceLineItems = [{ id: 1, desc: '', qty: 1, rate: 0, tax: CONFIG.INVOICE.defaultTaxRate }];
  renderLineItems();
}

function renderRecentInvoicesList() {
  const { invoices } = AppState.data;
  const recent = [...invoices].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 15);
  return recent.map(inv => {
    const c = getCustomer(inv.customerId);
    return `<div style="padding:12px 18px;border-bottom:1px solid var(--border);cursor:pointer;transition:background 0.1s"
               onmouseover="this.style.background='var(--bg-secondary)'" onmouseout="this.style.background=''"
               onclick="previewInvoiceById('${inv.id}')">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:12px;font-family:monospace;color:var(--text-muted)">${inv.id}</span>
        ${statusBadge(inv.status)}
      </div>
      <div style="font-weight:600;font-size:13px;margin:3px 0">${c.name}</div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:12px;color:var(--text-muted)">${formatDate(inv.date)}</span>
        <span style="font-weight:700;color:var(--accent)">${formatCurrency(inv.total)}</span>
      </div>
    </div>`;
  }).join('') || '<p style="padding:20px;color:var(--text-muted)">No invoices yet</p>';
}

function renderLineItems() {
  const container = document.getElementById('line-items-container');
  if (!container) return;
  const gstType = document.getElementById('inv-gst-type')?.value || 'cgst_sgst';
  const taxLabel = gstType === 'igst' ? 'IGST%' : 'GST%';

  container.innerHTML = `
    <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead>
          <tr style="background:var(--bg-secondary)">
            <th style="padding:8px;text-align:left;border:1px solid var(--border);min-width:180px">Description</th>
            <th style="padding:8px;text-align:center;border:1px solid var(--border);width:60px">Qty</th>
            <th style="padding:8px;text-align:right;border:1px solid var(--border);width:90px">Rate (₹)</th>
            <th style="padding:8px;text-align:center;border:1px solid var(--border);width:70px">${taxLabel}</th>
            <th style="padding:8px;text-align:right;border:1px solid var(--border);width:100px">Amount</th>
            <th style="padding:8px;width:32px;border:1px solid var(--border)"></th>
          </tr>
        </thead>
        <tbody id="line-items-body">
          ${invoiceLineItems.map((item, idx) => {
            const amount = item.qty * item.rate;
            return `<tr>
              <td style="padding:6px;border:1px solid var(--border)">
                <input type="text" class="form-control" style="border:none;padding:4px;background:transparent"
                  value="${item.desc}" placeholder="Product / Service"
                  oninput="invoiceLineItems[${idx}].desc=this.value">
              </td>
              <td style="padding:6px;border:1px solid var(--border)">
                <input type="number" class="form-control" style="border:none;padding:4px;background:transparent;text-align:center"
                  value="${item.qty}" min="1"
                  oninput="invoiceLineItems[${idx}].qty=+this.value;recalcInvoice()">
              </td>
              <td style="padding:6px;border:1px solid var(--border)">
                <input type="number" class="form-control" style="border:none;padding:4px;background:transparent;text-align:right"
                  value="${item.rate}" min="0"
                  oninput="invoiceLineItems[${idx}].rate=+this.value;recalcInvoice()">
              </td>
              <td style="padding:6px;border:1px solid var(--border)">
                <input type="number" class="form-control" style="border:none;padding:4px;background:transparent;text-align:center"
                  value="${item.tax}" min="0" max="28"
                  oninput="invoiceLineItems[${idx}].tax=+this.value;recalcInvoice()">
              </td>
              <td style="padding:6px;border:1px solid var(--border);text-align:right;font-weight:600">
                ${formatCurrency(amount)}
              </td>
              <td style="padding:6px;border:1px solid var(--border);text-align:center">
                ${invoiceLineItems.length > 1 ? `<button onclick="removeLineItem(${idx})" style="background:none;border:none;cursor:pointer;color:var(--danger);font-size:13px"><i class="fa-solid fa-trash"></i></button>` : ''}
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
  recalcInvoice();
}

function addLineItem() {
  invoiceLineItems.push({ id: Date.now(), desc: '', qty: 1, rate: 0, tax: CONFIG.INVOICE.defaultTaxRate });
  renderLineItems();
}

function removeLineItem(idx) {
  invoiceLineItems.splice(idx, 1);
  renderLineItems();
}

function recalcInvoice() {
  const gstType = document.getElementById('inv-gst-type')?.value || 'cgst_sgst';
  let subtotal = 0, totalTax = 0;
  invoiceLineItems.forEach(item => {
    const amt = item.qty * item.rate;
    subtotal += amt;
    totalTax += amt * (item.tax / 100);
  });
  const total = subtotal + totalTax;

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = formatCurrency(val); };
  set('inv-subtotal', subtotal);
  set('inv-total', total);

  const cgstRow = document.getElementById('cgst-row');
  const sgstRow = document.getElementById('sgst-row');
  const igstRow = document.getElementById('igst-row');

  if (gstType === 'igst') {
    if (cgstRow) cgstRow.style.display = 'none';
    if (sgstRow) sgstRow.style.display = 'none';
    if (igstRow) igstRow.style.display = 'flex';
    set('inv-igst', totalTax);
  } else {
    if (cgstRow) cgstRow.style.display = 'flex';
    if (sgstRow) sgstRow.style.display = 'flex';
    if (igstRow) igstRow.style.display = 'none';
    set('inv-cgst', totalTax / 2);
    set('inv-sgst', totalTax / 2);
  }
}

function updateInvoiceCustomer() {
  const custId = document.getElementById('inv-customer')?.value;
  if (!custId) return;
  const cust = getCustomer(custId);
  if (cust.paymentTerms) {
    const dueDate = new Date(Date.now() + cust.paymentTerms * 86400000).toISOString().split('T')[0];
    const dueDateEl = document.getElementById('inv-due');
    if (dueDateEl) dueDateEl.value = dueDate;
  }
}

function saveInvoice() {
  const custId = document.getElementById('inv-customer')?.value;
  const date = document.getElementById('inv-date')?.value;
  const dueDate = document.getElementById('inv-due')?.value;

  if (!custId) {
    document.getElementById('inv-customer').classList.add('error');
    showToast('Please select a customer', 'error'); return;
  }
  if (!date || !dueDate) { showToast('Please fill in dates', 'error'); return; }
  if (invoiceLineItems.every(i => !i.desc)) { showToast('Add at least one line item', 'error'); return; }

  let subtotal = 0, totalTax = 0;
  invoiceLineItems.forEach(item => {
    const amt = item.qty * item.rate;
    subtotal += amt;
    totalTax += amt * (item.tax / 100);
  });

  const invoice = {
    id: document.getElementById('inv-number').value,
    customerId: custId,
    date,
    dueDate,
    amount: subtotal,
    tax: totalTax,
    total: subtotal + totalTax,
    status: document.getElementById('inv-status').value,
    items: [...invoiceLineItems],
    notes: document.getElementById('inv-notes')?.value || '',
  };

  saveData('invoices', invoice);
  showToast(`Invoice ${invoice.id} saved!`, 'success');

  // Add auto follow-up
  const followUp = {
    id: genId('FU'),
    customerId: custId,
    invoiceId: invoice.id,
    dueDate,
    lastContact: date,
    nextDate: dueDate,
    status: 'upcoming',
    notes: 'Auto-created on invoice generation',
  };
  saveData('followUps', followUp);

  // Refresh form
  setTimeout(() => navigate('invoice-entry'), 500);
}

function previewInvoice() {
  const custId = document.getElementById('inv-customer')?.value;
  if (!custId) { showToast('Select a customer first', 'warning'); return; }

  let subtotal = 0, totalTax = 0;
  invoiceLineItems.forEach(item => { subtotal += item.qty * item.rate; totalTax += item.qty * item.rate * (item.tax/100); });

  const inv = {
    id: document.getElementById('inv-number')?.value,
    customerId: custId,
    date: document.getElementById('inv-date')?.value,
    dueDate: document.getElementById('inv-due')?.value,
    amount: subtotal, tax: totalTax, total: subtotal + totalTax,
    items: invoiceLineItems,
    notes: document.getElementById('inv-notes')?.value,
  };
  showInvoicePreviewModal(inv);
}

function previewInvoiceById(id) {
  const inv = getInvoice(id);
  showInvoicePreviewModal(inv);
}

function showInvoicePreviewModal(inv) {
  const c = getCustomer(inv.customerId);
  const co = CONFIG.COMPANY;
  const body = `
    <div id="invoice-print-area" style="font-family:'Inter',sans-serif;font-size:13px;max-width:700px;margin:0 auto">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px">
        <div>
          <h2 style="font-size:22px;font-weight:700;color:var(--text-primary)">${co.name}</h2>
          <p style="color:var(--text-muted);font-size:12px">${co.address}</p>
          <p style="color:var(--text-muted);font-size:12px">GSTIN: ${co.gstin}</p>
        </div>
        <div style="text-align:right">
          <h3 style="font-size:24px;font-weight:700;color:var(--accent);letter-spacing:1px">INVOICE</h3>
          <p style="font-family:monospace;font-size:13px">${inv.id}</p>
          <p style="font-size:12px;color:var(--text-muted)">Date: ${formatDate(inv.date)}</p>
          <p style="font-size:12px;color:var(--danger)">Due: ${formatDate(inv.dueDate)}</p>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:14px;background:var(--bg-secondary);border-radius:8px;margin-bottom:20px">
        <div><strong style="font-size:11px;text-transform:uppercase;color:var(--text-muted)">Bill To</strong>
          <p style="font-weight:600;margin-top:4px">${c.name}</p>
          <p style="color:var(--text-muted);font-size:12px">${c.company}</p>
          <p style="color:var(--text-muted);font-size:12px">${c.address || ''}</p>
          <p style="color:var(--text-muted);font-size:12px">GSTIN: ${c.gstin || 'N/A'}</p>
        </div>
        <div><strong style="font-size:11px;text-transform:uppercase;color:var(--text-muted)">Payment Info</strong>
          <p style="font-size:12px;margin-top:4px">Terms: Net ${c.paymentTerms || 30} days</p>
          <p style="font-size:12px">Phone: ${c.phone || ''}</p>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
        <thead><tr style="background:var(--accent);color:#fff">
          <th style="padding:10px;text-align:left">Description</th>
          <th style="padding:10px;text-align:center">Qty</th>
          <th style="padding:10px;text-align:right">Rate</th>
          <th style="padding:10px;text-align:center">Tax</th>
          <th style="padding:10px;text-align:right">Amount</th>
        </tr></thead>
        <tbody>
          ${(inv.items || []).map((item, i) => `
            <tr style="background:${i%2===0?'var(--card-bg)':'var(--bg-secondary)'}">
              <td style="padding:9px 10px">${item.desc || 'Service'}</td>
              <td style="padding:9px 10px;text-align:center">${item.qty}</td>
              <td style="padding:9px 10px;text-align:right">${formatCurrency(item.rate)}</td>
              <td style="padding:9px 10px;text-align:center">${item.tax || 18}%</td>
              <td style="padding:9px 10px;text-align:right;font-weight:600">${formatCurrency(item.qty * item.rate)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div style="display:flex;justify-content:flex-end">
        <div style="min-width:240px;background:var(--bg-secondary);border-radius:8px;padding:14px">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>Subtotal</span><span>${formatCurrency(inv.amount)}</span></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>Tax</span><span>${formatCurrency(inv.tax)}</span></div>
          <div style="height:1px;background:var(--border);margin:8px 0"></div>
          <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700"><span>Total</span><span style="color:var(--accent)">${formatCurrency(inv.total)}</span></div>
        </div>
      </div>
      ${inv.notes ? `<p style="font-size:12px;color:var(--text-muted);margin-top:16px;padding-top:12px;border-top:1px solid var(--border)">${inv.notes}</p>` : ''}
    </div>
  `;
  showModal(`Invoice Preview — ${inv.id}`, body,
    `<button class="btn btn-outline" onclick="window.print()"><i class="fa-solid fa-print"></i> Print</button>
     <button class="btn btn-primary" onclick="closeModal()">Close</button>`,
    'modal-lg'
  );
}
