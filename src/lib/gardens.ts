export type Garden = "deshe" | "esev" | "etz_pri" | "devarim";

// User-facing names use plain English. The slugs (deshe/esev/etz_pri/devarim)
// stay as internal DB keys so we don't break existing data.
export const GARDENS: Record<Garden, {
  slug: Garden;
  name: string;
  tagline: string;
  description: string;
}> = {
  deshe: {
    slug: "deshe",
    name: "Free Tools",
    tagline: "Free guides, workbooks and calculators.",
    description:
      "Free resources that give you a real win — no diluted teasers, no email-only opt-ins for nothing.",
  },
  esev: {
    slug: "esev",
    name: "Products & Mini-Courses",
    tagline: "Rungs 2–5 — paid workbooks, courses & (soon) interactive apps.",
    description:
      "Paid workbooks, mini-courses, masterclasses and frameworks — each solves one specific problem in your expertise business. Interactive pain-point apps are rolling out here next (less PDF, more tools that resolve the blocker on the spot).",
  },
  etz_pri: {
    slug: "etz_pri",
    name: "Coaching & Accelerator",
    tagline: "Rungs 6–7 — Accelerator, coaching & done-with-you.",
    description:
      "The 90-Day Contentpreneur Accelerator PRO, live cohorts, 1-on-1 mentorship and done-with-you facilitation for Contentpreneurs ready to go full-time.",
  },
  devarim: {
    slug: "devarim",
    name: "Books",
    tagline: "Long-form reads.",
    description: "Books worth keeping on your shelf — playbooks you'll come back to for years.",
  },
};

export const GARDEN_ORDER: Garden[] = ["deshe", "esev", "etz_pri", "devarim"];

// The funnel DISPLAYS one currency globally: USD. Everything is still CHARGED in
// ZAR (Paystack can't bill USD) — buyers see "billed in ZAR at checkout".
// USD_DISPLAY holds clean marketing prices for the headline products; any other
// ZAR product is auto-converted to whole USD via ZAR_PER_USD below.
//
// ⚠️ THE FX CRON IS GONE (removed 2026-08-14). This map NO LONGER rewrites any
// product's price_cents — it is display-only, plus the amount Stripe charges
// international buyers via resolveUsdCents(). Being listed here is therefore
// safe: it does not hand a product's ZAR price over to automation. The older
// note below, warning that adding a slug exposes it to the cron, is kept for
// history but no longer applies.
//
// ZAR_PER_USD below is ONLY the display fallback for ad-hoc ZAR products that aren't
// in USD_DISPLAY (and for SSR before the first cron run). Keep it CURRENT — with the FX
// cron gone, nothing refreshes this but a person.
//
// Headline products are unaffected: they carry explicit USD_DISPLAY overrides. This only
// decides what an international buyer pays for a product with no override, so a stale value
// quietly mis-charges them. Last set 2026-09-18.
export const ZAR_PER_USD = 16.31;

export const USD_DISPLAY: Record<string, number> = {
  "called-expert-foundation-kit": 9700,   // $97  (charged R1,565.03 @ 16.13 — verified live 2026-08-25)
  "called-expert-starter-bundle": 9700,   // $97  (charged R1,565.03 — verified live 2026-08-25)
  "called-expert-foundations": 29700,     // $297 (charged R4,791.89 — verified live 2026-08-25)
  "called-expert-facilitator": 400000,    // $4,000 (charged R64,537.20 — verified live 2026-08-25)
  "called-expert-inner-circle": 2900,     // $29/mo (DB row R467.89/mo, Paystack bills R540/mo) — DRIFT: dashboard.inner-circle.tsx:38,78 hardcodes "$39/mo" instead of reading this value. Not resolved here — no source establishes which number is the actual intended price (Paystack plan PLN_4oafnq18t7e36gl's real billing amount isn't visible from code); needs a founder/ops decision, not a guess.
  // Founder ruling 2026-08-19: the ladder is $97 → $997 → $2,997. Everything
  // else becomes an order bump or a downsell, not a rung.
  // USD is the source of truth; the ZAR in price_cents is derived at 16.13 —
  // the rate the live Foundation Kit already implies (R1,565.03 ÷ $97) — so
  // repricing these two moves nothing else.
  // ⛔ FACT-LOCK 2026-09-17 — PRICING CONFLICT, NEEDS A FOUNDER RULING.
  // The Constitution (global CLAUDE.md v1.1, 2026-09-01) rules the Accelerator at
  // $499 / R9,000 🔒 and states "$499 supersedes $997". That ruling is NEWER than the
  // 2026-08-19 ruling above and it is 🔒, so $997 is dead on the ledger — but it is what
  // the site charges today. NOT changed here: this map is read by checkout.functions.ts
  // as well as formatPrice, so editing it changes what a real buyer is charged. One line,
  // founder's call: 99700 → 49900. Same question for the VIP tier below, and for the
  // Foundation Kit's $97, which is not a tier on the ruled ladder at all.
  // 🔒 RULED 2026-09-17 by the founder: "use $499". Restores the Constitution v1.0
  // (2026-09-01) ruling, which states "$499 supersedes $997". The 2026-08-19 reprice to
  // $997 is withdrawn. ⚠️ THIS LINE ONLY CONTROLS THE DISPLAYED PRICE AND THE USD/STRIPE
  // CHARGE. The ZAR/Paystack amount is read from products.price_cents in Supabase and must
  // be set to R9,000 separately — see D-81.
  "contentpreneur-90day-cohort": 49900,   // $499 / R9,000 🔒
  "contentpreneur-vip-tier": 299700,      // $2,997 — RETIRED by R18 (2026-11-28); archived in 20261128120000
  // 2026-12-07 founder instruction: one funnel on contentpreneur.africa, priced fair for
  // creators who are already earning, shown in USD because it serves Africa, not only SA.
  // Paystack charges the ZAR in migration 20261207120000 (inside the ruled R15 bands and
  // 🔒 R9,000); the USD here is that ÷ 16.31, rounded. Deploy both together.
  "paid-properly": 2400,                  // R399 entry course
  "paid-properly-1on1": 3100,             // R499 one-click 1:1 call after checkout
  "paid-properly-group": 9200,            // R1,500 4-week group, includes the course
  "contentpreneur-ebook": 1200,           // $12 order bump — the book as a PDF (R199 on Paystack)
  "contentpreneur-done-with-you": 199700, // $1,997 top tier, application only (R32,571.07)
  "creator-swipe-vault": 1700,            // $17 order bump (charged R274.28 — verified live 2026-08-25)
  "asset-accelerator": 19700,             // $197 1-click upsell (charged R3,178.46 — verified live 2026-08-25)
  "personal-brand-30-days": 4900,         // $49 video course (charged R899)
  "hook-science": 14700,                  // $147 flagship (Stage 4b — draft until content ships)
  "contentpreneur-community": 1900,       // $19/mo (charged ~R315) — draft until a real Paystack plan exists, see docs/RUNBOOK-COMMUNITY-LAUNCH.md

  // Added 2026-07-28 — found via a real /products/$slug page render showing a
  // raw ZAR/ZAR_PER_USD-converted price ("$6" for a R99 product) instead of a clean
  // marketing price. 23 published products had this gap (most pre-dating this
  // session's imports, not just the new ones) — every one below gets a clean,
  // deliberate USD price for international buyers instead of an accidental one.
  // NOTE 2026-07-29 — 7 slugs (30-day-content-calendar, african-creator-growth,
  // influencers-code-ebook, monetise-your-expertise, niche-clarity-workbook,
  // paids-framework-workbook, what-to-post) were REMOVED from this map so the
  // daily FX-sync cron could not rewrite their manually-set ZAR prices.
  // SUPERSEDED 2026-08-19: that cron no longer exists, and the founder gave
  // explicit sign-off to price them in USD. They are re-added at the bottom.
  "90-day-creator-blueprint": 1800,        // $18 (R299)
  "called-expert-foundation-kit-bonus": 1800, // $18 (R299)
  "caption-formula": 900,                  // $9  (R149)
  "content-to-cash": 2400,                 // $24 (R397)
  "contract-red-flags": 900,               // $9  (R149)
  "creator-reboot": 900,                   // $9  (R149)
  "creator-starter-system": 300,           // $3  (R49)
  "deal-decision-framework": 600,          // $6  (R99)
  "find-your-product": 900,                // $9  (R149)
  "first-r1000-sprint": 1200,              // $12 (R197)
  "five-income-streams": 1500,             // $15 (R249)
  "freebies-to-paid": 1800,                // $18 (R299)
  "influencers-code-print": 1900,          // $19 (R320)
  "niche-bundle": 1200,                    // $12 (R199)
  "niche-formula": 600,                    // $6  (R99)
  "phone-to-profit": 4200,                 // $42 (R699)
  "post-scared": 900,                      // $9  (R149)
  "tax-creator-bundle": 1200,              // $12 (R199)
  "whatsapp-selling": 1500,                // $15 (R249)
  // Draft products (not yet published, but priced now so they're correct the
  // moment they are): the 9 "TBD"-priced imports at their R199 placeholder,
  // plus the 4 no-PDF products found via the live Shopify scrape.
  "agency-intelligence-guide": 1200,
  "agency-lens": 1200,
  "brand-deal-sprint": 1200,
  "cold-pitch-email": 1200,
  "concept-survival-guide": 1200,
  "creator-readiness-kit": 1200,
  "post-campaign-upsell-kit": 1200,
  "whatsapp-scripts": 1200,
  "creator-loa": 1200,
  "imposter-syndrome-fix": 1200,           // $12 (R199)
  "first-brand-deal-script": 1200,         // $12 (R199.99) — was $9/R149; ZAR moved, USD had not. Realigned 2026-08-19
  "sars-creator-income": 2400,             // $24 (R399.99) — was $9/R149; international buyers were paying 62% under. Realigned 2026-08-19
  "content-creator-starter-system": 1800,  // $18 (R299)

  // Added 2026-08-19 on founder ruling "start from 12 usd for all at 200 — then
  // increase as they go up", i.e. anchor R200 = $12 (R16.67/$1) and scale.
  // These 7 had been REMOVED from this map to shield them from the daily
  // FX-sync cron. That cron was deleted 2026-08-14, so the reason is gone — and
  // while absent they rendered an auto-converted number that drifted with
  // ZAR_PER_USD instead of a price anyone chose.
  "paids-framework-workbook": 5400,        // $54 (R899)
  "30-day-content-calendar": 1200,         // $12 (R199)
  "african-creator-growth": 1200,          // $12 (R199)
  "niche-clarity-workbook": 1200,          // $12 (R199)
  "monetise-your-expertise": 900,          // $9  (R149)
  "what-to-post": 900,                     // $9  (R149)
  "influencers-code-ebook": 900,           // $9  (R149)
};

// Display: ONE price globally, in USD — local and international alike (founder
// ruling 2026-08-19). South African buyers still get CHARGED in ZAR, because
// Paystack cannot bill USD on this account: initializing a USD transaction
// returns "Currency not supported by merchant" (verified live 2026-08-19), and
// Paystack does not auto-convert. So USD is the number on the page, ZAR is the
// number on the card, and every buy button says "billed in ZAR at checkout" so
// that is never a surprise.
//
// `country` is retained: it still routes the payment RAIL (shouldUseStripe) and
// is accepted here so existing call sites keep compiling, but it no longer
// changes the displayed currency.
export function formatPrice(
  cents: number,
  currency: string,
  isFree?: boolean,
  slug?: string,
  _country?: string | null,
) {
  if (isFree || cents === 0) return "Free";

  // Resolve a USD-cents value: explicit marketing override → native USD → convert ZAR.
  let usdCents: number | null = null;
  if (slug && USD_DISPLAY[slug] != null) usdCents = USD_DISPLAY[slug];
  else if (currency === "USD") usdCents = cents;
  else if (currency === "ZAR") usdCents = Math.max(100, Math.round(cents / ZAR_PER_USD / 100) * 100);

  if (usdCents != null) {
    const u = usdCents / 100;
    return `$${u.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  }

  // Last resort: render in the native currency.
  const symbol = currency === "NGN" ? "₦" : currency === "USD" ? "$" : `${currency} `;
  return `${symbol}${(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}
