# Consultation alerts: Google Sheet + email

Every new consultation request is still saved in Supabase first. This adds:

* a new row in a Google Sheet ("Requests" tab) that the team can open on any phone
* an email alert to hello@northstargermany.com, where Reply answers the student directly

The website itself does not change. Supabase sends each new row to a small Google Apps Script.
Only real, saved requests trigger it, and the script ignores anything without the secret key.

## Part 1: Google Sheet and script (Sahel's Google Workspace account)

1. Go to sheets.google.com and create a blank sheet. Name it **Northstar consultation requests**.
2. In the sheet: **Extensions** > **Apps Script**.
3. Delete everything in the editor and paste the whole of `consultation-alerts.gs`.
4. At the top, change `SECRET` to a long random text (letters and numbers only, 30+ characters).
   Keep it private. If needed, change `NOTIFY_TO`.
5. Click **Save** (disk icon).
6. Test: choose **testAlert** in the function list at the top and click **Run**.
   Google asks for permission the first time: **Review permissions** > choose the account > **Allow**.
   A "Requests" tab with one test row appears, and a test email arrives. Delete the test row afterwards.
7. **Deploy** > **New deployment** > gear icon > **Web app**.
   * Execute as: **Me**
   * Who has access: **Anyone**
   * Click **Deploy** and copy the **Web app URL** (ends in `/exec`).

## Part 2: Supabase webhook

1. supabase.com > project **medical-pathway-site** > **Database** > **Webhooks**
   (or **Integrations** > **Database Webhooks**). Click **Enable webhooks** if asked.
2. **Create a new hook**:
   * Name: `consultation_alert`
   * Table: `consultation_requests`
   * Events: **Insert** only
   * Type: **HTTP Request**, Method: **POST**
   * URL: the Web app URL + `?key=` + your SECRET, for example
     `https://script.google.com/macros/s/AKfy.../exec?key=YOUR_SECRET`
   * Timeout: 5000 ms
3. Save. Submit the form on the website once to test: a row and an email should arrive within a minute.

## If you change the script later

**Deploy** > **Manage deployments** > pencil icon > Version: **New version** > **Deploy**.
The URL stays the same, so Supabase needs no change.
