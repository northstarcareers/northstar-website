/**
 * Northstar: consultation form -> Google Sheet row + email alert
 *
 * The website's form sends each request straight to this script, which:
 *   1. checks the answers (same rules as the form)
 *   2. adds the request as a row in the "Requests" tab of this Google Sheet
 *   3. emails an alert to NOTIFY_TO (Reply goes straight to the student)
 *
 * The script can only ADD rows. Nobody can read the sheet through it.
 * Setup (once, about 10 minutes): see integrations/README.md
 */

// Who gets the alert. Several addresses: 'a@x.com,b@y.com'
const NOTIFY_TO = 'hello@northstargermany.com';

const SHEET_NAME = 'Requests';
const TIME_ZONE = 'Asia/Kolkata';
const MAX_PER_HOUR = 40;          // simple protection against spam floods

const CHOICES = {
  professional_status: ['MBBS student', 'Intern', 'MBBS graduate', 'PG resident', 'Specialist doctor', 'Other'],
  qualification: ['MBBS', 'MD or MS', 'DNB', 'BDS', 'Nursing or allied health', 'Other'],
  start_timeline: ['Immediately', 'Within 3 months', 'In 3 to 6 months', 'In 6 to 12 months', 'Just researching'],
  preferred_time: ['Morning, 9 am to 12 pm', 'Afternoon, 12 pm to 5 pm', 'Evening, 5 pm to 9 pm', 'Any time'],
};

// Column order in the sheet: [field, column title]
const FIELDS = [
  ['received', 'Received (IST)'],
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
  ['follow_up', 'Follow-up (team notes)'],
];

function doPost(e) {
  let d;
  try {
    d = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad request' });
  }

  // Hidden honeypot field: real people never fill it. Pretend success.
  if (d.website) return json_({ ok: true });

  const problem = check_(d);
  if (problem) return json_({ ok: false, error: problem });

  const cache = CacheService.getScriptCache();
  const hourKey = 'count-' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
  const count = Number(cache.get(hourKey) || 0);
  if (count >= MAX_PER_HOUR) return json_({ ok: false, error: 'busy' });

  // Same email twice within 2 minutes = double click; keep only the first
  const emailKey = 'email-' + Utilities.base64EncodeWebSafe(d.email).slice(0, 200);
  if (cache.get(emailKey)) return json_({ ok: true });

  const r = {
    received: Utilities.formatDate(new Date(), TIME_ZONE, 'dd MMM yyyy, HH:mm'),
    full_name: d.full_name,
    email: d.email,
    whatsapp: d.whatsapp,
    country: d.country,
    professional_status: d.professional_status,
    qualification: d.qualification,
    start_timeline: d.start_timeline,
    preferred_time: d.preferred_time,
    topic: d.topic,
    heard_from: d.heard_from,
    wants_updates: d.wants_updates === true ? 'Yes' : 'No',
    follow_up: 'New',
  };
  const values = FIELDS.map(([key]) => String(r[key]));

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    sheet_().appendRow(values.map(safeCell_));
  } finally {
    lock.releaseLock();
  }
  cache.put(hourKey, String(count + 1), 3600);
  cache.put(emailKey, '1', 120);

  try {
    sendAlert_(r, values);
  } catch (err) {
    console.error('Alert email failed: ' + err);   // the row is saved anyway
  }
  return json_({ ok: true });
}

// Returns a problem description, or '' if everything is fine
function check_(d) {
  const str = (k, min, max) => {
    d[k] = typeof d[k] === 'string' ? d[k].trim() : '';
    return d[k].length >= min && d[k].length <= max;
  };
  if (!str('full_name', 2, 120)) return 'full_name';
  if (!str('email', 5, 200) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return 'email';
  d.email = d.email.toLowerCase();
  if (!str('whatsapp', 7, 30) || !/^\+?[0-9\s()-]{7,30}$/.test(d.whatsapp)) return 'whatsapp';
  if (!str('country', 2, 60)) return 'country';
  for (const k in CHOICES) {
    if (CHOICES[k].indexOf(d[k]) === -1) return k;
  }
  if (!str('topic', 3, 1000)) return 'topic';
  if (!str('heard_from', 2, 120)) return 'heard_from';
  if (typeof d.wants_updates !== 'boolean') return 'wants_updates';
  if (d.consent !== true) return 'consent';
  return '';
}

function sendAlert_(r, values) {
  const shown = FIELDS.filter(([k]) => k !== 'follow_up');
  const rows = shown.map(([, title], i) =>
    '<tr><td style="padding:6px 12px 6px 0;color:#5b6b85;vertical-align:top;white-space:nowrap">' +
    esc_(title) + '</td><td style="padding:6px 0;color:#1D3566">' +
    esc_(values[i]).replace(/\n/g, '<br>') + '</td></tr>').join('');

  const wa = String(r.whatsapp).replace(/[^0-9]/g, '');
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:14px">' +
    '<p style="font-size:16px;color:#1D3566"><b>New free consultation request</b></p>' +
    '<table style="border-collapse:collapse">' + rows + '</table>' +
    '<p><a href="https://wa.me/' + wa + '">Open WhatsApp chat</a> &nbsp;|&nbsp; ' +
    '<a href="' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '">Open the sheet</a></p>' +
    '<p style="color:#8a94a6;font-size:12px">Sent by the Northstar website. Reply to this email to answer the student directly.</p>' +
    '</div>';

  MailApp.sendEmail(
    NOTIFY_TO,
    'New consultation request: ' + r.full_name.slice(0, 80),
    'New consultation request.\n\n' + shown.map(([, t], i) => t + ': ' + values[i]).join('\n'),
    { htmlBody: html, name: 'Northstar website', replyTo: r.email }
  );
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME, 0);
    sh.appendRow(FIELDS.map(([, title]) => title));
    sh.getRange(1, 1, 1, FIELDS.length).setFontWeight('bold').setBackground('#E3EEFB');
    sh.setFrozenRows(1);
    sh.setColumnWidth(10, 320);
  }
  return sh;
}

// Stop text like =HYPERLINK(...) or +91... being treated as a formula
function safeCell_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function esc_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Visiting the Web app URL in a browser shows this, so you can see it is running
function doGet() {
  return ContentService.createTextOutput('Northstar form endpoint is running.');
}

// Run this once from the editor (Run > testAlert) to check the sheet and email work.
function testAlert() {
  const res = doPost({
    postData: {
      contents: JSON.stringify({
        full_name: 'Test Student',
        email: 'test-' + Date.now() + '@example.com',
        whatsapp: '+91 98765 43210',
        country: 'India',
        professional_status: 'MBBS graduate',
        qualification: 'MBBS',
        start_timeline: 'Within 3 months',
        preferred_time: 'Evening, 5 pm to 9 pm',
        topic: 'This is a test from the setup. You can delete this row.',
        heard_from: 'Setup test',
        wants_updates: true,
        consent: true,
      }),
    },
  });
  console.log(res.getContent());
}
