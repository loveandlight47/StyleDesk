# StyleDesk

Salon management. Simplified.

An independent, responsive salon management SaaS project based on the approved StyleDesk specification v1.0. Essence POS and its database are outside this repository.

## Local frontend

Use Node.js 22.12 or newer and pnpm.

```sh
pnpm install
pnpm dev
pnpm test
pnpm build
```

The development server prints its local address. The current workspace is a sample-data demonstration. It includes business-detail drafts, services, staff, POS sales, commissions, refunds, reports, expenses, inventory, customers, appointments, branches and a billing preview. Changes remain in memory and are cleared on refresh. It contains no live business records or registration flow.

## Project structure

- `src/app` — application shell and navigation
- `src/components` — shared visual components
- `src/styles` — design tokens and responsive styles
- `tests` — frontend checks
- `docs` — architecture and implementation notes

## Current milestone

The frontend repository is published to GitHub. A separate Supabase project URL has been provided, but the application has no live database connection. Authentication, database migrations, tenant membership and row-level access controls remain unimplemented. Demo calculations are not a production financial backend. Do not use this preview for real business data.

The public configuration placeholders in `.env.example` are reserved for the future independent Supabase project. No connection to Essence POS is configured.
