# StyleDesk backend calculation scaffold

The `sale-quote` Edge Function source calculates a stateless sample quote. Shared financial calculations live in `functions/_shared/sales.ts` and are also used by the frontend preview.

The handler accepts a POST JSON body containing `cart`, `services`, `staff`, `discount`, `taxBps`, `tip` and `payments`. Money values use integer minor units. A rate of 30% is 3000 basis points.

This is a calculation scaffold. It does not read or write database records, register businesses, or record payments. Prices and rates in the quote come from the supplied input and are unsuitable as authoritative sale records. The live database and account workflows remain outstanding.

The handler is covered by the repository's Node tests. No live Supabase project has been changed by adding these files.
