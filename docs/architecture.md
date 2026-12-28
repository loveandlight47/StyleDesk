# Architecture decisions

## Approved direction

StyleDesk is an independent responsive web application using React, TypeScript, Vite and Tailwind CSS. Supabase and PostgreSQL are the approved backend direction. Cloudflare Pages is the intended frontend host.

## Frontend foundation

The application shell lives in `src/app`. Shared icons live in `src/components` and design tokens in `src/styles`. Navigation currently switches between local preview pages. The business-details draft and review screen lives in `src/features/onboarding`. Its state is in memory only and does not create accounts.

## Business model

A tenant represents a salon or beauty business. A business may have multiple branches and users. The approved initial market defaults are NGN and Africa/Lagos, with international expansion planned. The free trial is 30 days. Monetary amounts are represented in integer minor units in the approved design.

## Outstanding foundation work

The separate hosted repository and Supabase project, authentication, database migrations, membership and branch access enforcement, and onboarding are still outstanding. The preview has no live database connection. The application is not ready for production or real customer data.
