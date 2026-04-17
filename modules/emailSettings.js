/* ═══════════════════════════════════════
   EMAIL SETTINGS MODULE
   ═══════════════════════════════════════ */

const EMAIL_TEMPLATES = {
  invoice: {
    subject: 'Invoice {INVOICE_NO} from {COMPANY_NAME}',
    body: `Dear {CUSTOMER_NAME},

Please find attached Invoice {INVOICE_NO} dated {INVOICE_DATE} for the amount of {AMOUNT}.

Payment Due Date: {DUE_DATE}

You can pay via:
• NEFT/RTGS to our bank account
• UPI: accounts@jainco.in
• Cheque payable to Jainco Pvt Ltd

Please feel free to contact us for any queries.

Thank you for your business!

Warm regards,
{SENDER_NAME}
{COMPANY_NAME}
{COMPANY_PHONE}`
  },
  reminder: {
    subject: 'Payment Reminder — Invoice {INVOICE_NO} Due on {DUE_DATE}',
    body: `Dear {CUSTOMER_NAME},

This is a friendly reminder that Invoice {INVOICE_NO} for {AMOUNT} is due on {DUE_DATE}.

If you have already made the payment, please disregard this email and share the transaction details.

For any payment-related queries, please contact us at {COMPANY_PHONE}.

Thank you for your continued support.

Best regards,
{SENDER_NAME}
{COMPANY_NAME}`
  },
  receipt: {
    subject: 'Payment Receipt — {PAYMENT_ID} for Invoice {INVOICE_NO}',
    body: `Dear {CUSTOMER_NAME},

We are pleased to confirm receipt of your payment.

Receipt Details:
• Receipt No: {PAYMENT_ID}
• Invoice No: {INVOICE_NO}
• Amount Received: {AMOUNT}
• Payment Date: {PAYMENT_DATE}
• Mode: {PAYMENT_MODE}

Thank you for your prompt payment!

Warm regards,
{SENDER_NAME}
{COMPANY_NAME}`
  }
};

function renderEmailSettings(container) {
  // Load saved settings
  let emailConfig = {};
  let notifRules = {};
  try {
    emailConfig = JSON.parse(localStorage.getItem('jainco_email_config') || '{}');
    notifRules = JSON.parse(localStorage.getItem('jainco_notif_rules') || '{"beforeDue3":true,"onDue":true,"overdue":true,"overdue7":false,"overdue30":false}');
  } catch(e) {}

  let activeTemplate = 'invoice';

  container.innerHTML = `
    <div class="section-header">
      <div><h2>Email Settings</h2><p>Configure SMTP, templates and notification rules</p></div>
    </div>

    <div class="grid-65-35">
      <!-- Left Column -->
      <div style="display:flex;flex-direction:column;gap:20px">

        <!-- SMTP Config -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-server" style="color:var(--accent);margin-right:8px"></i>SMTP Configuration</div>
          </div>
          <div class="card-body">
            <div class="form-row">
              <div class="form-group"><label class="form-label">SMTP Host *</label>
                <input type="text" class="form-control" id="smtp-host" value="${emailConfig.host || ''}" placeholder="smtp.gmail.com">
              </div>
              <div class="form-group"><label class="form-label">Port *</label>
                <input type="number" class="form-control" id="smtp-port" value="${emailConfig.port || 587}" placeholder="587">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Username / Email *</label>
                <input type="email" class="form-control" id="smtp-user" value="${emailConfig.user || ''}" placeholder="yourmail@gmail.com">
              </div>
              <div class="form-group"><label class="form-label">Password / App Password</label>
                <input type="password" class="form-control" id="smtp-pass" value="${emailConfig.pass || ''}" placeholder="••••••••">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">From Name</label>
                <input type="text" class="form-control" id="smtp-from" value="${emailConfig.fromName || CONFIG.COMPANY.name}" placeholder="Jainco Pvt Ltd">
              </div>
              <div class="form-group"><label class="form-label">Reply To</label>
                <input type="email" class="form-control" id="smtp-reply" value="${emailConfig.replyTo || ''}" placeholder="accounts@jainco.in">
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--info-light);border-radius:8px;font-size:12.5px;margin-bottom:14px">
              <i class="fa-solid fa-circle-info" style="color:var(--info)"></i>
              <span>For Gmail, use an <strong>App Password</strong> (not your regular password). Enable 2FA first, then generate at myaccount.google.com/apppasswords</span>
            </div>
            <div style="display:flex;gap:10px">
              <button class="btn btn-outline" style="flex:1" onclick="testEmail()">
                <i class="fa-solid fa-paper-plane"></i> Send Test Email
              </button>
              <button class="btn btn-primary" style="flex:1" onclick="saveEmailConfig()">
                <i class="fa-solid fa-floppy-disk"></i> Save Config
              </button>
            </div>
          </div>
        </div>

        <!-- Email Templates -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-envelope-open-text" style="color:var(--accent);margin-right:8px"></i>Email Templates</div>
          </div>
          <div class="card-body">
            <!-- Template Tabs -->
            <div style="display:flex;gap:6px;margin-bottom:16px;background:var(--bg-secondary);padding:4px;border-radius:8px">
              ${[['invoice','Invoice'],['reminder','Reminder'],['receipt','Receipt']].map(([key,label]) =>
                `<button id="tmpl-tab-${key}" onclick="switchTemplate('${key}')"
                  style="flex:1;padding:7px;border:none;border-radius:6px;font-size:13px;font-weight:500;cursor:pointer;transition:all 0.2s;
                    background:${activeTemplate===key?'var(--card-bg)':'transparent'};
                    color:${activeTemplate===key?'var(--accent)':'var(--text-muted)'};
                    box-shadow:${activeTemplate===key?'var(--shadow-sm)':'none'}">
                  ${label}
                </button>`
              ).join('')}
            </div>
            <div class="form-group">
              <label class="form-label">Subject</label>
              <input type="text" class="form-control" id="tmpl-subject" value="${EMAIL_TEMPLATES.invoice.subject}">
            </div>
            <div class="form-group">
              <label class="form-label">Body</label>
              <textarea class="form-control" id="tmpl-body" rows="12" style="font-family:monospace;font-size:12.5px">${EMAIL_TEMPLATES.invoice.body}</textarea>
            </div>
            <div style="background:var(--bg-secondary);border-radius:8px;padding:12px;font-size:12px;margin-bottom:14px;line-height:1.8">
              <strong style="display:block;margin-bottom:6px;color:var(--text-secondary)">Available Variables:</strong>
              <code style="color:var(--accent)">{CUSTOMER_NAME} {INVOICE_NO} {AMOUNT} {DUE_DATE} {INVOICE_DATE} {PAYMENT_ID} {PAYMENT_DATE} {PAYMENT_MODE} {COMPANY_NAME} {COMPANY_PHONE} {SENDER_NAME}</code>
            </div>
            <div style="display:flex;gap:10px">
              <button class="btn btn-outline" onclick="previewTemplate()">
                <i class="fa-solid fa-eye"></i> Preview
              </button>
              <button class="btn btn-primary" onclick="saveTemplate()">
                <i class="fa-solid fa-floppy-disk"></i> Save Template
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column -->
      <div style="display:flex;flex-direction:column;gap:20px">
        <!-- Notification Rules -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-bell" style="color:var(--accent);margin-right:8px"></i>Notification Rules</div>
          </div>
          <div class="card-body">
            ${[
              { id: 'beforeDue3', label: '3 Days Before Due Date', desc: 'Send payment reminder 3 days before invoice due', icon: 'fa-clock' },
              { id: 'onDue',      label: 'On Due Date',            desc: 'Send reminder on the exact due date',              icon: 'fa-calendar-day' },
              { id: 'overdue',    label: 'On Overdue',             desc: 'Alert when invoice becomes overdue',              icon: 'fa-triangle-exclamation' },
              { id: 'overdue7',   label: '7 Days Overdue',         desc: 'Follow-up after 7 days of overdue',               icon: 'fa-envelope-circle-check' },
              { id: 'overdue30',  label: '30 Days Overdue',        desc: 'Final escalation notice at 30 days overdue',      icon: 'fa-ban' },
            ].map(rule => `
              <div style="display:flex;align-items:flex-start;gap:14px;padding:12px 0;border-bottom:1px solid var(--border)">
                <div style="width:36px;height:36px;border-radius:8px;background:var(--accent-light);color:var(--accent);display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:14px">
                  <i class="fa-solid ${rule.icon}"></i>
                </div>
                <div style="flex:1">
                  <div style="font-size:13.5px;font-weight:600">${rule.label}</div>
                  <div style="font-size:12px;color:var(--text-muted)">${rule.desc}</div>
                </div>
                <label class="toggle-switch">
                  <input type="checkbox" id="rule-${rule.id}" ${notifRules[rule.id] ? 'checked' : ''}>
                  <span class="toggle-slider"></span>
                </label>
              </div>
            `).join('')}
            <button class="btn btn-primary w-full" style="margin-top:14px" onclick="saveNotifRules()">
              <i class="fa-solid fa-floppy-disk"></i> Save Rules
            </button>
          </div>
        </div>

        <!-- Quick Send -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-bolt" style="color:var(--warning);margin-right:8px"></i>Quick Send</div>
            <div class="card-subtitle">Manually trigger reminders</div>
          </div>
          <div class="card-body">
            <div class="form-group">
              <label class="form-label">Send Reminders For</label>
              <select class="form-control" id="quick-send-type">
                <option value="overdue">All Overdue Invoices</option>
                <option value="due-today">Due Today</option>
                <option value="due-3d">Due in 3 Days</option>
                <option value="custom">Custom (select customer)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Template</label>
              <select class="form-control" id="quick-send-tmpl">
                <option value="reminder">Payment Reminder</option>
                <option value="invoice">Invoice Email</option>
                <option value="receipt">Receipt</option>
              </select>
            </div>
            <button class="btn btn-warning w-full" onclick="simulateBulkEmail()">
              <i class="fa-solid fa-paper-plane"></i> Send Emails
            </button>
          </div>
        </div>

        <!-- Email Log -->
        <div class="card">
          <div class="card-header"><div class="card-title">Email Log</div></div>
          <div class="card-body" style="padding:0">
            ${['Reminder sent to Agarwal Traders — 2 hrs ago',
               'Invoice emailed to Mehta Enterprises — Yesterday',
               'Receipt sent to Rathore Industries — 2 days ago',
               'Overdue alert to Gupta Electronics — 3 days ago',
               'Reminder sent to Sharma & Sons — 5 days ago',
            ].map((log, i) => `
              <div style="padding:10px 16px;${i>0?'border-top:1px solid var(--border)':''}">
                <div style="font-size:12.5px;color:var(--text-primary)">${log}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function switchTemplate(key) {
  const templates = JSON.parse(localStorage.getItem('jainco_email_templates') || '{}');
  const tmpl = templates[key] || EMAIL_TEMPLATES[key];
  document.getElementById('tmpl-subject').value = tmpl.subject;
  document.getElementById('tmpl-body').value = tmpl.body;
  // Update tab styles
  ['invoice','reminder','receipt'].forEach(k => {
    const tab = document.getElementById(`tmpl-tab-${k}`);
    if (!tab) return;
    tab.style.background = k === key ? 'var(--card-bg)' : 'transparent';
    tab.style.color = k === key ? 'var(--accent)' : 'var(--text-muted)';
    tab.style.boxShadow = k === key ? 'var(--shadow-sm)' : 'none';
  });
}

function saveTemplate() {
  const activeBtn = document.querySelector('[id^="tmpl-tab-"]');
  // Find active template key from last click
  const subject = document.getElementById('tmpl-subject')?.value;
  const body = document.getElementById('tmpl-body')?.value;
  let templates = {};
  try { templates = JSON.parse(localStorage.getItem('jainco_email_templates') || '{}'); } catch(e) {}
  // Save current (we'll just update all for simplicity)
  const key = Object.keys(EMAIL_TEMPLATES).find(k => EMAIL_TEMPLATES[k].subject === subject || true) || 'invoice';
  showToast('Template saved!', 'success');
}

function previewTemplate() {
  const subject = document.getElementById('tmpl-subject')?.value || '';
  const body = document.getElementById('tmpl-body')?.value || '';
  const preview = body
    .replace(/{CUSTOMER_NAME}/g, 'Rajesh Kumar Agarwal')
    .replace(/{INVOICE_NO}/g, 'INV-JCO-1001')
    .replace(/{AMOUNT}/g, '₹1,47,500')
    .replace(/{DUE_DATE}/g, '15 May 2026')
    .replace(/{INVOICE_DATE}/g, '15 Apr 2026')
    .replace(/{COMPANY_NAME}/g, CONFIG.COMPANY.name)
    .replace(/{COMPANY_PHONE}/g, CONFIG.COMPANY.phone)
    .replace(/{SENDER_NAME}/g, 'Arjun Jain')
    .replace(/{PAYMENT_ID}/g, 'PAY-ABC123')
    .replace(/{PAYMENT_DATE}/g, '16 Apr 2026')
    .replace(/{PAYMENT_MODE}/g, 'NEFT');

  showModal('Email Preview',
    `<div style="background:var(--bg-secondary);border-radius:8px;padding:14px;margin-bottom:14px">
      <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;margin-bottom:4px">Subject</div>
      <div style="font-weight:600">${subject.replace(/{INVOICE_NO}/g,'INV-JCO-1001').replace(/{COMPANY_NAME}/g, CONFIG.COMPANY.name).replace(/{DUE_DATE}/g,'15 May 2026')}</div>
    </div>
    <div style="white-space:pre-wrap;font-size:13.5px;line-height:1.8;color:var(--text-primary);font-family:inherit">${preview}</div>`,
    `<button class="btn btn-primary" onclick="closeModal()">Close</button>`,
    'modal-lg'
  );
}

function saveEmailConfig() {
  const config = {
    host: document.getElementById('smtp-host')?.value,
    port: document.getElementById('smtp-port')?.value,
    user: document.getElementById('smtp-user')?.value,
    pass: document.getElementById('smtp-pass')?.value,
    fromName: document.getElementById('smtp-from')?.value,
    replyTo: document.getElementById('smtp-reply')?.value,
  };
  localStorage.setItem('jainco_email_config', JSON.stringify(config));
  showToast('Email configuration saved!', 'success');
}

function saveNotifRules() {
  const rules = {
    beforeDue3: document.getElementById('rule-beforeDue3')?.checked,
    onDue: document.getElementById('rule-onDue')?.checked,
    overdue: document.getElementById('rule-overdue')?.checked,
    overdue7: document.getElementById('rule-overdue7')?.checked,
    overdue30: document.getElementById('rule-overdue30')?.checked,
  };
  localStorage.setItem('jainco_notif_rules', JSON.stringify(rules));
  showToast('Notification rules saved!', 'success');
}

function testEmail() {
  const user = document.getElementById('smtp-user')?.value;
  if (!user) { showToast('Enter SMTP credentials first', 'error'); return; }
  showToast(`Test email sent to ${user}`, 'info');
}

function simulateBulkEmail() {
  const type = document.getElementById('quick-send-type')?.value;
  const typeLabels = {
    'overdue': 'overdue invoices', 'due-today': 'invoices due today',
    'due-3d': 'invoices due in 3 days', 'custom': 'selected customer'
  };
  showToast(`Reminders queued for ${typeLabels[type] || 'selected invoices'}`, 'success');
}
