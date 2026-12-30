# Consultation form: Google Sheet + email alert

The consultation form on the Contact page sends each request straight to a small
Google Apps Script in Northstar's Google Workspace. The script:

* checks the answers (same rules as the form)
* adds the request as a new row in a Google Sheet ("Requests" tab)
* emails an alert to hello@northstargermany.com, where Reply answers the student directly

There is no separate database. The script can only add rows; nobody can read the sheet through it.

## Setup (once, about 10 minutes, in Sahel's Google Workspace account)

1. Go to sheets.google.com and create a blank sheet. Name it **Northstar consultation requests**.
2. In the sheet: **Extensions** > **Apps Script**.
3. Delete everything in the editor and paste the whole of `consultation-alerts.gs`.
   Change `NOTIFY_TO` at the top if the alerts should go somewhere else.
4. Click **Save** (disk icon).
5. Test: choose **testAlert** in the function list at the top and click **Run**.
   The first time, Google asks for permission: **Review permissions** > choose the account > **Allow**.
   A "Requests" tab with one test row appears, and a test email arrives. Delete the test row afterwards.
6. **Deploy** > **New deployment** > gear icon > **Web app**:
   * Description: `Northstar form`
   * Execute as: **Me**
   * Who has access: **Anyone**
   * Click **Deploy** and copy the **Web app URL** (starts with `https://script.google.com/macros/s/` and ends in `/exec`).
7. Put that URL in `js/config.js` as `FORM_ENDPOINT` and push (or send it to the developer).
8. Submit the form once on the website. A row and an email should arrive within a minute.

## Using the sheet

* Newest requests are at the bottom.
* The last column, **Follow-up (team notes)**, starts as "New". Change it to Contacted, Called, Enrolled and so on.
* Share the sheet with Akash (Share button) so both of you can see it on your phones.
* Delete rows of people who do not join after 12 months, as the privacy policy says.

## If you change the script later

**Deploy** > **Manage deployments** > pencil icon > Version: **New version** > **Deploy**.
The URL stays the same, so the website needs no change.
Creating a *New deployment* instead gives a new URL, which would then have to go into `js/config.js`.
