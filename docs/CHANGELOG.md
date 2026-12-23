# Bevel Builders website change log

Newest first. Production = `main`, built by Netlify with no build step.

## Batch 3: inquiry reliability, click-to-call, measurement groundwork (branch `batch-3-inquiry-phone-measurement`, NOT deployed)

Baseline: `main` @ `0b01a6f` (2026-11-22). Audit: `docs/AUDIT-2026-12-23.md`. Test results: `docs/BATCH-3-TEST-REPORT.md`.

### Changed
- **Homepage contact form now submits.** Previously had no action or handler, so a submission reloaded the page with the visitor's details in the URL and delivered nothing. Now posts JSON to the existing Formspree endpoint (`mjgelgzo`, same one the estimator uses), shows a confirmation or an error that includes the phone number, and never puts form data in the URL. Spam protection: hidden honeypot field (`_gotcha`).
- **Form fields:** name (required); phone and/or email (at least one); project city; project type; project description (required); timeline, budget range, how-heard (optional). Previously: name, email, phone, message, all required.
- **Click-to-call** `tel:+19165724818`: nav on all 16 pages (and in the mobile menu), homepage hero button, homepage contact section, "or call" line under the bottom CTA on every project, service and About page, next to each estimator button, and a mobile call bar on all pages except the estimator and privacy page. The bar hides while a form field has focus and while the contact section is on screen.
- **Homepage H1** changed from "An El Dorado Hills general contractor you can actually trust." to "Kitchens, Baths & Additions in El Dorado Hills" (chosen by Amon, Dec 22). Page `<title>` unchanged.
- **Removed unsupported claim** "The form also has built-in bot filtering..." and the joke tone of that note; replaced with a plain data-use sentence matching the privacy policy.
- **Brand-rule wording fixes (homepage):** "permitting handled in-house" became "permitting coordinated by Bevel"; "Our team executes the plan" became "Our trade partners carry out the plan under Amon's oversight"; "Fully Bonded" heading became "Licensed and Bonded".
- **Estimator:** submissions now carry `form_name`, tab and a subject line ("Bevel website inquiry (estimator: kitchen)"); events added; copyright year 2025 to 2026. Calculation logic untouched.
- **Mobile layout bug fixed on 15 pages:** the footer link row was ~22px wider than a phone screen, causing sideways scroll. Fixed in `site.css`.
- `privacy.html`: phone link format; contact-form field list updated to the new fields; analytics and cookie sections rewritten (the old text claimed no analytics and a cookie notice that did not exist).

### Added
- `site.js`: event helper, click_to_call, call-bar behavior, homepage form handler.
- `site.css`: shared styles for the above.
- `_redirects`: serves `/docs/*` as 404 so internal notes are not public.
- `docs/`: audit, change log, test report, before/after screenshots.

### Analytics events
| Event | Fires when | Parameters (allowlist; nothing else is ever sent) |
|---|---|---|
| `click_to_call` | A visitor taps or clicks any `tel:` link. A tap is not a completed call. | `link_location` (nav, hero, contact, sticky, cta, estimator, form_error, form_success), `page_path` |
| `generate_lead` | Only after the server confirms receipt of the homepage form | `form_name`, `project_type`, `page_path` |
| `estimator_complete` | First time a visitor's own input changes a tab's range, once per tab per page view. Usage metric, not a lead. | `estimator_tab`, `page_path` |
| `estimator_email_request` | Only after the server confirms the estimator email request | `form_name`, `estimator_tab`, `page_path` |
| `contact_form_error` | Validation failure, network failure or server error on either form | `form_name`, `error_type` (validation, network, server), `estimator_tab`, `page_path` |

No names, phone numbers, emails, addresses or message text are passed to analytics. Test without sending anything: add `?bevel_debug=1` to any URL and watch the browser console.

### Measurement is ON in this batch (Dec 22, 2026)
Amon supplied GA4 Measurement ID `G-GNBVZPZHNF` (existing Google Analytics account, no stream was connected before). It is set in `site.js` and only runs on bevelbuilders.com and www.bevelbuilders.com, so Netlify preview visits and tests never reach the property (this also means GA4 cannot be checked on the preview; check Realtime on the live site after merge). `privacy.html` was updated in the same change: contact-form field list, analytics and cookie sections, "Last updated: December 2026". Still to do in GA4 after merge: confirm the web stream receives data (Realtime), and mark `generate_lead` and `estimator_email_request` as key events.

### Rollback
- Before merge: close the pull request. Nothing changes.
- After merge and deploy: on GitHub, open the merged pull request and press "Revert", then merge the revert. Or in Netlify, Deploys, pick the deploy before this one, "Publish deploy". Either returns the site to commit `0b01a6f` behavior. (Note: that restores the homepage form that does not deliver.)

## Batch 2 (2026-11-22, `0b01a6f`)
SEO, renamed photos with alt text, five service pages, patio captions, GeneralContractor schema, sitemap and robots.

## Batch 1 (2026-11-22)
Removed workers' comp and "fully insured" claims; "in construction since 2010"; About page residential-only.
