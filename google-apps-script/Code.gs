// ═══════════════════════════════════════════════════════════════
// JAINCO PVT LTD — Google Apps Script Backend (Code.gs)
// Deploy as Web App with "Anyone" access
// ═══════════════════════════════════════════════════════════════

const SHEET_NAMES = {
  invoices:  'Invoices',
  payments:  'Payments',
  customers: 'Customers',
  followUps: 'FollowUps',
  employees: 'Employees',
};

// Column headers for each sheet
const HEADERS = {
  Invoices:  ['InvoiceNo','CustomerID','Date','DueDate','Amount','Tax','Total','Status','Items_JSON','Notes'],
  Payments:  ['PaymentID','InvoiceNo','CustomerID','Date','Amount','Mode','RefNo','Notes'],
  Customers: ['CustomerID','Name','Company','Phone','Email','GSTIN','CreditLimit','PaymentTerms','Address','Status'],
  FollowUps: ['FollowUpID','CustomerID','InvoiceNo','DueDate','LastContact','NextDate','Status','Notes'],
  Employees: ['EmpID','Name','Role','Dept','Email','Phone','Status','LastLogin'],
};

// ── Utility: Get Sheet or Create ──
function getSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    const headers = HEADERS[name];
    if (headers) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length)
        .setBackground('#1e2a3b')
        .setFontColor('#ffffff')
        .setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

// ── Read sheet → array of objects ──
function sheetToObjects(sheetName) {
  const sheet = getSheet(sheetName);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = row[i]; });
    return obj;
  });
}

// ── Append row to sheet ──
function appendRow(sheetName, obj) {
  const sheet = getSheet(sheetName);
  const headers = HEADERS[sheetName];
  const row = headers.map(h => obj[h] !== undefined ? obj[h] : '');
  sheet.appendRow(row);
}

// ── Update row by ID ──
function updateRow(sheetName, idField, idValue, updates) {
  const sheet = getSheet(sheetName);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idCol = headers.indexOf(idField);
  if (idCol === -1) return false;
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][idCol]) === String(idValue)) {
      Object.keys(updates).forEach(key => {
        const col = headers.indexOf(key);
        if (col > -1) sheet.getRange(i + 1, col + 1).setValue(updates[key]);
      });
      return true;
    }
  }
  return false;
}

// ── Delete row by ID ──
function deleteRow(sheetName, idField, idValue) {
  const sheet = getSheet(sheetName);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idCol = headers.indexOf(idField);
  if (idCol === -1) return false;
  for (let i = data.length - 1; i >= 1; i--) {
    if (String(data[i][idCol]) === String(idValue)) {
      sheet.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

// ── GET Handler ──
function doGet(e) {
  const action = e.parameter.action || 'getAll';
  const collection = e.parameter.collection || '';
  let result;

  try {
    if (action === 'getAll') {
      result = {
        success: true,
        data: {
          invoices:  mapInvoices(sheetToObjects(SHEET_NAMES.invoices)),
          payments:  mapPayments(sheetToObjects(SHEET_NAMES.payments)),
          customers: mapCustomers(sheetToObjects(SHEET_NAMES.customers)),
          followUps: mapFollowUps(sheetToObjects(SHEET_NAMES.followUps)),
          employees: mapEmployees(sheetToObjects(SHEET_NAMES.employees)),
        }
      };
    } else if (action === 'get' && collection) {
      const sheetName = SHEET_NAMES[collection];
      if (!sheetName) throw new Error('Invalid collection: ' + collection);
      result = { success: true, data: sheetToObjects(sheetName) };
    } else if (action === 'ping') {
      result = { success: true, message: 'Jainco API is online', version: '1.0.0' };
    } else {
      result = { success: false, error: 'Unknown action: ' + action };
    }
  } catch (err) {
    result = { success: false, error: err.message };
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── POST Handler ──
function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch(err) {
    return jsonResponse({ success: false, error: 'Invalid JSON body' });
  }

  const { action, collection, record, id, updates } = body;
  let result;

  try {
    const collectionMap = {
      invoices:  { sheet: SHEET_NAMES.invoices,  id: 'InvoiceNo' },
      payments:  { sheet: SHEET_NAMES.payments,  id: 'PaymentID' },
      customers: { sheet: SHEET_NAMES.customers, id: 'CustomerID' },
      followUps: { sheet: SHEET_NAMES.followUps, id: 'FollowUpID' },
      employees: { sheet: SHEET_NAMES.employees, id: 'EmpID' },
    };

    const meta = collectionMap[collection];
    if (!meta) throw new Error('Invalid collection: ' + collection);

    if (action === 'save') {
      // Map frontend record keys to sheet column names
      const mapped = mapToSheetRecord(collection, record);
      appendRow(meta.sheet, mapped);
      result = { success: true, message: 'Record saved' };

    } else if (action === 'update') {
      const mapped = mapToSheetRecord(collection, updates);
      const updated = updateRow(meta.sheet, meta.id, id, mapped);
      result = { success: updated, message: updated ? 'Updated' : 'Record not found' };

    } else if (action === 'delete') {
      const deleted = deleteRow(meta.sheet, meta.id, id);
      result = { success: deleted, message: deleted ? 'Deleted' : 'Record not found' };

    } else {
      result = { success: false, error: 'Unknown action: ' + action };
    }
  } catch (err) {
    result = { success: false, error: err.message };
  }

  return jsonResponse(result);
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── Data Mappers: Sheet rows → Frontend format ──

function mapInvoices(rows) {
  return rows.map(r => ({
    id: r['InvoiceNo'],
    customerId: r['CustomerID'],
    date: r['Date'],
    dueDate: r['DueDate'],
    amount: Number(r['Amount']) || 0,
    tax: Number(r['Tax']) || 0,
    total: Number(r['Total']) || 0,
    status: r['Status'] || 'pending',
    items: tryParseJSON(r['Items_JSON'], []),
    notes: r['Notes'] || '',
  }));
}

function mapPayments(rows) {
  return rows.map(r => ({
    id: r['PaymentID'],
    invoiceId: r['InvoiceNo'],
    customerId: r['CustomerID'],
    date: r['Date'],
    amount: Number(r['Amount']) || 0,
    mode: r['Mode'] || '',
    refNo: r['RefNo'] || '',
    notes: r['Notes'] || '',
  }));
}

function mapCustomers(rows) {
  return rows.map(r => ({
    id: r['CustomerID'],
    name: r['Name'],
    company: r['Company'],
    phone: r['Phone'],
    email: r['Email'],
    gstin: r['GSTIN'] || '',
    creditLimit: Number(r['CreditLimit']) || 0,
    paymentTerms: Number(r['PaymentTerms']) || 30,
    address: r['Address'] || '',
    status: r['Status'] || 'active',
  }));
}

function mapFollowUps(rows) {
  return rows.map(r => ({
    id: r['FollowUpID'],
    customerId: r['CustomerID'],
    invoiceId: r['InvoiceNo'],
    dueDate: r['DueDate'],
    lastContact: r['LastContact'],
    nextDate: r['NextDate'],
    status: r['Status'] || 'upcoming',
    notes: r['Notes'] || '',
  }));
}

function mapEmployees(rows) {
  return rows.map(r => ({
    id: r['EmpID'],
    name: r['Name'],
    role: r['Role'],
    dept: r['Dept'],
    email: r['Email'],
    phone: r['Phone'],
    status: r['Status'] || 'active',
    lastLogin: r['LastLogin'] || null,
  }));
}

// ── Map frontend object → sheet column names ──
function mapToSheetRecord(collection, obj) {
  const maps = {
    invoices: {
      id: 'InvoiceNo', customerId: 'CustomerID', date: 'Date', dueDate: 'DueDate',
      amount: 'Amount', tax: 'Tax', total: 'Total', status: 'Status',
      items: 'Items_JSON', notes: 'Notes',
    },
    payments: {
      id: 'PaymentID', invoiceId: 'InvoiceNo', customerId: 'CustomerID', date: 'Date',
      amount: 'Amount', mode: 'Mode', refNo: 'RefNo', notes: 'Notes',
    },
    customers: {
      id: 'CustomerID', name: 'Name', company: 'Company', phone: 'Phone', email: 'Email',
      gstin: 'GSTIN', creditLimit: 'CreditLimit', paymentTerms: 'PaymentTerms',
      address: 'Address', status: 'Status',
    },
    followUps: {
      id: 'FollowUpID', customerId: 'CustomerID', invoiceId: 'InvoiceNo', dueDate: 'DueDate',
      lastContact: 'LastContact', nextDate: 'NextDate', status: 'Status', notes: 'Notes',
    },
    employees: {
      id: 'EmpID', name: 'Name', role: 'Role', dept: 'Dept',
      email: 'Email', phone: 'Phone', status: 'Status', lastLogin: 'LastLogin',
    },
  };

  const fieldMap = maps[collection] || {};
  const result = {};
  Object.keys(obj).forEach(key => {
    const sheetKey = fieldMap[key] || key;
    let val = obj[key];
    // Serialize arrays/objects to JSON
    if (typeof val === 'object' && val !== null) val = JSON.stringify(val);
    result[sheetKey] = val;
  });
  return result;
}

// ── Helper ──
function tryParseJSON(str, fallback) {
  try { return JSON.parse(str); } catch(e) { return fallback; }
}

// ── Sheet Setup Trigger ──
function setupSheets() {
  Object.values(SHEET_NAMES).forEach(name => getSheet(name));
  SpreadsheetApp.getUi().alert('✅ All sheets created successfully!\n\nYou can now deploy this as a Web App.');
}

// ── Menu for easy access ──
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⚙️ Jainco PMS')
    .addItem('Setup All Sheets', 'setupSheets')
    .addSeparator()
    .addItem('View Invoice Count', 'showStats')
    .addToUi();
}

function showStats() {
  const counts = Object.entries(SHEET_NAMES).map(([key, name]) => {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
    const count = sheet ? Math.max(0, sheet.getLastRow() - 1) : 0;
    return `${name}: ${count} records`;
  });
  SpreadsheetApp.getUi().alert('📊 Data Summary\n\n' + counts.join('\n'));
}
