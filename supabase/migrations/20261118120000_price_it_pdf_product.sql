-- Price It printable PDF (R50). Sold from the /price-it tool itself, not the
-- storefront grid, so show_in_marketplace = false. No download_path: the PDF is
-- generated per buyer from their own numbers by getPriceItPdf, which checks the
-- order is paid for this slug before building it.
insert into public.products (slug, title, tagline, description, price_cents, currency, status, garden, is_free, requires_application, sort_order, show_in_marketplace)
values
  ('price-it-pdf', 'Price It — Printable Quote PDF', 'Your price as a client-ready A4 quote.',
   'A two-page A4 PDF built from your Price It numbers: a client quote (price, what they get, payment plan, terms) and a private worksheet (rate, formula, jobs per month, the split). Download it again whenever your numbers change.',
   5000, 'ZAR', 'published', 'esev', false, false, 900, false)
on conflict (slug) do update set
  title = excluded.title, tagline = excluded.tagline, description = excluded.description,
  price_cents = excluded.price_cents, currency = excluded.currency, status = excluded.status,
  show_in_marketplace = excluded.show_in_marketplace;
