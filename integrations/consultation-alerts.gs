/**
 * Northstar: new consultation request -> Google Sheet row + email alert
 *
 * How it works
 *   Supabase saves the form as before. A Supabase "Database Webhook" then
 *   sends each NEW row to this script, which:
 *     1. adds the request as a row in the "Requests" tab of this Google Sheet
 *     2. emails an alert to NOTIFY_TO (reply goes straight to the student)
 *
 * Setup (once, about 10 minutes): see integrations/README.md
 */

// 1) Change this to a long random text (letters and numbers only, 30+ characters).
//    Use the SAME text at the end of the webhook URL in Supabase: ...exec?key=THIS_TEXT
const SECRET = 'CHANGE-ME-to-a-long-random-text';

// 2) Who gets the alert. Several addresses: 'a@x.com,b@y.com'
const NOTIFY_TO = 'hello@northstargermany.com';

const SHEET_NAME = 'Requests';
const TIME_ZONE = 'Asia/Kolkata';

// Column order in the sheet: [database field, column title]
const FIELDS = [
  ['created_at', 'Received (IST)'],
  ['full_name', 'Name'],
  ['email', 'Email'],
  ['whatsapp', 'WhatsApp'],
  ['country', 'Country'],
  ['professional_status', 'Status'],
  ['qualification', 'Qualification'],
  ['start_timeline', 'Planning to start'],
  ['preferred_time', 'Best time to call (IST)'],
  ['topic', 'Wants to discuss'],
  ['heard_from', 'Heard about us'],
  ['wants_updates', 'Wants updates'],
];

function doPost(e) {
  if (!e || !e.parameter || e.parameter.key !== SECRET) return reply_('forbidden');

  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply_('bad request');
  }
  if (body.type !== 'INSERT' || body.table !== 'consultation_requests' || !body.record) {
    return reply_('ignored');
  }

  const r = body.record;
  const values = FIELDS.map(([key]) => display_(key, r[key]));

  // Lock so two requests at the same moment don't overwrite each other
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    sheet_().appendRow(values.map(safeCell_));
  } finally {
    lock.releaseLock();
  }

  sendAlert_(r, values);
  return reply_('ok');
}

function sendAlert_(r, values) {
  const rows = FIELDS.map(([, title], i) =>
    '<tr><td style="padding:6px 12px 6px 0;color:#5b6b85;vertical-align:top;white-space:nowrap">' +
    esc_(title) + '</td><td style="padding:6px 0;color:#1D3566">' +
    esc_(values[i]).replace(/\n/g, '<br>') + '</td></tr>').join('');

  const wa = String(r.whatsapp || '').replace(/[^0-9]/g, '');
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:14px">' +
    '<p style="font-size:16px;color:#1D3566"><b>New free consultation request</b></p>' +
    '<table style="border-collapse:collapse">' + rows + '</table>' +
    (wa ? '<p><a href="https://wa.me/' + wa + '">Open WhatsApp chat</a> &nbsp;|&nbsp; ' : '<p>') +
    '<a href="' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '">Open the sheet</a></p>' +
    '<p style="color:#8a94a6;font-size:12px">Sent by the Northstar website. Reply to this email to answer the student directly.</p>' +
    '</div>';

  const options = { htmlBody: html, name: 'Northstar website' };
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(r.email || ''))) options.replyTo = r.email;

  MailApp.sendEmail(
    NOTIFY_TO,
    'New consultation request: ' + String(r.full_name || 'Unknown').slice(0, 80),
    'New consultation request.\n\n' + FIELDS.map(([, t], i) => t + ': ' + values[i]).join('\n'),
    options
  );
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(FIELDS.map(([, title]) => title));
    sh.getRange(1, 1, 1, FIELDS.length).setFontWeight('bold').setBackground('#E3EEFB');
    sh.setFrozenRows(1);
  }
  return sh;
}

function display_(key, v) {
  if (v === null || v === undefined) return '';
  if (key === 'created_at') {
    const d = new Date(v);
    return isNaN(d) ? String(v) : Utilities.formatDate(d, TIME_ZONE, 'dd MMM yyyy, HH:mm');
  }
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  return String(v).slice(0, 1000);
}

// Stop text like =HYPERLINK(...) or +91... being treated as a formula
function safeCell_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function esc_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function reply_(text) {
  return ContentService.createTextOutput(text);
}

// Run this once from the editor (Run > testAlert) to check the sheet and email work.
function testAlert() {
  doPost({
    parameter: { key: SECRET },
    postData: {
      contents: JSON.stringify({
        type: 'INSERT',
        table: 'consultation_requests',
        record: {
          created_at: new Date().toISOString(),
          full_name: 'Test Student',
          email: 'test@example.com',
          whatsapp: '+91 98765 43210',
          country: 'India',
          professional_status: 'MBBS graduate',
          qualification: 'MBBS',
          start_timeline: 'Within 3 months',
          preferred_time: 'Evening, 5 pm to 9 pm',
          topic: 'This is a test from the setup. You can delete this row.',
          heard_from: 'Setup test',
          wants_updates: true,
        },
      }),
    },
  });
}
