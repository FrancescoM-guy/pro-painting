# Project rules

- Keep business contact links and service navigation in `src/lib/business.ts` so shared page elements cannot drift out of sync.
- Quote requests submit through the `submit-quote` Edge Function: validate and save them before emailing the business through Resend, retain entered details on failure, and never expose server credentials or customer data.