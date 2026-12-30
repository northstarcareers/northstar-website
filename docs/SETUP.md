# Northstar website: setup guide

Everything the site needs, in plain steps. The site is plain HTML, CSS and JavaScript:
no build step, no server, no database.

| Piece | Service | Cost |
|---|---|---|
| Code | GitHub, `northstarcareers/northstar-website` | Free |
| Hosting | Cloudflare Workers (static assets) | Free |
| Domain | northstargermany.com, registered at Squarespace, DNS at Cloudflare | Renews yearly via Google Workspace |
| Form storage and alerts | Google Sheet + Apps Script in Northstar's Google Workspace | Included in Workspace |
| Email | Google Workspace (hello@northstargermany.com) | Workspace subscription |

## 1. Connect the consultation form

Follow [`integrations/README.md`](../integrations/README.md). At the end, the Web app URL goes into
`js/config.js` as `FORM_ENDPOINT`.

## 2. Hosting (already set up)

Cloudflare > **Workers & Pages** > `northstar-website` is connected to the GitHub repository.
Every push to `main` is published automatically in about a minute. Settings are in `wrangler.jsonc`;
files that must not be published are listed in `.assetsignore`.

## 3. Domain

1. Squarespace (domains.squarespace.com) > northstargermany.com > **DNS**: DNSSEC off, then
   **Nameservers** > **Use custom nameservers**: `rene.ns.cloudflare.com` and `ursula.ns.cloudflare.com`.
2. Wait until Cloudflare shows the domain as **Active**.
3. Cloudflare > the domain > **DNS**: delete the four Squarespace `A` records and the `www` CNAME to
   `ext-sq.squarespace.com`. Keep the Google `MX`, `TXT` (SPF) and `google._domainkey` records: they run the email.
4. Cloudflare > **Workers & Pages** > `northstar-website` > **Settings** > **Domains & Routes** > **Add** >
   **Custom domain**: `northstargermany.com`, then again for `www.northstargermany.com`.
5. Optional: turn DNSSEC back on in Cloudflare (domain > **DNS** > **Settings**) and add the DS record it shows in Squarespace.

## 4. After launch

* Google Search Console: add `northstargermany.com`, then submit `https://northstargermany.com/sitemap.xml`.
* Put the website link in the Instagram and YouTube bios.

## Before going live

- [ ] Registered address in the privacy policy and terms
- [ ] Refund and cancellation policy and payment schedule in the terms
- [ ] Grievance officer name in the privacy policy
- [ ] Instagram and YouTube handles confirmed
- [ ] Form tested end to end (row in the sheet and alert email)
- [ ] Legal pages reviewed
