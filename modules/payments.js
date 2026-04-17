/* ═══════════════════════════════════════
   PAYMENTS RECEIVED MODULE
   ═══════════════════════════════════════ */

function renderPayments(container) {
  const { payments, invoices, customers } = AppState.data;

  const pendingInvoices = invoices.filter(i => i.status !== 'paid');

  container.innerHTML = `
    <div class="section-header">
      <div><h2>Payment Received</h2><p>Log incoming payments against invoices</p></div>
    </div>
    <div class="grid-65-35">
      <!-- Form -->
      <div class="card">
        <div class="card-header"><div class="card-title">Record New Payment</div></div>
        <div class="card-body">
          <div class="form-group">
            <label class="form-label">Customer *</label>
            <select class="form-control" id="pay-customer" onchange="loadCustomerInvoices()" required>
              <option value="">-- Select Customer --</option>
              ${customers.map(c => `<option value="${c.id}">${c.name} — ${c.company}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Invoice *</label>
            <select class="form-control" id="pay-invoice" onchange="loadInvoiceBalance()" required>
              <option value="">-- Select Invoice --</option>
            </select>
          </div>
          <div id="pay-balance-info" style="display:none;background:var(--warning-light);border:1px solid var(--warning);border-radius:8px;padding:12px;margin-bottom:14px;font-size:13px">
            <div style="display:flex;justify-content:space-between">
              <span>Invoice Total:</span><span id="pay-inv-total" class="font-bold">—</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-top:4px">
              <span>Already Paid:</span><span id="pay-paid-so-far" style="color:var(--success);font-weight:600">—</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-top:4px;font-weight:700">
              <span>Balance Due:</span><span id="pay-balance" style="color:var(--danger);font-size:15px">—</span>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Payment Date *</label>
              <input type="date" class="form-control" id="pay-date" value="${new Date().toISOString().split('T')[0]}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Amount (₹) *</label>
              <input type="number" class="form-control" id="pay-amount" placeholder="0" min="1" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Payment Mode *</label>
              <select class="form-control" id="pay-mode" required>
                <option value="NEFT">NEFT</option>
                <option value="RTGS">RTGS</option>
                <option value="UPI">UPI</option>
                <option value="Cheque">Cheque</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="DD">Demand Draft</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Reference No.</label>
              <input type="text" class="form-control" id="pay-ref" placeholder="UTR / Cheque No.">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Notes</label>
            <textarea class="form-control" id="pay-notes" rows="2" placeholder="Optional notes..."></textarea>
          </div>
          <button class="btn btn-primary w-full" onclick="savePayment()">
            <i class="fa-solid fa-circle-check"></i> Record Payment
          </button>
        </div>
      </div>

      <!-- Recent Payments -->
      <div class="card">
        <div class="card-header"><div class="card-title">Recent Payments</div></div>
        <div style="max-height:600px;overflow-y:auto">
          ${payments.slice().reverse().slice(0, 15).map(p => {
            const c = getCustomer(p.customerId);
            return `<div style="padding:12px 18px;border-bottom:1px solid var(--border)">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span style="font-size:11px;color:var(--text-muted)">${p.id}</span>
                <span class="badge badge-secondary" style="font-size:10px">${p.mode}</span>
              </div>
              <div style="font-weight:600;font-size:13px;margin:3px 0">${c.name}</div>
              <div style="font-size:11px;color:var(--text-muted)">${p.invoiceId}</div>
              <div style="display:flex;justify-content:space-between;margin-top:4px">
                <span style="font-size:12px;color:var(--text-muted)">${formatDate(p.date)}</span>
                <span style="font-weight:700;color:var(--success)">${formatCurrency(p.amount)}</span>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>

    <!-- Payments Table -->
    <div class="card mb-24" style="margin-top:20px">
      <div class="card-header">
        <div class="card-title">All Payments</div>
        <button class="btn btn-outline btn-sm" onclick="exportCSV(AppState.data.payments,'payments.csv')">
          <i class="fa-solid fa-download"></i> Export CSV
        </button>
      </div>
      <div class="table-toolbar">
        <div class="table-search"><i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" id="pay-search" placeholder="Search payments..." oninput="filterTable('pay-search','payments-table')">
        </div>
      </div>
      ${buildTable(
        ['Payment ID','Customer','Invoice','Date','Amount','Mode','Reference','Action'],
        payments.slice().reverse().map(p => {
          const c = getCustomer(p.customerId);
          return [
            `<span class="font-mono" style="font-size:11px">${p.id}</span>`,
            `<div style="font-weight:500">${c.name}</div><div style="font-size:11px;color:var(--text-muted)">${c.company}</div>`,
            `<span class="font-mono" style="font-size:11px">${p.invoiceId}</span>`,
            formatDate(p.date),
            `<span style="color:var(--success);font-weight:700">${formatCurrency(p.amount)}</span>`,
            `<span class="badge badge-info">${p.mode}</span>`,
            p.refNo || '—',
            `<button class="btn btn-outline btn-sm" onclick="showReceiptModal('${p.id}')"><i class="fa-solid fa-receipt"></i></button>`
          ];
        })
      ).replace('<table', '<table id="payments-table"')}
    </div>
  `;
}

function loadCustomerInvoices() {
  const custId = document.getElementById('pay-customer')?.value;
  const select = document.getElementById('pay-invoice');
  if (!custId || !select) return;
  const custInvoices = AppState.data.invoices.filter(i => i.customerId === custId && i.status !== 'paid');
  select.innerHTML = '<option value="">-- Select Invoice --</option>' +
    custInvoices.map(i => `<option value="${i.id}">${i.id} — ${formatCurrency(i.total)} (${i.status})</option>`).join('');
  document.getElementById('pay-balance-info').style.display = 'none';
}

function loadInvoiceBalance() {
  const invId = document.getElementById('pay-invoice')?.value;
  if (!invId) return;
  const inv = getInvoice(invId);
  const paid = paidAmount(invId);
  const balance = Number(inv.total) - paid;
  document.getElementById('pay-balance-info').style.display = 'block';
  document.getElementById('pay-inv-total').textContent = formatCurrency(inv.total);
  document.getElementById('pay-paid-so-far').textContent = formatCurrency(paid);
  document.getElementById('pay-balance').textContent = formatCurrency(balance);
  document.getElementById('pay-amount').value = balance;
}

function savePayment() {
  const custId = document.getElementById('pay-customer')?.value;
  const invId = document.getElementById('pay-invoice')?.value;
  const amount = parseFloat(document.getElementById('pay-amount')?.value || 0);
  const date = document.getElementById('pay-date')?.value;
  const mode = document.getElementById('pay-mode')?.value;

  if (!custId || !invId || !amount || !date) { showToast('Please fill all required fields', 'error'); return; }

  const payment = {
    id: genId('PAY'),
    invoiceId: invId,
    customerId: custId,
    date, amount, mode,
    refNo: document.getElementById('pay-ref')?.value || '',
    notes: document.getElementById('pay-notes')?.value || '',
  };

  saveData('payments', payment);

  // Update invoice status
  const inv = getInvoice(invId);
  const totalPaid = paidAmount(invId) + amount;
  if (totalPaid >= Number(inv.total) * 0.99) {
    updateData('invoices', invId, { status: 'paid' });
  }

  // Mark followup done
  const fu = AppState.data.followUps.find(f => f.invoiceId === invId);
  if (fu) updateData('followUps', fu.id, { status: 'done' });

  showToast('Payment recorded successfully!', 'success');
  showReceiptModalData(payment);
}

function showReceiptModal(payId) {
  const p = AppState.data.payments.find(pay => pay.id === payId);
  if (p) showReceiptModalData(p);
}

function showReceiptModalData(p) {
  const c = getCustomer(p.customerId);
  const inv = getInvoice(p.invoiceId);
  showModal('Payment Receipt',
    `<div id="receipt-print-area" style="text-align:center;font-family:'Inter',sans-serif">
      <h2 style="font-size:20px;font-weight:700;color:var(--accent)">${CONFIG.COMPANY.name}</h2>
      <p style="color:var(--text-muted);font-size:12px;margin-bottom:20px">PAYMENT RECEIPT</p>
      <div style="background:var(--bg-secondary);border-radius:12px;padding:20px;text-align:left;font-size:13.5px">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div><span style="color:var(--text-muted)">Receipt No</span><div class="font-mono" style="font-weight:600">${p.id}</div></div>
          <div><span style="color:var(--text-muted)">Date</span><div style="font-weight:600">${formatDate(p.date)}</div></div>
          <div><span style="color:var(--text-muted)">Customer</span><div style="font-weight:600">${c.name}</div></div>
          <div><span style="color:var(--text-muted)">Invoice</span><div class="font-mono">${p.invoiceId}</div></div>
          <div><span style="color:var(--text-muted)">Mode</span><div><span class="badge badge-info">${p.mode}</span></div></div>
          <div><span style="color:var(--text-muted)">Reference</span><div>${p.refNo || '—'}</div></div>
        </div>
        <div style="margin-top:16px;padding-top:16px;border-top:2px dashed var(--border);text-align:center">
          <div style="font-size:12px;color:var(--text-muted)">Amount Received</div>
          <div style="font-size:32px;font-weight:700;color:var(--success)">${formatCurrency(p.amount)}</div>
        </div>
      </div>
      ${p.notes ? `<p style="font-size:12px;color:var(--text-muted);margin-top:12px">${p.notes}</p>` : ''}
      <p style="font-size:11px;color:var(--text-muted);margin-top:16px">Thank you for your payment!</p>
    </div>`,
    `<button class="btn btn-outline" onclick="window.print()"><i class="fa-solid fa-print"></i> Print</button>
     <button class="btn btn-primary" onclick="closeModal()">Done</button>`,
    'modal-sm'
  );
}
