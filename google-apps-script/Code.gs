// Aditri Craftworks – saves orders & feedback into this Google Sheet (File > Download > Excel .xlsx)
const OWNER_EMAIL = 'aditrichowdhury99@gmail.com';
const SHEETS = {
  order: ['Timestamp', 'Name', 'Phone', 'Email', 'Address', 'Items', 'Total (₹)', 'Notes'],
  feedback: ['Timestamp', 'Name', 'Rating', 'Feedback']
};

function clean(v, max) {
  v = String(v || '').slice(0, max || 1000).trim();
  return /^[=+\-@]/.test(v) ? "'" + v : v; // block spreadsheet formula injection
}

function sheetFor(type) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const name = type === 'order' ? 'Orders' : 'Feedback';
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(SHEETS[type]);
    sh.getRange(1, 1, 1, SHEETS[type].length).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() { return json({ ok: true }); }

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return json({ ok: true });
  if (!SHEETS[p.type]) return json({ ok: false, error: 'Invalid type' });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const now = new Date();
    if (p.type === 'order') {
      if (!p.name || !p.phone || !p.items) return json({ ok: false, error: 'Missing fields' });
      const row = [now, clean(p.name, 100), clean(p.phone, 20), clean(p.email, 120), clean(p.address, 500),
        clean(p.items, 1000), Number(p.total) || 0, clean(p.notes, 500)];
      sheetFor('order').appendRow(row);
      MailApp.sendEmail(OWNER_EMAIL, 'New candle order – ' + row[1],
        'Name: ' + row[1] + '\nPhone: ' + row[2] + '\nEmail: ' + row[3] + '\nAddress: ' + row[4] +
        '\n\nOrder:\n' + row[5] + '\nTotal: ₹' + row[6] + '\n\nNotes: ' + row[7]);
    } else {
      if (!p.name || !p.message) return json({ ok: false, error: 'Missing fields' });
      sheetFor('feedback').appendRow([now, clean(p.name, 100), Math.min(5, Math.max(1, Number(p.rating) || 5)),
        clean(p.message, 1000)]);
    }
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
