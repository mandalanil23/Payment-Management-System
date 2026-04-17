// ═══════════════════════════════════════════════════════
// JAINCO PVT LTD — Configuration File
// Edit this file to connect your Google Sheet
// ═══════════════════════════════════════════════════════

const CONFIG = {
  // Paste your Google Apps Script Web App URL here
  SHEET_API_URL: '', // e.g. "https://script.google.com/macros/s/AKfy.../exec"

  COMPANY: {
    name: 'Jainco Pvt Ltd',
    tagline: 'Payment Management System',
    gstin: '07AABCJ1234F1Z5',
    address: '45, Sector 18, Gurugram, Haryana — 122015',
    phone: '+91 98765 43210',
    email: 'accounts@jainco.in',
    website: 'www.jainco.in',
    logo: '', // base64 or URL
    currency: '₹',
    locale: 'en-IN',
  },

  INVOICE: {
    prefix: 'JCO',
    startNumber: 1001,
    defaultDueDays: 30,
    defaultTaxRate: 18,
    termsAndConditions: 'Payment due within 30 days. Late payment may attract 2% monthly interest.',
  },

  // App version
  VERSION: '1.0.0',
};
