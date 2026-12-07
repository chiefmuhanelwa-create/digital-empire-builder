-- 2026-12-07 founder instruction: one funnel on contentpreneur.africa, priced fair for
-- creators who are already earning ("the value should be more than the price").
--
-- The ladder lands inside the ruled bands (DECISIONS R15, R17, 🔒 2026-09-01):
--   FREE    calculators + lesson 1
--   ENTRY   R399    The Paid Properly System          (R350–R499 band)
--   CALL    R499    1:1 call, one-click after checkout
--   CORE    R1,500  4-week group                       (R1,500–R1,800 band)
--   PREMIUM R9,000  Accelerator, application only      (🔒 $499 / R9,000)
-- This replaces R18's $47 / $50 / $297 USD ladder. The $1,997 done-with-you tier stays
-- draft and is not offered anywhere in the funnel.
--
-- Deploy together with src/lib/gardens.ts (USD_DISPLAY), or display and charge disagree.
-- Status is NOT changed here: paid-properly stays draft until the 13 lesson videos are on
-- Cloudflare Stream. Publishing is the founder's switch.

update public.products set price_cents = 39900, currency = 'ZAR'
  where slug = 'paid-properly';

update public.products set price_cents = 49900, currency = 'ZAR',
  description = 'One private call with Ndivhuwo after you buy the course. Bring your price, your positioning line and your 7-day plan. Booking link is emailed after payment.'
  where slug = 'paid-properly-1on1';

update public.products set price_cents = 150000, currency = 'ZAR'
  where slug = 'paid-properly-group';

-- D-81: the Accelerator charged R16,081.61 (≈ the withdrawn $997) while the code said $499.
-- The 🔒 ruling is $499 / R9,000.
update public.products set price_cents = 900000, currency = 'ZAR'
  where slug = 'contentpreneur-90day-cohort';
