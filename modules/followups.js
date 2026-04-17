/* ═══════════════════════════════════════
   FOLLOW UPS MODULE
   ═══════════════════════════════════════ */

function renderFollowUps(container) {
  const active = AppState.data.followUps.filter(f => f.status !== 'done');

  container.innerHTML = `
    <div class="section-header">
      <div><h2>Follow Ups</h2><p>Manage active payment follow-ups</p></div>
      <div class="actions">
        <button class="btn btn-primary" onclick="showAddFollowUpModal()">
          <i class="fa-solid fa-plus"></i> Add Follow Up
        </button>
      </div>
    </div>

    <div class="card">
      <div class="table-toolbar">
        <div class="table-search"><i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" id="fu-search" placeholder="Search follow-ups..." oninput="filterTable('fu-search','followups-table')">
        </div>
        <button class="filter-btn ${true ? 'active' : ''}" onclick="filterFollowUps('all',this)">All (${active.length})</button>
        <button class="filter-btn" onclick="filterFollowUps('overdue',this)">
          Overdue (${active.filter(f=>f.status==='overdue').length})
        </button>
        <button class="filter-btn" onclick="filterFollowUps('pending',this)">
          Pending (${active.filter(f=>f.status==='pending').length})
        </button>
        <button class="filter-btn" onclick="filterFollowUps('upcoming',this)">
          Upcoming (${active.filter(f=>f.status==='upcoming').length})
        </button>
        <button class="btn btn-outline btn-sm" onclick="exportCSV(AppState.data.followUps,'followups.csv')">
          <i class="fa-solid fa-download"></i>
        </button>
      </div>

      <div class="table-wrap">
        <table id="followups-table">
          <thead><tr>
            <th>Customer</th>
            <th>Invoice</th>
            <th>Amount Due</th>
            <th>Due Date</th>
            <th>Last Contact</th>
            <th>Next Follow Up</th>
            <th>Status</th>
            <th>Actions</th>
          </tr></thead>
          <tbody>
            ${active.map(f => {
              const c = getCustomer(f.customerId);
              const inv = getInvoice(f.invoiceId);
              const balance = balanceAmount(f.invoiceId);
              const days = daysDiff(f.nextDate);
              return `<tr data-status="${f.status}">
                <td>
                  <div style="font-weight:600">${c.name}</div>
                  <div style="font-size:11px;color:var(--text-muted)">${c.company}</div>
                </td>
                <td><span class="font-mono" style="font-size:11px">${f.invoiceId}</span></td>
                <td><span style="color:var(--danger);font-weight:700">${formatCurrency(balance)}</span></td>
                <td style="color:${daysDiff(f.dueDate) < 0 ? 'var(--danger)' : 'inherit'}">${formatDate(f.dueDate)}</td>
                <td>${formatDate(f.lastContact)}</td>
                <td style="color:${days < 0 ? 'var(--danger)' : days === 0 ? 'var(--warning)' : 'inherit'}">${formatDate(f.nextDate)}</td>
                <td>${statusBadge(f.status)}</td>
                <td>
                  <div class="action-row">
                    <button class="btn btn-success btn-sm" title="Mark Done" onclick="markFollowUpDone('${f.id}')">
                      <i class="fa-solid fa-check"></i>
                    </button>
                    <button class="btn btn-warning btn-sm" title="Reschedule" onclick="rescheduleFollowUp('${f.id}')">
                      <i class="fa-solid fa-calendar-days"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" title="Escalate" onclick="escalateFollowUp('${f.id}')">
                      <i class="fa-solid fa-arrow-up"></i>
                    </button>
                    <button class="btn btn-outline btn-sm" title="Add Note" onclick="addFollowUpNote('${f.id}')">
                      <i class="fa-solid fa-note-sticky"></i>
                    </button>
                  </div>
                </td>
              </tr>`;
            }).join('') || `<tr><td colspan="8"><div class="empty-state"><div class="empty-icon"><i class="fa-solid fa-check-circle"></i></div><h3>All Clear!</h3><p>No active follow-ups</p></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function filterFollowUps(status, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const rows = document.querySelectorAll('#followups-table tbody tr[data-status]');
  rows.forEach(row => {
    row.style.display = (status === 'all' || row.dataset.status === status) ? '' : 'none';
  });
}

function markFollowUpDone(id) {
  updateData('followUps', id, { status: 'done', lastContact: new Date().toISOString().split('T')[0] });
  showToast('Follow-up marked as done!', 'success');
  navigate('follow-ups');
}

function rescheduleFollowUp(id) {
  const fu = AppState.data.followUps.find(f => f.id === id);
  if (!fu) return;
  showModal('Reschedule Follow Up',
    `<div class="form-group">
      <label class="form-label">New Follow-Up Date *</label>
      <input type="date" class="form-control" id="reschedule-date" value="${fu.nextDate}" min="${new Date().toISOString().split('T')[0]}">
    </div>
    <div class="form-group">
      <label class="form-label">Notes</label>
      <textarea class="form-control" id="reschedule-note" rows="2" placeholder="Reason for reschedule...">${fu.notes}</textarea>
    </div>`,
    `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="confirmReschedule('${id}')">Reschedule</button>`,
    'modal-sm'
  );
}

function confirmReschedule(id) {
  const date = document.getElementById('reschedule-date')?.value;
  const note = document.getElementById('reschedule-note')?.value;
  if (!date) { showToast('Select a date', 'error'); return; }
  updateData('followUps', id, { nextDate: date, notes: note, status: 'upcoming' });
  closeModal();
  showToast('Follow-up rescheduled', 'success');
  navigate('follow-ups');
}

function escalateFollowUp(id) {
  const fu = AppState.data.followUps.find(f => f.id === id);
  if (!fu) return;
  const c = getCustomer(fu.customerId);
  showModal('Escalate Follow Up',
    `<div style="text-align:center;padding:16px 0">
      <div style="font-size:40px;color:var(--danger);margin-bottom:12px"><i class="fa-solid fa-arrow-up"></i></div>
      <p style="font-size:15px;font-weight:600">${c.name}</p>
      <p style="color:var(--text-muted);font-size:13px">${fu.invoiceId} — ${formatCurrency(balanceAmount(fu.invoiceId))} pending</p>
    </div>
    <div class="form-group">
      <label class="form-label">Escalation Reason</label>
      <textarea class="form-control" id="escalate-reason" rows="3" placeholder="Describe the issue..."></textarea>
    </div>`,
    `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
     <button class="btn btn-danger" onclick="confirmEscalate('${id}')">Escalate</button>`,
    'modal-sm'
  );
}

function confirmEscalate(id) {
  const reason = document.getElementById('escalate-reason')?.value;
  updateData('followUps', id, { notes: reason || 'Escalated', status: 'overdue' });
  closeModal();
  showToast('Follow-up escalated to management', 'warning');
  navigate('follow-ups');
}

function addFollowUpNote(id) {
  const fu = AppState.data.followUps.find(f => f.id === id);
  showModal('Add Note',
    `<div class="form-group">
      <label class="form-label">Existing Notes</label>
      <div style="padding:10px;background:var(--bg-secondary);border-radius:8px;font-size:13px;color:var(--text-muted)">${fu?.notes || 'No notes yet'}</div>
    </div>
    <div class="form-group">
      <label class="form-label">Add New Note</label>
      <textarea class="form-control" id="fu-new-note" rows="3" placeholder="Write your note..."></textarea>
    </div>`,
    `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="saveFollowUpNote('${id}')">Save Note</button>`,
    'modal-sm'
  );
}

function saveFollowUpNote(id) {
  const note = document.getElementById('fu-new-note')?.value;
  if (!note) { showToast('Write something first', 'warning'); return; }
  const fu = AppState.data.followUps.find(f => f.id === id);
  const existing = fu?.notes || '';
  updateData('followUps', id, {
    notes: `${existing ? existing + ' | ' : ''}[${new Date().toLocaleDateString('en-IN')}] ${note}`,
    lastContact: new Date().toISOString().split('T')[0],
  });
  closeModal();
  showToast('Note saved', 'success');
  navigate('follow-ups');
}

function showAddFollowUpModal() {
  const { customers, invoices } = AppState.data;
  showModal('Add Follow Up',
    `<div class="form-group">
      <label class="form-label">Customer *</label>
      <select class="form-control" id="afu-customer" required>
        <option value="">-- Select Customer --</option>
        ${customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
      </select>
    </div>
    <div class="form-group">
      <label class="form-label">Invoice *</label>
      <select class="form-control" id="afu-invoice" required>
        <option value="">-- Select Invoice --</option>
        ${invoices.filter(i => i.status !== 'paid').map(i => `<option value="${i.id}">${i.id} — ${formatCurrency(i.total)}</option>`).join('')}
      </select>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Due Date</label>
        <input type="date" class="form-control" id="afu-due">
      </div>
      <div class="form-group">
        <label class="form-label">Next Follow Up *</label>
        <input type="date" class="form-control" id="afu-next" value="${new Date().toISOString().split('T')[0]}" required>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Notes</label>
      <textarea class="form-control" id="afu-notes" rows="2"></textarea>
    </div>`,
    `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="saveNewFollowUp()">Add Follow Up</button>`,
    'modal-sm'
  );
}

function saveNewFollowUp() {
  const custId = document.getElementById('afu-customer')?.value;
  const invId = document.getElementById('afu-invoice')?.value;
  const next = document.getElementById('afu-next')?.value;
  if (!custId || !invId || !next) { showToast('Fill required fields', 'error'); return; }
  saveData('followUps', {
    id: genId('FU'),
    customerId: custId,
    invoiceId: invId,
    dueDate: document.getElementById('afu-due')?.value || next,
    lastContact: new Date().toISOString().split('T')[0],
    nextDate: next,
    status: 'upcoming',
    notes: document.getElementById('afu-notes')?.value || '',
  });
  closeModal();
  showToast('Follow-up added', 'success');
  navigate('follow-ups');
}

/* ═══════════════════════════════════════
   UPCOMING FOLLOW UPS MODULE
   ═══════════════════════════════════════ */

function renderUpcomingFollowUps(container) {
  const upcoming = AppState.data.followUps
    .filter(f => f.status !== 'done')
    .sort((a, b) => new Date(a.nextDate) - new Date(b.nextDate));

  container.innerHTML = `
    <div class="section-header">
      <div><h2>Upcoming Follow Ups</h2><p>Scheduled follow-ups sorted by date</p></div>
    </div>
    <div class="card mb-24">
      <div class="table-toolbar">
        <button class="filter-btn active" onclick="filterUpcoming('all',this)">All</button>
        <button class="filter-btn" onclick="filterUpcoming('today',this)">Today</button>
        <button class="filter-btn" onclick="filterUpcoming('week',this)">This Week</button>
        <button class="filter-btn" onclick="filterUpcoming('month',this)">This Month</button>
      </div>
      <div class="table-wrap">
        <table id="upcoming-table">
          <thead><tr>
            <th>Priority</th><th>Customer</th><th>Invoice</th><th>Balance</th>
            <th>Due Date</th><th>Follow Up Date</th><th>Status</th><th>Quick Actions</th>
          </tr></thead>
          <tbody>
            ${upcoming.map(f => {
              const c = getCustomer(f.customerId);
              const days = daysDiff(f.nextDate);
              const urgency = days < 0 ? '🔴' : days === 0 ? '🟡' : '🟢';
              const urgencyColor = days < 0 ? 'var(--danger)' : days === 0 ? 'var(--warning)' : 'var(--success)';
              return `<tr data-next="${f.nextDate}">
                <td style="font-size:18px;text-align:center">${urgency}</td>
                <td>
                  <div style="font-weight:600">${c.name}</div>
                  <div style="font-size:11px;color:var(--text-muted)">${c.phone || ''}</div>
                </td>
                <td><span class="font-mono" style="font-size:11px">${f.invoiceId}</span></td>
                <td style="color:var(--danger);font-weight:700">${formatCurrency(balanceAmount(f.invoiceId))}</td>
                <td>${formatDate(f.dueDate)}</td>
                <td style="color:${urgencyColor};font-weight:600">${formatDate(f.nextDate)}</td>
                <td>${statusBadge(f.status)}</td>
                <td>
                  <div class="action-row">
                    ${c.phone ? `<a href="tel:${c.phone}" class="btn btn-success btn-sm" title="Call"><i class="fa-solid fa-phone"></i></a>` : ''}
                    ${c.phone ? `<a href="https://wa.me/91${c.phone}?text=Dear+${encodeURIComponent(c.name)},+This+is+a+reminder+for+invoice+${f.invoiceId}.+Please+arrange+payment.+Thanks,+${encodeURIComponent(CONFIG.COMPANY.name)}" target="_blank" class="btn btn-primary btn-sm" title="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>` : ''}
                    ${c.email ? `<a href="mailto:${c.email}?subject=Payment+Reminder&body=Dear+${c.name}" class="btn btn-warning btn-sm" title="Email"><i class="fa-solid fa-envelope"></i></a>` : ''}
                    <button class="btn btn-outline btn-sm" onclick="markFollowUpDone('${f.id}')" title="Mark Done"><i class="fa-solid fa-check"></i></button>
                  </div>
                </td>
              </tr>`;
            }).join('') || '<tr><td colspan="8"><div class="empty-state"><div class="empty-icon"><i class="fa-solid fa-calendar-check"></i></div><h3>No upcoming follow-ups</h3></div></td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function filterUpcoming(range, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const today = new Date(); today.setHours(0,0,0,0);
  const rows = document.querySelectorAll('#upcoming-table tbody tr[data-next]');
  rows.forEach(row => {
    const d = new Date(row.dataset.next); d.setHours(0,0,0,0);
    const diff = Math.floor((d - today) / 86400000);
    let show = true;
    if (range === 'today') show = diff === 0;
    else if (range === 'week') show = diff >= 0 && diff <= 7;
    else if (range === 'month') show = diff >= 0 && diff <= 30;
    row.style.display = show ? '' : 'none';
  });
}

/* ═══════════════════════════════════════
   FOLLOW UP HISTORY MODULE
   ═══════════════════════════════════════ */

function renderFollowUpHistory(container) {
  const done = AppState.data.followUps.filter(f => f.status === 'done');

  container.innerHTML = `
    <div class="section-header">
      <div><h2>Follow Up History</h2><p>Complete log of completed follow-ups</p></div>
      <div class="actions">
        <button class="btn btn-outline" onclick="exportCSV(AppState.data.followUps.filter(f=>f.status==='done'),'fu-history.csv')">
          <i class="fa-solid fa-download"></i> Export CSV
        </button>
      </div>
    </div>
    <div class="card">
      <div class="table-toolbar">
        <div class="table-search"><i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" id="fuh-search" placeholder="Search history..." oninput="filterTable('fuh-search','fuh-table')">
        </div>
      </div>
      ${buildTable(
        ['Customer','Invoice','Due Date','Last Contact','Notes','Resolved'],
        done.slice().reverse().map(f => {
          const c = getCustomer(f.customerId);
          return [
            `<div style="font-weight:600">${c.name}</div><div style="font-size:11px;color:var(--text-muted)">${c.company}</div>`,
            `<span class="font-mono" style="font-size:11px">${f.invoiceId}</span>`,
            formatDate(f.dueDate),
            formatDate(f.lastContact),
            `<span style="font-size:12px">${f.notes || '—'}</span>`,
            `<span class="badge badge-success">Done</span>`
          ];
        }),
        'No follow-up history found'
      ).replace('<table', '<table id="fuh-table"')}
    </div>
  `;
}
