/* ═══════════════════════════════════════
   PAYMENT CYCLE MODULE
   ═══════════════════════════════════════ */

function renderPaymentCycle(container) {
  const { invoices, payments, customers } = AppState.data;
  const today = new Date(); today.setHours(0,0,0,0);

  // ── Aging Buckets ──
  const aging = { '0-30': [], '31-60': [], '61-90': [], '90+': [] };
  const unpaidInvoices = invoices.filter(i => i.status !== 'paid');
  unpaidInvoices.forEach(inv => {
    const due = new Date(inv.dueDate);
    const overdueDays = Math.floor((today - due) / 86400000);
    if (overdueDays <= 0) aging['0-30'].push(inv);
    else if (overdueDays <= 30) aging['0-30'].push(inv);
    else if (overdueDays <= 60) aging['31-60'].push(inv);
    else if (overdueDays <= 90) aging['61-90'].push(inv);
    else aging['90+'].push(inv);
  });

  const agingAmt = {};
  Object.keys(aging).forEach(k => {
    agingAmt[k] = aging[k].reduce((s,i) => s + Number(i.total) - (paidAmount(i.id)), 0);
  });

  // ── Avg Days to Pay (per customer) ──
  const avgDays = {};
  customers.forEach(c => {
    const custPaid = invoices.filter(i => i.customerId === c.id && i.status === 'paid');
    if (!custPaid.length) return;
    const diffs = custPaid.map(i => {
      const pay = payments.find(p => p.invoiceId === i.id);
      if (!pay) return 0;
      return Math.max(0, Math.floor((new Date(pay.date) - new Date(i.date)) / 86400000));
    });
    avgDays[c.id] = Math.round(diffs.reduce((s,d) => s+d, 0) / diffs.length);
  });

  // ── Cash Flow Forecast (next 30 days) ──
  const forecastDays = [];
  const forecastAmt = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    forecastDays.push(label);
    const expected = invoices
      .filter(inv => inv.dueDate === key && inv.status !== 'paid')
      .reduce((s,i) => s + balanceAmount(i.id), 0);
    forecastAmt.push(expected);
  }

  container.innerHTML = `
    <div class="section-header">
      <div><h2>Payment Cycle</h2><p>Aging analysis, cash flow forecast and payment timelines</p></div>
    </div>

    <!-- Aging Cards -->
    <div class="kpi-grid mb-24">
      ${[
        { label: 'Current (0-30 days)', key: '0-30', color: 'green', icon: 'fa-circle-check' },
        { label: '31 - 60 Days Overdue', key: '31-60', color: 'orange', icon: 'fa-clock' },
        { label: '61 - 90 Days Overdue', key: '61-90', color: 'red', icon: 'fa-triangle-exclamation' },
        { label: '90+ Days Overdue', key: '90+', color: 'red', icon: 'fa-ban' },
      ].map(a => `
        <div class="kpi-card">
          <div class="kpi-icon ${a.color}"><i class="fa-solid ${a.icon}"></i></div>
          <div>
            <div class="kpi-value">${formatCurrency(agingAmt[a.key])}</div>
            <div class="kpi-label">${a.label}</div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:4px">${aging[a.key].length} invoice(s)</div>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Charts Row -->
    <div class="grid-65-35 mb-24">
      <!-- Cash Flow Forecast -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Cash Flow Forecast — Next 30 Days</div>
            <div class="card-subtitle">Expected collections based on invoice due dates</div>
          </div>
        </div>
        <div class="card-body">
          <div class="chart-wrap" style="height:240px">
            <canvas id="cashFlowChart"></canvas>
          </div>
        </div>
      </div>

      <!-- Aging Pie -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Aging Distribution</div>
        </div>
        <div class="card-body">
          <div class="chart-wrap" style="height:200px">
            <canvas id="agingChart"></canvas>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:12px">
            ${[
              { label: '0-30 days', color: '#10b981', key: '0-30' },
              { label: '31-60 days', color: '#f59e0b', key: '31-60' },
              { label: '61-90 days', color: '#ef4444', key: '61-90' },
              { label: '90+ days', color: '#7c3aed', key: '90+' },
            ].map(a => `
              <div style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px">
                <div style="display:flex;align-items:center;gap:8px">
                  <div style="width:10px;height:10px;border-radius:50%;background:${a.color}"></div>
                  <span>${a.label}</span>
                </div>
                <span style="font-weight:600">${formatCurrency(agingAmt[a.key])}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Aging Table -->
    <div class="card mb-24">
      <div class="card-header">
        <div class="card-title">Overdue Invoices — Aging Report</div>
        <button class="btn btn-outline btn-sm" onclick="exportCSV(AppState.data.invoices.filter(i=>i.status!=='paid'),'aging-report.csv')">
          <i class="fa-solid fa-download"></i> Export
        </button>
      </div>
      <div class="table-toolbar">
        <div class="table-search"><i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" id="aging-search" placeholder="Search..." oninput="filterTable('aging-search','aging-table')">
        </div>
      </div>
      <div class="table-wrap">
        <table id="aging-table">
          <thead><tr>
            <th>Invoice</th><th>Customer</th><th>Invoice Date</th><th>Due Date</th>
            <th>Invoice Amt</th><th>Paid</th><th>Balance</th><th>Overdue Days</th><th>Bucket</th>
          </tr></thead>
          <tbody>
            ${unpaidInvoices.sort((a,b) => new Date(a.dueDate)-new Date(b.dueDate)).map(inv => {
              const c = getCustomer(inv.customerId);
              const paid = paidAmount(inv.id);
              const balance = Number(inv.total) - paid;
              const due = new Date(inv.dueDate);
              const overdueDays = Math.floor((today - due) / 86400000);
              let bucket, bucketClass;
              if (overdueDays <= 0) { bucket = 'Current'; bucketClass = 'badge-success'; }
              else if (overdueDays <= 30) { bucket = '0-30'; bucketClass = 'badge-warning'; }
              else if (overdueDays <= 60) { bucket = '31-60'; bucketClass = 'badge-warning'; }
              else if (overdueDays <= 90) { bucket = '61-90'; bucketClass = 'badge-danger'; }
              else { bucket = '90+'; bucketClass = 'badge-danger'; }
              return `<tr>
                <td class="font-mono" style="font-size:11px">${inv.id}</td>
                <td>
                  <div style="font-weight:600">${c.name}</div>
                  <div style="font-size:11px;color:var(--text-muted)">${c.company}</div>
                </td>
                <td>${formatDate(inv.date)}</td>
                <td style="color:${overdueDays > 0 ? 'var(--danger)' : 'inherit'}">${formatDate(inv.dueDate)}</td>
                <td>${formatCurrency(inv.total)}</td>
                <td style="color:var(--success);font-weight:600">${formatCurrency(paid)}</td>
                <td style="color:var(--danger);font-weight:700">${formatCurrency(balance)}</td>
                <td style="color:${overdueDays > 30 ? 'var(--danger)' : overdueDays > 0 ? 'var(--warning)' : 'var(--success)'}">
                  ${overdueDays > 0 ? overdueDays + 'd' : 'On track'}
                </td>
                <td><span class="badge ${bucketClass}">${bucket}</span></td>
              </tr>`;
            }).join('') || '<tr><td colspan="9"><div class="empty-state"><div class="empty-icon"><i class="fa-solid fa-circle-check"></i></div><h3>All invoices are current!</h3></div></td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Avg Days to Pay -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">Average Days to Pay — by Customer</div>
        <div class="card-subtitle">Based on paid invoice history</div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr>
            <th>Customer</th><th>Company</th><th>Avg Days to Pay</th>
            <th>Payment Terms</th><th>Performance</th>
          </tr></thead>
          <tbody>
            ${customers.filter(c => avgDays[c.id] !== undefined).sort((a,b) => avgDays[a.id] - avgDays[b.id]).map(c => {
              const avg = avgDays[c.id];
              const terms = c.paymentTerms || 30;
              const perf = avg <= terms ? 'On Time' : avg <= terms + 15 ? 'Slightly Late' : 'Consistently Late';
              const perfClass = avg <= terms ? 'badge-success' : avg <= terms + 15 ? 'badge-warning' : 'badge-danger';
              const barWidth = Math.min(100, (avg / (terms * 2)) * 100);
              return `<tr>
                <td style="font-weight:600">${c.name}</td>
                <td style="color:var(--text-muted)">${c.company}</td>
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <div style="flex:1;height:6px;background:var(--bg-tertiary);border-radius:3px;overflow:hidden">
                      <div style="width:${barWidth}%;height:100%;background:${avg<=terms?'var(--success)':avg<=terms+15?'var(--warning)':'var(--danger)'};border-radius:3px;transition:width 0.5s"></div>
                    </div>
                    <span style="font-weight:700;font-size:14px;min-width:36px;text-align:right">${avg}d</span>
                  </div>
                </td>
                <td><span class="badge badge-info">Net ${terms}</span></td>
                <td><span class="badge ${perfClass}">${perf}</span></td>
              </tr>`;
            }).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:20px">No paid invoices yet</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Init charts
  requestAnimationFrame(() => {
    initCashFlowChart(forecastDays, forecastAmt);
    initAgingChart(Object.values(agingAmt));
  });
}

function initCashFlowChart(labels, data) {
  const canvas = document.getElementById('cashFlowChart');
  if (!canvas) return;
  if (canvas._chartInstance) canvas._chartInstance.destroy();
  const style = getComputedStyle(document.documentElement);
  const success = style.getPropertyValue('--success').trim() || '#10b981';
  const border = style.getPropertyValue('--border').trim() || '#e2e8f0';
  const textMuted = style.getPropertyValue('--text-muted').trim() || '#718096';
  canvas._chartInstance = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Expected (₹)',
        data,
        borderColor: success,
        backgroundColor: success + '22',
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 6,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: {
        callbacks: { label: ctx => ' ₹' + ctx.raw.toLocaleString('en-IN') }
      }},
      scales: {
        x: { grid: { color: border }, ticks: { color: textMuted, font: { size: 10 }, maxTicksLimit: 10 } },
        y: { grid: { color: border }, ticks: { color: textMuted, font: { size: 11 },
          callback: v => '₹' + (v/100000).toFixed(0) + 'L'
        }}
      }
    }
  });
}

function initAgingChart(data) {
  const canvas = document.getElementById('agingChart');
  if (!canvas) return;
  if (canvas._chartInstance) canvas._chartInstance.destroy();
  canvas._chartInstance = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: ['0-30 days', '31-60 days', '61-90 days', '90+ days'],
      datasets: [{
        data,
        backgroundColor: ['#10b981','#f59e0b','#ef4444','#7c3aed'],
        borderWidth: 0,
        hoverOffset: 6,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '65%',
      plugins: { legend: { display: false } },
    }
  });
}
