# DPDP Act plan (draft, for counsel review)

Scope: the Digital Personal Data Protection Act, 2023 and its rules, as they apply to Solvix Group's website, accounts, forms and visitor analytics. This is an engineering plan, not legal advice. The rules under the Act are being notified in stages; confirm their current status before relying on any timeline below.

## Where we stand (built in this change)

- Consent banner: Accept and Reject have the same size, style and placement. Analytics only starts after an explicit Accept.
- Withdrawal: a "Privacy & tracking" link in the footer. Withdrawing stops analytics, deletes that browser's page views and visitor links, and keeps a consent record as proof.
- Consent records: `tracking_consents` stores each decision, the policy version, and the time. Purged with the same retention as analytics.
- Data minimisation: no IP addresses, no user agent, no fingerprinting, no keystrokes. Paths with queries, emails or long digit runs are discarded. Referrers are stored as domain only. UTM values are whitelisted.
- Email linking: linking happens only for visitors whose latest decision is "accepted". Emails from forms are stored as "unverified".
- Retention: `TRACKING_RETENTION_MONTHS` (default 12). `npm run tracking:cleanup` deletes older records.
- Draft privacy policy at `/privacy`, marked DRAFT with placeholders in square brackets.

## Checklist before publishing

| Area | Action | Owner |
| --- | --- | --- |
| Notice | Counsel to finalise the policy. Confirm the registered name and address, contact email, grievance officer, and retention periods for requests and accounts. | You / counsel |
| Notice language | Provide Hindi alongside English. Check whether other languages are needed. | You |
| Children | Confirm the approach for anyone under 18, including verifiable parental consent. | Counsel |
| Processors | List hosting and database providers and confirm contracts cover processing on our instructions. | You |
| Cross-border | Confirm current transfer rules for the hosting regions used. | Counsel |
| Rights requests | Build a way to receive, verify and answer access, correction and erasure requests within the timeline in the rules. Not built yet. | Next task |
| Grievance | Publish a grievance route and officer. Track response times. | You |
| Breach | Write a breach response runbook covering notice to the Board and affected people. | You |
| Retention job | Schedule `npm run tracking:cleanup` daily (cron or host scheduler). Record the run output. | Ops |
| Email verification | Form and account emails are "unverified". Decide whether to add verification, which would change the marking. | You |
| Significant data fiduciary | Assess whether volume or sensitivity triggers extra duties, and reassess as traffic grows. | Counsel |

## Known gaps

- No admin view yet for consent records, links or rights requests (the task was tracking only).
- Visitor IDs are first-party cookies. Confirm the cookie notice matches the banner wording.
- Consent is per browser. A visitor who clears cookies is treated as new.
- The rate limits are in memory. Multi-instance deployments need shared limits.
