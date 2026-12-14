-- 2026-12-14 founder instruction: "make the price $97 and increase other prices too".
-- USD is what the page shows and what Stripe charges (USD_DISPLAY in gardens.ts); the ZAR
-- here is the same price at roughly R18 to the dollar, for Paystack and records.
--   paid-properly            $97  → R1,750
--   paid-properly-1on1       $147 → R2,650
--   paid-properly-group      $297 → R5,350
--   contentpreneur-ebook     $27  → R490
--   sars-creator-income      $37  → R670
--   first-brand-deal-script  $19  → R345  (supersedes the 2026-08-13 "R200, ZAR always" ruling)
-- The Accelerator stays $499 / R9,000 🔒.
update public.products set price_cents = 175000 where slug = 'paid-properly';
update public.products set price_cents = 265000 where slug = 'paid-properly-1on1';
update public.products set price_cents = 535000 where slug = 'paid-properly-group';
update public.products set price_cents = 49000  where slug = 'contentpreneur-ebook';
update public.products set price_cents = 67000  where slug = 'sars-creator-income';
update public.products set price_cents = 34500  where slug = 'first-brand-deal-script';
