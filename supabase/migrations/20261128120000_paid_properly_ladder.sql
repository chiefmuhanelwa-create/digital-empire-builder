-- R18 (DECISIONS.md, 2026-11-28): the Paid Properly ladder.
--   $47 course · $97 course + 1:1 call ($50 one-click upgrade) · $297 group coaching
--   · $499 Accelerator (unchanged, R17) · $1,997 done-with-you, application only.
-- Everything lands as DRAFT. Nothing here is buyable until the lesson videos are on
-- Cloudflare Stream, the booking link and cohort dates exist, and the founder flips
-- status to 'published'.
--
-- ZAR is what Paystack charges; USD_DISPLAY in src/lib/gardens.ts is what the page shows
-- and what Stripe charges. Derived at ZAR_PER_USD = 16.31 (gardens.ts, last set 2026-09-18).
-- ⚠️ That rate is two months old — confirm before publishing. Deploy this migration and the
-- gardens.ts change TOGETHER, or display and charge will disagree (Learnings 2026-08-19).

insert into public.products (slug, title, tagline, description, price_cents, currency, status, garden, is_free, requires_application, sort_order, show_in_marketplace)
values
  ('paid-properly', 'The Paid Properly System',
   'Price your next job and get the deposit in 7 days — without needing more followers.',
   'A 13-lesson video course (1h42) for freelancers who already get paid per job — photographers, videographers, editors and creators. Seven stages: Discovery, Positioning, Content, System, Community, PAIDS and Pricing. You finish with a one-line positioning, a price from a formula, a deposit rule and a WhatsApp booking path.',
   76657, 'ZAR', 'draft', 'esev', false, false, 120, true),
  ('paid-properly-1on1', 'Paid Properly — 1:1 Call with Ndivhuwo',
   'One call on your numbers, your price and your next 7 days.',
   'Upgrade to the $97 tier: one private call with Ndivhuwo. Bring your price, your positioning line and your 7-day plan. Booking link is emailed after payment.',
   81550, 'ZAR', 'draft', 'etz_pri', false, false, 121, false),
  ('paid-properly-group', 'Paid Properly — 4-Week Group Coaching',
   'Four weeks, a small group, and someone checking your numbers.',
   'Four weekly live sessions in a small group. Each week you bring your work on one stage of the 7-day plan and leave with it fixed. Includes the course.',
   484407, 'ZAR', 'draft', 'etz_pri', false, false, 122, false),
  ('contentpreneur-done-with-you', 'Contentpreneur — Done With You',
   'We build it with you: price, offer, system and list.',
   'The top tier, above the Accelerator. Application only. Scope confirmed on a call before payment.',
   3257107, 'ZAR', 'draft', 'etz_pri', false, true, 130, false)
on conflict (slug) do update set
  title = excluded.title, tagline = excluded.tagline, description = excluded.description,
  price_cents = excluded.price_cents, currency = excluded.currency,
  garden = excluded.garden, requires_application = excluded.requires_application,
  sort_order = excluded.sort_order, show_in_marketplace = excluded.show_in_marketplace;

-- R18: the $2,997 VIP tier is retired. It was already draft; archived makes it final.
update public.products set status = 'archived' where slug = 'contentpreneur-vip-tier';

-- Curriculum. video_url stays null until each lesson is uploaded to Cloudflare Stream.
-- Lesson 01 is a free preview: receipts first, offer second.
do $$
declare
  pid uuid;
  m uuid;
begin
  select id into pid from public.products where slug = 'paid-properly';
  if exists (select 1 from public.modules where product_id = pid) then
    return; -- already seeded; edit in /admin/curriculum, never re-seed over it
  end if;

  insert into public.modules (product_id, title, summary, sort_order) values
    (pid, 'Start Here', 'Where this started, and the one formula behind the whole course.', 1) returning id into m;
  insert into public.lessons (module_id, slug, title, summary, duration_minutes, is_preview, sort_order) values
    (m, 'my-journey', 'My Journey', 'From Google quotes to a business — and the R350 first deal.', 4, true, 1),
    (m, 'the-opportunity-formula', 'The Opportunity Formula + The Seven Stages', 'Visibility × Value × Consistency = Opportunity. Anything times zero is zero.', 6, false, 2);

  insert into public.modules (product_id, title, summary, sort_order) values
    (pid, 'Stage 1 · Discovery', 'Who am I, and what do I already have?', 2) returning id into m;
  insert into public.lessons (module_id, slug, title, summary, duration_minutes, sort_order) values
    (m, 'your-swot-statement', 'Your SWOT Statement', 'Write the one sentence that tells you where you stand.', 7, 1),
    (m, 'mindset-skillset-toolset', 'Mindset × Skillset × Toolset', 'Score yourself out of 10 on each, and find the zero.', 16, 2);

  insert into public.modules (product_id, title, summary, sort_order) values
    (pid, 'Stage 2 · Positioning', 'Who do I help, and what changes for them?', 3) returning id into m;
  insert into public.lessons (module_id, slug, title, summary, duration_minutes, sort_order) values
    (m, 'i-help-who-with-what', 'I Help Who, With What', 'Your one line for your bio: I help [who] with [what] through [my skill].', 12, 1);

  insert into public.modules (product_id, title, summary, sort_order) values
    (pid, 'Stage 3 · Content', 'What do I post, and how often?', 4) returning id into m;
  insert into public.lessons (module_id, slug, title, summary, duration_minutes, sort_order) values
    (m, 'visibility-value-consistency', 'Visibility, Value, Consistency', 'Why the less famous creator gets four times the opportunity.', 12, 1),
    (m, 'one-job-seven-posts', 'The 4Es and One Job = Seven Posts', 'You do not make content. You keep the content your paid job already made.', 8, 2);

  insert into public.modules (product_id, title, summary, sort_order) values
    (pid, 'Stage 4 · System', 'How does a post become a booking?', 5) returning id into m;
  insert into public.lessons (module_id, slug, title, summary, duration_minutes, sort_order) values
    (m, 'post-to-booking', 'How a Post Becomes a Booking', 'Post → call to action → WhatsApp → price list → booking. Even while you sleep.', 9, 1);

  insert into public.modules (product_id, title, summary, sort_order) values
    (pid, 'Stage 5 · Community', 'How do I keep the people I reach?', 6) returning id into m;
  insert into public.lessons (module_id, slug, title, summary, duration_minutes, sort_order) values
    (m, 'own-your-people', 'Own Your People', 'Followers are rented. Numbers are owned.', 4, 1);

  insert into public.modules (product_id, title, summary, sort_order) values
    (pid, 'Stage 6 · PAIDS', 'Five ways to get paid for one skill.', 7) returning id into m;
  insert into public.lessons (module_id, slug, title, summary, duration_minutes, sort_order) values
    (m, 'five-ways-to-get-paid', 'PAIDS — Five Ways to Get Paid', 'Products, ads and affiliates, information, deals, services.', 4, 1);

  insert into public.modules (product_id, title, summary, sort_order) values
    (pid, 'Stage 7 · Pricing', 'What do I charge, and how do I get paid?', 8) returning id into m;
  insert into public.lessons (module_id, slug, title, summary, duration_minutes, sort_order) values
    (m, 'the-pricing-formula', 'The Pricing Formula', '(Time × Rate + Costs) × Skill × Client Use. Never price by feelings again.', 15, 1),
    (m, 'no-deposit-no-date', 'No Deposit, No Date', '50% before the shoot, balance before the final files — and the message to send.', 3, 2);

  insert into public.modules (product_id, title, summary, sort_order) values
    (pid, 'Your Next 7 Days', 'The plan, and the closing word.', 9) returning id into m;
  insert into public.lessons (module_id, slug, title, summary, duration_minutes, sort_order) values
    (m, 'your-next-7-days', 'Your Next 7 Days', 'Your camera is not the opportunity. You are.', 2, 1);
end $$;
