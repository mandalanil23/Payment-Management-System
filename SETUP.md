# Jainco Pvt Ltd — Payment Management System
## Setup & Deployment Guide

---

## 📁 Project Structure

```
jainco-payment-system/
├── index.html              ← Main app shell (open this in browser)
├── style.css               ← All styles + 7 themes
├── app.js                  ← Core routing, state & utilities
├── config.js               ← ⚙️ Edit this to configure your app
├── dummyData.js            ← Demo data (auto-loads if no API)
├── modules/
│   ├── dashboard.js        ← Main dashboard with charts
│   ├── invoices.js         ← Invoice creation & management
│   ├── payments.js         ← Payment recording
│   ├── followups.js        ← Follow-ups (active, upcoming, history)
│   ├── customers.js        ← Customer master management
│   ├── paymentCycle.js     ← Aging report & cash flow forecast
│   ├── employees.js        ← Team management
│   ├── permissions.js      ← RBAC permission matrix
│   ├── emailSettings.js    ← Email templates & SMTP config
│   ├── profile.js          ← User profile & preferences
│   └── adminPanel.js       ← Company & invoice settings
└── google-apps-script/
    └── Code.gs             ← Google Apps Script backend
```

---

## ✅ STEP 1: Offline Testing (No Setup Required)

1. Download the entire `jainco-payment-system` folder
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge)
3. The app loads automatically with **demo data**
4. All features work offline — no internet required for basic use

> **Tip:** Use VS Code + "Live Server" extension for best experience

---

## ✅ STEP 2: Google Sheet Setup

### 2.1 Create Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com) → Create new sheet
2. Name it: **Jainco PMS Data**
3. Create these 5 sheets (tabs at bottom) — exact names required:

| Sheet Name | Purpose |
|------------|---------|
| `Invoices` | All invoice records |
| `Payments` | Payment entries |
| `Customers` | Customer master |
| `FollowUps` | Follow-up tracking |
| `Employees` | Team members |

### 2.2 Add Header Rows

**Invoices** (Row 1):
```
InvoiceNo | CustomerID | Date | DueDate | Amount | Tax | Total | Status | Items_JSON | Notes
```

**Payments** (Row 1):
```
PaymentID | InvoiceNo | CustomerID | Date | Amount | Mode | RefNo | Notes
```

**Customers** (Row 1):
```
CustomerID | Name | Company | Phone | Email | GSTIN | CreditLimit | PaymentTerms | Address | Status
```

**FollowUps** (Row 1):
```
FollowUpID | CustomerID | InvoiceNo | DueDate | LastContact | NextDate | Status | Notes
```

**Employees** (Row 1):
```
EmpID | Name | Role | Dept | Email | Phone | Status | LastLogin
```

> **Shortcut:** Use the auto-setup function in Step 3 instead of manual headers.

---

## ✅ STEP 3: Deploy Google Apps Script

### 3.1 Open Apps Script

1. In your Google Sheet → click **Extensions** menu → **Apps Script**
2. A new tab opens with the script editor
3. Delete any existing code in `Code.gs`

### 3.2 Paste the Script

1. Open `google-apps-script/Code.gs` from this folder
2. Copy all the content
3. Paste it into the Apps Script editor (replace existing code)
4. Press **Ctrl+S** (or Cmd+S) to save

### 3.3 Setup Sheets Automatically

1. In the script editor, click **Run** → **setupSheets**
2. Authorize when prompted (click "Review permissions" → "Allow")
3. All 5 sheets with proper headers are created automatically!

### 3.4 Deploy as Web App

1. Click **Deploy** button (top right) → **New deployment**
2. Click ⚙️ gear icon → Select **Web app**
3. Fill in details:
   - **Description:** Jainco PMS API v1.0
   - **Execute as:** Me
   - **Who has access:** ✅ **Anyone** (required for frontend to connect)
4. Click **Deploy**
5. Authorize the app permissions when prompted
6. **Copy the Web App URL** — it looks like:
   ```
   https://script.google.com/macros/s/AKfycbXXXXXXXXXXXXXXX/exec
   ```

---

## ✅ STEP 4: Configure the Frontend

1. Open `config.js` in a text editor (Notepad, VS Code, etc.)
2. Paste your Web App URL:

```javascript
const CONFIG = {
  SHEET_API_URL: 'https://script.google.com/macros/s/YOUR_URL_HERE/exec',
  
  COMPANY: {
    name: 'Jainco Pvt Ltd',        // ← Update your company name
    gstin: '07AABCJ1234F1Z5',      // ← Your actual GSTIN
    address: 'Your address here',   // ← Your address
    phone: '+91 XXXXXXXXXX',        // ← Your phone
    email: 'accounts@jainco.in',   // ← Your email
  },
  
  INVOICE: {
    prefix: 'JCO',                  // ← Invoice prefix (e.g. JCO-1001)
    startNumber: 1001,              // ← First invoice number
    defaultDueDays: 30,            // ← Default payment terms
    defaultTaxRate: 18,            // ← Default GST rate (%)
  },
};
```

3. Save the file
4. Refresh `index.html` in your browser
5. You'll see: **"Connected to Google Sheets ✓"** toast notification

---

## ✅ STEP 5: Deploy to the Web (Make it Publicly Accessible)

### Option A — GitHub Pages (Free)

1. Create a free account at [github.com](https://github.com)
2. Create a new repository: **jainco-pms**
3. Upload all project files to the repository
4. Go to **Settings** → **Pages**
5. Under "Source" select: **Deploy from a branch** → **main** → **/ (root)**
6. Click **Save**
7. Wait 1-2 minutes, your URL will be:
   ```
   https://yourusername.github.io/jainco-pms
   ```

### Option B — Netlify (Free, Faster)

1. Go to [netlify.com](https://netlify.com) → Sign up free
2. Click **"Add new site"** → **"Deploy manually"**
3. Drag your entire `jainco-payment-system` folder onto the Netlify page
4. Done! Instant live URL like:
   ```
   https://random-name-123456.netlify.app
   ```
5. Optional: Set a custom domain in Netlify settings

### Option C — Vercel (Free)

1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
2. Import your GitHub repository
3. Click **Deploy** — automatic CI/CD for future updates

---

## 🔧 Troubleshooting

### "Cannot connect to Google Sheets"
- Make sure the Apps Script is deployed with **"Anyone"** access
- Check that the URL in `config.js` is correct (no spaces, no quotes missing)
- Test the API directly: paste the URL in browser and add `?action=ping`
- App auto-falls back to dummy data — all features still work offline

### "CORS error" in browser console
- This is normal when opening `index.html` directly as `file://`
- Use VS Code Live Server or deploy to GitHub Pages/Netlify
- The Google Apps Script URL handles CORS automatically

### Charts not loading
- Check internet connection (Chart.js loads from CDN)
- Or download Chart.js locally and update the script tag in `index.html`

### Invoice numbers not sequential
- Update `CONFIG.INVOICE.startNumber` in `config.js`
- Or use Admin Panel → Invoice Settings to change the prefix

---

## 🔐 Security Notes

- The Google Sheet is protected by your Google account
- Apps Script URL is technically public — do not store passwords in sheets
- For production: add IP whitelist or token-based auth to `Code.gs`
- All `config.js` settings are client-side — don't store sensitive data there

---

## 📱 Mobile Access

The app is fully responsive. To access on mobile:
1. Deploy to GitHub Pages or Netlify (Step 5)
2. Open the URL on your phone
3. On iPhone: Safari → Share → "Add to Home Screen"
4. On Android: Chrome → ⋮ menu → "Add to Home screen"

---

## 📞 Quick Reference

| Task | How |
|------|-----|
| Add customer | Customers → Add Customer button |
| Create invoice | Invoice Entry → fill form → Save Invoice |
| Record payment | Payment Received → select customer & invoice → Record Payment |
| Change theme | Click 🎨 palette icon in top navbar |
| Export data | Admin Panel → Export All Data (JSON) |
| Backup | Admin Panel → Export All Data |
| Reset demo | Admin Panel → Danger Zone → Reset System |
| Print invoice | Invoice Entry → Preview → Print |
| Print receipt | Payment Received → Receipt modal → Print |

---

## 🎨 Available Themes

| Theme | How to Activate |
|-------|----------------|
| Light (Default) | Click palette → Light |
| Dark | Click palette → Dark |
| Ocean Blue | Click palette → Ocean Blue |
| Forest Green | Click palette → Forest Green |
| Royal Purple | Click palette → Royal Purple |
| Sunset Orange | Click palette → Sunset Orange |
| Rose Gold | Click palette → Rose Gold |

---

*Built for Jainco Pvt Ltd — v1.0.0*
*Tech: HTML5 · CSS3 · Vanilla JS · Chart.js · Google Apps Script*
