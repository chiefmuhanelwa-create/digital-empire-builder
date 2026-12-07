-- The book as an order bump on the Paid Properly checkout (founder instruction 2026-12-07).
-- Contentpreneur: From Memes to Millions, 2026 — copyright held by the author. The PDF is the
-- KDP print layout (328 pages) with the front cover added, stored privately in product-files.
-- $12 in USD_DISPLAY (Stripe); R199 here for Paystack. Bumps must share the main product's
-- currency, so this row is ZAR like paid-properly.
insert into public.products (slug, title, tagline, description, price_cents, currency, status, garden, is_free, requires_application, sort_order, show_in_marketplace, download_path)
values (
  'contentpreneur-ebook',
  'Contentpreneur: From Memes to Millions (eBook)',
  'The complete guide to building systematic wealth from content creation.',
  'Ndivhuwo Muhanelwa''s 2026 book as a 328-page PDF. The whole system behind the Paid Properly course: PAIDS, DARES and the content engine, from a campus bathroom to a business that pays.',
  19900, 'ZAR', 'published', 'devarim', false, false, 125, true,
  'contentpreneur-book/Contentpreneur-From-Memes-to-Millions.pdf'
)
on conflict (slug) do update set
  title = excluded.title, tagline = excluded.tagline, description = excluded.description,
  price_cents = excluded.price_cents, currency = excluded.currency, status = excluded.status,
  garden = excluded.garden, download_path = excluded.download_path;
