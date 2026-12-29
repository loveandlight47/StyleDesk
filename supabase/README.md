# StyleDesk backend calculation scaffold

The `sale-quote` Edge Function source calculates a stateless sample quote. Shared financial calculations live in `functions/_shared/sales.ts` and are also used by the frontend preview.

The handler accepts a POST JSON body containing `cart`, `services`, `staff`, `discount`, `tip` and `payments`. Each service includes `vatBps` and each employee includes `commissionBps`. Money values use integer minor units. A rate of 30% is 3000 basis points.

This is a calculation scaffold. It does not read or write database records, register businesses, or record payments. Prices and rates in the quote come from the supplied input and are unsuitable as authoritative sale records. The live database and account workflows remain outstanding.

The handler is covered by the repository's Node tests. No live Supabase project has been changed by adding these files.

## Storage draft

`schema-drafts/001_business_records.sql` describes proposed PostgreSQL tables for businesses, branches, staff, catalogues, customers, sales, payments, refunds, commissions, expenses, inventory and appointments. It is a design draft outside the migrations directory and has not been applied.

The draft uses integer minor units for money and stores historical sale-line prices and commission rates. Foreign keys describe relationships between business records. They do not establish user access rights.

The account lifecycle, membership and access controls, transactional sale recording, payment integration, and production migrations remain outstanding. The draft has not been validated against a running PostgreSQL instance. Do not use it with real business data.

## Pagination

The demo pages paginate their in-memory lists in groups of 10, 25 or 50. Filter changes reset transaction pagination. CSV exports include the entire filtered result.

The storage draft includes proposed indexes for stable ordering of sales, customers, staff, services and products. Live database pagination remains pending until the schema and data access layer are integrated.

## Catalogue integration

`src/services/businessCatalogue.ts` defines the asynchronous catalogue interface. `src/services/supabaseCatalogue.ts` adapts an injected Supabase client for paginated service and staff reads and writes. It maps service VAT and employee commissions to the draft columns.

The adapter is tested with a query-builder double. It is not connected to the running demo or the live project. Business IDs select the intended catalogue and do not establish permission to access it.
