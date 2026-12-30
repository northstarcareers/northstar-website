// Where the consultation form sends its answers.
// Paste the Google Apps Script "Web app URL" here (it ends in /exec).
// Setup steps: integrations/README.md
// This URL is public by design. The script only appends new requests;
// it can never read, change or delete existing rows.

window.SITE_CONFIG = {
  FORM_ENDPOINT: "https://script.google.com/macros/s/AKfycbzCg7VIYSZCqwb1FijAyfZezJoDNjyTVEbXebW2roCD6I94PE1Vdxh3Gh2ckPIzNw9Gow/exec"
};
