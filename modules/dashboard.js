/* ═══════════════════════════════════════
   DASHBOARD MODULE
   ═══════════════════════════════════════ */

function renderDashboard(container) {
  const { invoices, payments, customers, followUps } = AppState.data;

  // ── KPI Calculations ──
  const totalRevenue = payments.reduce((s, p) => s + Number(p.amount), 0);
  const pendingInvoices = invoices.filter(i => i.status === 'pending');
  const pendingAmount = pendingInvoices.reduce((s, i) => s + Number(i.total), 0);
  const overdueInvoices = invoices.filter(i => i.status === 'overdue');
  const overdueAmount = overdueInvoices.reduce((s, i) => s + Number(i.total), 0);
  const activeCustomers = customers.filter(c => c.status === 'active').length;
  const overdueCount = followUps.filter(f => f.status === 'overdue').length;

  // ── Revenue last 6 months ──
  const months = [];
  const revenueByMonth = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    months.push(label);
    const total = payments
      .filter(p => p.date && p.date.startsWith(key))
      .reduce((s, p) => s + Number(p.amount), 0);
    revenueByMonth.push(total);
  }

  // ── Status donut ──
  const paidCount = invoices.filter(i => i.status === 'paid').length;
  const pendCount = invoices.filter(i => i.status === 'pending').length;
  const ovdCount = invoices.filter(i => i.status === 'overdue').length;
  const draftCount = invoices.filter(i => i.status === 'draft').length;

  // ── Top 5 customers ──
  const custRevMap = {};
  payments.forEach(p => {
    custRevMap[p.customerId] = (custRevMap[p.customerId] || 0) + Number(p.amount);
  });
  const top5 = Object.entries(custRevMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, amount]) => ({ ...getCustomer(id), amount }));

  // ── Upcoming alerts ──
  const alerts = followUps
    .filter(f => f.status !== 'done')
    .sort((a, b) => new Date(a.nextDate) - new Date(b.nextDate))
    .slice(0, 5);

  // ── Recent invoices ──
  const recent = [...invoices]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 8);

  container.innerHTML = `
    <!-- KPI Cards -->
    <div class="kpi-grid mb-24">
      <div class="kpi-card">
        <div class="kpi-icon green"><i class="fa-solid fa-indian-rupee-sign"></i></div>
        <div>
          <div class="kpi-value">${formatCurrency(totalRevenue)}</div>
          <div class="kpi-label">Total Revenue Collected</div>
          <div class="kpi-change up"><i class="fa-solid fa-arrow-up"></i> from ${payments.length} payments</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon orange"><i class="fa-solid fa-clock"></i></div>
        <div>
          <div class="kpi-value">${formatCurrency(pendingAmount)}</div>
          <div class="kpi-label">Pending Payments</div>
          <div class="kpi-change" style="color:var(--warning)">${pendingInvoices.length} invoices awaiting</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div>
          <div class="kpi-value">${formatCurrency(overdueAmount)}</div>
          <div class="kpi-label">Overdue Amount</div>
          <div class="kpi-change down"><i class="fa-solid fa-arrow-up"></i> ${overdueInvoices.length} invoices overdue</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon blue"><i class="fa-solid fa-users"></i></div>
        <div>
          <div class="kpi-value">${activeCustomers}</div>
          <div class="kpi-label">Active Customers</div>
          <div class="kpi-change" style="color:var(--info)">${customers.length} total customers</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon purple"><i class="fa-solid fa-phone-volume"></i></div>
        <div>
          <div class="kpi-value">${overdueCount}</div>
          <div class="kpi-label">Overdue Follow Ups</div>
          <div class="kpi-change down">${overdueCount > 0 ? 'Action required' : 'All clear!'}</div>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="grid-65-35 mb-24">
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Revenue — Last 6 Months</div>
            <div class="card-subtitle">Total collections by month</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="exportCSV(AppState.data.payments,'payments.csv')">
            <i class="fa-solid fa-download"></i> Export
          </button>
        </div>
        <div class="card-body">
          <div class="chart-wrap" style="height:240px">
            <canvas id="revenueChart"></canvas>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Invoice Status</div>
            <div class="card-subtitle">Distribution by status</div>
          </div>
        </div>
        <div class="card-body">
          <div class="chart-wrap" style="height:200px">
            <canvas id="statusChart"></canvas>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px">
            <span class="badge badge-success">Paid: ${paidCount}</span>
            <span class="badge badge-warning">Pending: ${pendCount}</span>
            <span class="badge badge-danger">Overdue: ${ovdCount}</span>
            <span class="badge badge-secondary">Draft: ${draftCount}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Grid -->
    <div class="grid-65-35 mb-24">
      <!-- Recent Invoices -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Recent Invoices</div>
            <div class="card-subtitle">Last 8 invoices</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="navigate('invoice-entry')">View All</button>
        </div>
        <div class="table-wrap">
          <table id="dash-invoices-table">
            <thead><tr>
              <th>Invoice No</th><th>Customer</th><th>Amount</th><th>Due Date</th><th>Status</th>
            </tr></thead>
            <tbody>
              ${recent.map(inv => {
                const c = getCustomer(inv.customerId);
                return `<tr>
                  <td class="font-mono" style="font-size:12px">${inv.id}</td>
                  <td><div style="font-weight:500">${c.name}</div><div style="font-size:11px;color:var(--text-muted)">${c.company}</div></td>
                  <td class="font-bold">${formatCurrency(inv.total)}</td>
                  <td>${formatDate(inv.dueDate)}</td>
                  <td>${statusBadge(inv.status)}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right Column -->
      <div class="flex-col gap-16">
        <!-- Top Customers -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">Top Customers</div>
          </div>
          <div class="card-body" style="padding-top:12px">
            ${top5.map((c, i) => `
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
                <div style="width:28px;height:28px;border-radius:50%;background:var(--accent-light);color:var(--accent);font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center">${i+1}</div>
                <div style="flex:1;min-width:0">
                  <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.name}</div>
                  <div style="font-size:11px;color:var(--text-muted)">${c.company}</div>
                </div>
                <div style="font-size:13px;font-weight:700;color:var(--success);flex-shrink:0">${formatCurrency(c.amount)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Upcoming Alerts -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">Follow-Up Alerts</div>
            <button class="btn btn-outline btn-sm" onclick="navigate('follow-ups')">All</button>
          </div>
          <div class="card-body" style="padding-top:8px">
            ${alerts.length === 0 ? '<p style="color:var(--text-muted);font-size:13px">No pending follow-ups</p>' :
              alerts.map(f => {
                const c = getCustomer(f.customerId);
                const days = daysDiff(f.nextDate);
                const urgencyColor = days < 0 ? 'var(--danger)' : days === 0 ? 'var(--warning)' : 'var(--success)';
                const dayLabel = days < 0 ? `${Math.abs(days)}d overdue` : days === 0 ? 'Today' : `In ${days}d`;
                return `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)">
                  <div style="width:6px;height:6px;border-radius:50%;background:${urgencyColor};flex-shrink:0"></div>
                  <div style="flex:1;min-width:0">
                    <div style="font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.name}</div>
                    <div style="font-size:11px;color:var(--text-muted)">${f.invoiceId}</div>
                  </div>
                  <div style="font-size:11px;font-weight:600;color:${urgencyColor};flex-shrink:0">${dayLabel}</div>
                </div>`;
              }).join('')
            }
          </div>
        </div>
      </div>
    </div>
  `;

  // ── Initialize Charts ──
  requestAnimationFrame(() => {
    initRevenueChart(months, revenueByMonth);
    initStatusChart(paidCount, pendCount, ovdCount, draftCount);
  });
}

function initRevenueChart(labels, data) {
  const canvas = document.getElementById('revenueChart');
  if (!canvas) return;
  const style = getComputedStyle(document.documentElement);
  const accent = style.getPropertyValue('--accent').trim() || '#3b82f6';
  const accentLight = style.getPropertyValue('--accent-light').trim() || '#eff6ff';
  const textMuted = style.getPropertyValue('--text-muted').trim() || '#718096';
  const border = style.getPropertyValue('--border').trim() || '#e2e8f0';

  if (canvas._chartInstance) canvas._chartInstance.destroy();
  canvas._chartInstance = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Revenue (₹)',
        data,
        backgroundColor: accentLight,
        borderColor: accent,
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: {
        callbacks: { label: (ctx) => ' ₹' + ctx.raw.toLocaleString('en-IN') }
      }},
      scales: {
        x: { grid: { color: border }, ticks: { color: textMuted, font: { size: 11 } } },
        y: { grid: { color: border }, ticks: { color: textMuted, font: { size: 11 },
          callback: v => '₹' + (v/100000).toFixed(0) + 'L'
        }}
      }
    }
  });
}

function initStatusChart(paid, pending, overdue, draft) {
  const canvas = document.getElementById('statusChart');
  if (!canvas) return;
  if (canvas._chartInstance) canvas._chartInstance.destroy();
  canvas._chartInstance = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: ['Paid', 'Pending', 'Overdue', 'Draft'],
      datasets: [{
        data: [paid, pending, overdue, draft],
        backgroundColor: ['#10b981','#f59e0b','#ef4444','#94a3b8'],
        borderWidth: 0,
        hoverOffset: 6,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '70%',
      plugins: { legend: { display: false } },
    }
  });
}
