/* ═══════════════════════════════════════
   MY PROFILE MODULE
   ═══════════════════════════════════════ */

function renderProfile(container) {
  const user = AppState.currentUser || DUMMY_DATA.employees[0];
  const initials = user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const activityLog = [
    { action: 'Logged in', time: 'Today, 09:15 AM', ip: '192.168.1.10', icon: 'fa-right-to-bracket', color: 'var(--success)' },
    { action: 'Created Invoice INV-JCO-1034', time: 'Today, 09:45 AM', ip: '192.168.1.10', icon: 'fa-file-invoice', color: 'var(--accent)' },
    { action: 'Marked follow-up done (C005)', time: 'Yesterday, 05:30 PM', ip: '192.168.1.10', icon: 'fa-check', color: 'var(--success)' },
    { action: 'Updated customer Agarwal Traders', time: 'Yesterday, 03:12 PM', ip: '192.168.1.10', icon: 'fa-pen', color: 'var(--warning)' },
    { action: 'Exported payments CSV', time: '15 Apr 2026, 11:00 AM', ip: '192.168.1.11', icon: 'fa-download', color: 'var(--info)' },
    { action: 'Logged in', time: '15 Apr 2026, 09:05 AM', ip: '192.168.1.11', icon: 'fa-right-to-bracket', color: 'var(--success)' },
    { action: 'Recorded payment PAY-012', time: '14 Apr 2026, 04:20 PM', ip: '192.168.1.10', icon: 'fa-circle-check', color: 'var(--success)' },
    { action: 'Added employee Vivek Tiwari', time: '14 Apr 2026, 02:45 PM', ip: '192.168.1.10', icon: 'fa-user-plus', color: 'var(--accent)' },
  ];

  container.innerHTML = `
    <div class="section-header">
      <div><h2>My Profile</h2><p>Manage your account and preferences</p></div>
    </div>

    <div class="grid-65-35">
      <!-- Left: Profile + Forms -->
      <div style="display:flex;flex-direction:column;gap:20px">

        <!-- Profile Card -->
        <div class="card">
          <div class="card-body profile-card">
            <div style="position:relative;cursor:pointer" onclick="document.getElementById('avatar-upload').click()">
              <div class="profile-avatar-lg" id="profile-avatar-display">${initials}</div>
              <div class="avatar-edit"><i class="fa-solid fa-camera"></i></div>
              <input type="file" id="avatar-upload" accept="image/*" style="display:none" onchange="handleAvatarUpload(this)">
            </div>
            <div>
              <h2 style="font-size:20px;font-weight:700">${user.name}</h2>
              <p style="color:var(--text-muted);font-size:13px;margin-top:4px">${user.dept} Department</p>
              <div style="display:flex;gap:8px;margin-top:10px">
                <span class="badge badge-info">${user.role}</span>
                ${statusBadge(user.status)}
              </div>
            </div>
          </div>
        </div>

        <!-- Personal Info -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-user" style="color:var(--accent);margin-right:8px"></i>Personal Information</div>
          </div>
          <div class="card-body">
            <div class="form-row">
              <div class="form-group"><label class="form-label">Full Name *</label>
                <input type="text" class="form-control" id="prof-name" value="${user.name}">
              </div>
              <div class="form-group"><label class="form-label">Designation</label>
                <input type="text" class="form-control" id="prof-designation" value="${user.role}" placeholder="Your job title">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Email *</label>
                <input type="email" class="form-control" id="prof-email" value="${user.email}">
              </div>
              <div class="form-group"><label class="form-label">Phone</label>
                <input type="tel" class="form-control" id="prof-phone" value="${user.phone}">
              </div>
            </div>
            <div class="form-group"><label class="form-label">Department</label>
              <select class="form-control" id="prof-dept">
                ${['Management','Accounts','Finance','Sales','Operations','HR','IT'].map(d => `<option ${user.dept===d?'selected':''}>${d}</option>`).join('')}
              </select>
            </div>
            <button class="btn btn-primary" onclick="saveProfileInfo()">
              <i class="fa-solid fa-floppy-disk"></i> Update Profile
            </button>
          </div>
        </div>

        <!-- Change Password -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-lock" style="color:var(--accent);margin-right:8px"></i>Change Password</div>
          </div>
          <div class="card-body">
            <div class="form-group"><label class="form-label">Current Password</label>
              <input type="password" class="form-control" id="pwd-current" placeholder="Enter current password">
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">New Password</label>
                <input type="password" class="form-control" id="pwd-new" placeholder="Min 8 characters">
              </div>
              <div class="form-group"><label class="form-label">Confirm New Password</label>
                <input type="password" class="form-control" id="pwd-confirm" placeholder="Repeat new password">
              </div>
            </div>
            <!-- Password strength indicator -->
            <div style="margin-bottom:14px" id="pwd-strength-wrap" style="display:none">
              <div style="display:flex;gap:4px;margin-bottom:4px">
                ${[1,2,3,4].map(i => `<div id="pwd-bar-${i}" style="flex:1;height:4px;border-radius:2px;background:var(--bg-tertiary);transition:background 0.3s"></div>`).join('')}
              </div>
              <div id="pwd-strength-label" style="font-size:11px;color:var(--text-muted)"></div>
            </div>
            <button class="btn btn-primary" onclick="changePassword()">
              <i class="fa-solid fa-key"></i> Change Password
            </button>
          </div>
        </div>
      </div>

      <!-- Right Column -->
      <div style="display:flex;flex-direction:column;gap:20px">

        <!-- Notification Preferences -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-bell" style="color:var(--accent);margin-right:8px"></i>Notification Preferences</div>
          </div>
          <div class="card-body">
            ${[
              ['notif-email',    'Email Notifications', 'Receive alerts via email'],
              ['notif-overdue',  'Overdue Alerts',      'Alert when invoices go overdue'],
              ['notif-payment',  'Payment Received',    'Notify on new payments'],
              ['notif-followup', 'Follow-up Reminders', 'Daily follow-up digest'],
              ['notif-export',   'Export Notifications','Alert on data exports'],
            ].map(([id, label, desc], i) => `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;${i>0?'border-top:1px solid var(--border)':''}">
                <div>
                  <div style="font-size:13.5px;font-weight:500">${label}</div>
                  <div style="font-size:12px;color:var(--text-muted)">${desc}</div>
                </div>
                <label class="toggle-switch">
                  <input type="checkbox" id="${id}" checked onchange="saveNotifPrefs()">
                  <span class="toggle-slider"></span>
                </label>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Session Info -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-shield-halved" style="color:var(--accent);margin-right:8px"></i>Session Info</div>
          </div>
          <div class="card-body">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px">
              ${[
                { label: 'Current Session', value: 'Active', color: 'var(--success)' },
                { label: 'Last Login', value: user.lastLogin || 'Today', color: 'inherit' },
                { label: 'IP Address', value: '192.168.1.10', color: 'inherit' },
                { label: 'App Version', value: CONFIG.VERSION, color: 'inherit' },
              ].map(({ label, value, color }) => `
                <div style="background:var(--bg-secondary);border-radius:8px;padding:10px">
                  <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;margin-bottom:3px">${label}</div>
                  <div style="font-weight:600;color:${color}">${value}</div>
                </div>
              `).join('')}
            </div>
            <button class="btn btn-danger w-full btn-sm" onclick="confirmLogout()">
              <i class="fa-solid fa-right-from-bracket"></i> Sign Out
            </button>
          </div>
        </div>

        <!-- Activity Log -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-clock-rotate-left" style="color:var(--accent);margin-right:8px"></i>Recent Activity</div>
          </div>
          <div class="card-body" style="padding:8px 22px">
            <div class="timeline">
              ${activityLog.map(log => `
                <div class="timeline-item">
                  <div class="timeline-dot" style="border-color:${log.color};color:${log.color}">
                    <i class="fa-solid ${log.icon}" style="font-size:11px"></i>
                  </div>
                  <div class="timeline-content">
                    <div class="timeline-text">${log.action}</div>
                    <div class="timeline-date">${log.time} • IP: ${log.ip}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Password strength listener
  const pwdNew = document.getElementById('pwd-new');
  if (pwdNew) {
    pwdNew.addEventListener('input', () => checkPasswordStrength(pwdNew.value));
  }
}

function saveProfileInfo() {
  const name = document.getElementById('prof-name')?.value?.trim();
  if (!name) { showToast('Name cannot be empty', 'error'); return; }
  if (AppState.currentUser) {
    AppState.currentUser.name = name;
    AppState.currentUser.email = document.getElementById('prof-email')?.value || '';
    AppState.currentUser.phone = document.getElementById('prof-phone')?.value || '';
    AppState.currentUser.dept = document.getElementById('prof-dept')?.value || '';
    // Update UI
    const initials = name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase();
    document.getElementById('sidebar-avatar').textContent = initials;
    document.getElementById('sidebar-name').textContent = name;
    document.getElementById('nav-avatar').textContent = initials;
    document.getElementById('nav-username').textContent = name;
    if (AppState.currentUser.id) {
      updateData('employees', AppState.currentUser.id, AppState.currentUser);
    }
  }
  showToast('Profile updated!', 'success');
}

function changePassword() {
  const current = document.getElementById('pwd-current')?.value;
  const newPwd = document.getElementById('pwd-new')?.value;
  const confirm = document.getElementById('pwd-confirm')?.value;
  if (!current || !newPwd || !confirm) { showToast('Fill all password fields', 'error'); return; }
  if (newPwd.length < 8) { showToast('Password must be at least 8 characters', 'error'); return; }
  if (newPwd !== confirm) { showToast('Passwords do not match', 'error'); return; }
  showToast('Password changed successfully!', 'success');
  document.getElementById('pwd-current').value = '';
  document.getElementById('pwd-new').value = '';
  document.getElementById('pwd-confirm').value = '';
}

function checkPasswordStrength(pwd) {
  const bars = [1,2,3,4].map(i => document.getElementById(`pwd-bar-${i}`));
  const label = document.getElementById('pwd-strength-label');
  if (!bars[0]) return;
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const colors = ['var(--danger)','var(--warning)','var(--info)','var(--success)'];
  const labels = ['Weak','Fair','Good','Strong'];
  bars.forEach((bar, i) => {
    bar.style.background = i < score ? colors[score - 1] : 'var(--bg-tertiary)';
  });
  if (label) { label.textContent = pwd ? labels[score - 1] || 'Weak' : ''; label.style.color = score > 0 ? colors[score - 1] : 'inherit'; }
}

function handleAvatarUpload(input) {
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const el = document.getElementById('profile-avatar-display');
    if (el) {
      el.style.backgroundImage = `url(${e.target.result})`;
      el.style.backgroundSize = 'cover';
      el.style.backgroundPosition = 'center';
      el.textContent = '';
    }
    showToast('Avatar updated!', 'success');
  };
  reader.readAsDataURL(file);
}

function saveNotifPrefs() {
  showToast('Preferences saved', 'success');
}

function confirmLogout() {
  showModal('Sign Out', '<p style="text-align:center;padding:20px;font-size:15px">Are you sure you want to sign out?</p>',
    `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
     <button class="btn btn-danger" onclick="closeModal();showToast('Signed out successfully','info')">Sign Out</button>`,
    'modal-sm'
  );
}
