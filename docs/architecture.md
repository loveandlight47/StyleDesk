# Architecture decisions

## Approved direction

StyleDesk is an independent responsive web application using React, TypeScript, Vite and Tailwind CSS. Supabase and PostgreSQL are the approved backend direction. Cloudflare Pages is the intended frontend host.

## Frontend foundation

The application shell lives in `src/app`. Shared icons live in `src/components` and design tokens in `src/styles`. Feature modules under `src/features` provide in-memory demonstrations of onboarding, operations, management and billing. Refreshing the page resets all changes.

The demo calculates monetary amounts in integer minor units. Discounts are allocated across sale lines, VAT is calculated using each service's editable rate, and commissions use the assigned employee's rate on the discounted line amount before VAT and tips. Sale lines retain the rates used at the time of sale. Refunds preserve the original sale and reverse its demo commissions and stock movements. Sample VAT rates are illustrative and should be configured for the business.

The calculation module is shared with a stateless Supabase Edge Function scaffold in `supabase/functions/sale-quote`. It accepts a supplied catalogue for quote previews and does not persist transactions.

Onboarding uses a snapshot repository interface backed by an in-memory adapter. The checklist tracks the reviewed business draft, sample catalogue and staff, payment method choices, and a configurable tax rate. The trial timer is a simulation. No account or live trial is created.

Sales history provides a printable and copyable sample receipt. Commission payments are recorded separately from earned commissions. A refund after a commission payment may leave a negative balance for later reconciliation. These demo entries do not transfer funds.

## Business model

A tenant represents a salon or beauty business. A business may have multiple branches and users. The approved initial market defaults are NGN and Africa/Lagos, with international expansion planned. The free trial is 30 days. Monetary amounts are represented in integer minor units in the approved design.

## Outstanding foundation work

The separate hosted repository and Supabase project, authentication, database migrations, membership and branch access enforcement, and onboarding are still outstanding. The preview has no live database connection. The application is not ready for production or real customer data.
