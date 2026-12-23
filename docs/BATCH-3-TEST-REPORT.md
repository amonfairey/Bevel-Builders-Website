# Batch 3 test report

Date: 2026-12-23. Branch `batch-3-inquiry-phone-measurement` vs `main` @ `0b01a6f`.
Environment: headless Chrome via Playwright against a local static server. The sandbox blocks Google Fonts, so screenshots use fallback fonts; layout is unaffected.
**Formspree was intercepted in every test. Nothing was sent to the real endpoint and no notification reached any recipient.**

## Automated results: 37 of 37 passed (`/scripts/e2e.py`, reproducible)
- Homepage H1 text, desktop nav stays on one row (67px).
- Mobile: call bar visible; menu shows phone; bar hides while a field is focused.
- Form success path (mocked 200): confirmation shown; exactly one request with the expected fields; URL contains no query string or personal data; `generate_lead` logged only after success and carries only page, form name and project type.
- Form failure path (mocked 500): error message with phone link; `contact_form_error` logged; no `generate_lead`; button re-enabled.
- Validation: submitting with neither phone nor email is blocked with a clear message.
- Honeypot: filled honeypot sends nothing.
- Estimator: phone link present; no event before interaction; `estimator_complete` fires on the visitor's own change; `estimator_email_request` fires only after a confirmed send; payload tagged with form name and tab.
- Telephone links: every one of 16 pages has at least one `tel:` link, and all use `tel:+19165724818`.

## Other checks
- Broken links: 359 internal references checked (hrefs, srcs, anchors), 0 broken. Sitemap URLs all exist. `privacy.html` is the only page not in the sitemap, intentionally.
- Structured data: every JSON-LD block on every page parses. No schema was changed in this batch. Google Rich Results eligibility not tested (tool not reachable from here); valid JSON-LD does not guarantee rich results.
- Horizontal overflow on a 390px phone: baseline measured 413px on the home page and a service page (the other 14 pages with the standard footer share the same footer markup but were not each measured); now 390px on both. The estimator tab strip scrolls inside its own container, as before.

## Not tested here (needs Amon, an account, or a live URL)
- **Real delivery to Amon's inbox.** Needs approval to send one clearly labeled test through the live Formspree endpoint (it would email production recipients) and confirmation of who the endpoint notifies, its plan limit, and spam settings.
- **Formspree vs Netlify Forms plan limits.** Not changing providers until the actual plan limits are checked.
- **GA4 events in a real property** (DebugView). No Measurement ID exists in the code; events are verified in the browser console only.
- **Search Console ownership and sitemap submission.** Needs Amon's Google account. If DNS verification is needed, the exact TXT record will be sent for approval first. No DNS is touched.
- **Mobile performance scores (Lighthouse/PageSpeed).** Not available in this sandbox. Run against the Netlify deploy preview.
- **WWW/HTTPS redirects and live-site match.** Live site could not be fetched from here.

## Brand and privacy review
- Brand check (Bevel rules): new copy passes. Phone, license and company name match. No superlatives, no "fully insured", no self-perform language, residential only. Three older homepage lines that broke the rules were fixed (see change log). Still open for Amon: "no surprise change orders" (homepage), "No surprise invoices" (About), the commercial-career paragraphs on About, and whether "Sacramento" stays in the city dropdown.
- Privacy: form data is posted only to Formspree, as the privacy policy already states. No personal data goes to analytics (allowlist enforced in code). Policy text is still inaccurate in two places (cookie notice, analytics); drafts are in the audit.
